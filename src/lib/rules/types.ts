export const NUMBER_FIELDS = [
  "beds", "baths", "sqft", "year_built", "lot_sqft", "list_price",
  "arv_estimate", "repair_estimate", "rent_estimate_monthly", "days_listed",
] as const;
export const TEXT_FIELDS = ["city", "state", "zip", "property_type", "status", "listed_date"] as const;
export const HOUSE_FIELDS = [...TEXT_FIELDS, ...NUMBER_FIELDS] as const;

export type NumberField = (typeof NUMBER_FIELDS)[number];
export type HouseField = (typeof HOUSE_FIELDS)[number];
export type Value = string | number | null;

/** A house cannot be exported while one of these is blank. */
export const CRITICAL_FIELDS: readonly HouseField[] = ["city", "state", "zip", "sqft", "list_price"];

export const FIELD_LABELS: Record<HouseField | "address" | "source" | "id", string> = {
  address: "Address", city: "City", state: "State", zip: "ZIP", property_type: "Type", beds: "Beds",
  baths: "Baths", sqft: "Size (sq ft)", year_built: "Year built", lot_sqft: "Lot (sq ft)",
  list_price: "Price", arv_estimate: "After-repair value", repair_estimate: "Repair estimate",
  rent_estimate_monthly: "Monthly rent", days_listed: "Days listed", status: "Status",
  source: "Source", listed_date: "Listed date", id: "Property ID",
};

/** One automatic change to one cell. The raw value is always kept beside it. */
export interface Fix { field: string; from: string; to: string; rule: FixRule }
export type FixRule = "letter_case" | "spaces" | "known_spelling" | "number_format" | "date_format" | "zip_plus_four" | "street_suffix";

export type ProblemKind = "impossible" | "missing" | "invalid" | "unusual" | "unclear_date" | "future_date";
/** Something the rules will not change on their own. */
export interface Problem { field: string; kind: ProblemKind; raw: string; message: string; suggestion?: Value }

export interface RawRow { importId: number; rowNo: number; raw: Record<string, string> }

export interface CleanRow {
  importId: number;
  rowNo: number;
  raw: Record<string, string>;
  source: string;
  externalId: string;
  address: string;
  /** House number and street in one fixed spelling, without the unit. */
  street: string;
  unit: string;
  houseKey: string;
  values: Record<HouseField, Value>;
  fixes: Fix[];
  problems: Problem[];
  /** Set when the row cannot be used at all. */
  rejected: string | null;
}

export interface Decision {
  id: number;
  createdAt: string;
  reviewer: string;
  kind: "field" | "match" | "house";
  /** House key, or two house keys joined by " <> " for a match decision. */
  target: string;
  field: string | null;
  action: "accept" | "edit" | "unknown" | "same" | "different" | "reject" | "reopen";
  value: Value;
  /** The values the reviewer could see when deciding. New ones reopen the question. */
  seen: string[];
  note: string;
}
