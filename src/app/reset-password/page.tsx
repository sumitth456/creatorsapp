"use client";

import { useState } from "react";
import Link from "next/link";

export default function ResetPasswordPage() {
  const [password,setPassword]=useState("");
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true);
    const token=new URLSearchParams(window.location.search).get("token");
    const response=await fetch("/api/auth/password-reset/complete",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token,password})});
    const result=await response.json();
    setMessage(response.ok?"Password updated. You can now sign in.":result.error??"Password could not be updated."); setBusy(false);
  }
  return <main className="auth-page"><Link className="auth-logo" href="/"><span className="brand-mark" />Creators.app</Link><section className="auth-card"><h1>Choose a new password</h1><p className="auth-sub">Use at least 12 characters.</p><form onSubmit={submit}><label>New password<input type="password" minLength={12} maxLength={128} required value={password} onChange={event=>setPassword(event.target.value)} autoComplete="new-password" /></label><button className="button-dark button-wide" disabled={busy}>{busy?"Saving…":"Save password"}</button></form>{message&&<p role="status" className="form-notice">{message}</p>}</section></main>;
}