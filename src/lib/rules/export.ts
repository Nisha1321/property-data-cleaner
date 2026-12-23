import Papa from "papaparse";
import { MOVING, type House } from "./houses";
import { HOUSE_FIELDS, type HouseField } from "./types";

const COLUMNS: HouseField[] = ["city", "state", "zip", "property_type", "beds", "baths", "sqft", "year_built", "lot_sqft",
  "list_price", "arv_estimate", "repair_estimate", "rent_estimate_monthly", "days_listed", "status", "listed_date"];

/** Says "agree" only when no record contradicts another. */
export function agreement(h: House): string {
  const n = h.sources.length;
  if (n === 1) return "1 source only";
  const contradicts = HOUSE_FIELDS.some((f) => !MOVING.includes(f)
    && (new Set(h.rows.map((r) => r.values[f]).filter((v) => v != null)).size > 1
      || h.rows.some((r) => r.problems.some((p) => p.field === f && p.kind !== "missing"))));
  return `${n} sources ${contradicts ? "disagree somewhere" : "agree"}`;
}

/** Text starting with = + - @ can run as a formula when a spreadsheet opens the file. */
const safe = (v: unknown) => (typeof v === "string" && /^[=+\-@\t\r]/.test(v) ? `'${v}` : v ?? "");

export function exportCsv(houses: House[]): string {
  const rows = houses.filter((h) => h.status === "ready").map((h) => ({
    address: safe(h.address),
    ...Object.fromEntries(COLUMNS.map((f) => [f, safe(h.values[f])])),
    evidence: agreement(h),
    sources: safe(h.sources.join("; ")),
    records_combined: h.rows.length,
    decided_by_person: HOUSE_FIELDS.filter((f) => h.fields[f].decidedBy).join("; "),
    still_blank: COLUMNS.filter((f) => h.values[f] == null).join("; "),
  }));
  return Papa.unparse<(typeof rows)[number]>(rows, { newline: "\r\n", columns: ["address", ...COLUMNS, "evidence", "sources", "records_combined", "decided_by_person", "still_blank"] });
}
