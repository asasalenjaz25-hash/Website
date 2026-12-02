import { NextResponse } from "next/server";
import { canManageTeam, getCrmSession, mfaSatisfied } from "@/lib/crm-auth";
import { getCrmDb } from "@/lib/crm-db";
export const runtime = "nodejs";
export async function GET() {
  const session = await getCrmSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!mfaSatisfied(session)) return NextResponse.json({ error: "additional verification required" }, { status: 403 });
  if (!canManageTeam(session.role)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const db = getCrmDb();
  if (!db) return NextResponse.json({ error: "database unavailable" }, { status: 503 });
  try {
    const users = await db.query("SELECT auth_user_id,email,full_name,role,status,created_at FROM crm_users ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'active' THEN 1 ELSE 2 END,created_at");
    return NextResponse.json({ users }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "could not load team" }, { status: 503 });
  }
}
