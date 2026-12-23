"use client";
import { useState } from "react";
import type { SourceScore } from "@/lib/rules/report";
import { SourceBuilding } from "./house-art";

const pct = (n: number) => `${Math.round(n * 100)}%`;
/** Choose a building to see what that source gets wrong. */
export function SourceStreet({ sources }: { sources: SourceScore[] }) {
  const [at, setAt] = useState(0);
  const s = sources[Math.min(at, sources.length - 1)];
  const most = Math.max(...sources.map((x) => x.rows));
  const max = Math.max(1, ...s.problems.map(([, n]) => n));
  return <>
    <div className="block" role="group" aria-label="Sources">{sources.map((x, n) => <button key={x.source} aria-pressed={x === s} onClick={() => setAt(n)}>
      <SourceBuilding rate={x.rate} tall={x.rows / most} /><b>{pct(x.rate)}</b><span>{x.source}</span></button>)}</div>
    <div className="told" aria-live="polite"><div className="stack"><h2>{s.source}</h2><p>{s.passed} of its {s.rows} rows arrived with nothing to check.</p>
      <p>{s.problems.length ? `Its most common problem is "${s.problems[0][0]}", ${s.problems[0][1]} ${s.problems[0][1] === 1 ? "time" : "times"}. Ask this source to fix that first.` : "There is nothing to ask this source for."}</p></div>
      <ul className="bars open">{s.problems.slice(0, 6).map(([name, n]) => <li key={name}><div><span className="bar-name">{name}</span><span className="bar-track"><i style={{ width: `${(n / max) * 100}%` }} /></span><b>{n}</b></div></li>)}</ul></div>
  </>;
}
