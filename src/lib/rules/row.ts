import {
  CITY_ALIASES, KNOWN_CITIES, LIMITS, PRICE_TO_ARV, SOURCE_ALIASES, STATE_NAMES, STATE_ZIPS,
} from "./reference";
import { learnDateFormats, parseDate, type DateFormats } from "./dates";
import { editDistance, isBlank, parseAddress, parseNumber, squish, titleCase } from "./text";
import {
  FIELD_LABELS, HOUSE_FIELDS, NUMBER_FIELDS, type CleanRow, type Fix, type FixRule, type HouseField,
  type NumberField, type Problem, type RawRow, type Value,
} from "./types";

export interface FileContext { dates: DateFormats; commonCities: string[]; today: string }

const knownCity = new Map(KNOWN_CITIES.map((c) => [c.toLowerCase(), c]));
const cityId = (v: string) => squish(v).toLowerCase();

/** What one file tells us about itself: which way its dates run, and which city names it uses often. */
export function learnFromFile(rows: RawRow[], today = new Date().toISOString().slice(0, 10)): FileContext {
  const counts = new Map<string, number>();
  for (const { raw } of rows) if (!isBlank(raw.city)) counts.set(cityId(raw.city), (counts.get(cityId(raw.city)) ?? 0) + 1);
  return {
    dates: learnDateFormats(rows.map((r) => r.raw.listed_date ?? "")),
    commonCities: [...counts].filter(([, n]) => n >= 5).map(([c]) => titleCase(c)),
    today,
  };
}

export const houseKeyOf = (street: string, unit: string, city: Value, state: Value) =>
  [street, unit, city ?? "", state ?? ""].join("|").toLowerCase();

export type Checked = { value: Value; fixes: Omit<Fix, "field">[]; problem?: Omit<Problem, "field" | "raw"> };
const ok = (value: Value, from: string, rules: FixRule[] = []): Checked =>
  ({ value, fixes: rules.map((rule) => ({ from, to: String(value), rule })) });
const bad = (kind: Problem["kind"], message: string, suggestion?: Value): Checked =>
  ({ value: null, fixes: [], problem: { kind, message, ...(suggestion == null ? {} : { suggestion }) } });

const spacing = (raw: string, to: string): FixRule[] =>
  raw === to ? [] : squish(raw) === to ? ["spaces"] : ["letter_case"];

function checkCity(raw: string, ctx: FileContext): Checked {
  const id = cityId(raw);
  const known = knownCity.get(id);
  if (known) return ok(known, raw, spacing(raw, known));
  if (CITY_ALIASES[id]) return ok(CITY_ALIASES[id], raw, ["known_spelling"]);
  const name = titleCase(raw);
  const common = ctx.commonCities.find((c) => cityId(c) === id);
  if (!common) {
    const limit = id.length <= 6 ? 1 : 2;
    const near = [...KNOWN_CITIES, ...ctx.commonCities]
      .map((c) => ({ c, d: editDistance(id, c.toLowerCase()) })).filter((x) => x.d <= limit).sort((a, b) => a.d - b.d)[0];
    if (near) return bad("invalid", `"${name}" may be a misspelling of ${near.c}`, near.c);
    if (!/[a-z]/i.test(name) || /\d/.test(name)) return bad("invalid", `"${squish(raw)}" does not look like a city`);
  }
  return ok(name, raw, spacing(raw, name));
}

function checkState(raw: string): Checked {
  const text = squish(raw);
  const code = STATE_NAMES[text.toLowerCase()] ?? text.toUpperCase();
  if (!STATE_ZIPS[code]) return bad("invalid", `"${text}" is not a state we know`);
  return ok(code, raw, STATE_NAMES[text.toLowerCase()] ? ["known_spelling"] : spacing(raw, code));
}

function checkZip(raw: string, state: Value): Checked {
  const text = raw.trim().replace(/\.0$/, "");
  const ranges = typeof state === "string" ? STATE_ZIPS[state] : undefined;
  const fits = (zip: string) => !ranges || ranges.some(([a, b]) => +zip.slice(0, 3) >= a && +zip.slice(0, 3) <= b);
  const m = text.match(/^(\d{5})(-?\d{4})?$/);
  if (!m) {
    if (/^\d{4}$/.test(text) && ranges && fits(`0${text}`)) return bad("invalid", `ZIP "${text}" lost its first zero`, `0${text}`);
    return bad("invalid", /^\d+$/.test(text) ? `ZIP "${text}" has ${text.length} digits, not 5` : `"${text}" is not a ZIP`);
  }
  if (!fits(m[1])) return bad("invalid", `ZIP ${m[1]} is not in ${state}`);
  return ok(m[1], raw, m[2] ? ["zip_plus_four"] : raw === m[1] ? [] : ["spaces"]);
}

const money = new Set<string>(["list_price", "arv_estimate", "repair_estimate", "rent_estimate_monthly"]);
export const showValue = (field: string, v: Value) =>
  v == null ? "blank" : typeof v !== "number" ? v
    : field === "year_built" ? String(v) : `${money.has(field) ? "$" : ""}${v.toLocaleString("en-US")}`;

function checkNumber(field: NumberField, raw: string): Checked {
  const n = parseNumber(raw);
  if (n == null) return bad("invalid", `"${squish(raw)}" is not a number`);
  const limit = LIMITS[field];
  if (limit && (n < limit.min || n > limit.max))
    return bad("impossible", `${showValue(field, n)} is outside ${showValue(field, limit.min)} to ${showValue(field, limit.max)}`);
  if (field === "beds" && !Number.isInteger(n)) return bad("impossible", `${n} is not a whole number of beds`);
  return ok(n, raw, /^-?\d+(\.\d+)?$/.test(raw.trim()) ? [] : ["number_format"]);
}

function checkDate(raw: string, ctx: FileContext): Checked {
  const d = parseDate(raw, ctx.dates);
  if (!d) return bad("invalid", `"${squish(raw)}" is not a date`);
  if ("unclear" in d) return bad("unclear_date", `"${raw.trim()}" could be ${d.unclear[0]} or ${d.unclear[1]}`);
  if (d.iso > ctx.today) return bad("future_date", `${d.iso} is in the future`);
  return ok(d.iso, raw, raw.trim() === d.iso ? [] : ["date_format"]);
}

/** Checks one cell. Also used when a person types a value, so the same rules apply to people. */
export function checkValue(field: HouseField, raw: string, ctx: FileContext, state: Value = null): Checked {
  if (isBlank(raw)) return bad("missing", `${FIELD_LABELS[field]} is blank`);
  if (field === "city") return checkCity(raw, ctx);
  if (field === "state") return checkState(raw);
  if (field === "zip") return checkZip(raw, state);
  if (field === "listed_date") return checkDate(raw, ctx);
  if ((NUMBER_FIELDS as readonly string[]).includes(field)) return checkNumber(field as NumberField, raw);
  return ok(titleCase(raw), raw, spacing(raw, titleCase(raw)));
}

export function cleanSource(raw: string | undefined, fallback: string): string {
  if (isBlank(raw)) return fallback;
  const id = squish(raw!.replace(/[_-]+/g, " ")).toLowerCase();
  return SOURCE_ALIASES[id] ?? id.charAt(0).toUpperCase() + id.slice(1);
}

export function cleanRow({ importId, rowNo, raw }: RawRow, ctx: FileContext, defaultSource = "Unknown source"): CleanRow {
  const fixes: Fix[] = [];
  const problems: Problem[] = [];
  const values = Object.fromEntries(HOUSE_FIELDS.map((f) => [f, null])) as Record<HouseField, Value>;
  const address = isBlank(raw.address) ? null : parseAddress(raw.address);

  // State goes first because the ZIP check needs it.
  for (const field of ["state", ...HOUSE_FIELDS.filter((f) => f !== "state")] as HouseField[]) {
    if (raw[field] === undefined && field !== "state" && field !== "zip" && field !== "sqft") continue;
    const cell = raw[field] ?? "";
    const c = checkValue(field, cell, ctx, values.state);
    values[field] = c.value;
    fixes.push(...c.fixes.map((f) => ({ field, ...f })));
    if (c.problem) problems.push({ field, raw: cell, ...c.problem });
  }
  const { list_price: price, arv_estimate: arv } = values;
  if (typeof price === "number" && typeof arv === "number") {
    const ratio = price / arv;
    if (ratio < PRICE_TO_ARV.low || ratio > PRICE_TO_ARV.high)
      problems.push({
        field: "list_price", kind: "unusual", raw: raw.list_price, suggestion: price,
        message: `${showValue("list_price", price)} is ${Math.round(ratio * 100)}% of the after-repair value`,
      });
  }
  if (address && raw.address !== address.display) {
    const cased = titleCase(raw.address);
    fixes.push({
      field: "address", from: raw.address, to: address.display,
      rule: squish(raw.address) === address.display ? "spaces" : cased === address.display ? "letter_case" : "street_suffix",
    });
  }
  // A misspelled city still needs a key, so the row can be reviewed and joined later.
  const keyCity = values.city ?? titleCase(raw.city ?? "");
  return {
    importId, rowNo, raw, fixes, problems, values,
    source: cleanSource(raw.source, defaultSource),
    externalId: (raw.id ?? "").trim(),
    address: address?.display ?? squish(raw.address ?? ""),
    street: address?.street ?? "", unit: address?.unit ?? "",
    houseKey: address ? houseKeyOf(address.street, address.unit, keyCity, values.state) : "",
    rejected: raw.extra_cells ? "The row has more cells than the file has columns"
      : isBlank(raw.address) ? "No address, so it cannot be tied to a house"
      : address ? null : `"${squish(raw.address)}" has no house number and street`,
  };
}

export function cleanRows(rows: RawRow[], defaultSource?: string, today?: string): CleanRow[] {
  const ctx = learnFromFile(rows, today);
  return rows.map((r) => cleanRow(r, ctx, defaultSource));
}
