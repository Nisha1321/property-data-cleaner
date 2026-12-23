"use client";
import Link from "next/link";
import { useState } from "react";
import type { Report } from "@/lib/rules/report";
import { ProblemTable } from "./problem-table";

type Part = "auto" | "person" | "setAside" | "open";
const PARTS: Part[] = ["auto", "person", "setAside", "open"];
/** More windows than this would be too small to see, so each one then stands for several problems. */
const MOST = 700;

/** The review filter that shows this problem, if a person can answer it. */
function questions(id: string): string {
  const [type, field, kind] = id.split(":");
  if (type === "conflict") return "/review?kind=conflict";
  if (type === "pair") return "/review?kind=possible_duplicate";
  if (type !== "problem" || field === "listed_date" || (kind === "missing" && !["zip", "sqft", "list_price", "city", "state"].includes(field))) return "/review?later=1";
  return `/review?kind=${kind}`;
}

/** Every problem is one window. A settled one is lit. Choosing a group shows what is in it. */
export function OutcomeBoard({ report, before = false }: { report: Report; before?: boolean }) {
  const { totals, lines } = report;
  const parts = PARTS.filter((k) => totals[k]);
  const [part, setPart] = useState<Part>(totals.auto ? "auto" : parts[0] ?? "auto");
  if (!totals.found) return <p>No problems found.</p>;
  const names: Record<Part, string> = { auto: "Fixed by the rules", person: "Decided by a person", setAside: "Set aside", open: before ? "Need a person" : "Still open" };
  const means: Record<Part, string> = {
    auto: "Safe changes that do not alter the meaning. The original is always kept.", person: "Someone looked and answered. Their name is in the history.",
    setAside: "Not used, because a better value or record exists.", open: before ? "The rules will not guess these. They will wait on the Review page." : "Waiting for an answer. Choose one to see its questions.",
  };
  const each = Math.ceil(totals.found / MOST);
  const list = lines.filter((l) => l[part]).sort((a, b) => b[part] - a[part]);
  const max = Math.max(...list.map((l) => l[part]));
  return <div className="board">
    <div className={`night pick-${part}`}>
      <div className="windows" aria-hidden="true">{parts.flatMap((k) => Array.from({ length: Math.max(1, Math.round(totals[k] / each)) }, (_, n) => <i key={k + n} className={k} onClick={() => setPart(k)} />))}</div>
      <div className="groups" role="group" aria-label="Choose a group">{parts.map((k) => <button key={k} className={k} aria-pressed={part === k} onClick={() => setPart(k)}><b>{totals[k]}</b><span><i aria-hidden="true" />{names[k]}</span></button>)}</div>
      <div className="inside" aria-live="polite"><div className="stack"><h3>{names[part]}</h3><p>{means[part]}</p>{each > 1 && <p>Each window is about {each} problems.</p>}</div>
        <ul className="bars">{list.slice(0, 10).map((l) => {
          const inside = <><span className="bar-name">{l.label}</span><span className="bar-track"><i style={{ width: `${Math.max(2, (l[part] / max) * 100)}%` }} /></span><b>{l[part]}</b></>;
          return <li key={l.id}>{part === "open" && !before ? <Link href={questions(l.id)}>{inside}</Link> : <div>{inside}</div>}</li>;
        })}</ul></div>
    </div>
    <details><summary>Show every number in a table</summary><ProblemTable report={report} before={before} /></details>
  </div>;
}
