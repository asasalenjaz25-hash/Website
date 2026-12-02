import { NextResponse } from "next/server";
import { getCrmSession, canReadProducts, canManageProducts, mfaSatisfied } from "@/lib/crm-auth";
import { getCrmDb } from "@/lib/crm-db";
import { parseProduct } from "@/lib/crm-validation";
import { readBoundedText } from "@/lib/read-bounded-text";

export const runtime = "nodejs";

export async function GET() {
  const session = await getCrmSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  if (!mfaSatisfied(session)) return NextResponse.json({ error: "additional verification required" }, { status: 403 });
  if (!canReadProducts(session.role)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const db = getCrmDb();
  if (!db) return NextResponse.json({ error: "CRM database is not configured" }, { status: 503 });
  try {
    const products = await db.query(
      `SELECT id, sku, name, category, unit, description, price_fils, stock_quantity,
              is_published, is_archived, created_by, updated_by, created_at, updated_at
       FROM crm_products ORDER BY updated_at DESC LIMIT 500`,
    );
    return NextResponse.json({ products }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "CRM database is not ready" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return NextResponse.json({ error: "invalid request origin" }, { status: 403 });
  }
  const session = await getCrmSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!mfaSatisfied(session)) return NextResponse.json({ error: "additional verification required" }, { status: 403 });
  if (!canManageProducts(session.role)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return NextResponse.json({ error: "application/json is required" }, { status: 415 });
  }
  let body: unknown;
  try {
    const raw = await readBoundedText(request, 16 * 1024);
    if (raw === null) return NextResponse.json({ error: "request too large" }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid request" }, { status: 400 });
  }
  const product = parseProduct(body);
  if (!product) return NextResponse.json({ error: "invalid product details" }, { status: 400 });
  const db = getCrmDb();
  if (!db) return NextResponse.json({ error: "CRM database is not configured" }, { status: 503 });

  try {
    const rows = await db.query(
      `WITH created AS (
         INSERT INTO crm_products
           (sku, name, category, unit, description, price_fils, stock_quantity, is_published, is_archived, created_by, updated_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $10)
         RETURNING *
       ), audit AS (
         INSERT INTO crm_audit_log (actor_email, action, entity_type, entity_id, changed_fields)
         SELECT $10, 'product.created', 'product', id, ARRAY['sku','name','category','unit','description','price_fils','stock_quantity','is_published']
         FROM created
       ) SELECT * FROM created`,
      [product.sku, product.name, product.category, product.unit, product.description, product.priceFils, product.stockQuantity, product.isPublished, product.isArchived, session.email],
    );
    return NextResponse.json({ product: rows[0] }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if ((error as { code?: string }).code === "23505") {
      return NextResponse.json({ error: "that SKU is already in use" }, { status: 409 });
    }
    console.error("CRM product create failed");
    return NextResponse.json({ error: "could not save product" }, { status: 503 });
  }
}
