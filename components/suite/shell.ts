// Shared parts of the three tool pages (/suite/spy, /suite/make, /suite/analyze): header with a way back home, the next tools, footer.
export type Tool = "spy" | "make" | "analyze";

export const img = (id: string, alt = "", extra = "") => `<img src="/images/home/${id}.jpg" alt="${alt}" loading="lazy" width="480" height="600" draggable="false"${extra}>`;
export const MARK = `<img src="/burrow-mark.svg" alt="" width="18" height="18" draggable="false">`;

export const TOOLS: Record<Tool, { name: string; sub: string; line: string; c: string; icon: string; tag: string }> = {
  spy: { name: "Spy", sub: "Burrow Ad Library", line: "See which ads a competitor keeps paying for.", c: "#FFC21A", icon: "🔍", tag: "Chrome extension · early access" },
  make: { name: "Make", sub: "static ad maker", line: "One product link in, ready-to-run ads out.", c: "#D7FF3A", icon: "✨", tag: "Live now" },
  analyze: { name: "Analyze", sub: "Burrow Ads Manager", line: "Every live ad tagged, right inside Ads Manager.", c: "#FF8CC6", icon: "📊", tag: "Chrome extension · early access" },
};

export const nav = (on: Tool) => `<header class="nav fp-nav" id="nav">
  <div class="nav-in">
    <div class="fp-left"><a class="fp-back" href="/" aria-label="Back to the Burrow home page"><span aria-hidden="true">←</span> Home</a><a class="logo" href="/" aria-label="Burrow home"><img src="/burrow-mark.svg" alt="" width="30" height="30">Burrow</a></div>
    <nav class="links" aria-label="Main">
      ${(Object.keys(TOOLS) as Tool[]).map((k) => `<a href="/suite/${k}"${k === on ? ' aria-current="page" class="on"' : ""}>${TOOLS[k].name}</a>`).join("")}
      <a href="/templates">Templates</a>
      <span id="nav-cta"><a class="btn sm" href="/make">Start free</a></span>
    </nav>
  </div>
</header>`;

export const early = (tool: string, label: string) => `<form class="early" data-tool="${tool}" autocomplete="off"><label class="sr" for="ea-${tool}">Your email</label><input id="ea-${tool}" type="email" name="email" placeholder="you@brand.com" required><button class="btn" type="submit">${label} <span aria-hidden="true">→</span></button><p class="early-msg" role="status"></p></form>`;

// After the film: one call to action and the other two tools, side by side
export const outro = (on: Tool, h: string, cta: string) => `<section class="fp-end">
  <div class="wrap fp-end-in">
    <div class="fp-cta"><h2>${h}</h2>${cta}</div>
    <div class="fp-next">${(Object.keys(TOOLS) as Tool[]).filter((k) => k !== on).map((k) => `<a class="fp-card" href="/suite/${k}" style="--c:${TOOLS[k].c}"><span class="fp-card-i">${TOOLS[k].icon}</span><span><small>Next up</small><b>${TOOLS[k].name}</b><span>${TOOLS[k].line}</span></span><span class="fp-card-go" aria-hidden="true">▶</span></a>`).join("")}</div>
  </div>
</section>`;

export const footer = `<footer class="fp-ft">
  <div class="wrap fp-ft-in">
    <a class="fp-back" href="/"><span aria-hidden="true">←</span> Back to home</a>
    <nav aria-label="Footer"><a href="/suite/spy">Spy</a><a href="/suite/make">Make</a><a href="/suite/analyze">Analyze</a><a href="/templates">Templates</a><a href="/tools">Free tools</a><a href="/#pricing">Pricing</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav>
    <span>© 2026 Burrow Private Limited. Names and numbers in the screens are hidden.</span>
  </div>
</footer>`;
