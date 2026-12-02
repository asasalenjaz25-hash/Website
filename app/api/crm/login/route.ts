import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCrmDb } from "@/lib/crm-db";
import { readBoundedText } from "@/lib/read-bounded-text";
export const runtime = "nodejs";
export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ error: "invalid request origin" }, { status: 403 });
  if (!request.headers.get("content-type")?.includes("application/json")) return NextResponse.json({ error: "application/json is required" }, { status: 415 });
  let body: unknown;
  try { const raw = await readBoundedText(request, 8 * 1024); if (raw === null) return NextResponse.json({ error: "request too large" }, { status: 413 }); body = JSON.parse(raw); }
  catch { return NextResponse.json({ error: "invalid request" }, { status: 400 }); }
  const v = body && typeof body === "object" && !Array.isArray(body) ? body as Record<string, unknown> : {};
  const email = typeof v.email === "string" ? v.email.trim().toLowerCase().slice(0, 254) : "";
  const password = typeof v.password === "string" ? v.password.slice(0, 1024) : "";
  const captchaToken = typeof v.captchaToken === "string" ? v.captchaToken.slice(0, 4096) : undefined;
  if (!email || !password) return NextResponse.json({ error: "invalid email or password" }, { status: 400 });
  if (!getCrmDb()) return NextResponse.json({ error: "Authentication service is unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken } });
    if (error || !data.user?.email) return NextResponse.json({ error: "Email or password is incorrect, or the email is not verified." }, { status: 401, headers: { "Cache-Control": "no-store" } });
    const db = getCrmDb();
    const profile = db ? await db.query<{ status: string; role: string }>("SELECT status,role FROM crm_users WHERE auth_user_id=$1 LIMIT 1", [data.user.id]) : [];
    if (profile[0]?.status !== "active") {
      await supabase.auth.signOut({ scope: "local" });
      return NextResponse.json({ error: profile[0]?.status === "disabled" ? "This account is disabled. Contact the workspace owner." : "Email verified. Your workspace access is awaiting staff approval." }, { status: 403, headers: { "Cache-Control": "no-store" } });
    }
    if (profile[0]?.role === "owner" || profile[0]?.role === "admin") {
      const { data: assurance } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (assurance?.currentLevel !== "aal2") {
        const { data: factors } = await supabase.auth.mfa.listFactors();
        const factor = factors?.totp?.find(item => item.status === "verified");
        if (factor) return NextResponse.json({ mfaRequired: true, factorId: factor.id }, { headers: { "Cache-Control": "no-store" } });
      }
    }
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "Authentication service is unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } }); }
}
