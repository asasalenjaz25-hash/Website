import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCrmSession, requiresMfa } from "@/lib/crm-auth";
import { readBoundedText } from "@/lib/read-bounded-text";
export const runtime = "nodejs";
const noStore = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };

export async function GET() {
  const session = await getCrmSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: noStore });
  if (!requiresMfa(session.role)) return NextResponse.json({ error: "MFA setup is for owner and administrator accounts." }, { status: 403, headers: noStore });
  try {
    const supabase = await createSupabaseServerClient();
    const [{ data: assurance }, { data: factors }] = await Promise.all([supabase.auth.mfa.getAuthenticatorAssuranceLevel(), supabase.auth.mfa.listFactors()]);
    return NextResponse.json({ aal: assurance?.currentLevel ?? "aal1", totp: factors?.totp?.map(f => ({ id: f.id, status: f.status, friendlyName: f.friendly_name })) ?? [] }, { headers: noStore });
  } catch { return NextResponse.json({ error: "Could not load multi-factor status" }, { status: 503, headers: noStore }); }
}

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ error: "invalid request origin" }, { status: 403, headers: noStore });
  if (!request.headers.get("content-type")?.includes("application/json")) return NextResponse.json({ error: "application/json is required" }, { status: 415, headers: noStore });
  const session = await getCrmSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: noStore });
  if (!requiresMfa(session.role)) return NextResponse.json({ error: "MFA setup is for owner and administrator accounts." }, { status: 403, headers: noStore });
  let body: unknown;
  try { const raw = await readBoundedText(request, 4 * 1024); if (!raw) return NextResponse.json({ error: "invalid request" }, { status: 400, headers: noStore }); body = JSON.parse(raw); }
  catch { return NextResponse.json({ error: "invalid request" }, { status: 400, headers: noStore }); }
  const v = body && typeof body === "object" && !Array.isArray(body) ? body as Record<string, unknown> : {};
  try {
    const supabase = await createSupabaseServerClient();
    if (v.action === "enroll") {
      const { data: existing } = await supabase.auth.mfa.listFactors();
      if (existing?.totp?.some(f => f.status === "verified")) return NextResponse.json({ error: "A verified authenticator is already enabled." }, { status: 409, headers: noStore });
      const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: "Asas Alenjaz CRM" });
      if (error || !data?.totp) return NextResponse.json({ error: "Could not start authenticator setup." }, { status: 400, headers: noStore });
      return NextResponse.json({ factorId: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret }, { headers: noStore });
    }
    if (v.action === "verify") {
      const factorId = typeof v.factorId === "string" ? v.factorId : "";
      const code = typeof v.code === "string" ? v.code.replace(/\s/g, "") : "";
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(factorId) || !/^[0-9]{6,8}$/.test(code)) return NextResponse.json({ error: "Enter the current one-time code from your authenticator." }, { status: 400, headers: noStore });
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId });
      if (challengeError || !challenge?.id) return NextResponse.json({ error: "Could not start code verification." }, { status: 400, headers: noStore });
      const { error } = await supabase.auth.mfa.verify({ factorId, challengeId: challenge.id, code });
      if (error) return NextResponse.json({ error: "That code is invalid or expired. Try the current code." }, { status: 400, headers: noStore });
      return NextResponse.json({ ok: true }, { headers: noStore });
    }
    return NextResponse.json({ error: "invalid action" }, { status: 400, headers: noStore });
  } catch { return NextResponse.json({ error: "MFA service is temporarily unavailable" }, { status: 503, headers: noStore }); }
}
