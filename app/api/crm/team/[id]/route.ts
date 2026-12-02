import { NextResponse } from "next/server";
import { canManageTeam, getCrmSession, mfaSatisfied, type CrmRole } from "@/lib/crm-auth";
import { getCrmDb } from "@/lib/crm-db";
import { readBoundedText } from "@/lib/read-bounded-text";
export const runtime = "nodejs";
const roles: CrmRole[] = ["owner", "admin", "sales", "catalog_manager", "viewer"];
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ error: "invalid request origin" }, { status: 403 });
  const actor = await getCrmSession();
  if (!actor) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!mfaSatisfied(actor)) return NextResponse.json({ error: "additional verification required" }, { status: 403 });
  if (!canManageTeam(actor.role)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) return NextResponse.json({ error: "invalid user id" }, { status: 400 });
  let body: unknown;
  try { const raw = await readBoundedText(request, 4096); if (!raw) return NextResponse.json({ error: "invalid request" }, { status: 400 }); body = JSON.parse(raw); }
  catch { return NextResponse.json({ error: "invalid request" }, { status: 400 }); }
  const value = body && typeof body === "object" && !Array.isArray(body) ? body as Record<string, unknown> : {};
  const role = value.role, status = value.status;
  if (!roles.includes(role as CrmRole) || !(status === "active" || status === "disabled")) return NextResponse.json({ error: "invalid role or status" }, { status: 400 });
  if (actor.role !== "owner" && (role === "owner" || role === "admin")) return NextResponse.json({ error: "only the owner can assign owner or administrator access" }, { status: 403 });
  if (actor.id === id && (status === "disabled" || role !== "owner")) return NextResponse.json({ error: "you cannot remove your own owner access" }, { status: 400 });
  const db = getCrmDb();
  if (!db) return NextResponse.json({ error: "database unavailable" }, { status: 503 });
  try {
    const rows = await db.query(
      `WITH updated AS (
         UPDATE crm_users SET role=$2,status=$3,updated_at=now() WHERE auth_user_id=$1
           AND NOT (role='owner' AND status='active' AND $3='disabled' AND (SELECT count(*) FROM crm_users WHERE role='owner' AND status='active')=1)
         RETURNING auth_user_id
       ), audit AS (
         INSERT INTO crm_audit_log(actor_email,action,entity_type,entity_id,changed_fields)
         SELECT $4,'user.access_changed','user',auth_user_id,ARRAY['role','status'] FROM updated
       ) SELECT auth_user_id FROM updated`,
      [id, role, status, actor.email],
    );
    if (!rows[0]) return NextResponse.json({ error: "user not found, or this is the last active owner" }, { status: 409 });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "could not update access" }, { status: 409 }); }
}
