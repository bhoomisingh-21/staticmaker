"use client";
// The sign-in card: "Log in" and "Sign up" tabs, Google, and email + password boxes.
// For now everything goes through Google: the email boxes open Google's sign-in with the typed Gmail
// already picked, and Google checks the password. (Real email + password accounts can plug in here later.)
import { useState } from "react";

const G = <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>;

export default function AuthCard({ next, ready, start }: { next: string; ready: boolean; start: "login" | "signup" }) {
  const [mode, setMode] = useState(start);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const signup = mode === "signup";
  const google = `/api/auth/google?next=${encodeURIComponent(next)}`;

  function go() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setErr("Enter your email address.");
    if (!ready) return setErr("Sign-in isn't switched on yet.");
    location.href = `${google}&hint=${encodeURIComponent(email.trim().toLowerCase())}`;
  }

  return (
    <div className="si-card">
      <div className="si-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={!signup} className={!signup ? "on" : ""} onClick={() => { setMode("login"); setErr(""); }}>Log in</button>
        <button type="button" role="tab" aria-selected={signup} className={signup ? "on" : ""} onClick={() => { setMode("signup"); setErr(""); }}>Sign up</button>
      </div>
      <a className={"si-google" + (ready ? "" : " off")} href={google} aria-disabled={!ready}>{G}{signup ? "Sign up with Google" : "Log in with Google"}</a>
      <div className="si-or"><span>or use your email</span></div>
      <form className="si-email" onSubmit={(e) => { e.preventDefault(); go(); }}>
        {signup && (
          <label className="si-f">Your name
            <input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Priya Sharma" />
          </label>
        )}
        <label className="si-f">Email
          <input type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => { setEmail(e.target.value); setErr(""); }} placeholder="you@gmail.com" />
        </label>
        <label className="si-f">Password
          <span className="si-pass">
            <input type={show ? "text" : "password"} autoComplete={signup ? "new-password" : "current-password"} value={pass} onChange={(e) => setPass(e.target.value)} placeholder={signup ? "Create a password" : "Your password"} />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}>{show ? "Hide" : "Show"}</button>
          </span>
        </label>
        <button className="si-go" type="submit" disabled={!email.trim()}>{signup ? "Create my account" : "Log in"}</button>
        <p className="si-switch">{signup ? <>Already have an account? <button type="button" onClick={() => setMode("login")}>Log in</button></> : <>New to burrow? <button type="button" onClick={() => setMode("signup")}>Sign up free</button></>}</p>
        {err && <p className="si-msg" role="alert">{err}</p>}
      </form>
    </div>
  );
}
