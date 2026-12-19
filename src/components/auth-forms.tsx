"use client";

import { useState } from "react";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";

type Mode = "signup" | "login" | "verify" | "profile" | "reset";
type Notice = { tone: "success" | "error" | "info"; text: string } | null;
type Payload = Record<string, string>;

export default function AuthForms({ mode, busy, notice, onNotice, onNavigate, onAuthenticate, onSaveProfile }: {
  mode: Mode;
  busy: boolean;
  notice: Notice;
  onNotice: (notice: Notice) => void;
  onNavigate: (screen: "signup" | "login" | "verify" | "reset" | "dashboard") => void;
  onAuthenticate: (action: "register" | "login" | "verify", payload: Payload) => Promise<void>;
  onSaveProfile: (payload: { firstName: string; lastName: string; username: string; bio?: string; timezone: string }) => Promise<void>;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");

  async function submit() {
    if (mode === "signup") await onAuthenticate("register", { email, password });
    if (mode === "login") await onAuthenticate("login", { email, password });
    if (mode === "verify") await onAuthenticate("verify", { email, code });
    if (mode === "profile") await onSaveProfile({ firstName, lastName, username, bio, timezone: "Asia/Kolkata" });
    if (mode === "reset") {
      const response = await fetch("/api/auth/password-reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const result = await response.json();
      onNotice({ tone: response.ok ? "success" : "error", text: result.message ?? result.error ?? "Reset request could not be completed." });
    }
  }

  async function resendVerificationCode() {
    try {
      const response = await fetch("/api/auth/verify/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const result = await response.json();
      onNotice({ tone: response.ok ? "info" : "error", text: result.message ?? result.error ?? "Code could not be sent." });
    } catch {
      onNotice({ tone: "error", text: "Could not reach the account service." });
    }
  }

  const title = mode === "signup" ? "Welcome to Creators.app" : mode === "login" ? "Welcome back" : mode === "verify" ? "Enter verification code" : mode === "profile" ? "Complete your profile" : "Reset your password";

  return (
    <main className="auth-page">
      <a className="auth-logo" href="#" onClick={(event) => { event.preventDefault(); onNavigate("dashboard"); }}><span className="brand-mark" />Creators.app</a>
      <div className="auth-backdrop" />
      <section className={"auth-card " + (mode === "profile" ? "auth-profile" : "")} aria-labelledby="auth-title">
        <button className="auth-back" aria-label="Back" onClick={() => onNavigate(mode === "profile" ? "dashboard" : mode === "login" ? "signup" : "dashboard")}><ArrowLeft size={18} /></button>
        <h1 id="auth-title">{title}</h1>
        {mode === "profile" ? (
          <>
            <p className="auth-sub">Tell us a little about yourself.</p>
            <label className="photo-picker">◉<span>Upload a profile photo</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              if (file && (file.size > 5 * 1024 * 1024 || !["image/png", "image/jpeg", "image/webp"].includes(file.type))) onNotice({ tone: "error", text: "Choose a JPG, PNG, or WebP image under 5 MB." });
              else if (file) onNotice({ tone: "info", text: "Photo preview is local only. Connect object storage to save a profile image." });
            }} /></label>
            <div className="field-grid">
              <label>First name<input autoComplete="given-name" value={firstName} onChange={(event) => setFirstName(event.target.value)} /></label>
              <label>Last name<input autoComplete="family-name" value={lastName} onChange={(event) => setLastName(event.target.value)} /></label>
            </div>
            <label>Username<input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="yourname" autoComplete="username" /><small>3–30 letters, numbers, or underscores.</small></label>
            <label>About you<textarea maxLength={500} value={bio} onChange={(event) => setBio(event.target.value)} /></label>
          </>
        ) : mode === "verify" ? (
          <>
            <p className="auth-sub">Enter the six-digit code sent to your email.</p>
            <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" /></label>
            <label>Verification code<input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" /></label>
            <button className="text-link" disabled={busy} onClick={async () => {
              const response = await fetch("/api/auth/verify/resend", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
              const result = await response.json();
              onNotice({ tone: response.ok ? "info" : "error", text: result.message ?? result.error });
            }}>Resend code</button>
          </>
        ) : (
          <>
            <p className="auth-sub">{mode === "reset" ? "Enter your email and we’ll send a reset link." : "Your home for calls with fans and brands."}</p>
            <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required /></label>
            {mode !== "reset" && <label>Password<div className="password-field"><input type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={12} required placeholder="12 characters or more" /><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>{mode === "login" && <button type="button" className="text-link forgot-link" onClick={() => onNavigate("reset")}>Forgot password?</button>}</label>}
          </>
        )}
        {notice && <p role={notice.tone === "error" ? "alert" : "status"} className={"form-notice notice-" + notice.tone}>{notice.text}</p>}
        <button className="button-dark button-wide" disabled={busy} onClick={() => void submit()}>{busy ? "Please wait…" : mode === "login" ? "Log in" : mode === "profile" ? "Continue" : mode === "verify" ? "Verify" : mode === "reset" ? "Send reset link" : "Continue with email"}</button>
        {mode === "signup" && <>
          <div className="auth-divider"><span>or continue with</span></div>
          <button className="button-outline button-wide" disabled>Continue with Google <small>Not configured</small></button>
          <button className="button-outline button-wide" disabled>Continue with Apple <small>Not configured</small></button>
          <p className="legal-note">By continuing, you agree to our Terms and Privacy Policy.</p>
        </>}
        {mode === "login" && <>
          <button type="button" className="text-link" onClick={() => void resendVerificationCode()}>Resend email verification code</button>
          <button type="button" className="text-link" onClick={() => onNavigate("verify")}>Enter verification code</button>
          <p className="switch-note">New to Creators.app? <button className="text-link" onClick={() => onNavigate("signup")}>Create account</button></p>
        </>}
        {mode === "signup" && <p className="switch-note">Already have an account? <button className="text-link" onClick={() => onNavigate("login")}>Log in</button></p>}
      </section>
    </main>
  );
}
