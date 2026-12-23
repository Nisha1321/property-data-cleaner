"use client";
import Link from "next/link";
import { useState } from "react";
import { HouseArt } from "./house-art";

export interface StreetHouse { key: string; href: string; address: string; city: string; zip: string; price: string; size: string; evidence: string; status: "ready" | "needs_review" | "rejected" }
const TABS = [["", "All"], ["ready", "Lights on"], ["needs_review", "Needs a person"], ["rejected", "Rejected"]] as const;
const LABEL = { ready: "Ready", needs_review: "Needs a person", rejected: "Rejected" };
const PAGE = 48;

/** Every house, filtered while you type. The street shows the lights, and the list shows more numbers. */
export function HouseStreet({ houses, q, status, snow }: { houses: StreetHouse[]; q: string; status: string; snow: boolean }) {
  const [text, setText] = useState(q);
  const [only, setOnly] = useState(status);
  const [list, setList] = useState(false);
  const [max, setMax] = useState(PAGE);
  const find = text.trim().toLowerCase();
  const found = houses.filter((h) => !find || `${h.address} ${h.city} ${h.zip}`.toLowerCase().includes(find));
  const shown = found.filter((h) => !only || h.status === only);
  return <>
    <section className="tools"><label>Find a house<input type="search" value={text} placeholder="Address, city or ZIP" onChange={(e) => { setText(e.target.value); setMax(PAGE); }} /></label>
      <div className="chips" role="group" aria-label="Which houses">{TABS.map(([s, l]) => <button key={s} aria-pressed={only === s} onClick={() => { setOnly(s); setMax(PAGE); }}>{l} <b>{found.filter((h) => !s || h.status === s).length}</b></button>)}</div>
      <button className="btn plain" onClick={() => setList(!list)}>{list ? "Show as a street" : "Show as a list"}</button></section>
    <p className="sr" aria-live="polite">{shown.length} houses shown</p>
    {!shown.length ? <p>No houses match. <button className="btn plain" onClick={() => { setText(""); setOnly(""); }}>Show all houses</button></p>
      : list ? <section className="sheet scroll"><table className="cards"><thead><tr><th>Address</th><th>City</th><th className="n">Price</th><th className="n">Size</th><th>Evidence</th><th>Status</th></tr></thead><tbody>
        {shown.slice(0, max).map((h) => <tr key={h.key}><td><Link prefetch={false} href={h.href}>{h.address}</Link></td><td>{h.city} {h.zip}</td><td className="n">{h.price}</td><td className="n" data-l="Sq ft">{h.size}</td><td>{h.evidence}</td><td><span className={`tag ${h.status}`}>{LABEL[h.status]}</span></td></tr>)}</tbody></table></section>
        : <ul className="plots">{shown.slice(0, max).map((h) => <li key={h.key}><Link prefetch={false} href={h.href} className={h.status}><HouseArt status={h.status} name={h.key} snow={snow} />
          <b>{h.address}</b><span>{h.city}</span><span className="plot-price">{h.price}</span><span className="plot-more">{h.status === "ready" ? h.evidence : LABEL[h.status]}</span></Link></li>)}</ul>}
    {shown.length > max && <button className="btn" style={{ justifySelf: "center" }} onClick={() => setMax(max + PAGE)}>Show more houses ({shown.length - max} left)</button>}
  </>;
}
