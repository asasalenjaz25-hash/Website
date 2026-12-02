import { NextResponse } from "next/server";
import { getCrmSession, canManageProducts, mfaSatisfied } from "@/lib/crm-auth";
import { getCrmDb } from "@/lib/crm-db";
import { parseProduct } from "@/lib/crm-validation";
import { readBoundedText } from "@/lib/read-bounded-text";

export const runtime = "nodejs";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return NextResponse.json({ error: "invalid request origin" }, { status: 403 });
  }
  const session = await getCrmSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!mfaSatisfied(session)) return NextResponse.json({ error: "additional verification required" }, { status: 403 });
  if (!canManageProducts(session.role)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return NextResponse.json({ error: "invalid product id" }, { status: 400 });
  }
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
      `WITH updated AS (
         UPDATE crm_products SET
           sku = $2, name = $3, category = $4, unit = $5, description = $6,
           price_fils = $7, stock_quantity = $8, is_published = $9, is_archived = $10,
           updated_by = $11, updated_at = now()
         WHERE id = $1
         RETURNING *
       ), audit AS (
         INSERT INTO crm_audit_log (actor_email, action, entity_type, entity_id, changed_fields)
         SELECT $11, 'product.updated', 'product', id,
                ARRAY['sku','name','category','unit','description','price_fils','stock_quantity','is_published','is_archived']
         FROM updated
       ) SELECT * FROM updated`,
      [id, product.sku, product.name, product.category, product.unit, product.description, product.priceFils, product.stockQuantity, product.isPublished, product.isArchived, session.email],
    );
    if (!rows[0]) return NextResponse.json({ error: "product not found" }, { status: 404 });
    return NextResponse.json({ product: rows[0] }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if ((error as { code?: string }).code === "23505") {
      return NextResponse.json({ error: "that SKU is already in use" }, { status: 409 });
    }
    console.error("CRM product update failed");
    return NextResponse.json({ error: "could not update product" }, { status: 503 });
  }
}
