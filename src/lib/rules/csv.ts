import Papa from "papaparse";
import { COLUMN_ALIASES } from "./reference";
import { HOUSE_FIELDS } from "./types";

export const MAX_ROWS = 5_000;
const KNOWN = new Set<string>([...HOUSE_FIELDS, "address", "source", "listed_date", "id", "record_id"]);
const REQUIRED = ["address", "city", "list_price"];

export interface ParsedFile { rows: Record<string, string>[]; ignoredColumns: string[]; renamedColumns: string[] }

/** Reads a CSV with any column order. Throws a message a person can act on. */
export function parseFile(text: string): ParsedFile {
  const renamed: string[] = [];
  const seen = new Set<string>();
  const parsed = Papa.parse<Record<string, string>>(text.replace(/^\uFEFF/, ""), {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (h) => {
      const plain = h.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
      let name = KNOWN.has(plain) ? plain : COLUMN_ALIASES[plain] ?? plain;
      if (seen.has(name)) name = `${plain}_${seen.size}`;
      else if (name !== plain) renamed.push(`${h.trim()} → ${name}`);
      seen.add(name);
      return name;
    },
  });
  const columns = parsed.meta.fields ?? [];
  const missing = REQUIRED.filter((c) => !columns.includes(c));
  if (missing.length)
    throw new Error(`This file has no ${missing.join(", ")} column. Found: ${columns.filter(Boolean).slice(0, 12).join(", ") || "nothing"}.`);
  if (!parsed.data.length) throw new Error("This file has column names but no rows.");
  if (parsed.data.length > MAX_ROWS) throw new Error(`This file has ${parsed.data.length} rows. The limit is ${MAX_ROWS}.`);
  const rows = parsed.data.map((r) => {
    const { __parsed_extra: extra, ...rest } = r as Record<string, unknown>;
    const row = Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, String(v ?? "")]));
    if (Array.isArray(extra)) row.extra_cells = extra.join(" | ");
    return row;
  });
  return { rows, ignoredColumns: columns.filter((c) => c && !KNOWN.has(c)), renamedColumns: [...new Set(renamed)] };
}
