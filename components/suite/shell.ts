// Shared parts of the three tool pages (/suite/spy, /suite/make, /suite/analyze): header, "other tools" cards and footer.
export type Tool = "spy" | "make" | "analyze";

export const img = (id: string, alt = "", extra = "") => `<img src="/images/home/${id}.jpg" alt="${alt}" loading="lazy" width="480" height="600" draggable="false"${extra}>`;
export const MARK = `<img src="/burrow-mark.svg" alt="" width="18" height="18" draggable="false">`;

export const TOOLS: Record<Tool, { n: string; name: string; sub: string; line: string; c: string; icon: string; tag: string }> = {
  spy: { n: "1", name: "Spy", sub: "Burrow Ad Library", line: "See every ad a competitor runs, and which ones have been winning for weeks.", c: "#FFC21A", icon: "🔍", tag: "Chrome extension · early access" },
  make: { n: "2", name: "Make", sub: "static ad maker", line: "Turn one product link into ads that look like real posts, in every size.", c: "#D7FF3A", icon: "✨", tag: "Live now" },
  analyze: { n: "3", name: "Analyze", sub: "Burrow Ads Manager", line: "Every live ad tagged inside Ads Manager: scale it, watch it, fix it or kill it.", c: "#FF8CC6", icon: "📊", tag: "Chrome extension · early access" },
};

export const nav = (on: Tool) => `<header class="nav" id="nav">
  <div class="nav-in">
    <a class="logo" href="/" aria-label="Burrow home"><img src="/burrow-mark.svg" alt="" width="34" height="34">Burrow</a>
    <nav class="links" aria-label="Main">
      ${(Object.keys(TOOLS) as Tool[]).map((k) => `<a href="/suite/${k}"${k === on ? ' aria-current="page" class="on"' : ""}>${TOOLS[k].name}</a>`).join("")}
      <a href="/templates">Templates</a>
      <a href="/#pricing">Pricing</a>
      <span id="nav-cta"><a class="btn sm" href="/make">Start free</a></span>
    </nav>
  </div>
</header>`;

// Big closing call to action, then the two other tools
export const outro = (on: Tool, cta: string) => `<section class="st-end" data-tool="${on}">
  <div class="wrap">
    ${cta}
    <div class="st-next">
      <p class="st-next-h">The rest of the loop</p>
      <div class="st-next-g">${(Object.keys(TOOLS) as Tool[]).filter((k) => k !== on).map((k) => `<a class="st-card" href="/suite/${k}" style="--c:${TOOLS[k].c}"><span class="st-card-i">${TOOLS[k].icon}</span><span class="st-card-t"><small>${TOOLS[k].tag}</small><b>${TOOLS[k].name} <em>${TOOLS[k].sub}</em></b><span>${TOOLS[k].line}</span></span><span class="st-card-go">See how it works →</span></a>`).join("")}</div>
    </div>
  </div>
</section>`;

export const footer = `<footer class="ft ft2 st-ft">
  <div class="wrap">
    <div class="ft2-top">
      <div class="ft2-brand"><a class="logo" href="/" aria-label="Burrow home"><img src="/burrow-mark.svg" alt="" width="34" height="34">Burrow</a><p>The marketing suite for Indian D2C brands.</p><a class="btn sm" href="/make">Start free →</a></div>
      <nav aria-label="Product"><b>Product</b><a href="/suite/spy">Spy: Ad Library</a><a href="/suite/make">Make: static ads</a><a href="/suite/analyze">Analyze: Ads Manager</a><a href="/templates">Templates</a><a href="/#pricing">Pricing</a></nav>
      <nav aria-label="Resources"><b>Resources</b><a href="/tools">Free tools</a><a href="/#faq">FAQ</a></nav>
      <nav aria-label="Company"><b>Company</b><a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/refund">Refunds</a><a href="/data-deletion">Data deletion</a></nav>
    </div>
    <div class="ft-bottom"><span>© 2026 Burrow Private Limited. All rights reserved.</span><span>Brands in the example ads are made up.</span></div>
  </div>
</footer>`;

export const early = (tool: string, label: string) => `<form class="early" data-tool="${tool}" autocomplete="off"><label class="sr" for="ea-${tool}">Your email</label><input id="ea-${tool}" type="email" name="email" placeholder="you@brand.com" required><button class="btn" type="submit">${label} <span aria-hidden="true">→</span></button><p class="early-msg" role="status"></p></form>`;

// The intro at the top of each tool page
export const hero = (on: Tool, h1: string, lede: string, cta: string) => `<div class="st-hero-copy">
  <p class="st-eye"><span class="st-dot" style="--c:${TOOLS[on].c}">${TOOLS[on].icon}</span><b>${TOOLS[on].name}</b><span>${TOOLS[on].sub} · ${TOOLS[on].tag}</span></p>
  <h1>${h1}</h1>
  <p class="lede">${lede}</p>
  ${cta}
</div>`;

// A numbered step header used down each page
export const step = (n: number | string, h: string, p: string) => `<div class="st-step-h rv"><span class="st-n">${typeof n === "number" ? "0" + n : n}</span><h2>${h}</h2><p class="lede">${p}</p></div>`;
