/**
 * Puts known mistakes into clean data, runs the rules, and counts what was caught.
 * The right answer is recorded when the mistake is made, so the rules never grade themselves.
 * Some mistakes here are meant to be impossible to catch. A test with only easy ones proves little.
 * This measures made-up mistakes, not real-world accuracy.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { parseFile } from "../src/lib/rules/csv";
import { buildHouses } from "../src/lib/rules/houses";
import { cleanRows } from "../src/lib/rules/row";
import type { HouseField } from "../src/lib/rules/types";

let seed = Number(process.argv[2] ?? 20261222);
const random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = <T,>(xs: T[]) => xs[Math.floor(random() * xs.length)];
type Row = Record<string, string>;

const source = parseFile(readFileSync("data/properties.csv", "utf8")).rows.map((r): Row => ({ ...r, listed_date: "2026-05-14" }));
const swap = (s: string) => { const i = 1 + Math.floor(random() * (s.length - 3)); return s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2); };

const MISTAKES: { name: string; field: HouseField; hard?: boolean; make: (r: Row) => string }[] = [
  { name: "City in the wrong letter case", field: "city", make: (r) => pick([r.city.toUpperCase(), r.city.toLowerCase()]) },
  { name: "City with extra spaces", field: "city", make: (r) => ` ${r.city}  ` },
  { name: "City with two letters swapped", field: "city", make: (r) => swap(r.city) },
  { name: "ZIP with a digit missing", field: "zip", make: (r) => r.zip.slice(0, 4) },
  { name: "ZIP from another state", field: "zip", make: (r) => (r.state === "GA" ? "75201" : "30303") },
  { name: "Blank value", field: "sqft", make: () => pick(["", "N/A", "-"]) },
  { name: "Price written as text", field: "list_price", make: (r) => `$${Number(r.list_price).toLocaleString("en-US")}` },
  { name: "Price with zeros missing", field: "list_price", make: (r) => String(Number(r.list_price) / 1000) },
  { name: "Price with an extra zero", field: "list_price", make: (r) => String(Number(r.list_price) * 10) },
  { name: "Size with an extra digit", field: "sqft", make: (r) => `${r.sqft}0` },
  { name: "Price with two digits swapped", field: "list_price", hard: true, make: (r) => r.list_price[1] + r.list_price[0] + r.list_price.slice(2) },
  { name: "Wrong but believable bed count", field: "beds", hard: true, make: (r) => String(Number(r.beds) + 1) },
  { name: "Wrong ZIP in the same city", field: "zip", hard: true, make: (r) => r.zip.slice(0, 4) + ((Number(r.zip[4]) + 1) % 10) },
];

interface Score { name: string; hard: boolean; tried: number; corrected: number; flagged: number; missed: number }
const REPEATS = 5;
let untouched = 0, falseAlarms = 0;
const scores = MISTAKES.map(({ name, field, hard = false, make }): Score => {
  const s: Score = { name, hard, tried: 0, corrected: 0, flagged: 0, missed: 0 };
  for (let n = 0; n < REPEATS; n++) {
    const hit = source.map(() => random() < 0.5);
    const truth = source.map((r) => r[field]);
    const raw = source.map((r, i) => (hit[i] ? { ...r, [field]: make(r) } : r));
    cleanRows(raw.map((x, i) => ({ importId: 1, rowNo: i + 1, raw: x })), undefined, "2026-12-22").forEach((row, i) => {
      if (!hit[i]) { untouched++; if (row.fixes.length || row.problems.length) falseAlarms++; return; }
      if (raw[i][field] === truth[i]) return; // Swapping equal letters or digits changes nothing.
      s.tried++;
      if (row.problems.some((p) => p.field === field)) s.flagged++;
      else if (String(row.values[field]) === String(Number.isNaN(Number(truth[i])) ? truth[i] : field === "zip" ? truth[i] : Number(truth[i]))) s.corrected++;
      else s.missed++;
    });
  }
  return s;
});

// Duplicates: the same house written another way, next to neighbors that share every other detail.
const LONG: Row = { St: "Street", Ave: "Avenue", Ln: "Lane", Dr: "Drive", Ct: "Court", Blvd: "Boulevard" };
const rewrite = (a: string) => pick([a.toUpperCase(), a.toLowerCase(), a.replace(/\w+$/, (w) => LONG[w] ?? w), `${a}  `, a.replace(/\w+$/, (w) => `${w}.`)]);
const people: (Row & { truth: string })[] = source.flatMap((r, i) => [
  { ...r, truth: `h${i}` },
  { ...r, address: rewrite(r.address), source: "legacy", truth: `h${i}` },
  { ...r, address: r.address.replace(/^\d+/, (n) => String(Number(n) + 2)), source: "partner_feed", truth: `neighbor${i}` },
]);
const { houses } = buildHouses(cleanRows(people.map(({ truth: _, ...raw }, i) => ({ importId: 1, rowNo: i + 1, raw })), undefined, "2026-12-22"), []);
const houseOf = new Map(houses.flatMap((h) => h.rows.map((r) => [r.rowNo - 1, h.key] as const)));
let joined = 0, notJoined = 0, wronglyJoined = 0, keptApart = 0;
for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) {
  const same = people[i].truth === people[j].truth, put = houseOf.get(i) === houseOf.get(j);
  if (same) put ? joined++ : notJoined++; else put ? wronglyJoined++ : keptApart++;
}

const pct = (a: number, b: number) => (b ? `${Math.floor((a / b) * 1000) / 10}%` : "n/a");
const total = (hard: boolean) => scores.filter((s) => s.hard === hard).reduce((t, s) => ({ tried: t.tried + s.tried, ok: t.ok + s.corrected + s.flagged }), { tried: 0, ok: 0 });
const [easy, hard] = [total(false), total(true)];
const md = `# Accuracy test

Run with \`npm run accuracy\`. It puts known mistakes into the 30 clean sample listings and counts what the rules do.
These are made-up mistakes, so this is not a claim about real-world accuracy.

| Mistake | Tried | Corrected | Sent to a person | Missed | Caught |
| --- | ---: | ---: | ---: | ---: | ---: |
${scores.map((s) => `| ${s.name}${s.hard ? " *" : ""} | ${s.tried} | ${s.corrected} | ${s.flagged} | ${s.missed} | ${pct(s.corrected + s.flagged, s.tried)} |`).join("\n")}

\\* The wrong value looks normal, so one record alone cannot show the mistake. A second source can.

- Mistakes the rules are built for: **${easy.ok} of ${easy.tried} caught (${pct(easy.ok, easy.tried)})**
- Believable wrong values: **${hard.ok} of ${hard.tried} caught (${pct(hard.ok, hard.tried)})**
- False alarms on untouched rows: **${falseAlarms} of ${untouched}**
- Repeat records joined: **${joined} of ${joined + notJoined}**
- Different houses joined by mistake: **${wronglyJoined} of ${keptApart + wronglyJoined} pairs**
`;
writeFileSync("docs/ACCURACY.md", md);
console.log(md);
