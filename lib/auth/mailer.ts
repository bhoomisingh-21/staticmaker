// Sends one plain email over SMTP with TLS (port 465), using only Node's built-in tls module (no packages).
// Set SMTP_USER and SMTP_PASS in Vercel. For Gmail: SMTP_USER = your Gmail address, SMTP_PASS = a 16-letter
// "app password" from myaccount.google.com/apppasswords (needs 2-step verification on). SMTP_HOST defaults to Gmail.
import tls from "node:tls";

export const mailReady = () => !!(process.env.SMTP_USER && process.env.SMTP_PASS);

export function sendMail(to: string, subject: string, text: string, html: string): Promise<void> {
  const host = process.env.SMTP_HOST || "smtp.gmail.com", port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER || "", pass = (process.env.SMTP_PASS || "").replace(/\s+/g, "");
  const from = process.env.SMTP_FROM_NAME || "burrow";
  const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64");
  const boundary = "b" + Math.random().toString(36).slice(2);
  const msg = [
    `From: =?UTF-8?B?${b64(from)}?= <${user}>`, `To: <${to}>`, `Subject: =?UTF-8?B?${b64(subject)}?=`,
    `Date: ${new Date().toUTCString()}`, `Message-ID: <${Date.now()}.${Math.random().toString(36).slice(2)}@${user.split("@")[1] || "burrow"}>`,
    "MIME-Version: 1.0", `Content-Type: multipart/alternative; boundary="${boundary}"`, "",
    `--${boundary}`, "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "", b64(text),
    `--${boundary}`, "Content-Type: text/html; charset=UTF-8", "Content-Transfer-Encoding: base64", "", b64(html),
    `--${boundary}--`, "",
  ].join("\r\n").replace(/\r\n\./g, "\r\n..");
  const steps: [string | null, number][] = [
    [null, 220], [`EHLO burrow`, 250], [`AUTH LOGIN`, 334], [b64(user), 334], [b64(pass), 235],
    [`MAIL FROM:<${user}>`, 250], [`RCPT TO:<${to}>`, 250], [`DATA`, 354], [`${msg}\r\n.`, 250], [`QUIT`, 221],
  ];
  return new Promise((resolve, reject) => {
    const sock = tls.connect({ host, port, servername: host });
    let buf = "", i = 0, done = false;
    const fail = (e: string) => { if (done) return; done = true; sock.destroy(); reject(new Error(e)); };
    const timer = setTimeout(() => fail("The email server didn't answer."), 15000);
    const next = () => { i++; if (i >= steps.length) { done = true; clearTimeout(timer); sock.end(); resolve(); return; } sock.write(steps[i][0] + "\r\n"); };
    sock.on("data", (d) => {
      buf += d.toString();
      if (!/(^|\r\n)\d{3} [^\r\n]*\r\n$/.test(buf)) return; // wait for the last line of a reply
      const code = Number(buf.match(/(?:^|\r\n)(\d{3}) [^\r\n]*\r\n$/)![1]); buf = "";
      if (code !== steps[i][1]) {
        if (i === 4) return fail("The email login was refused. Check SMTP_USER and SMTP_PASS (use a Gmail app password).");
        if (i === steps.length - 1) { done = true; clearTimeout(timer); sock.end(); resolve(); return; } // QUIT reply doesn't matter
        return fail(`The email server said no (${code}).`);
      }
      next();
    });
    sock.on("error", (e) => fail(e.message));
  });
}
