import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { readBoundedText } from "@/lib/read-bounded-text";

export const runtime = "nodejs";

const json = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "Invalid request origin." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) return json({ error: "JSON is required." }, 415);

  let body: unknown;
  try {
    const raw = await readBoundedText(request, 8 * 1024);
    if (raw === null) return json({ error: "Request is too large." }, 413);
    body = JSON.parse(raw);
  } catch { return json({ error: "Invalid request." }, 400); }

  const values = body && typeof body === "object" && !Array.isArray(body) ? body as Record<string, unknown> : {};
  const email = typeof values.email === "string" ? values.email.trim().toLowerCase().slice(0, 254) : "";
  const password = typeof values.password === "string" ? values.password.slice(0, 128) : "";
  const captchaToken = typeof values.captchaToken === "string" ? values.captchaToken.slice(0, 4096) : undefined;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) return json({ error: "Email or password is incorrect, or the email is not verified." }, 400);
  if (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !captchaToken) return json({ error: "Complete the human verification challenge." }, 400);

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken } });
    if (error || !data.user?.email || !data.user.email_confirmed_at) {
      await supabase.auth.signOut({ scope: "local" });
      return json({ error: "Email or password is incorrect, or the email is not verified." }, 401);
    }
    return json({ ok: true });
  } catch {
    return json({ error: "Account service is not configured or is temporarily unavailable." }, 503);
  }
}
