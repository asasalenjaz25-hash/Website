"use client";

import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import styles from "./AuthForm.module.css";

export default function AuthForm({ next = "/checkout", setupNeeded = false, initialError = false }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(setupNeeded ? "Add the Supabase URL and publishable key in .env.local, then restart the site." : initialError ? "Sign-in could not be completed. Please try again." : "");
  const [error, setError] = useState(false);
  const ready = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

  async function submit(event) {
    event.preventDefault();
    setMessage("");
    setError(false);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setMessage("Supabase is not configured yet. Add its URL and publishable key to .env.local."); setError(true); return; }
    setBusy(true);
    try {
      if (mode === "signup") {
        const callback = new URL("/auth/callback", window.location.origin);
        callback.searchParams.set("next", next);
        const { data, error: authError } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: callback.toString() } });
        if (authError) throw authError;
        if (data.session) window.location.assign(next);
        else setMessage("Check your email to confirm your account, then return here to sign in.");
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        window.location.assign(next);
      }
    } catch (authError) {
      setMessage(authError?.message || "Could not sign in. Please try again.");
      setError(true);
    } finally { setBusy(false); }
  }

  async function google() {
    setMessage(""); setError(false);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setMessage("Supabase is not configured yet. Add its URL and publishable key to .env.local."); setError(true); return; }
    setBusy(true);
    try {
      const callback = new URL("/auth/callback", window.location.origin);
      callback.searchParams.set("next", next);
      const { error: authError } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: callback.toString() } });
      if (authError) throw authError;
    } catch (authError) {
      setMessage(authError?.message || "Google sign-in could not be started."); setError(true); setBusy(false);
    }
  }

  return (
    <section className={styles.wrap} aria-labelledby="account-title">
      <h1 id="account-title" className={styles.title}>{mode === "login" ? "Sign in before checkout" : "Create your shop account"}</h1>
      <p className={styles.intro}>Sign in to continue securely to your order and Stripe payment.</p>
      <button type="button" className={`${styles.google} ${(!ready || busy) ? styles.disabled : ""}`} onClick={google} disabled={!ready || busy}>
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.6c3.9-3.6 6.1-8.8 6.1-14.9Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5c-1.8 1.2-4 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.2A20 20 0 0 0 24 44Z"/><path fill="#4285F4" d="M12.6 27.7a12 12 0 0 1 0-7.4v-5.2H5.8a20 20 0 0 0 0 17.8l6.8-5.2Z"/><path fill="#EA4335" d="M24 11.9c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.9 29.5 4 24 4A20 20 0 0 0 5.8 15.1l6.8 5.2c1.6-4.8 6.1-8.4 11.4-8.4Z"/></svg>
        Continue with Google
      </button>
      <div className={styles.divider}>or use email</div>
      <form onSubmit={submit}>
        <label className={styles.field}>Email<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label className={styles.field}>Password<input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        <button type="submit" className={`${styles.button} ${(!ready || busy) ? styles.disabled : ""}`} disabled={!ready || busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button>
      </form>
      {message && <p className={`${styles.message} ${error ? styles.error : ""}`} role={error ? "alert" : "status"}>{message}</p>}
      <button className={styles.switch} type="button" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMessage(""); setError(false); }}>
        {mode === "login" ? "New here? Create an account" : "Already have an account? Sign in"}
      </button>
    </section>
  );
}
