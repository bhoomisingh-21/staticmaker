"use client";
// Ad mood board: upload an ad you like → a board for your product (palette, fonts, light, props, shots, rules).
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Copy, Gate, ImageDrop, Steps, downloadPng, useToolRun } from "@/components/tools/kit";
import type { Board } from "@/lib/tools/types";

// Text colour that reads on a swatch
const inkOn = (hex: string) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return r * 0.299 + g * 0.587 + b * 0.114 > 150 ? "#17110D" : "#fff"; };

export default function Moodboard() {
  const [image, setImage] = useState("");
  const [product, setProduct] = useState("");
  const [vibe, setVibe] = useState("");
  const [saving, setSaving] = useState(false);
  const steps = ["Reading the colours in your ad", "Spotting the type, light and layout", "Working out the mood", "Adapting it to your product", "Laying out your board"];
  const t = useToolRun<Board & { error?: string }>("moodboard", steps);
  const board = useRef<HTMLDivElement>(null);
  const [usedImage, setUsedImage] = useState("");

  // Load the two fonts the board picked, so the type tile shows them for real
  useEffect(() => {
    if (!t.res) return;
    const fam = [t.res.headFont, t.res.bodyFont].map((f) => "family=" + f.replace(/ /g, "+") + ":wght@400;700").join("&");
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = `https://fonts.googleapis.com/css2?${fam}&display=swap`;
    document.head.appendChild(l); return () => { l.remove(); };
  }, [t.res]);

  return (
    <div className="hg">
      <form className="tl-panel hg-form" onSubmit={(e) => { e.preventDefault(); if (image) { setUsedImage(image); t.run({ image, product, vibe }); } }}>
        <ImageDrop value={image} onChange={setImage} label="An ad whose look you love" hint="Any brand, any category. A screenshot is fine." />
        <label className="tl-f"><span>Your product <small>optional</small></span><input value={product} onChange={(e) => setProduct(e.target.value)} placeholder="e.g. a matte black steel water bottle" /></label>
        <label className="tl-f"><span>Extra vibe <small>optional</small></span><input value={vibe} onChange={(e) => setVibe(e.target.value)} placeholder="e.g. more playful, summery" /></label>
        <button className="tl-btn wide" type="submit" disabled={t.busy || !image}>{t.busy ? "Building your board…" : "🎨 Build my mood board"}</button>
      </form>

      <section className="hg-out" id="tool-out" aria-live="polite">
        {t.busy && <Steps steps={steps} step={t.step} note="Usually takes 10 to 20 seconds." />}
        {t.needSignin && <Gate slug="moodboard" />}
        {t.err && <p className="tl-err" role="alert">{t.err}</p>}
        {!t.busy && !t.res && !t.needSignin && !t.err && (
          <div className="tl-panel hg-empty mb-empty">
            <p className="tl-hand">what you get</p>
            <div className="mb-ghost" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
            <ol className="hg-how">
              <li><b>A palette</b> of 6 colours with hex codes, and the font pair to use.</li>
              <li><b>Light, layout, background, props and textures,</b> adapted to your product.</li>
              <li><b>6 shot ideas, do's and don'ts,</b> and a ready prompt for a product photo.</li>
            </ol>
          </div>
        )}
        {t.res && (
          <>
            <div className="mb-bar"><p className="tl-hand">your board</p><button className="tl-btn" disabled={saving} onClick={async () => { setSaving(true); try { await downloadPng(board.current, "burrow-moodboard.png"); } finally { setSaving(false); } }}>{saving ? "Saving…" : "⬇ Download board"}</button></div>
            <div className="mb" ref={board}>
              {usedImage && <figure className="mb-t mb-ref"><img src={usedImage} alt="Your reference ad" /><figcaption>Reference</figcaption></figure>}
              <div className="mb-t mb-pal">{t.res.palette.map((p) => <button key={p.hex} style={{ background: p.hex, color: inkOn(p.hex) }} onClick={() => navigator.clipboard?.writeText(p.hex)} title="Copy hex"><b>{p.hex}</b><span>{p.name}</span><small>{p.role}</small></button>)}</div>
              <div className="mb-t mb-mood" style={{ background: t.res.palette[0]?.hex, color: inkOn(t.res.palette[0]?.hex || "#ffffff") }}>{t.res.mood.map((w, i) => <span key={w} style={{ color: i % 2 ? t.res!.palette[2]?.hex : undefined }}>{w}</span>)}</div>
              <div className="mb-t mb-type">
                <p className="mb-aa" style={{ fontFamily: `"${t.res.headFont}"` }}>Aa</p>
                <p className="mb-sample" style={{ fontFamily: `"${t.res.headFont}"` }}>{t.res.sample}</p>
                <p style={{ fontFamily: `"${t.res.bodyFont}"` }}><b>{t.res.headFont}</b> for headlines. {t.res.headWhy}</p>
                <p style={{ fontFamily: `"${t.res.bodyFont}"` }}><b>{t.res.bodyFont}</b> for body. {t.res.bodyWhy}</p>
              </div>
              <div className="mb-t mb-read"><h4>Why the reference works</h4><p>{t.res.read}</p></div>
              <div className="mb-t mb-light"><h4>💡 Light</h4><p>{t.res.lighting}</p><h4>📐 Layout</h4><p>{t.res.composition}</p><h4>🧱 Background</h4><p>{t.res.background}</p></div>
              <div className="mb-t mb-props"><h4>Props</h4><div className="au-chips">{t.res.props.map((x) => <span key={x}>{x}</span>)}</div><h4>Textures</h4><div className="au-chips">{t.res.textures.map((x) => <span key={x}>{x}</span>)}</div></div>
              <div className="mb-t mb-shots"><h4>📸 Shot ideas</h4><ol>{t.res.shots.map((s) => <li key={s.title}><b>{s.title}</b>{s.idea}</li>)}</ol></div>
              <div className="mb-t mb-dd"><div><h4>✅ Do</h4><ul>{t.res.dos.map((x) => <li key={x}>{x}</li>)}</ul></div><div><h4>❌ Don't</h4><ul>{t.res.donts.map((x) => <li key={x}>{x}</li>)}</ul></div></div>
            </div>
            <div className="tl-panel mb-prompt"><h3>Product photo prompt</h3><p>{t.res.prompt}</p><div className="hg-act"><Copy text={t.res.prompt} label="Copy prompt" /><Link href="/make">Make the photo in burrow →</Link></div></div>
          </>
        )}
      </section>
    </div>
  );
}
