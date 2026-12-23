import Link from "next/link";
import type { Issue } from "@/lib/rules/houses";
import { FIELD_LABELS } from "@/lib/rules/types";
import { houseLink, KIND_LABELS, optionLabels } from "@/lib/view";
import { Answers } from "./answers";

export function IssueCard({ issue: i, place }: { issue: Issue; place?: string }) {
  const label = i.field ? FIELD_LABELS[i.field] : "";
  return <article className={`issue${i.blocking ? "" : " later"}`}>
    <div className="row between"><h2>{place !== undefined ? <><Link href={houseLink(i.houseKey)}>{i.address}</Link>{i.pair && <> and <Link href={houseLink(i.pair.other)}>{i.pair.otherAddress}</Link></>}</> : i.pair ? `Is this also ${i.pair.otherAddress}?` : label}</h2>
      <span className={`tag${i.kind === "impossible" || i.kind === "possible_duplicate" ? " urgent" : ""}`}>{i.reopened ? "New information" : KIND_LABELS[i.kind]}</span></div>
    <p>{place && <span className="hint">{place}<br /></span>}{i.message}{i.pair && i.pair.evidence.length > 0 && <><br /><span className="hint">{i.pair.evidence.join(", ")}</span></>}</p>
    <Answers issue={i} labels={optionLabels(i)} fieldLabel={label} />
  </article>;
}
