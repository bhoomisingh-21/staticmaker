// Email sign-in codes without a database: the 6-digit code is never stored, only an HMAC of it, inside a signed,
// httpOnly cookie that also holds the email, the expiry and the number of tries.
import { sign } from "./session";

export const OTP_COOKIE = "ms_otp";
export const OTP_TTL = 10 * 60; // 10 minutes
export const OTP_TRIES = 5;
type Otp = { email: string; name: string; exp: number; tries: number; hash: string };

const enc = (o: Otp) => Buffer.from(JSON.stringify(o)).toString("base64url");
export const codeHash = (email: string, code: string, exp: number) => sign(`otp|${email}|${code}|${exp}`);
export async function packOtp(o: Otp) { const body = enc(o); return `${body}.${await sign("otpc|" + body)}`; }
export async function readOtp(v?: string | null): Promise<Otp | null> {
  if (!v) return null;
  const [body, sig] = v.split(".");
  if (!body || !sig || sig !== (await sign("otpc|" + body))) return null;
  try { return JSON.parse(Buffer.from(body, "base64url").toString()) as Otp; } catch { return null; }
}
export function newCode() { const a = new Uint32Array(1); crypto.getRandomValues(a); return String(a[0] % 1_000_000).padStart(6, "0"); }
