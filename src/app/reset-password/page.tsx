"use client";

import { useState } from "react";
import Link from "next/link";
import { isStrongPassword } from "@/lib/validation";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const token = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("token");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) { setMessage("Reset link is invalid or expired."); return; }
    if (!isStrongPassword(password)) { setMessage("Password must be 8+ characters and include a letter, a number, and a symbol."); return; }
    setBusy(true);
    const response = await fetch("/api/auth/password-reset/complete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, password }) });
    const result = await response.json();
    setMessage(response.ok ? "Password updated. You can now sign in." : result.error ?? "Password could not be updated.");
    setBusy(false);
  }

  return (
    <main className="auth-page">
      <Link className="auth-logo" href="/"><span className="brand-mark" />Creators.app</Link>
      <div className="auth-backdrop" />
      <section className="auth-card">
        <h1>Reset your password</h1>
        <p className="auth-sub">Use 8+ characters with a mix of letters, numbers & symbols.</p>
        {!token && <p className="form-notice notice-error">Reset link is invalid or expired.</p>}
        <form onSubmit={submit}>
          <label>New password<input type="password" minLength={8} maxLength={128} required value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" /></label>
          <button className="button-dark button-wide" disabled={busy}>{busy ? "Saving…" : "Save password"}</button>
        </form>
        {message && <p role="status" className="form-notice">{message}</p>}
      </section>
    </main>
  );
}
