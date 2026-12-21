// The homepage markup, copied 1:1 from the approved prototype.
// Edit copy here. Keep ids and class names: initHome.ts depends on them.
export const markup = `
<div class="loader" id="loader" aria-hidden="true">
  <button class="skip" id="skip" type="button">Skip</button>
  <div class="lstack" id="lstack">
    <div class="lc" style="--i:0;background:#FF8CC6;color:#3A0F22">Glow.</div>
    <div class="lc" style="--i:1;background:#D7FF3A;color:#17110D">50% OFF</div>
    <div class="lc" style="--i:2;background:#FFC21A;color:#2A1A05">COD ✓</div>
    <div class="lc" style="--i:3;background:#5CC8FF;color:#0E1B3D">40 hrs</div>
    <div class="lc" style="--i:4;background:#FFF7EC;color:#17110D">Monday, handled.</div>
    <div class="lc" style="--i:5;background:#FF5A1F;color:#17110D">makestatics</div>
  </div>
  <div class="ltxt" id="ltxt"><span>Let's cook some</span> <span class="s" style="color:#FF5A1F">creatives.</span></div>
</div>

<div class="cur" id="cur"></div><div class="ring" id="ring"></div>

<header class="nav" id="nav">
  <div class="wrap nav-in">
    <div class="navbar">
      <a class="logo" href="#top"><span class="mark">m</span>makestatics</a>
      <nav class="links">
        <a href="/make"><span data-t="Make an ad">Make an ad</span></a>
        <a href="/templates"><span data-t="Templates">Templates</span></a>
        <a href="#how"><span data-t="How it works">How it works</span></a>
        <a href="#designers"><span data-t="For designers">For designers</span></a>
        <a href="#pricing"><span data-t="Pricing">Pricing</span></a>
        <a class="btn sm" href="/make" data-magnet>Start free <span class="arr">→</span></a>
      </nav>
    </div>
  </div>
</header>

<main id="top">
<section class="hero" data-bg="#FFF7EC" data-fg="#17110D" id="hero">
  <div class="wrap">
    <div class="toggle up" id="toggle" style="--dl:.2s">
      <span class="knob" id="knob"></span>
      <button type="button" aria-pressed="true" data-l="en">English</button>
      <button type="button" aria-pressed="false" data-l="hl">Hinglish</button>
      <button type="button" aria-pressed="false" data-l="hi" style="font-family:'Baloo 2',sans-serif">हिंदी</button>
    </div>
    <h1 class="hl d on" data-l="en">Ads that look<br><span class="strike">AI-made<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 38 C 90 18, 200 44, 396 14" fill="none" stroke="#F2223B" stroke-width="10" stroke-linecap="round"/></svg><span class="fixed h">nope, fixed it</span></span> like<br><span class="s you">you</span> made them.</h1>
    <h1 class="hl d" data-l="hl">Ads jo <span class="strike">AI-wale<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 38 C 90 18, 200 44, 396 14" fill="none" stroke="#F2223B" stroke-width="10" stroke-linecap="round"/></svg><span class="fixed h">bilkul nahi</span></span><br>nahi, <span class="s you">aapke</span><br>jaise lagein.</h1>
    <h1 class="hl hi" data-l="hi">विज्ञापन जो <span class="strike">AI<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 38 C 90 18, 200 44, 396 14" fill="none" stroke="#F2223B" stroke-width="10" stroke-linecap="round"/></svg></span> जैसे नहीं,<br><span class="you">आपके</span> जैसे लगें।</h1>

    <p class="sub up" style="--dl:.9s">Static ads and GIFs for Meta, made from your brand, your products and your funnel. Every batch is checked so no two ads look the same.</p>
    <form class="form up" id="start" style="--dl:1.05s">
      <label for="site" style="position:absolute;left:-9999px">Your website</label>
      <input id="site" placeholder="yourbrand.com" autocomplete="url">
      <button class="btn or" type="submit" data-magnet>Make my statics <span class="arr">→</span></button>
    </form>
    <p class="fine up" id="fine" style="--dl:1.15s">10 free ads every month. No card needed.</p>

    <div class="fan" id="fan">
      <div class="slot away" style="--x:-440px;--y:20px;--r:-12deg;--dl:.35s;--bd:0s" data-d="1.4">
        <div class="par"><div class="ad" style="background:#FF8CC6;color:#3A0F22">
          <div class="brand"><i style="background:#3A0F22"></i>glowe</div>
          <svg viewBox="0 0 80 90" width="80" height="90" aria-hidden="true" style="align-self:center"><rect x="30" y="4" width="20" height="12" rx="3" fill="#3A0F22"/><rect x="16" y="16" width="48" height="70" rx="14" fill="#E8337A"/><rect x="24" y="40" width="32" height="12" rx="3" fill="#FFF1F6"/></svg>
          <div><div class="big" style="font-size:24px">Glow without the drama.</div><div class="cta" style="background:#3A0F22;color:#FF8CC6;margin-top:10px">Shop now</div></div>
        </div></div>
      </div>
      <div class="slot away" style="--x:-235px;--y:-14px;--r:-5deg;--dl:.43s;--bd:-1.5s" data-d="0.9">
        <div class="par"><div class="ad" style="background:#17110D;color:#D7FF3A">
          <div class="brand" style="color:#FFF7EC"><i style="background:#D7FF3A"></i>strydr</div>
          <div><div style="font:600 12px Inter,sans-serif;letter-spacing:.12em">FLAT</div><div class="big" style="font-size:68px;line-height:.82">50%<br>OFF</div></div>
          <div class="cta" style="background:#D7FF3A;color:#17110D">Shop the sale</div>
        </div></div>
      </div>
      <div class="slot away" style="--x:0px;--y:-40px;--r:0deg;--w:260px;--h:320px;--dl:.51s;--bd:-3s;z-index:3" data-d="0.5">
        <div class="par"><div class="ad" style="background:#FFC21A;color:#3B2414">
          <div class="brand"><i style="background:#B5562A"></i>brewly</div>
          <svg viewBox="0 0 100 80" width="110" height="88" aria-hidden="true" style="align-self:center"><path d="M48 6c-6 6 6 8 0 14M60 6c-6 6 6 8 0 14" stroke="#3B2414" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="20" y="26" width="52" height="48" rx="10" fill="#B5562A"/><path d="M72 36h6a10 10 0 0 1 0 22h-6" stroke="#3B2414" stroke-width="6" fill="none"/></svg>
          <div><div class="s" style="font-size:40px;line-height:.92">Monday,<br>handled.</div><div class="cta" style="background:#3B2414;color:#FFC21A;margin-top:10px">Order now</div></div>
        </div></div>
      </div>
      <div class="slot away" style="--x:235px;--y:-14px;--r:5deg;--dl:.59s;--bd:-2s" data-d="0.9">
        <div class="par"><div class="ad" style="background:#0E1B3D;color:#FFF7EC">
          <div class="brand"><i style="background:#5CC8FF"></i>soniq</div>
          <svg viewBox="0 0 100 70" width="96" height="68" aria-hidden="true" style="align-self:center"><path d="M18 50V40a32 32 0 0 1 64 0v10" stroke="#5CC8FF" stroke-width="7" fill="none"/><rect x="10" y="40" width="18" height="28" rx="8" fill="#5CC8FF"/><rect x="72" y="40" width="18" height="28" rx="8" fill="#5CC8FF"/></svg>
          <div><div class="big" style="font-size:25px">40 hrs battery. Seriously.</div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px"><span style="font:700 15px Inter,sans-serif">₹1,499</span><span class="cta" style="background:#5CC8FF;color:#0E1B3D">Buy now</span></div></div>
        </div></div>
      </div>
      <div class="slot away" style="--x:440px;--y:20px;--r:12deg;--dl:.67s;--bd:-4s" data-d="1.4">
        <div class="par"><div class="ad" style="background:#F2223B;color:#FFF7EC">
          <div class="brand"><i style="background:#FFC21A"></i>namma</div>
          <div style="font-family:'Baloo 2',sans-serif;font-weight:800;font-size:36px;line-height:.95">Ghar ka swaad, ab ghar pe.</div>
          <span class="cta" style="background:#FFC21A;color:#2A1A05">COD available</span>
        </div></div>
      </div>
      <div class="scrib h" style="left:calc(50% - 600px);top:0;transform:rotate(-8deg)">TOFU stops the scroll<svg width="60" height="40" viewBox="0 0 60 40" aria-hidden="true"><path d="M6 4 C 20 30, 40 34, 54 30 M44 22 L54 30 L44 37" fill="none" stroke="#F2223B" stroke-width="3" stroke-linecap="round"/></svg></div>
      <div class="scrib h" style="right:calc(50% - 600px);top:10px;transform:rotate(7deg)">BOFU closes the cart<svg width="60" height="40" viewBox="0 0 60 40" aria-hidden="true"><path d="M54 4 C 40 30, 20 34, 6 30 M16 22 L6 30 L16 37" fill="none" stroke="#F2223B" stroke-width="3" stroke-linecap="round"/></svg></div>
    </div>
  </div>
  <div class="ribbon"><div class="track" data-speed="1"><span>TOFU</span><span>MOFU</span><span>BOFU</span><span>GIFs up to 10s</span><span>Hinglish bhi</span><span>COD-ready</span><span>No AI slop</span><span>Made in India</span></div></div>
  <div class="ribbon two"><div class="track" data-speed="-0.7"><span>Your brand</span><span>Your products</span><span>Your designer</span><span>Your rules</span><span>Not a template</span><span>Every size</span></div></div>
</section>

<section class="band" data-bg="#FFF7EC" data-fg="#17110D">
  <div class="wrap">
    <p class="h note" data-r="up">the problem</p>
    <h2 class="t2 d" data-r="up" style="--i:1;max-width:920px">Scroll Instagram for ten seconds. Count the <span class="s">AI ads.</span></h2>
    <div class="duo">
      <div class="panel ai" data-r="tilt">
        <div class="ph"><span>Every other AI ad tool</span><span class="h" style="font-size:23px;color:var(--red)">spot the difference. we can't.</span></div>
        <div class="grid3"><div class="mini same"><b></b><b></b></div><div class="mini same"><b></b><b></b></div><div class="mini same"><b></b><b></b></div><div class="mini same"><b></b><b></b></div><div class="mini same"><b></b><b></b></div><div class="mini same"><b></b><b></b></div></div>
      </div>
      <div class="panel us" data-r="tilt" style="--i:2">
        <div class="ph"><span>One makestatics batch</span><span class="h" style="font-size:23px;color:var(--or)">same brand. six ideas.</span></div>
        <div class="grid3">
          <div class="mini" data-r="pop" style="--i:4;--pr:-10deg;background:#17110D;color:#D7FF3A"><span class="d" style="font-size:clamp(22px,2.6vw,34px);line-height:.85">50%<br>OFF</span></div>
          <div class="mini" data-r="pop" style="--i:5;--pr:8deg;background:#FF8CC6;color:#3A0F22"><span class="s" style="font-size:clamp(24px,2.8vw,38px);line-height:.9">Glow.</span></div>
          <div class="mini" data-r="pop" style="--i:6;--pr:-6deg;background:#FF5A1F;color:#17110D"><span style="font:600 11px Inter,sans-serif">starting at</span><span class="d" style="font-size:clamp(22px,2.6vw,34px)">₹299</span></div>
          <div class="mini" data-r="pop" style="--i:7;--pr:12deg;background:#FFC21A;color:#2A1A05"><span style="font-family:'Baloo 2',sans-serif;font-weight:800;font-size:clamp(16px,1.8vw,22px);line-height:1">Bas 2 din bacha hai</span></div>
          <div class="mini" data-r="pop" style="--i:8;--pr:-9deg;background:#D9EFE3;color:#0F3B26;justify-content:space-between"><span style="font:600 10px Inter,sans-serif;border:1px solid #0F3B26;border-radius:99px;padding:3px 7px;align-self:flex-start">Ashwagandha</span><span class="d" style="font-size:clamp(14px,1.5vw,18px);line-height:1">3 ingredients. 0 nonsense.</span></div>
          <div class="mini" data-r="pop" style="--i:9;--pr:7deg;background:#5CC8FF;color:#0E1B3D"><span class="h" style="font-size:clamp(20px,2.4vw,30px);line-height:.9">"finally a good one"</span></div>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="band" data-bg="#FFF7EC" data-fg="#17110D" style="padding-top:20px">
  <div class="wrap">
    <p class="mani" id="mani">AI made every ad look the <span class="circ">same.<svg viewBox="0 0 200 90" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M30 20 C 120 -2, 196 20, 190 50 C 182 84, 40 92, 14 60 C -2 38, 40 14, 120 10" fill="none" stroke="#F2223B" stroke-width="4" stroke-linecap="round"/></svg></span> We think your brand deserves better. So we built a studio that mixes proven formats with your own taste, checks every batch for sameness, and hands your designer real layers, <span class="s" style="color:var(--or)">not slop.</span></p>
  </div>
</section>

<section class="band" id="how" data-bg="#FFF7EC" data-fg="#17110D">
  <div class="wrap">
    <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:16px">
      <h2 class="t2 d" data-r="up">Three steps.<br><span class="s">One chai.</span></h2>
      <p class="lede" data-r="up" style="--i:1;margin:0;max-width:360px">From your website to a batch of ready-to-run Meta ads in about the time it takes to drink one.</p>
    </div>
    <div class="steps">
      <div class="step" data-r="tilt" data-tilt>
        <span class="num">01</span>
        <div class="ui"><div class="url" id="typer"><span id="typed"></span><span class="caret"></span></div><div class="sw" id="sw"><i style="background:#3A0F22"></i><i style="background:#E8337A"></i><i style="background:#FF8CC6"></i><span>logo, colours, fonts, products</span></div></div>
        <div><h3>Paste your website</h3><p>We read your site and Instagram and build your brand kit. No forms.</p></div>
      </div>
      <div class="step" data-r="tilt" data-tilt style="--i:1">
        <span class="num">02</span>
        <div class="ui"><div class="chips" id="chips"><span class="chip on">TOFU</span><span class="chip">MOFU</span><span class="chip">BOFU</span></div><div class="slide"><span>Safe</span><span class="rail" id="rail"><b></b><i></i></span><span>Wild</span></div></div>
        <div><h3>Pick funnel + vibe</h3><p>Choose the job each ad has to do and how far it can bend the rules.</p></div>
      </div>
      <div class="step" data-r="tilt" data-tilt style="--i:2">
        <span class="num">03</span>
        <div class="ui sizes" id="sizes">
          <div class="sz"><i style="width:58px;height:58px;background:#FF8CC6"></i>1:1</div>
          <div class="sz"><i style="width:58px;height:72px;background:#FF5A1F"></i>4:5</div>
          <div class="sz"><i style="width:52px;height:92px;background:#17110D"></i>9:16</div>
          <div class="sz"><i style="width:58px;height:58px;background:#FFC21A">GIF</i>10s</div>
        </div>
        <div><h3>Download statics + GIFs</h3><p>Every placement size at once, ready for Ads Manager.</p></div>
      </div>
    </div>
  </div>
</section>

<section class="band" id="funnel" data-bg="#FF8CC6" data-fg="#17110D">
  <div class="wrap">
    <h2 class="t2 d" data-r="up" style="text-align:center">One product. <span class="s">Three jobs.</span></h2>
    <p class="lede" data-r="up" style="--i:1;margin-inline:auto;text-align:center">Cold audiences, warm audiences and cart-abandoners need different ads. makestatics writes each one for its stage.</p>
    <div class="fun" id="fun">
      <div class="fcol"><div class="lab"><b>TOFU</b><span class="h" style="font-size:23px">stop the scroll</span></div>
        <div class="fcard" data-k="-1"><div class="ad" style="background:#FFF7EC;color:#3A0F22"><div class="brand"><i style="background:#E8337A"></i>glowe</div><div class="s" style="font-size:clamp(36px,3.6vw,48px);line-height:.92">Sunscreen that doesn't feel like sunscreen.</div><div class="cta" style="background:#3A0F22;color:#FFF7EC">See why</div></div></div></div>
      <div class="fcol"><div class="lab"><b>MOFU</b><span class="h" style="font-size:23px">make them believe</span></div>
        <div class="fcard" data-k="0"><div class="ad" style="background:#17110D;color:#FFF7EC"><div class="brand"><i style="background:#E8337A"></i>glowe</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;font:500 14px Inter,sans-serif"><b style="opacity:.6">Others</b><b style="color:#FF8CC6">glowe</b><span style="opacity:.6">White cast</span><span>Invisible</span><span style="opacity:.6">Sticky</span><span>Matte, all day</span><span style="opacity:.6">Smells weird</span><span>Smells like nothing</span></div>
          <div class="big" style="font-size:30px">Ask the 12,000 people who switched.</div></div></div></div>
      <div class="fcol"><div class="lab"><b>BOFU</b><span class="h" style="font-size:23px">close the cart</span></div>
        <div class="fcard" data-k="1"><div class="ad" style="background:#FF5A1F;color:#17110D"><div class="brand"><i style="background:#17110D"></i>glowe</div><div><div style="font-family:'Baloo 2',sans-serif;font-weight:800;font-size:30px;line-height:1">Cart mein chhod diya?</div><div class="big" style="font-size:clamp(64px,6.4vw,88px);margin-top:8px">20% off</div></div><div style="display:flex;gap:8px;flex-wrap:wrap"><span class="cta" style="background:#17110D;color:#FFF7EC">Complete order</span><span class="cta" style="border:1.5px solid #17110D">COD ✓</span></div></div></div></div>
    </div>
  </div>
</section>

<section class="hz" id="work" data-bg="#17110D" data-fg="#FFF7EC">
  <div class="hz-in">
    <div class="wrap hz-head">
      <h2 class="t2 d">Fresh out<br>of the <span class="s" style="color:var(--or)">oven.</span></h2>
      <div style="display:flex;flex-direction:column;gap:14px;align-items:flex-end"><span class="h" style="font-size:27px;color:var(--sun);transform:rotate(-4deg)">8 brands, one batch, zero twins</span><div class="bar"><i id="hzbar"></i></div></div>
    </div>
    <div class="strip" id="strip">
      <div class="ad" style="background:#D9EFE3;color:#0F3B26"><div class="brand"><i style="background:#0F3B26"></i>pura</div><div style="display:flex;gap:6px;flex-wrap:wrap"><span style="font:600 11px Inter,sans-serif;border:1px solid #0F3B26;border-radius:99px;padding:4px 9px">Ashwagandha</span><span style="font:600 11px Inter,sans-serif;border:1px solid #0F3B26;border-radius:99px;padding:4px 9px">Zinc</span><span style="font:600 11px Inter,sans-serif;border:1px solid #0F3B26;border-radius:99px;padding:4px 9px">B12</span></div><div class="big" style="font-size:32px">3 ingredients. 0 nonsense.</div></div>
      <div class="ad" style="background:#FF8CC6;color:#17110D"><div class="brand"><i style="background:#17110D"></i>viva</div><div class="s" style="font-size:84px;line-height:.82">Bold.</div><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span style="font:500 13px Inter,sans-serif">Lipstick that stays</span><span class="cta" style="background:#17110D;color:#FF8CC6">Get the shade</span></div></div>
      <div class="ad" style="background:#FFF7EC;color:#17110D"><div class="brand"><i style="background:#FF5A1F"></i>dashly</div><div class="big" style="font-size:52px;font-variation-settings:'wdth' 70">Run your city.</div><div style="display:flex;justify-content:space-between;align-items:center"><span style="font:700 16px Inter,sans-serif">₹2,999</span><span class="cta" style="background:#FF5A1F;color:#17110D">Shop</span></div></div>
      <div class="ad" style="background:#2B4A2F;color:#F2E8C9"><div class="brand"><i style="background:#F2E8C9"></i>haven</div><div class="h" style="font-size:46px;line-height:.9">"slept 8 hours for the first time in years"</div><div style="font:500 12px Inter,sans-serif">Example review, verified-buyer style</div></div>
      <div class="ad" style="background:#FFC21A;color:#2A1A05"><div class="brand"><i style="background:#8A2B0C"></i>mitho</div><div style="font-family:'Baloo 2',sans-serif;font-weight:800;font-size:42px;line-height:.95">Diwali box. Sirf 3 din.</div><div class="cta" style="background:#8A2B0C;color:#FFC21A">Pre-order</div></div>
      <div class="ad" style="background:#0E1B3D;color:#5CC8FF"><div class="brand" style="color:#FFF7EC"><i style="background:#5CC8FF"></i>soniq</div><div class="big" style="font-size:110px;line-height:.78;letter-spacing:-.06em">40<span style="font-size:34px;letter-spacing:0">hrs</span></div><div style="font:500 13px Inter,sans-serif;color:#FFF7EC">Charge once. Forget for a week.</div></div>
      <div class="ad" style="background:#D7FF3A;color:#17110D"><div class="brand"><i style="background:#17110D"></i>strydr</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div style="background:#fff;border-radius:10px;aspect-ratio:1;display:grid;place-items:end start;padding:8px;font:600 11px Inter,sans-serif">Before</div><div style="background:#17110D;color:#D7FF3A;border-radius:10px;aspect-ratio:1;display:grid;place-items:end start;padding:8px;font:600 11px Inter,sans-serif">After</div></div><div class="big" style="font-size:28px">Same run. Less knee pain.</div></div>
      <div class="ad" style="background:#F2223B;color:#FFF7EC"><div class="brand"><i style="background:#FFF7EC"></i>brewly</div><div class="big" style="font-size:44px">Buy 2, get a mug free.</div><div class="cta" style="background:#FFF7EC;color:#F2223B">Claim it</div></div>
    </div>
  </div>
</section>

<section class="band" id="masala" data-bg="#FF5A1F" data-fg="#17110D">
  <div class="wrap" style="display:flex;flex-wrap:wrap;gap:56px;align-items:center">
    <div style="flex:1 1 380px">
      <h2 class="t2 d" data-r="up">Kitna masala <span class="s">chahiye?</span></h2>
      <p class="lede" data-r="up" style="--i:1">Safe follows what already works in your category. Full wild breaks the rules on purpose. Every batch also gets one wildcard that ignores templates completely.</p>
      <div class="lvl" id="lvl" data-r="up" style="--i:2">
        <button type="button" aria-pressed="false" data-v="safe">Safe</button>
        <button type="button" aria-pressed="true" data-v="spicy">Spicy</button>
        <button type="button" aria-pressed="false" data-v="wild">Full wild</button>
      </div>
      <p class="h" style="margin:16px 0 0;font-size:23px">↑ try it. same coffee every time.</p>
    </div>
    <div class="stage" data-r="pop" style="--pr:6deg">
      <div class="flip" id="flip">
        <div class="ad" data-v="safe" style="background:#FFF7EC;color:#3B2414;border:1.5px solid #17110D"><div class="brand"><i style="background:#B5562A"></i>brewly</div><svg viewBox="0 0 100 80" width="140" height="112" aria-hidden="true" style="align-self:center"><rect x="20" y="26" width="52" height="48" rx="10" fill="#B5562A"/><path d="M72 36h6a10 10 0 0 1 0 22h-6" stroke="#3B2414" stroke-width="6" fill="none"/></svg><div><div class="big" style="font-size:36px">Cold brew in 2 minutes.</div><div class="cta" style="background:#3B2414;color:#FFF7EC;margin-top:12px">Shop now · ₹499</div></div></div>
        <div class="ad on" data-v="spicy" style="background:#FFC21A;color:#17110D"><div class="brand"><i style="background:#17110D"></i>brewly</div><div class="big" style="font-size:clamp(52px,5.4vw,70px);line-height:.86">Neend ko bolo bye.</div><div style="display:flex;justify-content:space-between;align-items:center"><span class="h" style="font-size:30px">₹499 · COD</span><span class="cta" style="background:#17110D;color:#FFC21A">Order</span></div></div>
        <div class="ad" data-v="wild" style="background:#17110D;color:#FFF7EC"><div class="brand" style="justify-content:space-between;gap:10px">brewly<span class="h" style="font-size:21px;color:#D7FF3A;text-align:right">a ransom note to your 3pm slump</span></div><div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center"><span class="cut" style="background:#D7FF3A;color:#17110D;transform:rotate(-3deg)">WE</span><span class="cut s" style="background:#FFF7EC;color:#17110D;font-size:50px;transform:rotate(2deg)">have</span><span class="cut" style="background:#FF5A1F;color:#17110D;font-family:'Baloo 2'">your</span><span class="cut" style="border:2px solid #FFF7EC;transform:rotate(-2deg)">coffee.</span></div><div class="cta" style="background:#D7FF3A;color:#17110D">Pay the ransom · ₹499</div></div>
      </div>
    </div>
  </div>
</section>

<section class="band" id="designers" data-bg="#FFC21A" data-fg="#17110D">
  <div class="wrap" style="display:flex;flex-wrap:wrap;gap:56px;align-items:center">
    <div class="layers" id="layers">
      <div class="ly" style="--sx:-150px;--sy:110px;background:#FF8CC6;box-shadow:0 24px 40px -20px rgba(23,17,13,.5)"><span class="tag h">background</span></div>
      <div class="ly" style="--sx:-50px;--sy:36px;border:2px dashed #17110D;display:grid;place-items:center"><svg viewBox="0 0 80 90" width="84" height="94" aria-hidden="true"><rect x="30" y="4" width="20" height="12" rx="3" fill="#3A0F22"/><rect x="16" y="16" width="48" height="70" rx="14" fill="#E8337A"/><rect x="24" y="40" width="32" height="12" rx="3" fill="#FFF1F6"/></svg><span class="tag h">your real product</span></div>
      <div class="ly" style="--sx:50px;--sy:-36px;border:2px dashed #17110D;padding:22px"><span class="s" style="font-size:40px;line-height:.9;color:#3A0F22">Glow without the drama.</span><span class="tag h">headline</span></div>
      <div class="ly" style="--sx:150px;--sy:-110px;border:2px dashed #17110D;display:flex;align-items:flex-end;padding:22px"><span class="cta" style="background:#3A0F22;color:#FF8CC6">Shop now</span><span class="tag h">CTA</span></div>
    </div>
    <div style="flex:1 1 380px">
      <p class="h note" data-r="up">for designers</p>
      <h2 class="t2 d" data-r="up" style="--i:1;font-size:clamp(40px,5.2vw,76px)">Built to help you, <span class="s">not replace you.</span></h2>
      <p class="lede" data-r="up" style="--i:2">Every ad comes apart into real layers. Your product photo is never redrawn, text stays editable, and you fix the last 10% instead of starting from zero.</p>
      <ul class="ticks" data-r="up" style="--i:3"><li>Layered export, ready to open and edit</li><li>Text set in your brand fonts, not baked in</li><li>One scene, every size: 1:1, 4:5, 9:16</li></ul>
    </div>
  </div>
</section>

<section class="band" id="pricing" data-bg="#FFF7EC" data-fg="#17110D">
  <div class="wrap">
    <h2 class="t2 d" data-r="up" style="text-align:center">Pricing jo ad budget<br><span class="s">na khaaye.</span></h2>
    <div class="plans">
      <div class="plan" data-r="up"><span style="font-weight:600">Free</span><div class="price">₹<span data-count="0">0</span></div><p style="color:var(--mute)">10 ads a month, 1 brand. For when you just want to try it.</p><a class="btn" href="#start">Start free <span class="arr">→</span></a></div>
      <div class="plan pop" data-r="up" style="--i:1"><span class="badge h">most popular</span><span style="font-weight:600">Creator</span><div class="price">₹<span data-count="499">0</span><small>/month</small></div><p>100 ads a month with GIFs, 1 brand. Costs less than one designer revision.</p><a class="btn" href="#start" data-magnet>Go Creator <span class="arr">→</span></a></div>
      <div class="plan" data-r="up" style="--i:2"><span style="font-weight:600">Studio</span><div class="price">₹<span data-count="1499">0</span><small>/month</small></div><p style="color:var(--mute)">400 ads a month, 3 brands, layered export. For designers and small agencies.</p><a class="btn" href="#start">Go Studio <span class="arr">→</span></a></div>
    </div>
  </div>
</section>

<section data-bg="#FFF7EC" data-fg="#17110D" style="padding-bottom:20px">
  <div class="wrap">
    <div class="cta-box" data-r="clip">
      <span class="blob"></span><span class="blob b2"></span>
      <h2 class="t2 d" id="ctaH" style="font-size:clamp(48px,7.4vw,116px)">Chalo, kuch ads <span class="s">banate hain.</span></h2>
      <a class="btn" href="#start" data-magnet style="min-height:64px;font-size:18px;padding:0 32px">Make my statics <span class="arr">→</span></a>
    </div>
    <footer>
      <div class="foot"><span style="color:var(--mute)">Made in India, for brands that refuse to look like everyone else.</span><nav><a href="/make">Make an ad</a><a href="/templates">Templates</a><a href="#how">How it works</a><a href="#pricing">Pricing</a><a href="#top">Instagram</a><span>hello@yourdomain.com</span></nav></div>
      <div class="wordbox" id="wordbox"><div class="word" id="word" aria-label="makestatics"></div></div>
      <p class="made">Brands and ads on this page are made-up examples.</p>
    </footer>
  </div>
</section>
</main>
`;
