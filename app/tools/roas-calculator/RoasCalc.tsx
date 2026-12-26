"use client";
// Break-even ROAS & CAC for Indian D2C: GST, COD share, RTO, payment and COD fees (maths in lib/tools/roas.ts).
// ROAS and CAC are two views of the same thing (CAC = price ÷ ROAS), so typing one updates the other.
import { Mood } from "@/components/tools/Bunny";
import { Copy, Num, useDraft } from "@/components/tools/kit";
import { inr } from "@/lib/tools/discount";
import { ROAS_START, atRoas, roasCalc, type RoasInput } from "@/lib/tools/roas";

const x2 = (n: number) => (Number.isFinite(n) ? n.toFixed(2) + "x" : "–");
const up2 = (n: number) => Math.ceil(n * 100 - 1e-9) / 100; // a break-even must never be rounded down into a loss
const count = (n: number) => Math.round(n).toLocaleString("en-IN");

export default function RoasCalc() {
  const { v: f, set, setAll } = useDraft<RoasInput>("roas", ROAS_START);
  const r = roasCalc(f), me = atRoas(f, r.left, f.roas);
  const noPrice = f.price <= 0, losing = !noPrice && r.left <= 0, ok = !noPrice && !losing;
  const be = up2(r.beRoas), goal = Number.isFinite(r.targetRoas) ? up2(r.targetRoas) : Infinity;
  const n = (k: keyof RoasInput) => ({ value: f[k], onChange: (x: number) => set(k, x) });

  // The table: round numbers, plus break-even, the profit goal and where they are now
  const marks = new Map<number, string>();
  if (ok) { marks.set(be, "Break-even"); if (f.margin > 0 && Number.isFinite(goal)) marks.set(goal, `${f.margin}% profit`); }
  const mine = +f.roas.toFixed(2);
  if (mine > 0) marks.set(mine, marks.has(mine) ? `You · ${marks.get(mine)}` : "You");
  const plain = [1.5, 2, 2.5, 3, 4, 5, 6].filter((x) => ![...marks.keys()].some((m) => Math.abs(m - x) < 0.13));
  const rows = [...plain, ...marks.keys()].sort((a, b) => a - b);

  const ledger: [string, number, string?][] = [
    ["Order value", f.price], ["Never collected (RTO)", -r.lost, `${Math.round((1 - r.delivered) * 100)}% of orders come back`],
    ["GST", -r.gst], ["Product", -r.product], ["Shipping & packing", -r.shipping], ["Return shipping", -r.returns], ["Payment & COD fees", -r.fees], ["Other costs", -f.other],
  ];
  const summary = ok ? [`Break-even ROAS: ${x2(be)}`, `Break-even CAC: ${inr(f.price / be)}`, Number.isFinite(goal) ? `For ${f.margin}% profit: ROAS ${x2(goal)}, CAC ${inr(f.price / goal)}` : "", `At ${x2(f.roas)} ROAS on ${inr(f.budget)}: CAC ${inr(me.cac)}, ${count(me.orders)} orders, ${me.profit >= 0 ? "profit" : "loss"} ${inr(Math.abs(me.profit))}`].filter(Boolean).join("\n") : "";

  return (
    <div className="rc">
      <div className="rc-form">
        <fieldset><legend>Your product</legend>
          <div className="rc-g">
            <Num label="Selling price" pre="₹" {...n("price")} help="What the customer pays, GST included" />
            <Num label="GST in that price" suf="%" max={40} {...n("gst")} help="5 or 18 for most products, 0 if not registered" />
            <Num label="Product cost" pre="₹" {...n("cogs")} help="For one unit" />
            <Num label="Shipping" pre="₹" {...n("ship")} help="Per order, to the customer" />
          </div>
        </fieldset>
        <fieldset><legend>COD and returns</legend>
          <div className="rc-g">
            <Num label="COD orders" suf="%" max={100} {...n("cod")} help="Of all orders" />
            <Num label="RTO" suf="%" max={100} {...n("rto")} help="COD orders that come back" />
          </div>
          <details className="rc-more"><summary>Packing, fees and other costs</summary>
            <div className="rc-g">
              <Num label="Packing" pre="₹" {...n("pack")} />
              <Num label="Return shipping" pre="₹" {...n("rtoCost")} help="Per RTO" />
              <Num label="Payment gateway" suf="%" max={100} {...n("gw")} help="On prepaid orders" />
              <Num label="COD fee" pre="₹" {...n("codFee")} help="Per delivered COD order" />
              <Num label="Other costs" pre="₹" {...n("other")} help="Per order: inserts, freebies" />
            </div>
          </details>
        </fieldset>
        <fieldset><legend>Your ads</legend>
          <div className="rc-g">
            <Num label="Ad spend" pre="₹" {...n("budget")} help="For a month, or any period" />
            <Num label="Profit you want" suf="%" max={90} {...n("margin")} help="Of sales after GST" />
            <Num label="ROAS" suf="x" max={100} {...n("roas")} help="From Ads Manager, or a guess" />
            <Num label="CAC" pre="₹" digits={0} value={f.roas > 0 ? f.price / f.roas : 0} onChange={(c) => set("roas", c > 0 && f.price > 0 ? f.price / c : 0)} help="Cost per order. Linked to ROAS." />
          </div>
        </fieldset>
        <button type="button" className="tl-ghost" onClick={() => setAll(ROAS_START)}>Reset to the example</button>
      </div>

      <div className="rc-out">
        {noPrice && <section className="tl-panel"><h2>Enter your selling price to start.</h2></section>}
        {losing && <section className="tl-panel rc-lose" role="status"><Mood mood="hiding" /><div><h2>You lose {inr(-r.left)} on every order before ads.</h2><p>No ROAS can fix this. Raise the price, push prepaid to cut RTO, or bring a cost down.</p></div></section>}
        {ok && (
          <>
            <section className="tl-panel hero" aria-live="polite">
              <div className="rc-top">
                <div><span>Break-even ROAS</span><b>{x2(be)}</b><small>Below this you lose money</small></div>
                <div><span>Break-even CAC</span><b>{inr(f.price / be)}</b><small>The most you can pay per order</small></div>
              </div>
              {f.margin > 0 && <p className="rc-goal">{Number.isFinite(goal) ? <>To keep <b>{f.margin}% profit</b>, aim for ROAS <b>{x2(goal)}</b> or more, which is a CAC of <b>{inr(f.price / goal)}</b> or less.</> : <>A {f.margin}% profit isn't possible at this price: even with free ads you keep less than that.</>}</p>}
            </section>

            <section className="tl-panel">
              <div className="rc-h"><h2>What {inr(f.budget)} of ads brings</h2><Copy text={summary} label="Copy summary" /></div>
              {f.roas > 0 && <div className={"rc-m" + (me.profit >= 0 ? "" : " bad")}><Mood mood={me.profit < 0 ? "hiding" : f.roas >= goal ? "happy" : "ok"} /><div><p className="rc-bub">{me.profit < 0 ? "Not coming out at this CAC." : f.roas >= goal ? "Carrots for everyone!" : "Profit, but under your goal."}</p><p className="rc-say">At <b>{x2(f.roas)}</b> you pay <b>{inr(me.cac)}</b> to get an order and <span className={me.profit >= 0 ? "pos" : "neg"}>{me.profit >= 0 ? "keep" : "lose"} <b>{inr(Math.abs(me.profit))}</b></span> after every cost.</p></div></div>}
              <table className="rc-t">
                <thead><tr><th scope="col">ROAS</th><th scope="col">CAC</th><th scope="col">Orders</th><th scope="col" className="wide">Sales</th><th scope="col">Profit</th></tr></thead>
                <tbody>{rows.map((x) => { const t = atRoas(f, r.left, x), tag = marks.get(x); return (
                  <tr key={x} className={tag?.startsWith("You") ? "me" : tag ? "mk" : ""}>
                    <th scope="row">{x2(x)}{tag && <small>{tag}</small>}</th><td>{inr(t.cac)}</td><td>{count(t.orders)}</td><td className="wide">{inr(t.sales)}</td>
                    <td className={tag === "Break-even" ? "" : t.profit >= 0 ? "pos" : "neg"}>{tag === "Break-even" ? "₹0" : inr(t.profit)}</td>
                  </tr>); })}</tbody>
              </table>
              <p className="tl-fine">CAC here is ad spend ÷ orders placed, the way Ads Manager counts them. With RTO, each <i>delivered</i> order costs you {f.roas > 0 ? inr(me.cac / Math.max(r.delivered, 0.01)) : "more"}. If some orders are repeat buyers, your cost per new customer is higher.</p>
            </section>
          </>
        )}
        {!noPrice && (
          <section className="tl-panel">
            <h2>Where {inr(f.price)} goes</h2>
            <p className="tl-fine">The average for every order placed.</p>
            <dl className="rc-l">{ledger.filter(([, v], i) => !i || Math.abs(v) >= 0.5).map(([k, v, note]) => <div key={k}><dt>{k}{note && <small>{note}</small>}</dt><dd>{inr(v)}</dd></div>)}
              <div className="sum"><dt>{losing ? "Lost before ads" : "Left for ads and profit"}</dt><dd>{inr(r.left)}</dd></div></dl>
            <p className="tl-fine">Assumes returned stock can be sold again. If it comes back damaged, add that to other costs.</p>
          </section>
        )}
        {ok && (
          <section className="tl-panel">
            <h2>Budget for a new ad account</h2>
            <div className="rc-g rc-test">
              <Num label="Creatives to test" max={100} digits={0} {...n("creatives")} />
              <Num label="Days" max={90} digits={0} {...n("days")} />
            </div>
            <dl className="rc-l">
              <div><dt>To test them<small>2 to 3 times your break-even CAC on each</small></dt><dd>{inr(r.testLow)} – {inr(r.testHigh)}<small>{f.days > 0 && `${inr(r.testLow / f.days)} – ${inr(r.testHigh / f.days)} a day`}</small></dd></div>
              <div><dt>To leave the learning phase<small>About 50 purchases a week per ad set</small></dt><dd>{inr(r.learnWeek)} a week<small>{inr(r.learnWeek / 7)} a day</small></dd></div>
            </dl>
            <p className="tl-fine">Rules of thumb, not Meta guarantees. Start with the test budget, then move winners towards the second number.</p>
          </section>
        )}
      </div>
      {ok && <div className="rc-mbar" aria-hidden="true"><span>Break-even ROAS <b>{x2(be)}</b></span><span>CAC <b>{inr(f.price / be)}</b></span></div>}
    </div>
  );
}
