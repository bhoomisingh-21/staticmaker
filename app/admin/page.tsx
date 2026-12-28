// /admin: who uses Burrow and what they do. Only for the emails in ADMIN_EMAILS (or OPENAI_ALLOWED_EMAILS).
// Reads Supabase: users, logins, events, waitlist (see supabase/schema.sql). ?u=email shows one person.
import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { COOKIE, readSession } from "@/lib/auth/session";
import { count, dbOn, q, type Ev } from "@/lib/db/events";
import "./admin.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · Burrow", robots: { index: false, follow: false } };

type U = { email: string; name: string | null; picture: string | null; first_seen: string; last_seen: string; login_count: number; country: string | null; first_method: string | null; plan: string };
type L = { email: string; at: string; method: string | null; device: string | null; country: string | null };
type W = { email: string; tool: string; at: string; country: string | null };

const admins = () => (process.env.ADMIN_EMAILS || process.env.OPENAI_ALLOWED_EMAILS || "").split(/[,;\s]+/).map((x) => x.replace(/["'<>]/g, "").trim().toLowerCase()).filter(Boolean);
const IST = (d: string | Date) => new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const dayKey = (d: string | Date) => new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const ago = (d: string) => { const m = Math.round((Date.now() - +new Date(d)) / 60000); return m < 1 ? "just now" : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`; };
const iso = (daysBack: number) => new Date(Date.now() - daysBack * 864e5).toISOString();
const NAMES: Record<string, string> = { page_view: "Viewed a page", sign_up: "Signed up", login: "Signed in", generate_ad: "Made an ad", generate_image: "Made an AI image", download: "Downloaded", copy_image: "Copied an image", edit: "Edited", resize: "Resized", use_tool: "Used a free tool", scene_pick: "Picked a scene", early_access: "Joined early access" };
const nice = (e: string) => NAMES[e] || e.replace(/_/g, " ");
const who = (e: Pick<Ev, "email" | "vid">) => e.email || `Visitor ${(e.vid || "").slice(0, 5)}`;

export default async function Admin({ searchParams }: { searchParams: Promise<{ u?: string }> }) {
  const me = await readSession((await cookies()).get(COOKIE)?.value);
  if (!me) redirect("/signin?next=/admin");
  if (!admins().includes((me.email || "").toLowerCase())) notFound();
  const { u } = await searchParams;
  if (!dbOn()) return <main className="ad"><h1>Admin</h1><p className="ad-note">The database isn't connected. Add BURROW_DB_URL and BURROW_DB_KEY in Vercel, then redeploy.</p></main>;
  return u ? <Person email={u.toLowerCase()} /> : <Overview />;
}

async function Overview() {
  const [users, ev, wait, total, today, week, waitN] = await Promise.all([
    q<U>("users?select=email,name,picture,first_seen,last_seen,login_count,country,first_method,plan&order=last_seen.desc&limit=500"),
    q<Ev>(`events?select=at,email,vid,event,path,props,device,country&at=gte.${iso(14)}&order=at.desc&limit=20000`),
    q<W>("waitlist?select=email,tool,at,country&order=at.desc&limit=200"),
    count("users"), count("users", `first_seen=gte.${iso(1)}`), count("users", `first_seen=gte.${iso(7)}`), count("waitlist"),
  ]);
  const wk = ev.filter((e) => e.at >= iso(7)), td = ev.filter((e) => dayKey(e.at) === dayKey(new Date()));
  const people = (list: Ev[]) => new Set(list.map((e) => e.email || "v:" + e.vid)).size;
  const did = (list: Ev[], names: string[]) => new Set(list.filter((e) => names.includes(e.event)).map((e) => e.email || "v:" + e.vid)).size;
  // last 14 days: visitors and sign-ups per day
  const days = Array.from({ length: 14 }, (_, i) => dayKey(new Date(Date.now() - (13 - i) * 864e5)));
  const perDay = days.map((d) => ({ d, v: people(ev.filter((e) => dayKey(e.at) === d)), s: users.filter((x) => dayKey(x.first_seen) === d).length }));
  const top = Math.max(1, ...perDay.map((x) => x.v));
  const tally = (list: string[]) => Object.entries(list.reduce<Record<string, number>>((a, k) => ((a[k] = (a[k] || 0) + 1), a), {})).sort((a, b) => b[1] - a[1]);
  const pages = tally(wk.filter((e) => e.event === "page_view").map((e) => e.path || "/")).slice(0, 10);
  const actions = tally(wk.filter((e) => e.event !== "page_view").map((e) => e.event)).slice(0, 10);
  const funnel = [["Visited", people(wk)], ["Signed in", new Set(wk.filter((e) => e.email).map((e) => e.email)).size], ["Made an ad or image", did(wk, ["generate_ad", "generate_image"])], ["Downloaded", did(wk, ["download", "copy_image"])]] as [string, number][];
  const byUser = ev.reduce<Record<string, number>>((a, e) => (e.email && e.event !== "page_view" ? ((a[e.email] = (a[e.email] || 0) + 1), a) : a), {});
  const feed = ev.filter((e) => e.event !== "page_view").slice(0, 40);
  return (
    <main className="ad">
      <header className="ad-top"><div><h1>Burrow admin</h1><p className="ad-note">Updated {IST(new Date())} IST. Activity covers the last 14 days.</p></div><Link className="ad-btn" href="/admin">↻ Refresh</Link></header>
      <section className="ad-kpi">
        <K n={total} l="Total users" /><K n={today} l="New today" /><K n={week} l="New this week" />
        <K n={people(td)} l="Visitors today" /><K n={people(wk)} l="Visitors, 7 days" /><K n={did(wk, ["generate_ad", "generate_image"])} l="Made ads, 7 days" /><K n={waitN} l="Early access list" />
      </section>
      <div className="ad-two">
        <section className="ad-card"><h2>Visitors and sign-ups, 14 days</h2>
          <div className="ad-bars">{perDay.map((x) => <div key={x.d} title={`${x.d}: ${x.v} visitors, ${x.s} sign-ups`}><span style={{ height: `${(x.v / top) * 100}%` }}>{x.s > 0 && <i style={{ height: `${Math.min(100, (x.s / Math.max(1, x.v)) * 100)}%` }} />}</span><small>{x.d.slice(8)}</small></div>)}</div>
          <p className="ad-legend"><i className="v" /> visitors <i className="s" /> sign-ups</p>
        </section>
        <section className="ad-card"><h2>Funnel, 7 days</h2>
          <ol className="ad-fun">{funnel.map(([l, n], i) => <li key={l}><span style={{ width: `${Math.max(4, (n / Math.max(1, funnel[0][1])) * 100)}%` }} /><b>{n}</b><em>{l}</em>{i > 0 && funnel[i - 1][1] > 0 && <small>{Math.round((n / funnel[i - 1][1]) * 100)}%</small>}</li>)}</ol>
        </section>
      </div>
      <div className="ad-two">
        <section className="ad-card"><h2>Top pages, 7 days</h2><Rows list={pages} /></section>
        <section className="ad-card"><h2>Top actions, 7 days</h2><Rows list={actions.map(([k, n]) => [nice(k), n])} /></section>
      </div>
      <section className="ad-card"><h2>Live activity</h2>
        {feed.length ? <ul className="ad-feed">{feed.map((e, i) => <li key={i}><time>{ago(e.at)}</time>{e.email ? <Link href={`/admin?u=${encodeURIComponent(e.email)}`}>{e.email}</Link> : <span>{who(e)}</span>}<b>{nice(e.event)}</b>{e.props && <em>{Object.values(e.props).join(" · ")}</em>}<small>{e.path}</small></li>)}</ul> : <p className="ad-note">No activity yet. It appears here as people use the site.</p>}
      </section>
      <section className="ad-card"><h2>Users ({total})</h2>
        <div className="ad-scroll"><table className="ad-t"><thead><tr><th>Person</th><th>Joined</th><th>Last seen</th><th>Sign-ins</th><th>Actions (14d)</th><th>Via</th><th>Country</th></tr></thead>
          <tbody>{users.map((x) => <tr key={x.email}><td><Link href={`/admin?u=${encodeURIComponent(x.email)}`} className="ad-who">{x.picture ? <img src={x.picture} alt="" width={26} height={26} referrerPolicy="no-referrer" /> : <i>{(x.name || x.email)[0]?.toUpperCase()}</i>}<span><b>{x.name || "—"}</b>{x.email}</span></Link></td><td>{IST(x.first_seen)}</td><td>{ago(x.last_seen)}</td><td>{x.login_count}</td><td>{byUser[x.email] || 0}</td><td>{x.first_method || "—"}</td><td>{x.country || "—"}</td></tr>)}</tbody></table></div>
      </section>
      <section className="ad-card"><h2>Early access list ({waitN})</h2>
        {wait.length ? <div className="ad-scroll"><table className="ad-t"><thead><tr><th>Email</th><th>Tool</th><th>When</th><th>Country</th></tr></thead><tbody>{wait.map((w) => <tr key={w.email + w.tool}><td>{w.email}</td><td>{w.tool === "ad-library" ? "Spy (Ad Library)" : "Analysis (Ads Manager)"}</td><td>{IST(w.at)}</td><td>{w.country || "—"}</td></tr>)}</tbody></table></div> : <p className="ad-note">Nobody yet.</p>}
      </section>
    </main>
  );
}

async function Person({ email }: { email: string }) {
  const e = encodeURIComponent(email);
  const [[user], ev, logins] = await Promise.all([
    q<U>(`users?select=email,name,picture,first_seen,last_seen,login_count,country,first_method,plan&email=eq.${e}&limit=1`),
    q<Ev>(`events?select=at,email,vid,event,path,props,device,country&email=eq.${e}&order=at.desc&limit=300`),
    q<L>(`logins?select=email,at,method,device,country&email=eq.${e}&order=at.desc&limit=50`),
  ]);
  const made = ev.filter((x) => ["generate_ad", "generate_image"].includes(x.event)).length, down = ev.filter((x) => ["download", "copy_image"].includes(x.event)).length;
  return (
    <main className="ad">
      <p><Link href="/admin" className="ad-back">← All users</Link></p>
      <header className="ad-top ad-me">{user?.picture ? <img src={user.picture} alt="" width={56} height={56} referrerPolicy="no-referrer" /> : <i>{(user?.name || email)[0]?.toUpperCase()}</i>}<div><h1>{user?.name || email}</h1><p className="ad-note">{email}{user ? ` · joined ${IST(user.first_seen)} via ${user.first_method || "?"} · last seen ${ago(user.last_seen)}${user.country ? ` · ${user.country}` : ""}` : ""}</p></div></header>
      <section className="ad-kpi"><K n={user?.login_count || 0} l="Sign-ins" /><K n={ev.filter((x) => x.event === "page_view").length} l="Pages viewed" /><K n={made} l="Ads / images made" /><K n={down} l="Downloads" /></section>
      <div className="ad-two">
        <section className="ad-card"><h2>What they did</h2>
          {ev.length ? <ul className="ad-feed">{ev.map((x, i) => <li key={i}><time>{IST(x.at)}</time><b>{nice(x.event)}</b>{x.props && <em>{Object.values(x.props).join(" · ")}</em>}<small>{x.path}</small></li>)}</ul> : <p className="ad-note">No activity saved yet.</p>}
        </section>
        <section className="ad-card"><h2>Sign-ins</h2>
          {logins.length ? <ul className="ad-feed">{logins.map((x, i) => <li key={i}><time>{IST(x.at)}</time><b>{x.method || "sign-in"}</b><small>{x.device || ""}{x.country ? " · " + x.country : ""}</small></li>)}</ul> : <p className="ad-note">None.</p>}
        </section>
      </div>
    </main>
  );
}

const K = ({ n, l }: { n: number; l: string }) => <div className="ad-k"><b>{n.toLocaleString("en-IN")}</b><span>{l}</span></div>;
const Rows = ({ list }: { list: [string, number][] }) => list.length ? <ul className="ad-rows">{list.map(([k, n]) => <li key={k}><span>{k}</span><b>{n}</b></li>)}</ul> : <p className="ad-note">Nothing yet.</p>;
