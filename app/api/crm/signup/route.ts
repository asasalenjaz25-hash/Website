import { NextResponse } from "next/server";
import { getCrmDb } from "@/lib/crm-db";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { readBoundedText } from "@/lib/read-bounded-text";
export const runtime = "nodejs";
export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ error: "invalid request origin" }, { status: 403 });
  if (!request.headers.get("content-type")?.includes("application/json")) return NextResponse.json({ error: "application/json is required" }, { status: 415 });
  let body: unknown;
  try { const raw = await readBoundedText(request, 8 * 1024); if (raw === null) return NextResponse.json({ error: "request too large" }, { status: 413 }); body = JSON.parse(raw); }
  catch { return NextResponse.json({ error: "invalid request" }, { status: 400 }); }
  const v = body && typeof body === "object" && !Array.isArray(body) ? body as Record<string, unknown> : {};
  const name = typeof v.name === "string" ? v.name.trim().replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 120) : "";
  const email = typeof v.email === "string" ? v.email.trim().toLowerCase().slice(0, 254) : "";
  const password = typeof v.password === "string" ? v.password : "";
  const captchaToken = typeof v.captchaToken === "string" ? v.captchaToken.slice(0, 4096) : undefined;
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 14 || password.length > 128) return NextResponse.json({ error: "Enter a name, valid email and password of at least 14 characters." }, { status: 400 });
  const db = getCrmDb();
  if (!db) return NextResponse.json({ error: "Account service is not configured" }, { status: 503 });
  try {
    const supabase = await createSupabaseServerClient();
    const publicOrigin = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name }, captchaToken, emailRedirectTo: `${publicOrigin}/api/crm/auth/callback?next=%2Fcrm` } });
    if (error) {
      if (error.code === "user_already_exists" || error.message.toLowerCase().includes("already registered")) return NextResponse.json({ ok: true, message: "If registration is available, check your email for a verification link." });
      console.error("CRM signup provider error", error.code);
      return NextResponse.json({ error: "Could not create the account. Check the details and try again." }, { status: 400 });
    }
    if (data.user) {
      const ownerEmail = process.env.CRM_BOOTSTRAP_OWNER_EMAIL?.trim().toLowerCase() ?? "";
      await db.query(
        `WITH created AS (INSERT INTO crm_users (auth_user_id,email,full_name,role,status)
         SELECT $1,$2,$3,
           CASE WHEN $4<>'' AND lower($2)=lower($4) AND NOT EXISTS(SELECT 1 FROM crm_users WHERE role='owner' AND status='active') THEN 'owner' ELSE 'viewer' END,
           CASE WHEN $4<>'' AND lower($2)=lower($4) AND NOT EXISTS(SELECT 1 FROM crm_users WHERE role='owner' AND status='active') THEN 'active' ELSE 'pending' END
         ON CONFLICT(auth_user_id) DO NOTHING RETURNING auth_user_id,email), audit AS (
           INSERT INTO crm_audit_log(actor_email,action,entity_type,entity_id,changed_fields)
           SELECT email,'user.registered','user',auth_user_id,ARRAY['role','status'] FROM created
         ) SELECT auth_user_id FROM created`,
        [data.user.id, email, name, ownerEmail],
      );
    }
    return NextResponse.json({ ok: true, message: "Check your email to verify your account. Access is enabled after verification and approval." }, { headers: { "Cache-Control": "no-store" } });
  } catch { console.error("CRM signup failed"); return NextResponse.json({ error: "Account service is temporarily unavailable" }, { status: 503 }); }
}
