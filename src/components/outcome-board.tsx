import Link from "next/link";
import type { ProblemLine, Report } from "@/lib/rules/report";
import { ProblemTable } from "./problem-table";

/** The review filter that shows this problem, if a person can answer it. */
function questions(id: string): string {
  const [type, field, kind] = id.split(":");
  if (type === "conflict") return "/review?kind=conflict";
  if (type === "pair") return "/review?kind=possible_duplicate";
  if (type !== "problem" || field === "listed_date" || (kind === "missing" && !["zip", "sqft", "list_price", "city", "state"].includes(field))) return "/review?later=1";
  return `/review?kind=${kind}`;
}
const PARTS = [["auto", "fixed by the rules"], ["person", "decided by a person"], ["setAside", "set aside"], ["open", "still open"]] as const;

function Bars({ lines, of, max, linked }: { lines: ProblemLine[]; of: "open" | "auto"; max: number; linked?: boolean }) {
  return <ul className={`bars ${of}`}>{lines.map((l) => {
    const inside = <><span className="bar-name">{l.label}</span><span className="bar-track"><i style={{ width: `${Math.max(2, (l[of] / max) * 100)}%` }} /></span><b>{l[of]}</b></>;
    return <li key={l.id}>{linked ? <Link href={questions(l.id)}>{inside}</Link> : <div>{inside}</div>}</li>;
  })}</ul>;
}

/** The same numbers as the table, drawn so the biggest ones are seen first. */
export function OutcomeBoard({ report, before = false }: { report: Report; before?: boolean }) {
  const { totals, lines } = report;
  if (!totals.found) return <p>No problems found.</p>;
  const open = lines.filter((l) => l.open), auto = lines.filter((l) => l.auto).sort((a, b) => b.auto - a.auto);
  return <div className="board">
    <div className="split" role="img" aria-label={PARTS.map(([k, name]) => `${totals[k]} ${name}`).join(", ")}>
      {PARTS.filter(([k]) => totals[k]).map(([k]) => <i key={k} className={k} style={{ flexGrow: totals[k] }} />)}</div>
    <dl className="split-key">{PARTS.filter(([k]) => totals[k]).map(([k, name]) => <div key={k} className={k}><dt>{before && k === "open" ? "need a person" : name}</dt><dd>{totals[k]}</dd></div>)}</dl>
    <div className="halves">
      <section className="stack"><h3>{before ? "Needs a person" : "Waiting for a person"}</h3>{open.length ? <Bars lines={open} of="open" max={Math.max(...open.map((l) => l.open))} linked={!before} /> : <p>Nothing is waiting.</p>}</section>
      <section className="stack"><h3>Fixed by the rules</h3>{auto.length ? <Bars lines={auto} of="auto" max={Math.max(...auto.map((l) => l.auto))} /> : <p>Nothing needed fixing.</p>}</section>
    </div>
    <details><summary>Show every number in a table</summary><ProblemTable report={report} before={before} /></details>
  </div>;
}
