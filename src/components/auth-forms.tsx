"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { isStrongPassword, normalizeIndianPhone } from "@/lib/validation";

type Mode = "signup" | "login" | "verify" | "reset";
type Notice = { tone: "success" | "error" | "info"; text: string } | null;
type Step = "entry" | "password" | "create" | "verify" | "phone" | "phone-otp" | "reset" | "reset-sent";

export default function AuthForms({ mode, busy, notice, onNotice, onNavigate, onAuthenticated }: {
  mode: Mode;
  busy: boolean;
  notice: Notice;
  onNotice: (notice: Notice) => void;
  onNavigate: (screen: "signup" | "login" | "reset" | "landing" | "verify") => void;
  onAuthenticated: (user: unknown, next: "profile" | "dashboard" | "verify") => void;
}) {
  const [step, setStep] = useState<Step>(mode === "verify" ? "verify" : mode === "reset" ? "reset" : mode === "login" ? "entry" : "entry");
  const [usePhone, setUsePhone] = useState(false);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [providers, setProviders] = useState({ google: false, apple: false, sms: false });
  const [resendIn, setResendIn] = useState(30);
  const [localBusy, setLocalBusy] = useState(false);
  const working = busy || localBusy;
  const code = digits.join("");

  useEffect(() => {
    void fetch("/api/auth/providers").then((response) => response.json()).then(setProviders).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (step !== "phone-otp" && step !== "verify") return;
    setResendIn(30);
    const timer = window.setInterval(() => setResendIn((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [step]);

  const passwordHint = useMemo(() => "Use 8+ characters with a mix of letters, numbers & symbols.", []);

  async function post(url: string, body: unknown) {
    const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const result = await response.json();
    return { response, result };
  }

  async function continueEmail() {
    onNotice(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      onNotice({ tone: "error", text: "Please enter a valid email address." });
      return;
    }
    setLocalBusy(true);
    try {
      const { response, result } = await post("/api/auth/continue", { email });
      if (!response.ok) throw new Error(result.error ?? "Could not continue.");
      if (result.next === "password") setStep("password");
      else if (result.next === "verify") {
        setStep("verify");
        onNotice({ tone: "info", text: "This email still needs verification. Enter the code or request a new one." });
      } else setStep("create");
    } catch (error) {
      onNotice({ tone: "error", text: error instanceof Error ? error.message : "Could not continue." });
    } finally { setLocalBusy(false); }
  }

  async function submitPassword(kind: "login" | "register") {
    onNotice(null);
    if (kind === "register" && !isStrongPassword(password)) {
      onNotice({ tone: "error", text: "Password must be 8+ characters and include a letter, a number, and a symbol." });
      return;
    }
    setLocalBusy(true);
    try {
      const { response, result } = await post(kind === "login" ? "/api/auth/login" : "/api/auth/register", { email, password });
      if (result.needsVerification) {
        setStep("verify");
        onNotice({ tone: "info", text: result.error ?? "Verify your email to continue." });
        return;
      }
      if (!response.ok) throw new Error(result.error ?? "The request could not be completed.");
      if (kind === "register") {
        setStep("verify");
        onNotice({ tone: "info", text: "A six-digit verification code was sent to your email." });
      } else {
        onAuthenticated(result.user, result.user?.username ? "dashboard" : "profile");
      }
    } catch (error) {
      onNotice({ tone: "error", text: error instanceof Error ? error.message : "The request could not be completed." });
    } finally { setLocalBusy(false); }
  }

  async function verifyEmail() {
    setLocalBusy(true);
    try {
      const { response, result } = await post("/api/auth/verify", { email, code });
      if (!response.ok) throw new Error(result.error ?? "That code didn't match. Try again.");
      onAuthenticated(result.user, result.user?.username ? "dashboard" : "profile");
    } catch (error) {
      onNotice({ tone: "error", text: error instanceof Error ? error.message : "That code didn't match. Try again." });
    } finally { setLocalBusy(false); }
  }

  async function sendPhone() {
    onNotice(null);
    setLocalBusy(true);
    try {
      const { response, result } = await post("/api/auth/phone/start", { phone: normalizeIndianPhone(phone) });
      if (!response.ok) throw new Error(result.error ?? "The verification code could not be sent.");
      setStep("phone-otp");
    } catch (error) {
      onNotice({ tone: "error", text: error instanceof Error ? error.message : "The verification code could not be sent." });
    } finally { setLocalBusy(false); }
  }

  async function verifyPhone() {
    setLocalBusy(true);
    try {
      const { response, result } = await post("/api/auth/phone/verify", { phone: normalizeIndianPhone(phone), code });
      if (!response.ok) throw new Error(result.error ?? "That code didn't match. Try again.");
      onAuthenticated(result.user, result.user?.username ? "dashboard" : "profile");
    } catch (error) {
      onNotice({ tone: "error", text: error instanceof Error ? error.message : "That code didn't match. Try again." });
    } finally { setLocalBusy(false); }
  }

  async function sendReset() {
    setLocalBusy(true);
    try {
      const { response, result } = await post("/api/auth/password-reset", { email });
      if (!response.ok) throw new Error(result.error ?? "Password reset delivery is not configured.");
      setStep("reset-sent");
    } catch (error) {
      onNotice({ tone: "error", text: error instanceof Error ? error.message : "Password reset could not be sent." });
    } finally { setLocalBusy(false); }
  }

  function updateDigit(index: number, value: string) {
    const next = value.replace(/\D/g, "").slice(-1);
    setDigits((current) => current.map((digit, digitIndex) => digitIndex === index ? next : digit));
    if (next) {
      const sibling = document.getElementById("otp-" + (index + 1));
      sibling?.focus();
    }
  }

  const title = step === "password" ? "Enter your password" : step === "create" ? "Create a password" : step === "verify" || step === "phone-otp" ? "Enter verification code" : step === "reset" ? "Reset your password" : step === "reset-sent" ? "Check your inbox" : "Welcome to Creators.app";

  return (
    <main className="auth-page">
      <a className="auth-logo" href="#" onClick={(event) => { event.preventDefault(); onNavigate("landing"); }}><span className="brand-mark" />Creators.app</a>
      <div className="auth-backdrop" />
      <section className="auth-card" aria-labelledby="auth-title">
        {step !== "entry" && <button className="auth-back" aria-label="Back" onClick={() => { onNotice(null); setStep(usePhone ? "phone" : "entry"); }}><ArrowLeft size={18} /></button>}
        {step === "entry" || step === "phone" ? <div className="auth-logo-mark" aria-hidden="true" /> : null}
        <h1 id="auth-title">{title}</h1>
        {step === "entry" && <>
          <p className="auth-sub">Please sign in or sign up below.</p>
          <label>
            <span className="field-row"><span>Email</span><button type="button" className="text-link" onClick={() => { setUsePhone(true); setStep("phone"); }}>Use Mobile Number</button></span>
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@email.com" autoComplete="email" />
          </label>
        </>}
        {step === "phone" && <>
          <p className="auth-sub">Please sign in or sign up below.</p>
          <label>
            <span className="field-row"><span>Mobile number</span><button type="button" className="text-link" onClick={() => { setUsePhone(false); setStep("entry"); }}>Use Email</button></span>
            <input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+91 00000 00000" autoComplete="tel" />
          </label>
        </>}
        {(step === "password" || step === "create" || step === "reset" || step === "reset-sent") && (
          <div className="email-chip"><span>{email}</span><button type="button" className="text-link" onClick={() => setStep("entry")}>Edit</button></div>
        )}
        {step === "password" && <>
          <p className="auth-sub">Welcome back! Enter your password to continue.</p>
          <label>Enter your password
            <div className="password-field">
              <input type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" autoComplete="current-password" />
              <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
          </label>
          <button type="button" className="text-link" onClick={() => setStep("reset")}>Forgot password?</button>
        </>}
        {step === "create" && <>
          <p className="auth-sub">You&apos;re creating a new Creators.app account.</p>
          <label>Create a password
            <div className="password-field">
              <input type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Create a password" autoComplete="new-password" />
              <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
          </label>
          <p className="hint-text">{passwordHint}</p>
        </>}
        {(step === "verify" || step === "phone-otp") && <>
          <p className="auth-sub">{step === "verify" ? "We sent a 6-digit code to " + (email || "your email") + "." : "We sent a 6-digit code to " + normalizeIndianPhone(phone) + "."}</p>
          {step === "verify" && !email && <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>}
          <div className="otp-row">{digits.map((digit, index) => <input key={index} id={"otp-" + index} inputMode="numeric" maxLength={1} value={digit} aria-label={"Digit " + (index + 1)} onChange={(event) => updateDigit(index, event.target.value)} />)}</div>
          <p className="hint-text">Didn&apos;t get a code? {resendIn > 0 ? "Resend in 00:" + String(resendIn).padStart(2, "0") : <button type="button" className="text-link" onClick={async () => {
            const { response, result } = await post(step === "verify" ? "/api/auth/verify/resend" : "/api/auth/phone/start", step === "verify" ? { email } : { phone: normalizeIndianPhone(phone) });
            onNotice({ tone: response.ok ? "info" : "error", text: result.message ?? result.error });
            if (response.ok) setResendIn(30);
          }}>Resend code</button>}</p>
        </>}
        {step === "reset" && <>
          <p className="auth-sub">We&apos;ll send a reset link to the email above.</p>
        </>}
        {step === "reset-sent" && <>
          <p className="auth-sub">We&apos;ve sent a password reset link to {email}.</p>
          <button className="button-outline button-wide" onClick={() => { setStep("password"); onNavigate("login"); }}>Back to Log In</button>
          <p className="hint-text">Didn&apos;t get it? <button type="button" className="text-link" onClick={() => void sendReset()}>Resend link</button></p>
        </>}
        {notice && <p role={notice.tone === "error" ? "alert" : "status"} className={"form-notice notice-" + notice.tone}>{notice.text}</p>}
        {step === "entry" && <button className={"button-wide " + (email ? "button-dark" : "button-dark button-muted")} disabled={working || !email} onClick={() => void continueEmail()}>{working ? "Please wait…" : "Continue with Email"}</button>}
        {step === "phone" && <button className="button-dark button-wide" disabled={working || phone.replace(/\D/g, "").length < 10} onClick={() => void sendPhone()}>{working ? "Please wait…" : "Send Code"}</button>}
        {step === "password" && <button className="button-dark button-wide" disabled={working || !password} onClick={() => void submitPassword("login")}>{working ? "Please wait…" : "Log In"}</button>}
        {step === "create" && <button className="button-dark button-wide" disabled={working || !password} onClick={() => void submitPassword("register")}>{working ? "Please wait…" : "Create Account"}</button>}
        {step === "verify" && <button className="button-dark button-wide" disabled={working || code.length !== 6} onClick={() => void verifyEmail()}>{working ? "Please wait…" : "Verify"}</button>}
        {step === "phone-otp" && <button className="button-dark button-wide" disabled={working || code.length !== 6} onClick={() => void verifyPhone()}>{working ? "Please wait…" : "Verify"}</button>}
        {step === "reset" && <button className="button-dark button-wide" disabled={working} onClick={() => void sendReset()}>{working ? "Please wait…" : "Send Reset Link"}</button>}
        {step === "entry" && <>
          <div className="auth-divider"><span>or</span></div>
          <button className="oauth-btn" disabled={!providers.google} onClick={() => { window.location.href = "/api/auth/oauth/google"; }}>Sign in with Google{providers.google ? "" : " · Not configured"}</button>
          <button className="oauth-btn" disabled={!providers.apple} onClick={() => { window.location.href = "/api/auth/oauth/apple"; }}>Sign in with Apple{providers.apple ? "" : " · Not configured"}</button>
        </>}
      </section>
    </main>
  );
}
