import { NextResponse } from "next/server";
import { getStripeClient, hasValidAdminToken } from "@/lib/stripe";
import { readBoundedText } from "@/lib/read-bounded-text";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_BODY_BYTES = 64 * 1024;
const MAX_AMOUNT_FILS = 9_999_999_999;

type InvoiceRequest = {
  customer: {
    name: string;
    email: string;
    address: { line1: string; city: string; state?: string; postalCode?: string; country: string };
    trn?: string;
  };
  projectReference?: string;
  dueInDays: number;
  items: Array<{ description: string; quantity: number; unitAmountFils: number; taxCode?: string; taxBehavior?: "exclusive" | "inclusive" }>;
};

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

function parsePayload(value: unknown): InvoiceRequest | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  const rawCustomer = data.customer;
  if (!rawCustomer || typeof rawCustomer !== "object" || Array.isArray(rawCustomer)) return null;
  const raw = rawCustomer as Record<string, unknown>;
  const rawAddress = raw.address;
  if (!rawAddress || typeof rawAddress !== "object" || Array.isArray(rawAddress)) return null;
  const address = rawAddress as Record<string, unknown>;

  const customer = {
    name: text(raw.name, 150),
    email: text(raw.email, 254),
    address: {
      line1: text(address.line1, 200),
      city: text(address.city, 100),
      state: text(address.state, 100),
      postalCode: text(address.postalCode, 32),
      country: text(address.country, 2).toUpperCase(),
    },
    trn: text(raw.trn, 15),
  };
  if (!customer.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) return null;
  if (!customer.address.line1 || !customer.address.city || !/^[A-Z]{2}$/.test(customer.address.country)) return null;
  if (customer.trn && !/^\d{15}$/.test(customer.trn)) return null;

  if (!Array.isArray(data.items) || data.items.length < 1 || data.items.length > 50) return null;
  const items: InvoiceRequest["items"] = [];
  for (const item of data.items) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const row = item as Record<string, unknown>;
    const description = text(row.description, 500);
    const quantity = row.quantity;
    const unitAmountFils = row.unitAmountFils;
    const taxCode = text(row.taxCode, 40);
    const taxBehavior = row.taxBehavior;
    if (!description || !Number.isSafeInteger(quantity) || Number(quantity) < 1 || Number(quantity) > 10000) return null;
    if (!Number.isSafeInteger(unitAmountFils) || Number(unitAmountFils) < 1 || Number(unitAmountFils) > MAX_AMOUNT_FILS) return null;
    if (Number(unitAmountFils) * Number(quantity) > MAX_AMOUNT_FILS) return null;
    if (taxCode && !/^txcd_[A-Za-z0-9]+$/.test(taxCode)) return null;
    if (taxBehavior !== undefined && taxBehavior !== "exclusive" && taxBehavior !== "inclusive") return null;
    items.push({ description, quantity: Number(quantity), unitAmountFils: Number(unitAmountFils), taxCode, taxBehavior });
  }

  const dueInDays = data.dueInDays;
  if (!Number.isInteger(dueInDays) || Number(dueInDays) < 1 || Number(dueInDays) > 90) return null;
  return {
    customer,
    projectReference: text(data.projectReference, 100),
    dueInDays: Number(dueInDays),
    items,
  };
}

export async function POST(request: Request) {
  if (!hasValidAdminToken(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  const idempotencyKey = request.headers.get("idempotency-key") ?? "";
  if (!/^[A-Za-z0-9._:-]{8,200}$/.test(idempotencyKey)) {
    return NextResponse.json({ error: "a valid Idempotency-Key header is required" }, { status: 400 });
  }
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return NextResponse.json({ error: "application/json is required" }, { status: 415 });
  }
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) return NextResponse.json({ error: "request too large" }, { status: 413 });

  let body: unknown;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "request too large" }, { status: 413 });
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }

  const payload = parsePayload(body);
  if (!payload) return NextResponse.json({ error: "invalid invoice details" }, { status: 400 });

  const stripe = getStripeClient();
  if (!stripe) return NextResponse.json({ error: "Stripe is not configured" }, { status: 503 });
  const taxEnabled = process.env.STRIPE_TAX_ENABLED === "true";
  if (taxEnabled && payload.items.some((item) => !item.taxCode || !item.taxBehavior)) {
    return NextResponse.json({ error: "each invoice item needs a Stripe Tax product code and tax behavior" }, { status: 400 });
  }

  try {
    const matches = await stripe.customers.list({ email: payload.customer.email, limit: 1 });
    const customer = matches.data[0]
      ? await stripe.customers.update(matches.data[0].id, {
          name: payload.customer.name,
          address: {
            line1: payload.customer.address.line1,
            city: payload.customer.address.city,
            state: payload.customer.address.state || undefined,
            postal_code: payload.customer.address.postalCode || undefined,
            country: payload.customer.address.country,
          },
        }, { idempotencyKey: `${idempotencyKey}-customer-update` })
      : await stripe.customers.create({
          name: payload.customer.name,
          email: payload.customer.email,
          address: {
            line1: payload.customer.address.line1,
            city: payload.customer.address.city,
            state: payload.customer.address.state || undefined,
            postal_code: payload.customer.address.postalCode || undefined,
            country: payload.customer.address.country,
          },
        }, { idempotencyKey: `${idempotencyKey}-customer-create` });

    if (taxEnabled && payload.customer.trn && payload.customer.address.country === "AE") {
      const existingTaxIds = await stripe.customers.listTaxIds(customer.id, { limit: 100 });
      if (!existingTaxIds.data.some((taxId) => taxId.type === "ae_trn" && taxId.value === payload.customer.trn)) {
        await stripe.customers.createTaxId(customer.id, {
          type: "ae_trn",
          value: payload.customer.trn,
        }, { idempotencyKey: `${idempotencyKey}-customer-trn` });
      }
    }

    const invoice = await stripe.invoices.create({
      customer: customer.id,
      collection_method: "send_invoice",
      days_until_due: payload.dueInDays,
      auto_advance: false,
      pending_invoice_items_behavior: "exclude",
      automatic_tax: { enabled: taxEnabled },
      description: payload.projectReference ? `Project ${payload.projectReference}` : undefined,
      metadata: payload.projectReference ? { project_reference: payload.projectReference } : undefined,
    }, { idempotencyKey: `${idempotencyKey}-invoice` });

    await Promise.all(payload.items.map((item, index) =>
      stripe.invoiceItems.create({
        customer: customer.id,
        invoice: invoice.id,
        currency: "aed",
        description: item.description,
        amount: item.unitAmountFils,
        quantity: item.quantity,
        tax_code: taxEnabled ? item.taxCode : undefined,
        tax_behavior: taxEnabled ? item.taxBehavior : undefined,
      }, { idempotencyKey: `${idempotencyKey}-item-${index}` }),
    ));

    return NextResponse.json({
      invoiceId: invoice.id,
      status: invoice.status,
      currency: invoice.currency,
      message: "Draft created. Review it in Stripe, confirm applicable tax, then finalize and send it to the customer.",
    }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Stripe could not create the draft invoice" }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
