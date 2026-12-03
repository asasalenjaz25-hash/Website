import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { safeAccountNext } from "@/lib/account-redirect";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = safeAccountNext(url.searchParams.get("next"));
  const code = url.searchParams.get("code");
  if (code) {
    try {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      const { data } = await supabase.auth.getUser();
      if (!error && data.user?.email_confirmed_at) {
        return NextResponse.redirect(new URL(next, url.origin), { headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
      }
      await supabase.auth.signOut({ scope: "local" });
    } catch { /* Return to a safe in-app page below. */ }
  }
  const failure = new URL("/account/login", url.origin);
  failure.searchParams.set("next", next);
  failure.searchParams.set("error", "auth_link");
  return NextResponse.redirect(failure, { headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
}
