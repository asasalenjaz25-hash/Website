import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const rawNext = requestUrl.searchParams.get("next") || "/checkout";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/checkout";
  const supabase = await createSupabaseServerClient();

  if (!supabase || !code) {
    return NextResponse.redirect(new URL("/account/login?error=auth_callback", requestUrl.origin));
  }
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL("/account/login?error=auth_callback", requestUrl.origin));
  return NextResponse.redirect(new URL(next, requestUrl.origin), {
    headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}
