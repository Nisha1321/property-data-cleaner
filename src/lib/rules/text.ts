import { DIRECTIONS, STREET_SUFFIXES } from "./reference";

const BLANKS = new Set(["", "n/a", "na", "null", "none", "unknown", "-", "--", "?", "tbd", "nan"]);
export const isBlank = (v: string | undefined | null) => v == null || BLANKS.has(v.trim().toLowerCase());
export const squish = (v: string) => v.replace(/\s+/g, " ").trim();
export const titleCase = (v: string) =>
  squish(v).toLowerCase().replace(/(^|[\s\-.'(])([a-z])/g, (_, a, b) => a + b.toUpperCase());

/** "$144,000.0", "2,282 sqft" and "144k" are numbers. "about 5" is not. */
export function parseNumber(raw: string): number | null {
  const m = raw.trim().toLowerCase().match(
    /^\$?\s*(-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)\s*(k|m)?\s*(?:usd|sq\.? ?ft\.?|sqft|square feet|sf|beds?|baths?|days?|\/mo(?:nth)?)?$/,
  );
  if (!m) return null;
  const n = Number(m[1].replace(/,/g, "")) * (m[2] === "k" ? 1_000 : m[2] === "m" ? 1_000_000 : 1);
  return Number.isFinite(n) ? n : null;
}

/** Edit distance where swapping two neighboring letters counts as one mistake. */
export function editDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}

export interface Address { display: string; street: string; unit: string }

/** Splits an address into street and unit, with one spelling for "Street", "North" and so on. */
export function parseAddress(raw: string): Address | null {
  let text = squish(raw).replace(/,/g, " ");
  let unit = "";
  const u = text.match(/\s+(?:(?:apt|apartment|unit|suite|ste)\.?\s*#?\s*|#\s*)([a-z0-9-]+)\s*$/i);
  if (u) { unit = u[1].toUpperCase(); text = text.slice(0, u.index); }
  const words = squish(text.replace(/\./g, " ")).split(" ");
  if (words.length < 2 || !/^\d+[a-z]?(-\d+)?$/i.test(words[0])) return null;
  const last = words.length - 1;
  const out = words.map((w, i) => {
    const k = w.toLowerCase();
    if (i === 0) return w.toUpperCase();
    if (i === last && i > 1 && STREET_SUFFIXES[k]) return STREET_SUFFIXES[k];
    if (i > 1 && i === last - 1 && DIRECTIONS[words[last].toLowerCase()] && STREET_SUFFIXES[k]) return STREET_SUFFIXES[k];
    if ((i === 1 || i === last) && last > 2 && DIRECTIONS[k]) return DIRECTIONS[k];
    return /^\d/.test(w) ? k : titleCase(w);
  });
  const street = out.join(" ");
  return { display: unit ? `${street} #${unit}` : street, street, unit };
}
