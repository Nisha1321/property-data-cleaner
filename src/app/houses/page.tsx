import Link from "next/link";
import { agreement } from "@/lib/rules/export";
import { showValue } from "@/lib/rules/row";
import { loadState } from "@/lib/store";
import { houseLink } from "@/lib/view";

const TABS = [["", "All"], ["ready", "Ready"], ["needs_review", "Needs a person"], ["rejected", "Rejected"]] as const;
const LABEL = { ready: "Ready", needs_review: "Needs a person", rejected: "Rejected" };
const PAGE = 200;
export default async function Houses({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status = "", q = "" } = await searchParams;
  const { houses } = await loadState();
  const text = q.trim().toLowerCase();
  const list = houses.filter((h) => (!status || h.status === status) && (!text || `${h.address} ${h.values.city ?? ""} ${h.values.zip ?? ""}`.toLowerCase().includes(text)));
  return <>
    <section className="row between dusk"><h1>Houses</h1><a className="btn main" href="/api/export">Export {houses.filter((h) => h.status === "ready").length} clean houses</a></section>
    <section className="stack"><form className="row" style={{ alignItems: "end" }}><label>Address, city or ZIP<input type="search" name="q" defaultValue={q} /></label>{status && <input type="hidden" name="status" value={status} />}<button className="btn">Search</button></form>
      <nav className="filters" aria-label="Filter houses">{TABS.map(([s, l]) => <Link key={s} href={`/houses?${new URLSearchParams({ ...(s && { status: s }), ...(q && { q }) })}`} aria-current={status === s ? "page" : undefined}>{l} {houses.filter((h) => !s || h.status === s).length}</Link>)}</nav></section>
    <section className="sheet scroll">{list.length ? <table className="cards"><thead><tr><th>Address</th><th>City</th><th className="n">Price</th><th className="n">Size</th><th>Evidence</th><th>Status</th></tr></thead><tbody>
      {list.slice(0, PAGE).map((h) => <tr key={h.key}><td><Link prefetch={false} href={houseLink(h.key)}>{h.address}</Link></td><td>{h.values.city ?? "City unclear"}, {h.values.state} {h.values.zip}</td><td className="n">{showValue("list_price", h.values.list_price)}</td><td className="n" data-l="Sq ft">{showValue("sqft", h.values.sqft)}</td><td>{agreement(h)}</td><td><span className={`tag ${h.status}`}>{LABEL[h.status]}</span></td></tr>)}</tbody></table>
      : <p>No houses match. <Link href="/houses">Show all houses</Link></p>}{list.length > PAGE && <p className="hint">Showing the first {PAGE} of {list.length}. Search to narrow it down.</p>}</section>
  </>;
}
