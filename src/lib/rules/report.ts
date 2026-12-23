import { MOVING, type House, type Issue } from "./houses";
import { FIELD_LABELS, HOUSE_FIELDS, type CleanRow, type Decision, type FixRule, type HouseField, type ProblemKind } from "./types";

export interface ProblemLine { id: string; label: string; found: number; auto: number; person: number; setAside: number; open: number }
export interface Report {
  rows: { received: number; used: number; rejected: number };
  houses: { total: number; ready: number; needsReview: number; rejected: number };
  repeats: number;
  lines: ProblemLine[];
  totals: { found: number; auto: number; person: number; setAside: number; open: number };
}

const FIX_LABELS: Record<FixRule, string> = {
  letter_case: "letter case", spaces: "extra spaces", known_spelling: "known misspelling", number_format: "written as text",
  date_format: "mixed format", zip_plus_four: "ZIP+4 shortened", street_suffix: "street wording",
};
const PROBLEM_LABELS: Record<ProblemKind, string> = {
  impossible: "impossible value", missing: "blank", invalid: "not valid", unusual: "unusual for this house",
  unclear_date: "could be two dates", future_date: "in the future",
};

/** Counts every problem once and says where it ended up, so found always equals the sum of the rest. */
export function buildReport(rows: CleanRow[], houses: House[], issues: Issue[], decisions: Decision[]): Report {
  const lines = new Map<string, ProblemLine>();
  const add = (id: string, label: string, to: "auto" | "person" | "setAside" | "open", n = 1) => {
    const l = lines.get(id) ?? { id, label, found: 0, auto: 0, person: 0, setAside: 0, open: 0 };
    l.found += n; l[to] += n;
    lines.set(id, l);
  };
  const name = (f: string) => FIELD_LABELS[f as HouseField] ?? f;
  const houseOf = new Map(houses.flatMap((h) => h.rows.map((r) => [r, h] as const)));

  for (const r of rows) {
    if (r.rejected) { add("row:rejected", "Row cannot be used", "setAside"); continue; }
    for (const x of r.fixes) add(`fix:${x.field}:${x.rule}`, `${name(x.field)}: ${FIX_LABELS[x.rule]}`, "auto");
    const h = houseOf.get(r)!;
    for (const p of r.problems) {
      const f = h.fields[p.field as HouseField];
      add(`problem:${p.field}:${p.kind}`, `${name(p.field)}: ${PROBLEM_LABELS[p.kind]}`,
        h.rejected ? "person" : f.issue ? "open" : f.decidedBy ? "person" : "setAside");
    }
  }
  for (const h of houses) for (const f of HOUSE_FIELDS) {
    if (MOVING.includes(f) || new Set(h.rows.map((r) => r.values[f]).filter((v) => v != null)).size < 2) continue;
    add(`conflict:${f}`, `${name(f)}: sources disagree`, h.rejected ? "person" : h.fields[f].issue ? "open" : "person");
  }
  const repeats = houses.reduce((n, h) => n + h.rows.length - 1, 0);
  if (repeats) add("repeat", "Repeat record of the same house", "auto", repeats);
  const unsure = issues.filter((i) => i.kind === "possible_duplicate").length;
  if (unsure) add("pair", "Might be the same house", "open", unsure);
  const answers = new Map(decisions.filter((d) => d.kind === "match").map((d) => [d.target, d.action]));
  const answered = [...answers.values()].filter((a) => a !== "reopen").length;
  if (answered) add("pair", "Might be the same house", "person", answered);

  const list = [...lines.values()].sort((a, b) => b.open - a.open || b.found - a.found);
  const sum = (k: "found" | "auto" | "person" | "setAside" | "open") => list.reduce((n, l) => n + l[k], 0);
  const rejected = rows.filter((r) => r.rejected).length;
  const by = (s: House["status"]) => houses.filter((h) => h.status === s).length;
  return {
    rows: { received: rows.length, used: rows.length - rejected, rejected },
    houses: { total: houses.length, ready: by("ready"), needsReview: by("needs_review"), rejected: by("rejected") },
    repeats, lines: list,
    totals: { found: sum("found"), auto: sum("auto"), person: sum("person"), setAside: sum("setAside"), open: sum("open") },
  };
}

export interface SourceScore { source: string; rows: number; passed: number; rate: number; worst: string | null; problems: [string, number][] }
/** Share of a source's rows that needed no person. It measures how tidy a source is, not whether it is true. */
export function scoreSources(rows: CleanRow[]): SourceScore[] {
  const by = new Map<string, CleanRow[]>();
  for (const r of rows) by.set(r.source, [...(by.get(r.source) ?? []), r]);
  return [...by].map(([source, rs]) => {
    const passed = rs.filter((r) => !r.rejected && !r.problems.length).length;
    const counts = new Map<string, number>();
    for (const p of rs.flatMap((r) => r.problems)) {
      const k = `${name(p.field)} ${PROBLEM_LABELS[p.kind]}`;
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    const problems = [...counts].sort((a, b) => b[1] - a[1]);
    const worst = problems[0];
    return { source, rows: rs.length, passed, rate: passed / rs.length, worst: worst ? `${worst[0]} (${worst[1]})` : null, problems };
  }).sort((a, b) => a.rate - b.rate);
  function name(f: string) { return FIELD_LABELS[f as HouseField] ?? f; }
}
