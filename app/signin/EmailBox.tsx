"use client";
// Email + password boxes. For now they hand off to Google: we open Google's sign-in with the typed Gmail
// already picked, and Google checks the password. (Real email + password accounts can plug in here later.)
import { useState } from "react";

export default function EmailBox({ next, ready }: { next: string; ready: boolean }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());

  function go() {
    if (!valid) return setErr("Enter your email address.");
    if (!ready) return setErr("Sign-in isn't switched on yet.");
    location.href = `/api/auth/google?next=${encodeURIComponent(next)}&hint=${encodeURIComponent(email.trim().toLowerCase())}`;
  }

  return (
    <form className="si-email" onSubmit={(e) => { e.preventDefault(); go(); }}>
      <label className="si-f">Email
        <input type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => { setEmail(e.target.value); setErr(""); }} placeholder="you@gmail.com" />
      </label>
      <label className="si-f">Password
        <span className="si-pass">
          <input type={show ? "text" : "password"} autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Your password" />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}>{show ? "Hide" : "Show"}</button>
        </span>
      </label>
      <button className="si-go" type="submit" disabled={!email.trim()}>Continue</button>
      <p className="si-help">Use your Gmail. We'll open Google to confirm it's you.</p>
      {err && <p className="si-msg" role="alert">{err}</p>}
    </form>
  );
}
