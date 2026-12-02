"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./Crm.module.css";
import { TurnstileWidget } from "./TurnstileWidget";
type Mode = "login" | "signup" | "recovery";

export function CrmLoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaReset, setCaptchaReset] = useState(0);
  const [mfaFactor, setMfaFactor] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setNotice("");
    if (mode === "signup" && password !== confirm) { setError("Passwords do not match."); return; }
    if (siteKey && !captchaToken) { setError("Complete the human verification challenge."); return; }
    setBusy(true);
    try {
      const path = mode === "login" ? "login" : mode === "signup" ? "signup" : "forgot-password";
      const response = await fetch(`/api/crm/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password, captchaToken }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not complete request");
      if (mode === "login" && result.mfaRequired && typeof result.factorId === "string") { setMfaFactor(result.factorId); setCaptchaToken(""); setCaptchaReset(n => n + 1); return; }
      if (mode === "login") { router.replace("/crm"); router.refresh(); }
      else setNotice(result.message || "Check your email for next steps.");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not complete request"); }
    finally { setBusy(false); setCaptchaToken(""); if (siteKey) setCaptchaReset(n => n + 1); }
  }
  async function verifyMfa(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const response = await fetch("/api/crm/mfa", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "verify", factorId: mfaFactor, code }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error || "Verification failed");
      router.replace("/crm"); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not verify code"); setCode(""); }
    finally { setBusy(false); }
  }
  async function cancelMfa() { await fetch("/api/crm/logout", { method: "POST" }); setMfaFactor(""); setCode(""); setError(""); }
  function switchMode(next: Mode) { setMode(next); setError(""); setNotice(""); setCaptchaToken(""); setCaptchaReset(n => n + 1); }
  const title = mfaFactor ? "Verify your identity." : mode === "login" ? "Welcome back." : mode === "signup" ? "Create your account." : "Reset your password.";
  return <main className={styles.loginPage}><section className={styles.loginCard}>
    <div className={styles.loginBrand}><span className={styles.brandMark}>A</span><span><b>ASAS</b><small>ALENJAZ · CRM</small></span></div>
    <p className={styles.eyebrow}>{mfaFactor ? "MULTI-FACTOR SIGN-IN" : "STAFF ACCESS"}</p><h1>{title}</h1>
    <p className={styles.loginIntro}>{mfaFactor ? "Enter the current code from your authenticator app to continue." : mode === "login" ? "Sign in to manage materials and project enquiries." : mode === "signup" ? "Register with your work email. A verified account needs staff approval before CRM access." : "We’ll send a secure recovery link if this address has an account."}</p>
    {!configured ? <div className={styles.setupNotice}><b>Account system not configured</b><span>Connect Supabase Auth, Turnstile and the CRM database before continuing.</span></div> : mfaFactor ? <form className={styles.loginForm} onSubmit={verifyMfa}><label>Authenticator code<input autoComplete="one-time-code" inputMode="numeric" required maxLength={8} value={code} onChange={e => setCode(e.target.value)} /></label>{error && <p className={styles.formError} role="alert">{error}</p>}<button disabled={busy || code.length < 6} className={styles.primaryButton}>{busy ? "Verifying…" : "Verify and continue"}<span>→</span></button><button type="button" className={styles.secondaryButton} onClick={cancelMfa}>Cancel sign-in</button></form> : <form className={styles.loginForm} onSubmit={submit}>
      {mode === "signup" && <label>Full name<input autoComplete="name" required minLength={2} maxLength={120} value={name} onChange={e => setName(e.target.value)} /></label>}
      <label>Work email<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
      {mode !== "recovery" && <label>Password<input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={14} maxLength={128} required value={password} onChange={e => setPassword(e.target.value)} /></label>}
      {mode === "signup" && <label>Confirm password<input type="password" autoComplete="new-password" minLength={14} maxLength={128} required value={confirm} onChange={e => setConfirm(e.target.value)} /></label>}
      {siteKey && <TurnstileWidget key={`${mode}-${captchaReset}`} siteKey={siteKey} onToken={setCaptchaToken} />}
      {error && <p className={styles.formError} role="alert">{error}</p>}{notice && <p className={styles.notice} role="status">{notice}</p>}
      <button disabled={busy} className={styles.primaryButton}>{busy ? "Please wait…" : mode === "login" ? "Sign in securely" : mode === "signup" ? "Create account" : "Send recovery link"}<span aria-hidden="true">→</span></button>
    </form>}
    {!mfaFactor && <div className={styles.authLinks}>{mode !== "login" && <button type="button" onClick={() => switchMode("login")}>Back to sign in</button>}{mode === "login" && <><button type="button" onClick={() => switchMode("recovery")}>Forgot password?</button><button type="button" onClick={() => switchMode("signup")}>Create staff account</button></>}</div>}
    <div className={styles.loginFoot}><span><i />Verified email · staff approval</span><span>Dubai · UAE</span></div>
  </section><aside className={styles.loginAside}><div className={styles.asideGrid} /><div className={styles.asideContent}><span>PROJECTS · MATERIALS · PEOPLE</span><p>Keep every detail<br />moving forward.</p><small>ASAS ALENJAZ<br />FIT-OUT & MEP CONTRACTING</small></div><div className={styles.asideNumber}>01 / 03</div></aside></main>;
}
