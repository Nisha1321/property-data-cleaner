import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseFile } from "@/lib/rules/csv";
import { buildHouses } from "@/lib/rules/houses";
import { cleanRows } from "@/lib/rules/row";
import { build, clean, decide } from "./helpers";

const KEY = "100 main st||dallas|tx";

describe("finding duplicates", () => {
  it("joins the same address written differently", () =>
    expect(build([{}, { address: "100 MAIN STREET", city: "dallas ", source: "legacy" }]).houses).toHaveLength(1));
  it("never joins different addresses that share every other detail", () =>
    expect(build([{}, { address: "102 Main St" }, { address: "100 Oak St" }]).houses).toHaveLength(3));
  it("never joins on ID", () => {
    const { houses } = build([{ id: "P7" }, { id: "P7", address: "55 Pine Ave" }]);
    expect(houses).toHaveLength(2);
  });
  it("keeps apartments 2A and 2B apart without asking", () => {
    const r = build([{ address: "100 Main St Apt 2A" }, { address: "100 Main St #2B" }]);
    expect(r.houses).toHaveLength(2);
    expect(r.issues).toHaveLength(0);
  });
  it("asks when only one record has a unit", () => {
    const r = build([{ address: "100 Main St Apt 2A" }, {}]);
    expect(r.issues).toHaveLength(1);
    expect(r.issues[0]).toMatchObject({ kind: "possible_duplicate", blocking: true });
    expect(r.houses.every((h) => h.status === "needs_review")).toBe(true);
  });
  it("asks about a near-identical street name only when other facts match", () => {
    expect(build([{ address: "100 Magnolia St" }, { address: "100 Magnola St" }]).issues[0].kind).toBe("possible_duplicate");
    expect(build([{ address: "100 Magnolia St" }, { address: "100 Magnola St", zip: "75201", year_built: "2001", lot_sqft: "1", sqft: "900", property_type: "Duplex" }]).issues
      .some((i) => i.kind === "possible_duplicate")).toBe(false);
  });
  it("same street in two cities is two houses", () =>
    expect(build([{}, { city: "Fort Worth", zip: "76114" }]).houses).toHaveLength(2));
});

describe("human answers about duplicates", () => {
  const rows = [{ address: "100 Main St Apt 2A" }, { source: "legacy", list_price: "210000" }];
  const target = build(rows).issues[0].pair!.target;
  it("joins on 'same' and then shows the price conflict", () => {
    const r = build(rows, [decide({ kind: "match", target, action: "same" })]);
    expect(r.houses).toHaveLength(1);
    expect(r.issues.map((i) => i.kind)).toEqual(["conflict"]);
  });
  it("stops asking on 'different'", () => {
    const r = build(rows, [decide({ kind: "match", target, action: "different" })]);
    expect(r.houses).toHaveLength(2);
    expect(r.issues).toHaveLength(0);
  });
  it("can be taken back", () =>
    expect(build(rows, [decide({ kind: "match", target, action: "same" }), decide({ kind: "match", target, action: "reopen" })]).houses).toHaveLength(2));
});

describe("choosing values", () => {
  it("$450,000 and 450000 do not conflict", () =>
    expect(build([{ list_price: "$450,000" , arv_estimate: "600000" }, { list_price: "450000", arv_estimate: "600000", source: "legacy" }]).issues).toHaveLength(0));
  it("uses the newest status and days listed instead of asking", () => {
    const old = clean([{ status: "Active", days_listed: "10", listed_date: "2026-05-01" }], 1);
    const later = clean([{ status: "Pending", days_listed: "45", listed_date: "2026-05-01" }], 2);
    const { houses, issues } = buildHouses([...later, ...old], []);
    expect(houses[0].values).toMatchObject({ status: "Pending", days_listed: 45 });
    expect(issues).toHaveLength(0);
  });
  it("inside one file, the newest listing gives the status", () =>
    expect(build([{ status: "Pending", listed_date: "2026-06-20" }, { status: "Active", listed_date: "2026-05-01" }]).houses[0].values.status).toBe("Pending"));
  it("does not pick a winner by vote", () => {
    const { houses, issues } = build([{ list_price: "106000" }, { list_price: "106000", source: "legacy" }, { list_price: "103000", source: "partner" }]
      .map((r) => ({ ...r, arv_estimate: "200000" })));
    expect(houses[0].values.list_price).toBeNull();
    expect(issues[0]).toMatchObject({ kind: "conflict", blocking: true });
    expect(issues[0].options.map((o) => o.sources.length)).toEqual([2, 1]);
  });
  it("suggests a value for a blank but still asks", () => {
    const i = build([{ zip: "" }, { source: "legacy" }]).issues[0];
    expect(i).toMatchObject({ kind: "missing", field: "zip", suggestion: "75236", blocking: true });
  });
  it("a blank bed count is asked about but does not hold up export", () => {
    const { houses, issues } = build([{ beds: "" }]);
    expect(issues[0].blocking).toBe(false);
    expect(houses[0].status).toBe("ready");
  });
  it("counts one source once, however many rows it sends", () =>
    expect(build([{}, {}, {}]).houses[0].fields.list_price.sources).toEqual(["County records"]));
});

describe("human decisions", () => {
  const rows = [{ list_price: "200000" }, { list_price: "210000", source: "legacy" }];
  const choice = decide({ target: KEY, field: "list_price", action: "accept", value: 200000, seen: ["200000", "210000"] });
  it("settles the conflict", () => {
    const { houses } = build(rows, [choice]);
    expect(houses[0].values.list_price).toBe(200000);
    expect(houses[0].status).toBe("ready");
  });
  it("stays settled when a new record repeats a known value", () =>
    expect(build([...rows, { list_price: "210000", source: "partner" }], [choice]).issues).toHaveLength(0));
  it("reopens when a new record brings a new value, and keeps the approved one meanwhile", () => {
    const { houses, issues } = build([...rows, { list_price: "250000", source: "partner" }], [choice]);
    expect(issues[0]).toMatchObject({ reopened: true, suggestion: 200000 });
    expect(houses[0].values.list_price).toBe(200000);
  });
  it("reopening a decision brings the question back", () =>
    expect(build(rows, [choice, decide({ target: KEY, field: "list_price", action: "reopen" })]).issues).toHaveLength(1));
  it("a corrected city moves the row to the right house", () => {
    const fix = decide({ target: "100 main st||dalas|tx", field: "city", action: "accept", value: "Dallas", seen: ["dalas"] });
    expect(build([{}, { city: "Dalas", source: "legacy" }], []).houses).toHaveLength(2);
    expect(build([{}, { city: "Dalas", source: "legacy" }], [fix]).houses).toHaveLength(1);
  });
  it("a rejected house leaves the queue", () => {
    const { houses, issues } = build([{ zip: "" }], [decide({ kind: "house", target: KEY, action: "reject", note: "Sold" })]);
    expect(houses[0].status).toBe("rejected");
    expect(issues).toHaveLength(0);
  });
});

describe("files", () => {
  it("reads other column names in any order", () => {
    const f = parseFile("Asking Price,Zip Code,Street Address,Town,Agent Phone\n200000,75236,100 Main St,Dallas,555\n");
    expect(f.rows[0]).toMatchObject({ list_price: "200000", zip: "75236", address: "100 Main St", city: "Dallas" });
    expect(f.ignoredColumns).toEqual(["agent_phone"]);
  });
  it("explains a missing column", () => expect(() => parseFile("city,price\nDallas,1\n")).toThrow(/no address column/));
  it("does not drop a row with too many cells", () => {
    const f = parseFile("address,city,list_price\n1 Oak St,Dallas,200000,oops\n");
    expect(clean([f.rows[0]])[0].rejected).toMatch(/more cells/);
  });

  const load = (p: string) => cleanRows(parseFile(readFileSync(p, "utf8")).rows.map((raw, i) => ({ importId: 1, rowNo: i + 1, raw })), undefined, "2026-12-22");
  it("raises no false alarms on the clean sample file", () => {
    const rows = load("data/properties.csv");
    expect(rows.flatMap((r) => [...r.fixes, ...r.problems])).toEqual([]);
    expect(buildHouses(rows, []).issues).toEqual([]);
  });
  it("finds 120 houses in the messy sample file and accounts for every row", () => {
    const rows = load("data/messy-properties.csv");
    const { houses } = buildHouses(rows, []);
    expect(houses).toHaveLength(120);
    expect(houses.reduce((n, h) => n + h.rows.length, 0) + rows.filter((r) => r.rejected).length).toBe(187);
  });
});
