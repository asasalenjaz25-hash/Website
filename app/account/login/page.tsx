import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PageShell from "@/components/PageShell";
import AccountForm from "@/components/account/AccountForm";
import styles from "@/components/account/AccountForm.module.css";
import { accountAuthConfigured, safeAccountNext } from "@/lib/account-redirect";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Sign in to your shop account · ASAS Alenjaz", robots: { index: false, follow: false } };

export default async function AccountLoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const next = safeAccountNext(params.next);
  let verified = false;
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    verified = Boolean(user?.email_confirmed_at);
  } catch { /* Show setup state when Supabase keys have not been added. */ }
  if (verified) redirect(next);

  const authError = params.error === "auth_link";
  return <PageShell><section className={styles.wrap}><div className="container"><AccountForm mode="login" next={next} configured={accountAuthConfigured()} siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""} initialError={authError ? "That verification link has expired or was already used. Sign in or request a new email." : ""} /></div></section></PageShell>;
}
