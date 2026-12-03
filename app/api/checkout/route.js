import { randomBytes } from "node:crypto";
import { MAX_QTY, VAT_RATE, resolveLine } from "@/components/shop/catalog";
import { cleanCustomer, formatDate, itemLines, validateCustomer } from "@/components/shop/checkout-fields";
import { getStripe } from "@/components/shop/stripe-server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { readBoundedText } from "@/lib/read-bounded-text";

// Creates a Stripe Checkout Session for the cart. The browser sends only SKU
// ids, quantities and an install flag; every price is looked up in catalog.js
// here. Installation added to a product becomes its own Stripe line.

const MAX_LINES = 30;

const fail = (status, error, details) => Response.json({ error, ...details }, { status });

function orderRef() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `ASAS-${ymd}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function POST(request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return fail(403, "invalid_request_origin");
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) return fail(415, "application_json_required");

  let user;
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();
    if (error) return fail(401, "sign_in_required");
    user = data.user;
  } catch {
    return fail(503, "account_service_unavailable");
  }
  if (!user?.email || !user.email_confirmed_at) return fail(401, "verified_account_required");

  const stripe = getStripe();
  if (!stripe) return fail(503, "payments_unavailable");

  let body;
  try {
    const raw = await readBoundedText(request, 16 * 1024);
    if (raw === null) return fail(413, "request_too_large");
    body = JSON.parse(raw);
  } catch {
    return fail(400, "invalid_json");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return fail(400, "invalid_request");

  const items = Array.isArray(body?.items) ? body.items : [];
  if (!items.length || items.length > MAX_LINES) return fail(400, "invalid_cart");

  const lines = [];
  const seen = new Set();
  for (const item of items) {
    const qty = item?.qty;
    const install = item?.install ?? false;
    const line = Number.isInteger(qty) && typeof install === "boolean" ? resolveLine({ sku: item.sku, qty, install }) : null;
    if (!line || seen.has(line.id) || qty < 1 || qty > MAX_QTY || (install && !line.installPrice)) {
      return fail(400, "invalid_cart");
    }
    seen.add(line.id);
    lines.push(line);
  }

  const customer = cleanCustomer({ ...body.customer, email: user.email });
  const errors = validateCustomer(customer);
  if (Object.keys(errors).length) return fail(400, "invalid_customer", { fields: Object.keys(errors) });

  // Fils (1/100 AED), as Stripe expects.
  const fils = (aed) => Math.round(aed * 100);
  const subtotal = lines.reduce((sum, l) => sum + fils(l.unit) * l.qty, 0);
  const vat = Math.round(subtotal * VAT_RATE);

  const lineItems = lines.flatMap((l) => {
    const product = {
      quantity: l.qty,
      price_data: {
        currency: "aed",
        unit_amount: fils(l.price),
        product_data: { name: l.name, description: l.kind === "product" ? "Product only" : l.detail },
      },
    };
    if (!l.install) return [product];
    const installation = {
      quantity: l.qty,
      price_data: {
        currency: "aed",
        unit_amount: fils(l.installPrice),
        product_data: { name: `Installation: ${l.name}`, description: "Installation by the ASAS team" },
      },
    };
    return [product, installation];
  });
  lineItems.push({
    quantity: 1,
    price_data: { currency: "aed", unit_amount: vat, product_data: { name: "VAT (5%)" } },
  });

  const ref = orderRef();
  // Shown on the payment in the Stripe Dashboard (values max 500 chars).
  const metadata = {
    order_ref: ref,
    customer_name: customer.name,
    customer_phone: customer.phone,
    emirate: customer.emirate,
    area: customer.area,
    address: customer.address,
    preferred_date: formatDate(customer.installDate) || "-",
    notes: customer.notes || "-",
    items: itemLines(lines.map((l) => ({ sku: l.id, qty: l.qty, install: l.install }))).join("; ").slice(0, 500),
    account_id: user.id,
  };

  const deploymentUrl = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null;
  const origin = process.env.VERCEL_ENV === "production"
    ? (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin)
    : (deploymentUrl || process.env.SITE_URL || new URL(request.url).origin);

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      // Ask for cards explicitly instead of relying on the Dashboard's automatic
      // payment-method settings (which can leave AED with no method at all).
      // Apple Pay and Google Pay still appear: Checkout offers them as card wallets.
      payment_method_types: ["card"],
      line_items: lineItems,
      customer_email: customer.email,
      customer_creation: "always",
      client_reference_id: ref,
      metadata,
      payment_intent_data: { description: `ASAS Alenjaz order ${ref}`, metadata: { ...metadata, account_id: user.id } },
      submit_type: "pay",
      locale: "en",
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout?cancelled=1`,
    });
    return Response.json({ url: session.url, ref });
  } catch (error) {
    console.error("[checkout] Stripe session failed:", error?.message);
    return fail(502, "payment_provider_error");
  }
}
