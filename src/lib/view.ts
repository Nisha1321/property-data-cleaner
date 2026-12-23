import { buildHouses, type House, type Issue, type IssueKind } from "./rules/houses";
import { showValue } from "./rules/row";
import { FIELD_LABELS, type CleanRow, type HouseField } from "./rules/types";

export const KIND_LABELS: Record<IssueKind, string> = {
  possible_duplicate: "Might be one house", impossible: "Impossible value", invalid: "Not valid", conflict: "Sources disagree",
  unusual: "Unusual price", missing: "Blank", date: "Date",
};
export const houseLink = (key: string) => `/house?key=${encodeURIComponent(key)}`;
export const optionLabels = (i: Issue) => Object.fromEntries(
  [...i.options.map((o) => o.value), i.suggestion].filter((v) => v != null).map((v) => [String(v), showValue(i.field ?? "", v)]));
export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** For each house: was it ready on arrival, after the rules alone, and now with people's answers? */
export function stagesOf(rows: CleanRow[], houses: House[]): Map<string, [boolean, boolean, boolean]> {
  const byRow = new Map(buildHouses(rows, []).houses.flatMap((h) => h.rows.map((r) => [r, h.status === "ready"] as const)));
  return new Map(houses.map((h) => [h.key, [
    h.rows.length === 1 && !h.rows[0].fixes.length && !h.rows[0].problems.length,
    h.rows.every((r) => byRow.get(r)),
    h.status === "ready",
  ]]));
}

const TOLD = ["address", "city", "zip", "list_price", "sqft"] as const;
/** Picks the house that shows the most kinds of mess, so the example on the home page is always a real one. */
export function pickStory(houses: House[]) {
  const mess = (h: House) => new Set(h.rows.flatMap((r) => [...r.fixes, ...r.problems]).filter((x) => (TOLD as readonly string[]).includes(x.field))
    .map((x) => x.field + ("rule" in x ? x.rule : x.kind))).size + (h.status === "ready" ? 1.5 : 0) + Math.min(h.rows.length, 4) / 4;
  const h = houses.filter((x) => x.rows.length > 1 && x.status !== "rejected").sort((a, b) => mess(b) - mess(a))[0];
  if (!h) return null;
  return {
    address: h.address, href: houseLink(h.key), ready: h.status === "ready",
    records: h.rows.slice(0, 4).map((r) => ({
      source: r.source,
      cells: TOLD.map((f) => {
        const raw = r.raw[f] ?? "";
        const problem = r.problems.some((p) => p.field === f && p.kind !== "unusual");
        const value = f === "address" ? r.address : r.values[f];
        const fixed = !problem && r.fixes.some((x) => x.field === f);
        return { label: FIELD_LABELS[f], raw, clean: problem ? "" : showValue(f, value), problem, fixed };
      }),
    })),
    final: TOLD.filter((f) => f !== "address").map((f) => {
      const s = h.fields[f as HouseField];
      return { label: FIELD_LABELS[f], value: s.issue && s.value == null ? "Waiting" : showValue(f, s.value), why: s.issue ? "needs a person" : s.decidedBy ? `${s.decidedBy.reviewer} decided` : s.sources.length > 1 ? `${s.sources.length} sources agree` : s.sources[0] ?? "" };
    }),
  };
}

/** The winter look runs from December 1 to January 6, then goes away by itself. */
export function isHoliday(today = new Date()): boolean {
  const [month, day] = [today.getUTCMonth() + 1, today.getUTCDate()];
  return month === 12 || (month === 1 && day <= 6);
}
