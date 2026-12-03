import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { readBoundedText } from "@/lib/read-bounded-text";
import { safeAccountNext } from "@/lib/account-redirect";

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
  const name = typeof values.name === "string" ? values.name.trim().replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 120) : "";
  const email = typeof values.email === "string" ? values.email.trim().toLowerCase().slice(0, 254) : "";
  const password = typeof values.password === "string" ? values.password : "";
  const captchaToken = typeof values.captchaToken === "string" ? values.captchaToken.slice(0, 4096) : undefined;
  const next = safeAccountNext(values.next);

  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 14 || password.length > 128) {
    return json({ error: "Enter your name, a valid email and a password of at least 14 characters." }, 400);
  }
  if (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !captchaToken) return json({ error: "Complete the human verification challenge." }, 400);

  try {
    const supabase = await createSupabaseServerClient();
    const callback = new URL("/api/account/callback", new URL(request.url).origin);
    callback.searchParams.set("next", next);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name }, captchaToken, emailRedirectTo: callback.toString() },
    });

    // Keep registration responses indistinguishable for known and new emails.
    if (error) {
      if (error.code === "user_already_exists" || error.message.toLowerCase().includes("already registered")) {
        return json({ ok: true, verificationRequired: true, message: "If this address can be registered, we sent a verification link. Check your inbox." });
      }
      console.error("Customer signup provider error", error.code);
      return json({ error: "Could not create the account. Check the details and try again." }, 400);
    }

    if (data.user?.email_confirmed_at && data.session) return json({ ok: true, authenticated: true });
    return json({ ok: true, verificationRequired: true, message: "Check your email and verify your address before checkout." });
  } catch {
    return json({ error: "Account service is not configured or is temporarily unavailable." }, 503);
  }
}
