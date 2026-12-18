// @ts-nocheck
/*
  makestatics homepage animations: plain DOM + requestAnimationFrame, no libraries.
  initHome(root, markup) wires everything up and returns a cleanup function
  that removes window/document listeners, timers, observers and the rAF loop,
  and restores the original markup (safe with React Strict Mode double-mount).
*/
export function initHome(root, markup) {
const ac = new AbortController();
const signal = ac.signal;
let alive = true;
const timers = [];
const observers = [];
const addEventListener = (type, fn, opts) => window.addEventListener(type, fn, { ...(typeof opts === 'object' ? opts : {}), signal });
const docOn = (type, fn) => document.addEventListener(type, fn, { signal });
const setTimeout = (fn, ms) => { const id = window.setTimeout(() => alive && fn(), ms); timers.push(['t', id]); return id; };
const setInterval = (fn, ms) => { const id = window.setInterval(() => alive && fn(), ms); timers.push(['i', id]); return id; };
const requestAnimationFrame = (fn) => alive ? window.requestAnimationFrame(fn) : 0;
const IO = window.IntersectionObserver;
class IntersectionObserver extends IO { constructor(cb, o) { super(cb, o); observers.push(this); } }

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const $ = (s, r = root) => r.querySelector(s);
const $$ = (s, r = root) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* split headline words */
function split(el) {
  let i = 0;
  const nodes = [...el.childNodes];
  el.textContent = '';
  const wrap = (inner) => { const w = document.createElement('span'); w.className = 'w'; const wi = document.createElement('span'); wi.className = 'wi'; wi.style.setProperty('--i', i++); wi.append(inner); w.append(wi); return w; };
  nodes.forEach(n => {
    if (n.nodeType === 3) {
      n.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) el.append(' '); else el.append(wrap(document.createTextNode(p))); });
    } else if (n.nodeName === 'BR') el.append(n);
    else { const w = wrap(n); w.classList.add('vis'); el.append(w); }
  });
}
$$('.hl').forEach(split);

/* loader */
const loader = $('#loader');
let seen = false;
try { seen = sessionStorage.getItem('ms_intro_seen') === '1'; } catch (e) {}
function startHero() {
  $('#hero').classList.add('go');
  $$('.slot').forEach(s => s.classList.remove('away'));
}
function endLoader() {
  if (loader.dataset.done) return;
  loader.dataset.done = 1;
  loader.classList.add('done');
  try { sessionStorage.setItem('ms_intro_seen', '1'); } catch (e) {}
  setTimeout(startHero, 350);
  setTimeout(() => loader.remove(), 1300);
}
if (RM || seen) { loader.remove(); requestAnimationFrame(() => requestAnimationFrame(startHero)); }
else {
  const cards = $$('.lc');
  cards.forEach((c, k) => {
    const a = (k / cards.length) * Math.PI * 2;
    c.style.transition = 'none';
    c.style.transform = `translate(${Math.cos(a) * 900}px, ${Math.sin(a) * 700}px) rotate(${k * 47 - 90}deg)`;
  });
  requestAnimationFrame(() => requestAnimationFrame(() => {
    cards.forEach(c => c.style.transition = '');
    cards.forEach((c, k) => c.style.transform = `translate(${(k - 2.5) * 3}px, ${-k * 3}px) rotate(${(k % 2 ? 1 : -1) * (6 - k)}deg)`);
  }));
  setTimeout(() => $('#ltxt').classList.add('on'), 900);
  setTimeout(() => cards.forEach((c, k) => c.style.transform = `translate(${(k - 2.5) * 46}px, ${Math.abs(k - 2.5) * 12}px) rotate(${(k - 2.5) * 9}deg)`), 1500);
  setTimeout(endLoader, 2500);
  $('#skip').addEventListener('click', endLoader);
}

/* language toggle */
const knob = $('#knob');
const tbtns = $$('#toggle button');
function placeKnob(b) { knob.style.left = b.offsetLeft + 'px'; knob.style.width = b.offsetWidth + 'px'; }
tbtns.forEach(b => b.addEventListener('click', () => {
  tbtns.forEach(x => x.setAttribute('aria-pressed', x === b));
  placeKnob(b);
  const hero = $('#hero');
  hero.classList.remove('go');
  $$('.hl').forEach(h => h.classList.toggle('on', h.dataset.l === b.dataset.l));
  void hero.offsetWidth;
  requestAnimationFrame(() => hero.classList.add('go'));
}));
addEventListener('load', () => placeKnob($('#toggle button[aria-pressed=true]')));
placeKnob($('#toggle button[aria-pressed=true]'));
document.fonts && document.fonts.ready.then(() => placeKnob($('#toggle button[aria-pressed=true]')));

$('#start').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#site').value.trim();
  if (!v) { $('#fine').textContent = 'Drop your website above to start.'; return; }
  $('#fine').textContent = `Got it. Reading ${v} and cooking your first batch…`;
  location.href = '/make?site=' + encodeURIComponent(v);
});

/* nav hide on scroll down */
let lastY = scrollY;

/* reveal observer */
const revObs = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  revObs.unobserve(e.target);
  e.target.dispatchEvent(new Event('reveal'));
}), { threshold: .18, rootMargin: '0px 0px -8% 0px' });
$$('[data-r]').forEach(el => revObs.observe(el));

/* section colour */
const sections = $$('[data-bg]');
let activeSec = null;
function paint(sec) { document.body.style.setProperty('--bg', sec.dataset.bg); document.body.style.setProperty('--fg', sec.dataset.fg); }
const secObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { activeSec = e.target; paint(e.target); } }), { rootMargin: '-50% 0px -50% 0px' });
sections.forEach(s => secObs.observe(s));

/* manifesto words */
const mani = $('#mani');
(function wrapWords(el) {
  [...el.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) f.append(' '); else { const s = document.createElement('span'); s.className = 'mw'; s.textContent = p; f.append(s); } });
      n.replaceWith(f);
    } else if (n.nodeType === 1 && !n.matches('svg')) { n.classList.add('mw'); }
  });
})(mani);
const mWords = $$('.mw', mani);
const circ = $('.circ', mani);

/* how-it-works mini demos */
const steps = $$('.step');
steps[0].addEventListener('reveal', () => {
  const t = 'glowe.in', out = $('#typed');
  let k = 0;
  const id = setInterval(() => { out.textContent = t.slice(0, ++k); if (k >= t.length) { clearInterval(id); setTimeout(() => $('#sw').classList.add('on'), 250); } }, RM ? 0 : 110);
});
steps[1].addEventListener('reveal', () => {
  const chips = $$('#chips .chip'), rail = $('#rail');
  let k = 0; const vals = ['22%', '62%', '88%'];
  const tick = () => { chips.forEach((c, j) => c.classList.toggle('on', j === k)); rail.style.setProperty('--v', vals[k]); k = (k + 1) % 3; };
  tick(); if (!RM) setInterval(tick, 1800);
});
steps[2].addEventListener('reveal', () => $('#sizes').classList.add('on'));

/* 3D tilt */
if (fine && !RM) $$('[data-tilt]').forEach(el => {
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    el.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateZ(10px)`;
  });
  el.addEventListener('pointerleave', () => el.style.transform = '');
});

/* masala */
const flip = $('#flip');
const lv = $$('#lvl button');
const masala = $('#masala');
const lvlBg = { safe: '#FFF7EC', spicy: '#FF5A1F', wild: '#FF8CC6' };
lv.forEach(b => b.addEventListener('click', () => {
  if (b.getAttribute('aria-pressed') === 'true') return;
  lv.forEach(x => x.setAttribute('aria-pressed', x === b));
  masala.dataset.bg = lvlBg[b.dataset.v];
  if (activeSec === masala) paint(masala);
  flip.classList.remove('back'); flip.classList.add('out');
  setTimeout(() => {
    $$('.ad', flip).forEach(a => a.classList.toggle('on', a.dataset.v === b.dataset.v));
    flip.classList.remove('out'); flip.classList.add('back');
  }, RM ? 0 : 450);
}));

/* count up */
$$('[data-count]').forEach(el => {
  const plan = el.closest('[data-r]');
  plan.addEventListener('reveal', () => {
    const to = +el.dataset.count, t0 = performance.now(), dur = RM ? 1 : 1200;
    const step = now => { const p = clamp((now - t0) / dur, 0, 1), v = Math.round(to * (1 - Math.pow(1 - p, 4))); el.textContent = v.toLocaleString('en-IN'); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
});

/* CTA wave letters */
(function () {
  const h = $('#ctaH');
  [...h.childNodes].forEach(n => {
    if (n.nodeType !== 3) { n.classList.add('wv'); return; }
    const f = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) f.append(' '); else { const s = document.createElement('span'); s.className = 'wv'; s.textContent = p; f.append(s); } });
    n.replaceWith(f);
  });
})();

/* footer wordmark */
const word = $('#word');
'makestatics.'.split('').forEach((ch, k) => { const s = document.createElement('span'); s.textContent = ch; s.style.setProperty('--i', k); s.setAttribute('aria-hidden', 'true'); word.append(s); });
const wb = $('#wordbox');
new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { wb.classList.add('in'); o.disconnect(); } }), { threshold: .3 }).observe(wb);

/* magnetic buttons */
if (fine && !RM) $$('[data-magnet]').forEach(b => {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .3}px, ${(e.clientY - r.top - r.height / 2) * .4}px)`; });
  b.addEventListener('pointerleave', () => { b.style.transition = 'transform .6s cubic-bezier(.34,1.56,.64,1)'; b.style.transform = ''; setTimeout(() => b.style.transition = '', 600); });
});

/* cursor */
const cur = $('#cur'), ring = $('#ring');
let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
if (fine && !RM) {
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
  docOn('pointerover', e => {
    const t = e.target;
    ring.classList.toggle('big', !!t.closest('.ad'));
    ring.textContent = t.closest('.ad') ? 'view' : '';
    ring.classList.toggle('hov', !t.closest('.ad') && !!t.closest('a,button,input'));
  });
} else { cur.remove(); ring.remove(); }

/* hero parallax */
const hero = $('#hero');
const pars = $$('.slot').map(s => ({ el: $('.par', s), d: +s.dataset.d }));
let hx = 0, hy = 0;
if (fine && !RM) hero.addEventListener('pointermove', e => { hx = e.clientX / innerWidth - .5; hy = e.clientY / innerHeight - .5; });

/* marquees */
const tracks = $$('.track').map(t => { t.innerHTML += t.innerHTML; return { el: t, x: 0, base: +t.dataset.speed }; });
let vel = 0;

/* funnel spread */
const fun = $('#fun');
const fcards = $$('.fcard', fun);

/* horizontal gallery */
const hz = $('#work'), strip = $('#strip'), hzbar = $('#hzbar');
let hzDist = 0;
function sizeHz() {
  if (innerWidth <= 760) { hz.style.height = ''; return; }
  hzDist = Math.max(0, strip.scrollWidth - innerWidth);
  hz.style.height = (innerHeight + hzDist) + 'px';
}
addEventListener('resize', sizeHz); addEventListener('load', sizeHz); sizeHz();

/* layers */
const layers = $('#layers');

function prog(el, start, end) { const r = el.getBoundingClientRect(); return clamp((innerHeight * start - r.top) / (innerHeight * (start - end) + r.height * 0), 0, 1); }

let sx = 0;
function frame() {
  const y = scrollY;
  vel = lerp(vel, y - lastY, .12);
  $('#nav').classList.toggle('hide', y > 300 && y - lastY > 2);
  if (y - lastY < -2 || y < 300) $('#nav').classList.remove('hide');
  lastY = y;

  if (!RM) {
    // cursor
    if (cur.isConnected) { rx = lerp(rx, mx, .16); ry = lerp(ry, my, .16); cur.style.transform = `translate(${mx}px,${my}px)`; ring.style.transform = `translate(${rx}px,${ry}px)`; }
    // marquees
    tracks.forEach(t => {
      const half = t.el.scrollWidth / 2;
      const dir = vel < -0.5 ? -1 : 1;
      t.x -= (t.base * 1.1 + t.base * Math.abs(vel) * .25) * dir;
      if (t.x <= -half) t.x += half; if (t.x > 0) t.x -= half;
      t.el.style.transform = `translateX(${t.x}px) skewX(${clamp(-vel * .4, -12, 12)}deg)`;
    });
    // hero parallax
    sx = lerp(sx, 1, 1);
    pars.forEach(p => p.el.style.transform = `translate(${hx * 40 * p.d}px, ${hy * 26 * p.d - Math.min(y, 800) * .08 * p.d}px)`);
    // funnel spread
    if (innerWidth > 860) {
      const p = prog(fun, .95, .35);
      const e = 1 - Math.pow(1 - p, 3);
      fcards.forEach(c => { const k = +c.dataset.k; const gap = c.offsetWidth + 28; c.style.transform = `translateX(${-k * gap * (1 - e)}px) translateY(${(1 - e) * 60 * Math.abs(k)}px) rotate(${k * 9 * (1 - e) + k * 2 * e}deg) scale(${.86 + .14 * e})`; c.style.zIndex = k === 0 ? 2 : 1; });
    } else fcards.forEach(c => c.style.transform = '');
    // horizontal gallery
    if (innerWidth > 760) {
      const r = hz.getBoundingClientRect();
      const p = hzDist ? clamp(-r.top / hzDist, 0, 1) : 0;
      strip.style.transform = `translateX(${-p * hzDist}px)`;
      hzbar.style.setProperty('--p', p);
    }
    // layers explode
    const lp = prog(layers, 1, .35);
    layers.style.setProperty('--k', (1 - Math.pow(1 - lp, 3)).toFixed(3));
  } else {
    layers.style.setProperty('--k', 1);
  }
  // manifesto fill
  const mp = prog(mani, .85, .25);
  const lit = Math.round(mp * mWords.length);
  mWords.forEach((w, k) => w.classList.toggle('lit', k < lit));
  circ.style.setProperty('--c', (1 - clamp((mp - .05) * 4, 0, 1)).toFixed(3));
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

return () => {
  alive = false;
  ac.abort();
  timers.forEach(([k, id]) => k === 't' ? window.clearTimeout(id) : window.clearInterval(id));
  observers.forEach(o => o.disconnect());
  document.body.style.removeProperty('--bg');
  document.body.style.removeProperty('--fg');
  root.innerHTML = markup;
};
}
