"use client";

import { createBrowserClient } from "@supabase/ssr";

// Client components can query public data with the project's publishable key.
// Account operations use the server routes that own the HTTP-only session.
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase is not configured");

  return createBrowserClient(url, key, {
    auth: { autoRefreshToken: false, detectSessionInUrl: false },
    cookieOptions: { name: "asas-public-client" },
  });
}
