import type { Issue, IssueKind } from "./rules/houses";
import { showValue } from "./rules/row";

export const KIND_LABELS: Record<IssueKind, string> = {
  possible_duplicate: "Might be one house", impossible: "Impossible value", invalid: "Not valid", conflict: "Sources disagree",
  unusual: "Unusual price", missing: "Blank", date: "Date",
};
export const houseLink = (key: string) => `/house?key=${encodeURIComponent(key)}`;
export const optionLabels = (i: Issue) => Object.fromEntries(
  [...i.options.map((o) => o.value), i.suggestion].filter((v) => v != null).map((v) => [String(v), showValue(i.field ?? "", v)]));
export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
