// The maths behind the break-even ROAS & CAC calculator. Pure functions, no UI.
// Meta counts a purchase when the order is PLACED, so everything here is an average per order placed:
// ROAS = order value ÷ ad spend, and CAC = ad spend ÷ orders placed (each order counted as one customer).
export type RoasInput = {
  price: number; gst: number; cogs: number; pack: number; ship: number; other: number;
  gw: number; cod: number; codFee: number; rto: number; rtoCost: number;
  margin: number; budget: number; roas: number; creatives: number; days: number;
};
export const ROAS_START: RoasInput = { price: 999, gst: 18, cogs: 250, pack: 30, ship: 70, other: 0, gw: 2, cod: 60, codFee: 35, rto: 25, rtoCost: 70, margin: 10, budget: 30000, roas: 3.5, creatives: 5, days: 7 };
const pct = (n: number) => Math.min(100, Math.max(0, n)) / 100;

export function roasCalc(f: RoasInput) {
  const cod = pct(f.cod), rtoRate = cod * pct(f.rto), delivered = 1 - rtoRate;
  const lost = rtoRate * f.price;                             // orders that came back: money you never collect
  const collected = f.price - lost;
  const gst = collected * (f.gst / (100 + f.gst));            // GST sits inside the selling price
  const net = collected - gst;                                // sales after GST
  const product = f.cogs * delivered;                         // returned stock can be sold again
  const shipping = f.ship + f.pack;                           // paid on every order, delivered or not
  const returns = rtoRate * f.rtoCost;
  const fees = (1 - cod) * f.price * (f.gw / 100) + (cod - rtoRate) * f.codFee;
  const left = net - product - shipping - returns - fees - f.other; // what's left for ads = break-even CAC
  const target = left - pct(f.margin) * net;                  // CAC that still leaves the profit you want
  return {
    delivered, lost, collected, gst, net, product, shipping, returns, fees, left, target,
    beRoas: left > 0 ? f.price / left : Infinity,
    targetRoas: target > 0 ? f.price / target : Infinity,
    // Rules of thumb: judge a creative after 2–3× break-even CAC; Meta wants about 50 results a week per ad set
    testLow: f.creatives * 2 * Math.max(left, 0), testHigh: f.creatives * 3 * Math.max(left, 0),
    learnWeek: 50 * Math.max(target > 0 ? target : left, 0),
  };
}

// What a budget brings at one ROAS
export function atRoas(f: RoasInput, left: number, roas: number) {
  const sales = f.budget * roas, orders = f.price > 0 ? sales / f.price : 0;
  return { roas, cac: roas > 0 ? f.price / roas : Infinity, orders, sales, profit: orders * left - f.budget };
}
