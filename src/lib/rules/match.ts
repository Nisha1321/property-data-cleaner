import { editDistance } from "./text";
import { FIELD_LABELS, type HouseField, type Value } from "./types";

export interface Matchable { key: string; street: string; unit: string; values: Record<HouseField, Value> }
export type MatchAnswer = { answer: "same" | "different" } | { answer: "not_sure"; reason: string; evidence: string[] };

const EVIDENCE: HouseField[] = ["zip", "year_built", "lot_sqft", "sqft", "property_type"];
const splitStreet = (s: string) => {
  const [number, ...rest] = s.split(" ");
  return { number, name: rest.slice(0, -1).join(" ").toLowerCase() || rest.join(" ").toLowerCase(), suffix: rest.at(-1) ?? "" };
};
const sharedFacts = (a: Matchable, b: Matchable) =>
  EVIDENCE.filter((f) => a.values[f] != null && a.values[f] === b.values[f]);

/**
 * Are these two records the same house?
 * Only the address can say "same". Matching size, price or year never can: in the sample file,
 * up to 11 different addresses share all of those.
 */
export function compareHouses(a: Matchable, b: Matchable): MatchAnswer {
  if (a.key === b.key) return { answer: "same" };
  const [sa, sb] = [splitStreet(a.street), splitStreet(b.street)];
  if (sa.number !== sb.number || a.values.state !== b.values.state) return { answer: "different" };
  if (a.unit && b.unit && a.unit !== b.unit) return { answer: "different" };
  const sameStreet = a.street.toLowerCase() === b.street.toLowerCase();
  const sameCity = a.values.city != null && a.values.city === b.values.city;
  const facts = sharedFacts(a, b);
  const unsure = (reason: string): MatchAnswer =>
    ({ answer: "not_sure", reason, evidence: facts.map((f) => `Same ${FIELD_LABELS[f].toLowerCase().replace("zip", "ZIP")}`) });

  if (sameStreet && sameCity) return unsure(`One record has unit ${a.unit || b.unit} and the other has no unit`);
  if (sameStreet) return facts.includes("zip") ? unsure("Same street and ZIP, but the city names differ") : { answer: "different" };
  if (!sameCity || facts.length < 2) return { answer: "different" };
  if (sa.name === sb.name) return unsure(`Same street name, but one says ${sa.suffix} and the other says ${sb.suffix}`);
  const limit = Math.min(sa.name.length, sb.name.length) >= 6 ? 2 : 1;
  if (sa.suffix === sb.suffix && editDistance(sa.name, sb.name) <= limit) return unsure("The street names differ by a letter or two");
  return { answer: "different" };
}

export const pairKey = (a: string, b: string) => [a, b].sort().join(" <> ");

/** Only houses with the same house number are compared, so large files stay fast. */
export function findUnsurePairs<T extends Matchable>(houses: T[]) {
  const byNumber = new Map<string, T[]>();
  for (const h of houses) {
    const k = `${h.street.split(" ")[0]}|${h.values.state ?? ""}`;
    byNumber.set(k, [...(byNumber.get(k) ?? []), h]);
  }
  const pairs: { a: T; b: T; reason: string; evidence: string[] }[] = [];
  for (const group of byNumber.values())
    for (let i = 0; i < group.length; i++)
      for (let j = i + 1; j < group.length; j++) {
        const m = compareHouses(group[i], group[j]);
        if (m.answer === "not_sure") pairs.push({ a: group[i], b: group[j], reason: m.reason, evidence: m.evidence });
      }
  return pairs;
}
