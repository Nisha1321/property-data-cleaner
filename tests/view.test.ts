import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseFile } from "@/lib/rules/csv";
import { buildHouses } from "@/lib/rules/houses";
import { cleanRows } from "@/lib/rules/row";
import { isHoliday, pickStory, stagesOf } from "@/lib/view";
import { build } from "./helpers";

const rows = cleanRows(parseFile(readFileSync("data/messy-properties.csv", "utf8")).rows.map((raw, i) => ({ importId: 1, rowNo: i + 1, raw })), undefined, "2026-12-22");

describe("the home page pictures", () => {
  it("counts houses ready on arrival, after the rules, and now", () => {
    const { houses } = buildHouses(rows, []);
    const all = [...stagesOf(rows, houses).values()];
    expect(all).toHaveLength(120);
    expect(all.filter((s) => s[1])).toHaveLength(72);
    expect(all.filter((s) => s[2])).toHaveLength(72);
    expect(all.filter((s) => s[0] && !s[1])).toHaveLength(0);
  });
  it("shows the raw text exactly as the file had it", () => {
    const story = pickStory(buildHouses(rows, []).houses)!;
    const raw = readFileSync("data/messy-properties.csv", "utf8");
    for (const c of story.records.flatMap((r) => r.cells)) expect(raw).toContain(c.raw);
  });
  it("shows the winter look only from December 1 to January 6", () =>
    expect(["2026-11-30", "2026-12-01", "2027-01-06", "2027-01-07"].map((d) => isHoliday(new Date(d)))).toEqual([false, true, true, false]));
  it("has no story when no house has two records", () => expect(pickStory(build([{}]).houses)).toBeNull());
});
