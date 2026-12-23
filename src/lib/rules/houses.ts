import { findUnsurePairs, pairKey } from "./match";
import { houseKeyOf, showValue } from "./row";
import {
  CRITICAL_FIELDS, FIELD_LABELS, HOUSE_FIELDS, type CleanRow, type Decision, type HouseField, type Problem, type Value,
} from "./types";

export type IssueKind = "possible_duplicate" | "impossible" | "invalid" | "conflict" | "unusual" | "missing" | "date";
/** Lower comes first in the queue. A wrong merge does the most damage, so it leads. */
export const ISSUE_ORDER: Record<IssueKind, number> = {
  possible_duplicate: 0, impossible: 1, invalid: 2, conflict: 3, unusual: 4, missing: 5, date: 6,
};

export interface Option { value: Value; sources: string[] }
export interface Issue {
  id: string;
  kind: IssueKind;
  houseKey: string;
  address: string;
  field: HouseField | null;
  message: string;
  /** Export waits for blocking issues only. */
  blocking: boolean;
  options: Option[];
  suggestion: Value;
  seen: string[];
  reopened: boolean;
  pair?: { other: string; otherAddress: string; target: string; evidence: string[] };
}
export interface FieldState {
  value: Value;
  /** Sources that gave exactly this value. */
  sources: string[];
  decidedBy: Decision | null;
  issue: Issue | null;
}
export interface House {
  key: string;
  keys: string[];
  address: string;
  street: string;
  unit: string;
  values: Record<HouseField, Value>;
  fields: Record<HouseField, FieldState>;
  rows: CleanRow[];
  sources: string[];
  issues: Issue[];
  decisions: Decision[];
  rejected: Decision | null;
  status: "ready" | "needs_review" | "rejected";
}

/** These change over time, so a difference between sources is normal and does not hold up export. */
export const MOVING: readonly HouseField[] = ["listed_date", "days_listed", "status"];
const uniq = <T,>(xs: T[]) => [...new Set(xs)];
const seenId = (v: Value | undefined) => String(v ?? "").trim().toLowerCase();

function latest(decisions: Decision[]): Decision | null {
  const last = decisions.at(-1);
  return last && last.action !== "reopen" ? last : null;
}

function buildField(field: HouseField, key: string, address: string, rows: CleanRow[], decisions: Decision[]): FieldState {
  const byValue = new Map<Value, string[]>();
  const problems: (Problem & { source: string })[] = [];
  for (const r of rows) {
    const v = r.values[field];
    if (v != null) byValue.set(v, uniq([...(byValue.get(v) ?? []), r.source]));
    problems.push(...r.problems.filter((p) => p.field === field).map((p) => ({ ...p, source: r.source })));
  }
  const options: Option[] = [...byValue].map(([value, sources]) => ({ value, sources })).sort((a, b) => b.sources.length - a.sources.length);
  const seen = uniq([...options.map((o) => seenId(o.value)), ...problems.map((p) => seenId(p.raw))]);
  const issue = (kind: IssueKind, message: string, suggestion: Value = null, reopened = false): Issue => ({
    id: `${key}::${field}`, kind, houseKey: key, address, field, message, options, suggestion, seen, reopened,
    blocking: !MOVING.includes(field) && (kind !== "missing" || CRITICAL_FIELDS.includes(field)),
  });

  const decision = latest(decisions.filter((d) => d.kind === "field" && d.field === field));
  if (decision) {
    const decided = decision.action === "unknown" ? null : decision.value;
    const news = MOVING.includes(field) ? [] : options.filter((o) => o.value !== decided && !decision.seen.includes(seenId(o.value)));
    return {
      value: decided,
      sources: options.find((o) => o.value === decided)?.sources ?? [],
      decidedBy: decision,
      issue: news.length
        ? issue("conflict", `${decision.reviewer} chose ${showValue(field, decided)}, but a newer record says ${news.map((o) => showValue(field, o.value)).join(" and ")}`, decided, true)
        : null,
    };
  }

  if (field === "listed_date") {
    const newest = options.map((o) => o.value as string).sort().at(-1) ?? null;
    const p = problems.find((x) => x.kind !== "missing");
    return {
      value: newest, sources: options.find((o) => o.value === newest)?.sources ?? [], decidedBy: null,
      issue: !newest && p ? issue("date", p.message, p.suggestion ?? null) : null,
    };
  }

  // Status and days listed change over time. The newest file is right, and inside one file the newest listing is.
  if (MOVING.includes(field) && options.length > 1) {
    const when = (r: CleanRow) => String(r.values.listed_date ?? "");
    const newest = rows.filter((r) => r.values[field] != null)
      .reduce((a, b) => (b.importId - a.importId || when(b).localeCompare(when(a))) > 0 ? b : a).values[field];
    return { value: newest, sources: options.find((o) => o.value === newest)!.sources, decidedBy: null, issue: null };
  }

  const best = options[0];
  const base = { value: options.length === 1 ? best.value : null, sources: options.length === 1 ? best.sources : [], decidedBy: null };
  const hint = options.length === 1 ? best.value : null;
  const impossible = problems.find((p) => p.kind === "impossible");
  const invalid = problems.find((p) => p.kind === "invalid");
  const unusual = problems.find((p) => p.kind === "unusual");
  const blank = problems.find((p) => p.kind === "missing");
  const named = (p: { source: string; message: string }) => `${p.source}: ${p.message}`;
  if (impossible) return { ...base, issue: issue("impossible", named(impossible), hint) };
  if (invalid) return { ...base, issue: issue("invalid", named(invalid), hint ?? invalid.suggestion ?? null) };
  if (options.length > 1) return { ...base, issue: issue("conflict", options.map((o) => `${showValue(field, o.value)} (${o.sources.join(", ")})`).join(" against ")) };
  if (unusual) return { ...base, issue: issue("unusual", named(unusual), hint) };
  if (blank) return { ...base, issue: issue("missing", hint == null ? `${FIELD_LABELS[field]} is blank in every source` : `${blank.source}: ${blank.message}`, hint) };
  return { ...base, issue: null };
}

/**
 * Works out every house from the raw rows and the list of human decisions.
 * Nothing is overwritten, so removing a file or reopening a decision only means working it out again.
 */
export function buildHouses(allRows: CleanRow[], decisions: Decision[]): { houses: House[]; issues: Issue[] } {
  const about = new Map<string, Decision[]>();
  for (const d of decisions) if (d.kind !== "match") about.set(d.target, [...(about.get(d.target) ?? []), d]);

  // 1. A decision about a city or state can change which house a row belongs to.
  const groups = new Map<string, { rows: CleanRow[]; keys: Set<string> }>();
  for (const r of allRows) {
    if (r.rejected) continue;
    const mine = about.get(r.houseKey) ?? [];
    const city = latest(mine.filter((d) => d.field === "city"))?.value ?? null;
    const state = latest(mine.filter((d) => d.field === "state"))?.value ?? null;
    const key = city != null || state != null
      ? houseKeyOf(r.street, r.unit, city ?? r.houseKey.split("|")[2], state ?? r.values.state) : r.houseKey;
    const g = groups.get(key) ?? { rows: [], keys: new Set([key]) };
    g.rows.push(r);
    g.keys.add(r.houseKey);
    groups.set(key, g);
  }

  // 2. Join groups only where a person said "same house".
  const owner = new Map<string, string>();
  for (const [key, g] of groups) for (const k of g.keys) owner.set(k, key);
  const answered = new Map<string, Decision>();
  for (const d of decisions) if (d.kind === "match") {
    if (d.action === "reopen") answered.delete(d.target);
    else answered.set(d.target, d);
  }
  const find = (k: string): string => { const o = owner.get(k); return o == null || o === k ? k : find(o); };
  for (const d of answered.values()) {
    if (d.action !== "same") continue;
    const [a, b] = d.target.split(" <> ").map(find);
    const [ga, gb] = [groups.get(a), groups.get(b)];
    if (!ga || !gb || a === b) continue;
    const [keep, drop] = [a, b].sort();
    const [gk, gd] = [groups.get(keep)!, groups.get(drop)!];
    gk.rows.push(...gd.rows);
    for (const k of gd.keys) gk.keys.add(k);
    owner.set(drop, keep);
    groups.delete(drop);
  }

  // 3. Settle each field of each house.
  const houses = [...groups].map(([key, g]): House => {
    const rows = g.rows;
    const keys = [...g.keys];
    const mine = keys.flatMap((k) => about.get(k) ?? []).sort((a, b) => a.id - b.id);
    const lead = rows.find((r) => r.unit) ?? rows[0];
    const fields = Object.fromEntries(HOUSE_FIELDS.map((f) => [f, buildField(f, key, lead.address, rows, mine)])) as Record<HouseField, FieldState>;
    const values = Object.fromEntries(HOUSE_FIELDS.map((f) => [f, fields[f].value])) as Record<HouseField, Value>;
    const rejected = latest(mine.filter((d) => d.kind === "house"));
    return {
      key, keys, address: lead.address, street: lead.street, unit: lead.unit, values, fields, rows,
      sources: uniq(rows.map((r) => r.source)), decisions: mine, rejected,
      issues: rejected ? [] : HOUSE_FIELDS.flatMap((f) => fields[f].issue ?? []),
      status: rejected ? "rejected" : "ready",
    };
  });

  // 4. Ask about pairs that might be one house.
  for (const { a, b, reason, evidence } of findUnsurePairs(houses.filter((h) => !h.rejected))) {
    const asked = a.keys.some((x) => b.keys.some((y) => answered.has(pairKey(x, y))));
    if (asked) continue;
    const target = pairKey(a.key, b.key);
    const make = (h: House, o: House): Issue => ({
      id: target, kind: "possible_duplicate", houseKey: h.key, address: h.address, field: null, message: reason, blocking: true,
      options: [], suggestion: null, seen: [], reopened: false, pair: { other: o.key, otherAddress: o.address, target, evidence },
    });
    a.issues.unshift(make(a, b));
    b.issues.unshift(make(b, a));
  }
  for (const h of houses) if (!h.rejected && h.issues.some((i) => i.blocking)) h.status = "needs_review";
  houses.sort((a, b) => a.address.localeCompare(b.address, "en", { numeric: true }));
  const issues = [...new Map(houses.flatMap((h) => h.issues).map((i) => [i.id, i])).values()].sort(
    (a, b) => Number(b.blocking) - Number(a.blocking) || ISSUE_ORDER[a.kind] - ISSUE_ORDER[b.kind]
      || Number(b.suggestion != null) - Number(a.suggestion != null) || a.address.localeCompare(b.address));
  return { houses, issues };
}
