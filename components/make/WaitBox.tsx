"use client";
// While an image is being made: a placeholder in the image's own shape (like ChatGPT), with a seconds counter
// and a tiny game to play until it's ready. Carrot Catch: steer the hare, catch carrots, dodge rocks.
import { useEffect, useRef, useState } from "react";

export default function WaitBox({ width, ratio, label, onScore }: { width: number; ratio: number; label: string; onScore?: (n: number) => void }) {
  const [sec, setSec] = useState(0);
  const [play, setPlay] = useState(false);
  useEffect(() => { const t0 = Date.now(); const id = setInterval(() => setSec(Math.floor((Date.now() - t0) / 1000)), 500); return () => clearInterval(id); }, []);
  const h = Math.round(width / ratio);
  return (
    <div className="wb" style={{ width, height: h }}>
      {play ? <Game w={width} h={h} onScore={onScore} /> : <>
        <div className="wb-glow" />
        <div className="wb-mid">
          <p className="wb-l">{label}</p>
          <p className="wb-s">{sec}s</p>
          <button type="button" className="wb-play" onClick={() => setPlay(true)}>Play while you wait</button>
        </div>
      </>}
      {play && <span className="wb-tag">{label} · {sec}s</span>}
    </div>
  );
}

type Thing = { x: number; y: number; v: number; kind: "carrot" | "rock"; r: number; spin: number };
function Game({ w, h, onScore }: { w: number; h: number; onScore?: (n: number) => void }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [over, setOver] = useState(false);
  const [round, setRound] = useState(0);
  useEffect(() => {
    const c = cv.current!; const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = w * dpr; c.height = h * dpr; const x = c.getContext("2d")!; x.scale(dpr, dpr);
    const dark = !!c.closest("[data-theme=dark]");
    let hx = w / 2, target = w / 2, score = 0, lives = 3, t = 0, spawn = 0, raf = 0, hit = 0, best = 0, alive = true;
    try { best = Number(localStorage.getItem("ms-carrot-best") || 0); } catch { /* ignore */ }
    const things: Thing[] = [], u = Math.max(0.6, Math.min(1.4, w / 360)), groundY = h - 26 * u;
    const keys: Record<string, boolean> = {};
    const kd = (e: KeyboardEvent) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { keys[e.key] = true; e.preventDefault(); } };
    const ku = (e: KeyboardEvent) => { keys[e.key] = false; };
    const move = (e: PointerEvent) => { const r = c.getBoundingClientRect(); target = Math.max(20, Math.min(w - 20, e.clientX - r.left)); };
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku); c.addEventListener("pointermove", move); c.addEventListener("pointerdown", move);
    const bunny = (px: number, py: number) => {
      const s = u * (hit > 0 && Math.floor(hit * 10) % 2 ? 0 : 1); if (!s) return;
      x.fillStyle = dark ? "#ECEBE7" : "#1F1E1D";
      x.beginPath(); x.ellipse(px, py - 16 * u, 22 * u, 15 * u, 0, 0, 7); x.fill();           // body
      x.beginPath(); x.arc(px + 14 * u, py - 30 * u, 11 * u, 0, 7); x.fill();                  // head
      x.save(); x.translate(px + 10 * u, py - 38 * u); x.rotate(-0.25); x.beginPath(); x.ellipse(0, -14 * u, 4.5 * u, 15 * u, 0, 0, 7); x.fill(); x.restore();
      x.save(); x.translate(px + 18 * u, py - 38 * u); x.rotate(0.15); x.beginPath(); x.ellipse(0, -14 * u, 4.5 * u, 15 * u, 0, 0, 7); x.fill(); x.restore();
      x.fillStyle = dark ? "#1F1E1D" : "#fff"; x.beginPath(); x.arc(px + 18 * u, py - 32 * u, 2.2 * u, 0, 7); x.fill();
      x.beginPath(); x.arc(px - 21 * u, py - 20 * u, 5 * u, 0, 7); x.fill();                    // tail
    };
    const carrot = (o: Thing) => {
      x.save(); x.translate(o.x, o.y); x.rotate(o.spin);
      x.fillStyle = "#3FA34D"; for (const a of [-0.5, 0, 0.5]) { x.save(); x.rotate(a); x.beginPath(); x.ellipse(0, -o.r * 1.4, o.r * .22, o.r * .6, 0, 0, 7); x.fill(); x.restore(); }
      x.fillStyle = "#FF6A1A"; x.beginPath(); x.moveTo(-o.r * .5, -o.r * .9); x.lineTo(o.r * .5, -o.r * .9); x.lineTo(0, o.r * 1.1); x.closePath(); x.fill();
      x.restore();
    };
    const rock = (o: Thing) => { x.fillStyle = dark ? "#8A877F" : "#6F6E69"; x.beginPath(); x.ellipse(o.x, o.y, o.r, o.r * .8, o.spin, 0, 7); x.fill(); };
    let last = performance.now();
    const frame = (now: number) => {
      if (!alive) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt; hit = Math.max(0, hit - dt);
      if (keys.ArrowLeft) target = Math.max(20, target - 420 * dt); if (keys.ArrowRight) target = Math.min(w - 20, target + 420 * dt);
      hx += (target - hx) * Math.min(1, dt * 12);
      const speed = 1 + Math.min(2, t / 40);
      spawn -= dt; if (spawn <= 0 && lives > 0) { const rk = Math.random() < Math.min(0.35, 0.12 + t / 200); things.push({ x: 16 + Math.random() * (w - 32), y: -20, v: (90 + Math.random() * 70) * speed * u, kind: rk ? "rock" : "carrot", r: (rk ? 11 : 10) * u, spin: Math.random() * 6 }); spawn = Math.max(0.28, 0.8 - t / 60); }
      for (const o of things) { o.y += o.v * dt; o.spin += dt * (o.kind === "carrot" ? 2 : 1); }
      for (let i = things.length - 1; i >= 0; i--) {
        const o = things[i];
        if (lives > 0 && Math.abs(o.x - (hx + 4 * u)) < 30 * u && o.y > groundY - 50 * u && o.y < groundY) {
          if (o.kind === "carrot") score++; else if (hit <= 0) { lives--; hit = 1.2; }
          things.splice(i, 1); continue;
        }
        if (o.y > h + 30) things.splice(i, 1);
      }
      // draw
      x.clearRect(0, 0, w, h);
      x.fillStyle = dark ? "#2C2C2A" : "#F6F4EF"; x.fillRect(0, 0, w, h);
      x.fillStyle = dark ? "#3A3936" : "#E8E4DA"; x.fillRect(0, groundY, w, h - groundY);
      for (const o of things) (o.kind === "carrot" ? carrot : rock)(o);
      bunny(hx, groundY);
      x.fillStyle = dark ? "#ECEBE7" : "#1F1E1D"; x.font = `600 ${Math.round(14 * u)}px Inter, system-ui, sans-serif`; x.textAlign = "left"; x.textBaseline = "top";
      x.fillText(`🥕 ${score}`, 12, 10); x.textAlign = "right"; x.fillText("♥".repeat(Math.max(0, lives)) + "♡".repeat(3 - Math.max(0, lives)), w - 12, 10);
      if (lives <= 0) {
        if (score > best) { best = score; try { localStorage.setItem("ms-carrot-best", String(best)); } catch { /* ignore */ } }
        x.fillStyle = dark ? "rgba(0,0,0,.55)" : "rgba(255,255,255,.75)"; x.fillRect(0, 0, w, h);
        x.fillStyle = dark ? "#ECEBE7" : "#1F1E1D"; x.textAlign = "center"; x.textBaseline = "middle";
        x.font = `600 ${Math.round(20 * u)}px Inter, system-ui, sans-serif`; x.fillText(`${score} carrots`, w / 2, h / 2 - 14 * u);
        x.font = `400 ${Math.round(13 * u)}px Inter, system-ui, sans-serif`; x.fillText(`Best ${best}`, w / 2, h / 2 + 12 * u);
        setOver(true); onScore?.(score); alive = false; return;
      }
      onScore?.(score);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { alive = false; cancelAnimationFrame(raf); window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); c.removeEventListener("pointermove", move); c.removeEventListener("pointerdown", move); };
  }, [w, h, round]); // eslint-disable-line react-hooks/exhaustive-deps
  return <>
    <canvas ref={cv} className="wb-game" style={{ width: w, height: h }} aria-label="Carrot Catch: move the mouse or use the arrow keys" />
    {over && <button type="button" className="wb-again" onClick={() => { setOver(false); setRound((r) => r + 1); }}>Play again</button>}
  </>;
}
