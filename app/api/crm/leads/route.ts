import { NextResponse } from "next/server";
import { getCrmSession, canReadLeads, mfaSatisfied } from "@/lib/crm-auth";
import { getCrmDb } from "@/lib/crm-db";

export const runtime = "nodejs";

export async function GET() {
  const session = await getCrmSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  if (!mfaSatisfied(session)) return NextResponse.json({ error: "additional verification required" }, { status: 403 });
  if (!canReadLeads(session.role)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const db = getCrmDb();
  if (!db) return NextResponse.json({ error: "CRM database is not configured" }, { status: 503 });
  try {
    const leads = await db.query(
      `SELECT id, name, phone, email, service_slug, location, message, status, source, created_at, updated_at
       FROM crm_leads ORDER BY created_at DESC LIMIT 500`,
    );
    return NextResponse.json({ leads }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "CRM database is not ready" }, { status: 503 });
  }
}
