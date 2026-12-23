import Link from "next/link";
import { Reopen } from "@/components/answers";
import { HouseArt } from "@/components/house-art";
import { IssueCard } from "@/components/issue-card";
import { agreement } from "@/lib/rules/export";
import { showValue } from "@/lib/rules/row";
import { FIELD_LABELS, HOUSE_FIELDS, type Decision, type HouseField } from "@/lib/rules/types";
import { loadState } from "@/lib/store";
import { isHoliday } from "@/lib/view";

const WHY: Record<string, string> = {
  letter_case: "letter case", spaces: "extra spaces", known_spelling: "known misspelling", number_format: "read as a number",
  date_format: "one date format", zip_plus_four: "kept the 5-digit ZIP", street_suffix: "one spelling for street words",
};
const when = (s: string) => `${s.slice(0, 10)} ${s.slice(11, 16)} UTC`;
function sentence(d: Decision) {
  const f = d.field ? FIELD_LABELS[d.field as HouseField] : "";
  if (d.kind === "house") return d.action === "reject" ? "rejected this house" : "brought this house back";
  if (d.kind === "match") return d.action === "same" ? "said these are the same house" : d.action === "different" ? "said these are different houses" : "reopened the same-house question";
  if (d.action === "unknown") return `left ${f} blank`;
  if (d.action === "reopen") return `reopened ${f}`;
  return `set ${f} to ${showValue(d.field ?? "", d.value)}${d.seen.length ? `, having seen ${d.seen.map((s) => s === "" ? "a blank" : typeof d.value === "number" && Number.isFinite(Number(s)) ? showValue(d.field ?? "", Number(s)) : s).join(", ")}` : ""}`;
}

export default async function HousePage({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  const { key = "" } = await searchParams;
  const { houses, decisions, imports } = await loadState();
  const h = houses.find((x) => x.keys.includes(key));
  if (!h) return <section className="stack dusk"><h1>This house is not in the data</h1><p>Its file may have been removed. <Link href="/houses">See all houses</Link></p></section>;
  const matches = decisions.filter((d) => d.kind === "match" && d.target.split(" <> ").some((k) => h.keys.includes(k)));
  const history = [...h.decisions, ...matches].sort((a, b) => b.id - a.id);
  const lastMatch = new Map(matches.map((d) => [d.target, d]));
  const file = (id: number) => imports.find((i) => i.id === id)?.filename ?? "file";
  const said = (f: HouseField) => {
    const s = h.fields[f];
    if (s.decidedBy) return `${s.decidedBy.reviewer} decided`;
    if (s.value == null) return s.issue ? "Waiting for a person" : "Blank";
    return s.sources.length === h.sources.length && s.sources.length > 1 ? `All ${s.sources.length} sources` : s.sources.join(", ");
  };
  return <>
    <section className="dusk with-art"><div className="stack"><h1>{h.address}</h1><p className="lead">{h.values.city ?? "City unclear"}, {h.values.state} {h.values.zip}. {h.rows.length} {h.rows.length === 1 ? "record" : "records"}, {agreement(h)}.</p>
      <div className="row"><span className={`tag ${h.status}`}>{h.status === "ready" ? "Ready to use" : h.status === "rejected" ? "Rejected" : "Needs a person"}</span>
        {h.rejected && <><span>{h.rejected.note}</span><Reopen kind="house" target={h.key} field={null} label="Bring it back" /></>}</div></div><HouseArt status={h.status} name={h.key} snow={isHoliday()} /></section>
    {h.issues.length > 0 && <section className="stack">{h.issues.map((i) => <IssueCard key={i.id} issue={i} />)}</section>}
    <section className="sheet stack"><h2>Trusted values</h2><table><thead><tr><th>Field</th><th>Value</th><th>Who says so</th></tr></thead><tbody>
      {HOUSE_FIELDS.map((f) => <tr key={f}><td>{FIELD_LABELS[f]}</td><td><b>{showValue(f, h.values[f])}</b></td><td>{said(f)}{h.fields[f].decidedBy && f !== "city" && f !== "state" && <> <Reopen kind="field" target={h.key} field={f} label="Take back" /></>}</td></tr>)}</tbody></table></section>
    <section className="sheet stack"><h2>What each source sent</h2><ul className="log">{h.rows.map((r) => <li key={`${r.importId}-${r.rowNo}`} className="stack">
      <span><b>{r.source}</b> <span className="hint">{file(r.importId)}, row {r.rowNo + 1}</span></span>
      {!r.fixes.length && !r.problems.length && <span>Arrived clean.</span>}
      {r.fixes.map((x, i) => <span key={i}>{FIELD_LABELS[x.field as HouseField]}: <del>{x.from}</del> <ins>{x.to}</ins> <span className="hint">{WHY[x.rule]}</span></span>)}
      {r.problems.map((x, i) => <span key={`p${i}`}>{FIELD_LABELS[x.field as HouseField]}: {x.raw ? <del>{x.raw}</del> : <span className="hint">blank</span>} <span className="hint">{x.message}</span></span>)}
      <details><summary>Original row</summary><p className="hint">{Object.entries(r.raw).filter(([k]) => k !== "record_id").map(([k, v]) => `${k}: ${v || "(blank)"}`).join("; ")}</p></details></li>)}</ul></section>
    <section className="sheet stack"><h2>Decisions</h2>{history.length ? <ul className="log">{history.map((d) => <li key={d.id}><b>{d.reviewer}</b> {sentence(d)} <span className="hint">{when(d.createdAt)}{d.note && `. ${d.note}`}</span>
      {d.kind === "match" && d.action !== "reopen" && lastMatch.get(d.target)?.id === d.id && <> <Reopen kind="match" target={d.target} field={null} label="Take back" /></>}
      {(d.field === "city" || d.field === "state") && d.action !== "reopen" && h.fields[d.field].decidedBy?.id === d.id && <> <Reopen kind="field" target={d.target} field={d.field} label="Take back" /></>}</li>)}</ul> : <p>No person has changed this house.</p>}</section>
  </>;
}
