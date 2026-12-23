import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { agreement, exportCsv } from "@/lib/rules/export";
import { parseFile } from "@/lib/rules/csv";
import { buildHouses } from "@/lib/rules/houses";
import { buildReport, scoreSources } from "@/lib/rules/report";
import { cleanRows } from "@/lib/rules/row";
import { build, clean, decide } from "./helpers";

const rows = cleanRows(parseFile(readFileSync("data/messy-properties.csv", "utf8")).rows.map((raw, i) => ({ importId: 1, rowNo: i + 1, raw })), undefined, "2026-12-22");

it("every count adds up on the sample file", () => {
  const { houses, issues } = buildHouses(rows, []);
  const r = buildReport(rows, houses, issues, []);
  expect(r.rows).toEqual({ received: 187, used: 187, rejected: 0 });
  expect(r.houses.ready + r.houses.needsReview + r.houses.rejected).toBe(r.houses.total);
  for (const l of [...r.lines, r.totals]) expect(l.auto + l.person + l.setAside + l.open).toBe(l.found);
  expect(r.repeats).toBe(187 - 120);
});
it("moves a problem from open to decided", () => {
  const d = decide({ target: "100 main st||dallas|tx", field: "sqft", action: "edit", value: 1500 });
  const count = (ds: (typeof d)[]) => { const rs = clean([{ sqft: "45000" }]); const b = buildHouses(rs, ds); return buildReport(rs, b.houses, b.issues, ds).totals; };
  expect(count([])).toMatchObject({ open: 1, person: 0 });
  expect(count([d])).toMatchObject({ open: 0, person: 1 });
});
it("exports only finished houses", () => {
  const csv = exportCsv(build([{}, { address: "7 Oak St", zip: "" }]).houses);
  expect(csv).toContain("100 Main St");
  expect(csv).not.toContain("7 Oak St");
});
it("never exports text that a spreadsheet would run", () =>
  expect(exportCsv(build([{ property_type: "=HYPERLINK(1)" }]).houses)).toContain("'=hyperlink(1)"));
it("does not say sources agree when they do not", () => {
  expect(agreement(build([{}, { source: "legacy" }]).houses[0])).toBe("2 sources agree");
  expect(agreement(build([{}, { source: "legacy", sqft: "45000" }]).houses[0])).toBe("2 sources disagree somewhere");
});
it("scores a source on rows, with the number of rows beside it", () =>
  expect(scoreSources(clean([{}, { zip: "" }, { source: "legacy" }]))[0]).toMatchObject({ source: "County records", rows: 2, passed: 1, rate: 0.5 }));
