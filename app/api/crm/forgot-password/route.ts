import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { readBoundedText } from "@/lib/read-bounded-text";
export const runtime = "nodejs";
export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ error: "invalid request origin" }, { status: 403 });
  if (!request.headers.get("content-type")?.includes("application/json")) return NextResponse.json({ error: "application/json is required" }, { status: 415 });
  let body: unknown;
  try { const raw = await readBoundedText(request, 4 * 1024); if (!raw) return NextResponse.json({ error: "invalid request" }, { status: 400 }); body = JSON.parse(raw); }
  catch { return NextResponse.json({ error: "invalid request" }, { status: 400 }); }
  const email = body && typeof body === "object" && !Array.isArray(body) && typeof (body as Record<string, unknown>).email === "string" ? String((body as Record<string, string>).email).trim().toLowerCase().slice(0, 254) : "";
  const captchaToken = body && typeof body === "object" && !Array.isArray(body) && typeof (body as Record<string, unknown>).captchaToken === "string" ? String((body as Record<string, string>).captchaToken).slice(0, 4096) : undefined;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  try {
    const supabase = await createSupabaseServerClient();
    const publicOrigin = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
    const { error } = await supabase.auth.resetPasswordForEmail(email, { captchaToken, redirectTo: `${publicOrigin}/api/crm/auth/callback?next=%2Fcrm%2Freset-password` });
    if (error) console.error("CRM recovery request failed");
    return NextResponse.json({ ok: true, message: "If the address has an account, password recovery instructions will be sent." }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "Recovery service is temporarily unavailable" }, { status: 503 }); }
}
