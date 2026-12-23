import { cleanRows } from "@/lib/rules/row";
import { buildHouses } from "@/lib/rules/houses";
import type { Decision } from "@/lib/rules/types";

export const TODAY = "2026-12-22";
export const base = {
  id: "P1", address: "100 Main St", city: "Dallas", state: "TX", zip: "75236", property_type: "Single Family", beds: "3",
  baths: "2", sqft: "1500", year_built: "1980", lot_sqft: "6000", list_price: "200000", arv_estimate: "300000",
  repair_estimate: "20000", rent_estimate_monthly: "2000", days_listed: "10", status: "Active",
  source: "county_records", listed_date: "2026-05-01",
};
export const clean = (rows: Partial<Record<string, string>>[], importId = 1) =>
  cleanRows(rows.map((r, i) => ({ importId, rowNo: i + 1, raw: { ...base, ...r } as Record<string, string> })), undefined, TODAY);
export const build = (rows: Partial<Record<string, string>>[], decisions: Decision[] = []) => buildHouses(clean(rows), decisions);

let id = 0;
export const decide = (d: Partial<Decision> & Pick<Decision, "target" | "action">): Decision => ({
  id: ++id, createdAt: "2026-12-22T00:00:00Z", reviewer: "Nisha", kind: "field", field: null, value: null, seen: [], note: "", ...d,
});
