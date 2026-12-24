"use client";
// Break-even ROAS for Indian D2C: includes COD share, RTO (returned COD orders), payment and COD fees.
// Meta counts a purchase when the order is placed, so ROAS here is "order value ÷ ad spend", like Ads Manager shows.
// Budget rules of thumb: Meta needs about 50 results per ad set in 7 days to finish learning;
// a creative usually needs 2–3× your break-even CPA in spend before you judge it.
import { useMemo, useState } from "react";

const inr = (n: number) => (n < 0 ? "−" : "") + "₹" + Math.abs(Math.round(n)).toLocaleString("en-IN");
const x2 = (n: number) => (Math.round(n * 100) / 100).toFixed(2);

type F = { price: number; cogs: number; pack: number; ship: number; gw: number; cod: number; codFee: number; rto: number; rtoCost: number; other: number; margin: number; creatives: number; days: number; roas: number; budget: number };
const START: F = { price: 999, cogs: 250, pack: 30, ship: 70, gw: 2, cod: 60, codFee: 35, rto: 25, rtoCost: 70, other: 0, margin: 15, creatives: 5, days: 7, roas: 2.5, budget: 30000 };

function calc(f: F) {
  const c = f.cod / 100, r = f.rto / 100, rtoRate = c * r, delivered = 1 - rtoRate;
  const product = f.cogs * delivered;               // returned stock comes back, so only delivered orders use up product
  const shipPack = f.ship + f.pack;                 // forward shipping and packing on every order
  const rtoLoss = rtoRate * (f.rtoCost + f.price);  // return shipping + the sale you never got
  const fees = (1 - c) * f.price * (f.gw / 100) + c * (1 - r) * f.codFee;
  const profit = f.price - product - shipPack - rtoLoss - fees - f.other; // per order placed, before ads
  const revenue = f.price * delivered;
  const targetCpa = profit - (f.margin / 100) * revenue;
  const beRoas = profit > 0 ? f.price / profit : Infinity;
  const tRoas = targetCpa > 0 ? f.price / targetCpa : Infinity;
  const learnWeek = 50 * (targetCpa > 0 ? targetCpa : profit); // 50 purchases at the CPA you aim for
  const testLow = f.creatives * 2 * Math.max(profit, 1), testHigh = f.creatives * 3 * Math.max(profit, 1);
  const per1k = (1000 * f.roas / f.price) * profit - 1000;
  // Your budget at the ROAS you expect (ROAS = order value ÷ ad spend, as Ads Manager shows it)
  const sales = f.budget * f.roas;                        // order value the ads bring
  const orders = f.price > 0 ? sales / f.price : 0;        // orders placed
  const cac = orders > 0 ? f.budget / orders : 0;          // cost to get one order = price ÷ ROAS
  const net = orders * profit - f.budget;                  // what you keep after product, shipping, RTO, fees AND ads
  const beOrders = profit > 0 ? f.budget / profit : Infinity; // orders this budget must bring to break even
  return { delivered, product, shipPack, rtoLoss, fees, profit, revenue, targetCpa, beRoas, tRoas, learnWeek, testLow, testHigh, per1k, sales, orders, cac, net, beOrders };
}

function Num({ label, k, f, set, pre = "₹", suf = "", step = 1, help }: { label: string; k: keyof F; f: F; set: (k: keyof F, v: number) => void; pre?: string; suf?: string; step?: number; help?: string }) {
  return (
    <label className="rc-num">
      <span>{label}{help && <small>{help}</small>}</span>
      <span className="rc-in">{pre && <i>{pre}</i>}<input type="number" min={0} step={step} value={Number.isFinite(f[k]) ? f[k] : ""} onChange={(e) => set(k, Math.max(0, +e.target.value || 0))} />{suf && <i>{suf}</i>}</span>
    </label>
  );
}

export default function RoasCalc() {
  const [f, setF] = useState<F>(START);
  const set = (k: keyof F, v: number) => setF((o) => ({ ...o, [k]: v }));
  const r = useMemo(() => calc(f), [f]);
  const losing = r.profit <= 0;
  const bar = [
    { k: "Product", v: r.product, c: "#FF8CC6" },
    { k: "Shipping & packing", v: r.shipPack, c: "#5CC8FF" },
    { k: "RTO (returns)", v: r.rtoLoss, c: "#F2344B" },
    { k: "Payment & COD fees", v: r.fees, c: "#FFC21A" },
    { k: "Other", v: f.other, c: "#B9AEA6" },
    { k: "Max ad spend per order", v: Math.max(r.profit, 0), c: "#D7FF3A" },
  ].filter((b) => b.v > 0.5);
  const total = bar.reduce((a, b) => a + b.v, 0) || 1;

  return (
    <div className="rc">
      <div className={"rc-mbar" + (losing ? " bad" : "")} aria-hidden="true">{losing ? <>Losing {inr(-r.profit)} per order before ads</> : <><span>Break-even ROAS <b>{x2(r.beRoas)}x</b></span><span>Max CPA <b>{inr(r.profit)}</b></span></>}</div>
      <div className="rc-inputs">
        <section className="tl-panel"><h2>1. Your product</h2>
          <div className="rc-grid">
            <Num label="Selling price" k="price" f={f} set={set} help="what the customer pays" />
            <Num label="Product cost" k="cogs" f={f} set={set} help="making or buying one" />
            <Num label="Packaging" k="pack" f={f} set={set} />
            <Num label="Other costs per order" k="other" f={f} set={set} help="inserts, freebies, tools" />
          </div>
        </section>
        <section className="tl-panel"><h2>2. Shipping, COD & returns</h2>
          <div className="rc-grid">
            <Num label="Shipping per order" k="ship" f={f} set={set} />
            <Num label="Payment gateway fee" k="gw" f={f} set={set} pre="" suf="%" step={0.1} help="on prepaid orders" />
            <Num label="Orders that are COD" k="cod" f={f} set={set} pre="" suf="%" />
            <Num label="COD fee per order" k="codFee" f={f} set={set} help="courier's COD charge" />
            <Num label="COD orders returned (RTO)" k="rto" f={f} set={set} pre="" suf="%" />
            <Num label="Return shipping per RTO" k="rtoCost" f={f} set={set} />
          </div>
        </section>
        <section className="tl-panel"><h2>3. Your ad budget</h2>
          <div className="rc-grid">
            <Num label="Ad spend budget" k="budget" f={f} set={set} help="what you'll spend on Meta ads, e.g. this month" />
            <Num label="ROAS you expect" k="roas" f={f} set={set} pre="" suf="x" step={0.1} help="from Ads Manager, or a guess (2–3x is common)" />
          </div>
        </section>
        <section className="tl-panel"><h2>4. Your goal & test plan</h2>
          <div className="rc-grid">
            <Num label="Profit you want to keep" k="margin" f={f} set={set} pre="" suf="%" help="of delivered sales" />
            <Num label="Creatives you'll test" k="creatives" f={f} set={set} pre="" />
            <Num label="Days to test" k="days" f={f} set={set} pre="" />
          </div>
        </section>
      </div>

      <div className="rc-out">
        <section className={"tl-panel rc-hero" + (losing ? " bad" : "")}>
          {losing ? (
            <><p className="tl-hand">uh oh</p><h2>You lose {inr(-r.profit)} on every order before ads.</h2><p>Raise the price, push prepaid, or cut costs first. No ROAS can fix this.</p></>
          ) : (
            <>
              <p className="tl-hand">your break-even ROAS</p>
              <div className="rc-big">{x2(r.beRoas)}<small>x</small></div>
              <p>Below this ROAS in Ads Manager you lose money. Above it, you profit.</p>
              <p className="tl-fine">How: you keep {inr(r.profit)} per order after product, shipping, COD fees and returns. {inr(f.price)} ÷ {inr(r.profit)} = {x2(r.beRoas)}x. So every ₹1 of ads must bring ₹{x2(r.beRoas)} of orders.</p>
              <div className="rc-kpis">
                <div><b>{inr(r.profit)}</b><span>Break-even CPA<br />(max cost per order)</span></div>
                <div><b>{Number.isFinite(r.tRoas) ? x2(r.tRoas) + "x" : "—"}</b><span>ROAS to keep {f.margin}% profit</span></div>
                <div><b>{Math.round(r.delivered * 100)}%</b><span>Orders that actually deliver</span></div>
              </div>
            </>
          )}
        </section>

        <section className="tl-panel">
          <h3>Where your {inr(f.price)} goes, per order</h3>
          <div className="rc-bar">{bar.map((b) => <i key={b.k} style={{ width: `${(b.v / total) * 100}%`, background: b.c }} title={`${b.k}: ${inr(b.v)}`} />)}</div>
          <ul className="rc-legend">{bar.map((b) => <li key={b.k}><i style={{ background: b.c }} />{b.k}<b>{inr(b.v)}</b></li>)}</ul>
        </section>

        {!losing && (
          <section className="tl-panel">
            <h3>🚀 Starting a new ad account?</h3>
            <div className="rc-budget">
              <div><span>Testing {f.creatives} creatives</span><b>{inr(r.testLow)} – {inr(r.testHigh)}</b><small>about {inr(r.testLow / Math.max(f.days, 1))}–{inr(r.testHigh / Math.max(f.days, 1))} a day for {f.days} days. Give each creative 2–3× your break-even CPA before you judge it.</small></div>
              <div><span>To finish Meta's learning phase</span><b>{inr(r.learnWeek)} a week</b><small>about {inr(r.learnWeek / 7)} a day per ad set. Meta wants around 50 purchases in 7 days to stop "learning".</small></div>
            </div>
            <p className="tl-fine">Rules of thumb most media buyers use, not Meta guarantees. Start with the testing budget; scale winners towards the learning-phase budget.</p>
          </section>
        )}

        <section className="tl-panel rc-check">
          <h3>What {inr(f.budget)} of ads gets you at {x2(f.roas)}x ROAS</h3>
          <div className="rc-slide">
            <input type="range" min={0.5} max={8} step={0.1} value={f.roas} onChange={(e) => set("roas", +e.target.value)} aria-label="ROAS you expect" />
            <b>{x2(f.roas)}x</b>
          </div>
          <div className="rc-kpis">
            <div><b>{Math.round(r.orders).toLocaleString("en-IN")}</b><span>Orders<br /><small>{inr(f.budget)} × {x2(f.roas)} ÷ {inr(f.price)}</small></span></div>
            <div><b>{inr(r.cac)}</b><span>CAC (cost per order)<br /><small>{inr(f.budget)} ÷ {Math.round(r.orders)} orders</small></span></div>
            <div><b>{inr(r.sales)}</b><span>Order value<br /><small>{inr(f.budget)} × {x2(f.roas)}</small></span></div>
          </div>
          <p className={r.net >= 0 ? "rc-good" : "rc-bad"}>{r.net >= 0 ? "You keep" : "You lose"} <b>{inr(Math.abs(r.net))}</b> after ads, product, shipping, COD fees and returns.</p>
          <p className="tl-fine">
            {losing ? "Every order loses money before ads, so more budget only loses more." : r.cac <= r.profit
              ? `Your CAC (${inr(r.cac)}) is below the ${inr(r.profit)} you keep per order, so each order makes ${inr(r.profit - r.cac)}.`
              : `Your CAC (${inr(r.cac)}) is above the ${inr(r.profit)} you keep per order. This budget needs ${Math.ceil(r.beOrders)} orders (ROAS ${x2(r.beRoas)}x) just to break even.`}
          </p>
        </section>
      </div>
    </div>
  );
}
