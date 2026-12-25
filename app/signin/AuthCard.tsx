"use client";
// The sign-in card: "Log in" and "Sign up" tabs, Google, and email with a 6-digit code (no password).
// Type your email → we email a code → type it → you're in. The code is checked on the server (/api/auth/email/*).
import { useEffect, useRef, useState } from "react";
const G = <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>;

export default function AuthCard({ next, ready, emailReady, start }: { next: string; ready: boolean; emailReady: boolean; start: "login" | "signup" }) {
  const [mode, setMode] = useState(start);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0); // seconds until "Send again" works
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const codeBox = useRef<HTMLInputElement>(null);
  const signup = mode === "signup";
  const google = `/api/auth/google?next=${encodeURIComponent(next)}`;
  useEffect(() => { if (wait <= 0) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [wait]);
  useEffect(() => { if (step === "code") codeBox.current?.focus(); }, [step]);

  async function send() {
    setErr(""); setNote("");
    const e = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) return setErr("Enter your email address.");
    if (!emailReady) return setErr("Email codes aren't switched on yet. Use Google for now.");
    setBusy(true);
    try {
      const r = await fetch("/api/auth/email/start", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: e, name: name.trim() }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Couldn't send the code. Try again.");
      setStep("code"); setCode(""); setWait(30); setNote(`We sent a 6-digit code to ${e}. Check your inbox (and spam).`);
    } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  }
  async function verify(c = code) {
    setErr("");
    if (c.replace(/\D/g, "").length !== 6) return setErr("Enter the 6-digit code from the email.");
    setBusy(true);
    try {
      const r = await fetch("/api/auth/email/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: c, next }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "That code didn't work. Try again.");
      location.href = j.next || next;
    } catch (x) { setErr((x as Error).message); setBusy(false); }
  }

  return (
    <div className="si-card">
      <div className="si-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={!signup} className={!signup ? "on" : ""} onClick={() => { setMode("login"); setErr(""); }}>Log in</button>
        <button type="button" role="tab" aria-selected={signup} className={signup ? "on" : ""} onClick={() => { setMode("signup"); setErr(""); }}>Sign up</button>
      </div>
      <a className={"si-google" + (ready ? "" : " off")} href={google} aria-disabled={!ready}>{G}{signup ? "Sign up with Google" : "Log in with Google"}</a>
      <div className="si-or"><span>or use your email</span></div>
      {step === "email" ? (
        <form className="si-email" onSubmit={(e) => { e.preventDefault(); send(); }}>
          {signup && (
            <label className="si-f">Your name
              <input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Priya Sharma" />
            </label>
          )}
          <label className="si-f">Email
            <input type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => { setEmail(e.target.value); setErr(""); }} placeholder="you@gmail.com" />
          </label>
          <button className="si-go" type="submit" disabled={!email.trim() || busy}>{busy ? "Sending…" : "Email me a code"}</button>
          <p className="si-switch">{signup ? <>Already have an account? <button type="button" onClick={() => setMode("login")}>Log in</button></> : <>New to burrow? <button type="button" onClick={() => setMode("signup")}>Sign up free</button></>}</p>
          {err && <p className="si-msg" role="alert">{err}</p>}
        </form>
      ) : (
        <form className="si-email" onSubmit={(e) => { e.preventDefault(); verify(); }}>
          {note && <p className="si-sent">{note}</p>}
          <label className="si-f">6-digit code
            <input ref={codeBox} className="si-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} placeholder="••••••"
              onChange={(e) => { const v = e.target.value.replace(/\D/g, "").slice(0, 6); setCode(v); setErr(""); if (v.length === 6) verify(v); }} />
          </label>
          <button className="si-go" type="submit" disabled={code.length !== 6 || busy}>{busy ? "Checking…" : signup ? "Create my account" : "Log in"}</button>
          <p className="si-switch">
            {wait > 0 ? <>Send again in {wait}s</> : <button type="button" onClick={send} disabled={busy}>Send a new code</button>}
            {" · "}<button type="button" onClick={() => { setStep("email"); setErr(""); setNote(""); }}>Change email</button>
          </p>
          {err && <p className="si-msg" role="alert">{err}</p>}
        </form>
      )}
    </div>
  );
}
