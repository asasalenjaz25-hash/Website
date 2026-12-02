import { NextResponse } from "next/server";
import { getCrmSession, canManageLeads, mfaSatisfied } from "@/lib/crm-auth";
import { getCrmDb } from "@/lib/crm-db";
import { isLeadStatus } from "@/lib/crm-validation";
import { readBoundedText } from "@/lib/read-bounded-text";

export const runtime = "nodejs";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return NextResponse.json({ error: "invalid request origin" }, { status: 403 });
  }
  const session = await getCrmSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!mfaSatisfied(session)) return NextResponse.json({ error: "additional verification required" }, { status: 403 });
  if (!canManageLeads(session.role)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return NextResponse.json({ error: "invalid lead id" }, { status: 400 });
  }
  let body: unknown;
  try {
    const raw = await readBoundedText(request, 4 * 1024);
    if (raw === null) return NextResponse.json({ error: "request too large" }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid request" }, { status: 400 });
  }
  const status = body && typeof body === "object" && !Array.isArray(body)
    ? (body as Record<string, unknown>).status
    : null;
  if (!isLeadStatus(status)) return NextResponse.json({ error: "invalid lead status" }, { status: 400 });
  const db = getCrmDb();
  if (!db) return NextResponse.json({ error: "CRM database is not configured" }, { status: 503 });

  try {
    const rows = await db.query(
      `WITH updated AS (
         UPDATE crm_leads SET status = $2, updated_at = now() WHERE id = $1 RETURNING id
       ), audit AS (
         INSERT INTO crm_audit_log (actor_email, action, entity_type, entity_id, changed_fields)
         SELECT $3, 'lead.status_changed', 'lead', id, ARRAY['status'] FROM updated
       ) SELECT id FROM updated`,
      [id, status, session.email],
    );
    if (!rows[0]) return NextResponse.json({ error: "lead not found" }, { status: 404 });
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    console.error("CRM lead update failed");
    return NextResponse.json({ error: "could not update lead" }, { status: 503 });
  }
}
