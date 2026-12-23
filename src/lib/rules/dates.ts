export type DateOrder = "day_first" | "month_first" | "unproven";
export interface DateFormats { dash: DateOrder; slash: DateOrder }

const PARTS = /^(\d{1,2})([-/])(\d{1,2})\2(\d{4})$/;

/**
 * 02-04-2026 could be February 4 or April 2. A file usually settles it itself: if some dates
 * with dashes start with a number above 12, and none has one in second place, dashes mean day first.
 */
export function learnDateFormats(dates: string[]): DateFormats {
  const proof = { "-": { day: 0, month: 0 }, "/": { day: 0, month: 0 } };
  for (const d of dates) {
    const m = d.trim().match(PARTS);
    if (!m) continue;
    const sep = m[2] as "-" | "/";
    if (Number(m[1]) > 12) proof[sep].day++;
    if (Number(m[3]) > 12) proof[sep].month++;
  }
  const order = (p: { day: number; month: number }): DateOrder =>
    p.day && !p.month ? "day_first" : p.month && !p.day ? "month_first" : "unproven";
  return { dash: order(proof["-"]), slash: order(proof["/"]) };
}

const iso = (y: number, m: number, d: number) => {
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? t.toISOString().slice(0, 10) : null;
};

export type ParsedDate = { iso: string } | { unclear: [string, string] } | null;

export function parseDate(raw: string, formats: DateFormats): ParsedDate {
  const text = raw.trim();
  const y = text.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T ].*)?$/);
  if (y) { const r = iso(+y[1], +y[2], +y[3]); return r ? { iso: r } : null; }
  const m = text.match(PARTS);
  if (!m) return null;
  const [a, b, year] = [+m[1], +m[3], +m[4]];
  const dayFirst = iso(year, b, a);
  const monthFirst = iso(year, a, b);
  if (dayFirst && monthFirst && dayFirst !== monthFirst) {
    const order = m[2] === "-" ? formats.dash : formats.slash;
    if (order === "unproven") return { unclear: [monthFirst, dayFirst] };
    return { iso: order === "day_first" ? dayFirst : monthFirst };
  }
  const only = dayFirst ?? monthFirst;
  return only ? { iso: only } : null;
}
