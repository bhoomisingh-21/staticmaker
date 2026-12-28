// POST /api/transcribe { audio: base64 16 kHz WAV } → { text }
// What someone said into the 🎤 on Make, written down properly. Whisper (free on Cloudflare Workers AI) first,
// told the words people use here so "1:1", "static" and Hinglish come out right; Gemini if that fails.
import { NextResponse, type NextRequest } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

// Words Whisper should expect: it spells them this way instead of guessing
const HINT = "Make a 1:1 static ad, a 4:5 and a 9:16 story. Put the logo top left, headline, CTA, Shop now, 20% off, ₹499, Diwali offer, product photo, background, font, Hinglish: yeh wala, thoda bada karo, aur, achha, bilkul.";

const hits = new Map<string, number[]>();
function tooMany(key: string) {
  const now = Date.now(), list = (hits.get(key) || []).filter((t) => now - t < 3600e3);
  list.push(now); hits.set(key, list); if (hits.size > 5000) hits.clear();
  return list.length > 80;
}

export async function POST(req: NextRequest) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (tooMany(ip)) return NextResponse.json({ error: "Too many voice notes in an hour. Type it for now." }, { status: 429 });
  const b = (await req.json().catch(() => null)) as { audio?: string } | null;
  const audio = String(b?.audio || "");
  if (audio.length < 1000) return NextResponse.json({ text: "" });
  if (audio.length > 4_400_000) return NextResponse.json({ error: "That recording is too long. Keep it under 90 seconds." }, { status: 413 });

  const text = (await whisper(audio).catch(() => "")) || (await gemini(audio).catch(() => ""));
  if (!text) return NextResponse.json({ error: "Couldn't write that down." }, { status: 502 });
  return NextResponse.json({ text: tidy(text) });
}

// Whisper sometimes echoes the hint or adds a stray "Thank you." on silence
const tidy = (t: string) => t.replace(/\s+/g, " ").replace(/^(thank you\.?|thanks for watching\.?)$/i, "").replace(/\b(\d)\s*(?:is to|by)\s*(\d{1,2})\b/gi, "$1:$2").trim();

async function whisper(b64: string) {
  const acc = process.env.CLOUDFLARE_ACCOUNT_ID, tok = process.env.CLOUDFLARE_API_TOKEN;
  if (!acc || !tok) return "";
  const r = await fetch(`${process.env.CLOUDFLARE_API_BASE || "https://api.cloudflare.com"}/client/v4/accounts/${acc}/ai/run/@cf/openai/whisper-large-v3-turbo`, {
    method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" },
    body: JSON.stringify({ audio: b64, task: "transcribe", language: "en", vad_filter: true, initial_prompt: HINT }),
  });
  if (!r.ok) return "";
  const j = (await r.json().catch(() => null)) as { result?: { text?: string } } | null;
  const t = (j?.result?.text || "").trim();
  return t && !t.includes(HINT.slice(0, 30)) ? t : "";
}

async function gemini(b64: string) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return "";
  for (const model of ["gemini-2.5-flash", "gemini-2.5-flash-lite"]) {
    const r = await fetch(`${process.env.GEMINI_API_BASE || "https://generativelanguage.googleapis.com"}/v1beta/models/${model}:generateContent`, {
      method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ inline_data: { mime_type: "audio/wav", data: b64 } }, { text: "Write down exactly what this person says, word for word. They are asking an ad maker app for changes, in Indian English or Hinglish. Write Hindi words in Latin letters (Hinglish), never Devanagari. Write ratios like 1:1, 4:5, 9:16 and prices like ₹499. Reply with only the words they said, nothing else. If they said nothing, reply with an empty line." }] }],
        generationConfig: { temperature: 0 },
      }),
    }).catch(() => null);
    if (!r?.ok) continue;
    const j = (await r.json().catch(() => null)) as { candidates?: { content?: { parts?: { text?: string }[] } }[] } | null;
    const t = (j?.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim();
    if (t) return t;
  }
  return "";
}
