"use client";
import Link from "next/link";
import { useState } from "react";
import type { Report } from "@/lib/rules/report";
import { HouseArt } from "./house-art";
import { ProblemTable } from "./problem-table";

type Part = "auto" | "person" | "setAside" | "open";
const PARTS: Part[] = ["auto", "person", "setAside", "open"];
/** Settled problems have their lights on, set aside is an empty lot, and an open one still needs a person. */
const LOOK = { auto: ["ready", "rules"], person: ["ready", "people"], setAside: ["rejected", ""], open: ["needs_review", "open"] } as const;

/** The review filter that shows this problem, if a person can answer it. */
function questions(id: string): string {
  const [type, field, kind] = id.split(":");
  if (type === "conflict") return "/review?kind=conflict";
  if (type === "pair") return "/review?kind=possible_duplicate";
  if (type !== "problem" || field === "listed_date" || (kind === "missing" && !["zip", "sqft", "list_price", "city", "state"].includes(field))) return "/review?later=1";
  return `/review?kind=${kind}`;
}

/** Where every problem ended up, as four houses. A bigger house holds more problems, and choosing one shows what is inside. */
export function OutcomeBoard({ report, before = false, snow = false }: { report: Report; before?: boolean; snow?: boolean }) {
  const { totals, lines } = report;
  const parts = PARTS.filter((k) => totals[k]);
  const [part, setPart] = useState<Part>(totals.auto ? "auto" : parts[0] ?? "auto");
  if (!totals.found) return <p>No problems found.</p>;
  const names: Record<Part, string> = { auto: "Fixed by the rules", person: "Decided by a person", setAside: "Set aside", open: before ? "Need a person" : "Still open" };
  const means: Record<Part, string> = {
    auto: "Safe changes that do not alter the meaning. The original is always kept.", person: "Someone looked and answered. Their name is in the history.",
    setAside: "Not used, because a better value or record exists.", open: before ? "The rules will not guess these. They will wait on the Review page." : "Waiting for an answer. Choose one to see its questions.",
  };
  const most = Math.max(...parts.map((k) => totals[k]));
  const list = lines.filter((l) => l[part]).sort((a, b) => b[part] - a[part]);
  const max = Math.max(...list.map((l) => l[part]));
  return <div className="board">
    <div className="sheet ends-up">
      <div className="lots" role="group" aria-label="Choose a group">{parts.map((k) => <button key={k} aria-pressed={part === k} onClick={() => setPart(k)}>
        <span className="lot-art"><span style={{ width: `${(6 + 4.5 * Math.sqrt(totals[k] / most)).toFixed(1)}rem` }}><HouseArt status={LOOK[k][0]} name={LOOK[k][1]} snow={snow} /></span></span><b>{totals[k]}</b>{names[k]}</button>)}</div>
      <div className="inside" aria-live="polite"><div className="stack"><h3>{names[part]}</h3><p>{means[part]}</p></div>
        <ul className="bars">{list.slice(0, 10).map((l) => {
          const inside = <><span className="bar-name">{l.label}</span><span className="bar-track"><i style={{ width: `${Math.max(2, (l[part] / max) * 100)}%` }} /></span><b>{l[part]}</b></>;
          return <li key={l.id}>{part === "open" && !before ? <Link href={questions(l.id)}>{inside}</Link> : <div>{inside}</div>}</li>;
        })}</ul></div>
    </div>
    <details><summary>Show every number in a table</summary><ProblemTable report={report} before={before} /></details>
  </div>;
}
