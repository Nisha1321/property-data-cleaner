import Link from "next/link";
import { ImportActions, ImportForm } from "@/components/import-form";
import { Neighborhood } from "@/components/neighborhood";
import { ProblemTable } from "@/components/problem-table";
import { buildReport } from "@/lib/rules/report";
import { loadState } from "@/lib/store";
import { FIELD_LABELS } from "@/lib/rules/types";
import { count, KIND_LABELS } from "@/lib/view";

const NAMES = { ready: "Ready to use", needs_review: "Needs a person", rejected: "Rejected" } as const;
/** An unlit street for the first visit, before any file is imported. */
const EMPTY = Array.from({ length: 24 }, (_, i) => ({ key: `empty ${i}`, address: "", city: "", type: ["", "townhouse", "duplex"][i % 5] ?? "", status: "empty" as const, note: "" }));
export default async function Overview() {
  const { imports, rows, decisions, houses, issues } = await loadState();
  const live = imports.filter((i) => i.status === "confirmed");
  if (!live.length) return <>
    <section className="dusk hero"><div className="stack"><h1>Turn the lights on</h1>
      <p className="lead">Every house here starts dark, because nobody knows which numbers to trust. Import listings from any source. When a house&rsquo;s data is safe to use, its lights come on.</p></div>
      <Neighborhood town={EMPTY} live={false} label="A street of dark houses, waiting for data" /></section>
    <section className="sheet stack"><h2>Import a file</h2><ImportForm sample /></section></>;

  const report = buildReport(rows, houses, issues, decisions);
  const h = report.houses;
  return <>
    <section className="dusk hero"><div className="stack">
      <h1>{h.ready} of {h.total} houses have their lights on</h1>
      <p className="lead">Lights on means the data is ready to use. {h.needsReview ? `The ${count(h.needsReview, "dark house")} with an amber marker ${h.needsReview === 1 ? "needs" : "need"} a person first.` : "Nothing is waiting for a person."}</p>
      <div className="row">{h.needsReview > 0 && <Link className="btn main" href="/review">Review {count(issues.filter((i) => i.blocking).length, "question")}</Link>}
        <a className={`btn${h.needsReview ? "" : " main"}`} href="/api/export">Export {count(h.ready, "ready house")}</a></div>
      <div className="row key-row">{([["ready", h.ready], ["needs_review", h.needsReview], ["rejected", h.rejected]] as const).map(([s, n]) =>
        <Link key={s} className="key" href={`/houses?status=${s}`}><i className={`lot ${s}`} />{NAMES[s]} {n}</Link>)}</div></div>
      {houses.length <= 600 ? <Neighborhood label={`A neighborhood of ${h.total} houses: ${h.ready} with lights on, ${h.needsReview} dark. The Houses page lists them all.`} town={houses.map((x) => ({
        key: x.key, address: x.address, city: String(x.values.city ?? "City unclear"), type: String(x.values.property_type ?? ""), status: x.status,
        note: x.status !== "needs_review" ? NAMES[x.status] : x.issues.filter((i) => i.blocking).map((i) => i.field ? `${FIELD_LABELS[i.field]}: ${KIND_LABELS[i.kind].toLowerCase()}` : KIND_LABELS[i.kind]).slice(0, 2).join(". "),
      }))} /> : <p>There are too many houses to draw. <Link href="/houses">See them as a list</Link></p>}
    </section>
    <section className="sheet stack"><h2>What was found, and where it stands</h2>
      <p className="hint">{report.rows.received} rows came in: {report.rows.used} used, {report.rows.rejected} set aside. They describe {h.total} houses.</p><ProblemTable report={report} /></section>
    <section className="sheet stack"><h2>Import another file</h2><ImportForm sample={false} /></section>
    <section className="sheet stack"><h2>Files</h2><ul className="log">{imports.filter((i) => i.status !== "discarded").map((i) =>
      <li key={i.id} className="row between"><span><b>{i.filename}</b><br /><span className="hint">{i.rowCount} rows, {i.createdAt.slice(0, 10)}</span></span>
        {i.status === "confirmed" ? <ImportActions id={i.id} mode="confirmed" /> : i.status === "preview" ? <Link href={`/imports/${i.id}`}>Waiting for you to confirm</Link> : <span className="tag rejected">Removed</span>}</li>)}</ul></section>
  </>;
}
