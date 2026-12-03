"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { TurnstileWidget } from "@/components/crm/TurnstileWidget";
import styles from "./AccountForm.module.css";

type Props = { mode: "signup" | "login"; next: string; configured: boolean; siteKey: string; initialError?: string };

export default function AccountForm({ mode, next, configured, siteKey, initialError = "" }: Props) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaReset, setCaptchaReset] = useState(0);
  const [error, setError] = useState(initialError);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const signingUp = mode === "signup";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (signingUp && password !== confirm) { setError("Passwords do not match."); return; }
    if (siteKey && !captchaToken) { setError("Complete the human verification challenge."); return; }

    setBusy(true);
    try {
      const response = await fetch(`/api/account/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, captchaToken, next }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not complete request.");
      if (result.authenticated || (!signingUp && result.ok)) {
        router.replace(next);
        router.refresh();
        return;
      }
      setNotice(result.message || "Check your email for a verification link before checkout.");
      setPassword("");
      setConfirm("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not complete request.");
    } finally {
      setBusy(false);
      setCaptchaToken("");
      if (siteKey) setCaptchaReset((value) => value + 1);
    }
  }

  return (
    <section className={styles.card} aria-labelledby="account-title">
      <div className={styles.brand}>
        <span className={styles.mark} aria-hidden="true">A</span>
        <span><strong>ASAS ALENJAZ</strong><small>SHOP ACCOUNT</small></span>
      </div>
      <p className={styles.eyebrow}>{signingUp ? "CUSTOMER REGISTRATION" : "CUSTOMER SIGN IN"}</p>
      <h1 id="account-title">{signingUp ? "Create your account" : "Welcome back"}</h1>
      <p className={styles.intro}>{signingUp ? "Create a verified account to continue to secure checkout and track your order." : "Sign in with the verified email address used for your ASAS Alenjaz orders."}</p>

      {!configured ? (
        <div className={styles.setupNotice} role="status">
          <strong>Account service is not configured</strong>
          <span>Supabase Auth must be connected in the Vercel environment before customers can create accounts.</span>
        </div>
      ) : (
        <form className={styles.form} onSubmit={submit}>
          {signingUp && <label>Full name<input autoComplete="name" required minLength={2} maxLength={120} value={name} onChange={(event) => setName(event.target.value)} /></label>}
          <label>Email address<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label>Password<input type="password" autoComplete={signingUp ? "new-password" : "current-password"} required minLength={signingUp ? 14 : 1} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} /><small>{signingUp ? "Use at least 14 characters." : ""}</small></label>
          {signingUp && <label>Confirm password<input type="password" autoComplete="new-password" required minLength={14} maxLength={128} value={confirm} onChange={(event) => setConfirm(event.target.value)} /></label>}
          {siteKey && <TurnstileWidget key={`${mode}-${captchaReset}`} siteKey={siteKey} onToken={setCaptchaToken} />}
          {error && <p className={styles.error} role="alert">{error}</p>}
          {notice && <p className={styles.notice} role="status">{notice}</p>}
          <button className={styles.submit} type="submit" disabled={busy}>{busy ? "Please wait…" : signingUp ? "Create account and continue" : "Sign in and continue"}<span aria-hidden="true">→</span></button>
        </form>
      )}

      <p className={styles.switch}>
        {signingUp ? <>Already have an account? <Link href={`/account/login?next=${encodeURIComponent(next)}`}>Sign in</Link></> : <>New to ASAS Alenjaz? <Link href={`/account/signup?next=${encodeURIComponent(next)}`}>Create an account</Link></>}
      </p>
      <p className={styles.security}><span aria-hidden="true">●</span> Email verification protects your checkout account.</p>
    </section>
  );
}
