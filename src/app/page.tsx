import Link from "next/link";
import { ImportActions, ImportForm } from "@/components/import-form";
import { ProblemTable } from "@/components/problem-table";
import { buildReport } from "@/lib/rules/report";
import { loadState } from "@/lib/store";
import { count } from "@/lib/view";

const NAMES = { ready: "Ready to use", needs_review: "Needs a person", rejected: "Rejected" } as const;
export default async function Overview() {
  const { imports, rows, decisions, houses, issues } = await loadState();
  const live = imports.filter((i) => i.status === "confirmed");
  if (!live.length) return <>
    <section className="stack"><h1>One trusted record for every house</h1>
      <p className="lead">Import listings from any source. The app fixes the obvious mistakes, joins repeat records, and asks a person about the rest. Every change is kept, with the reason.</p></section>
    <section className="sheet stack"><h2>Import a file</h2><ImportForm sample /></section></>;

  const report = buildReport(rows, houses, issues, decisions);
  const h = report.houses;
  return <>
    <section className="stack">
      <h1>{h.ready} of {h.total} houses are ready to use</h1>
      <p className="lead">{h.needsReview ? `${count(h.needsReview, "house")} ${h.needsReview === 1 ? "needs" : "need"} a person before anyone should rely on them.` : "Nothing is waiting for a person."}</p>
      <div className="row">{h.needsReview > 0 && <Link className="btn main" href="/review">Review {count(issues.filter((i) => i.blocking).length, "question")}</Link>}
        <a className={`btn${h.needsReview ? "" : " main"}`} href="/api/export">Export {count(h.ready, "clean house")}</a></div>
    </section>
    <section className="stack" aria-label="All houses">
      {houses.length <= 600 && <div className="plat">{houses.map((x) =>
        <Link key={x.key} prefetch={false} className={`lot ${x.status}`} href={`/house?key=${encodeURIComponent(x.key)}`} title={`${x.address}: ${NAMES[x.status]}`} aria-label={`${x.address}, ${NAMES[x.status]}`} />)}</div>}
      <div className="row hint">{([["ready", h.ready], ["needs_review", h.needsReview], ["rejected", h.rejected]] as const).map(([s, n]) =>
        <Link key={s} className="key" href={`/houses?status=${s}`}><i className={`lot ${s}`} />{NAMES[s]} {n}</Link>)}<span>Each square is one house.</span></div>
    </section>
    <section className="sheet stack"><h2>What was found, and where it stands</h2>
      <p className="hint">{report.rows.received} rows came in: {report.rows.used} used, {report.rows.rejected} set aside. They describe {h.total} houses.</p><ProblemTable report={report} /></section>
    <section className="sheet stack"><h2>Import another file</h2><ImportForm sample={false} /></section>
    <section className="sheet stack"><h2>Files</h2><ul className="log">{imports.filter((i) => i.status !== "discarded").map((i) =>
      <li key={i.id} className="row between"><span><b>{i.filename}</b><br /><span className="hint">{i.rowCount} rows, {i.createdAt.slice(0, 10)}</span></span>
        {i.status === "confirmed" ? <ImportActions id={i.id} mode="confirmed" /> : i.status === "preview" ? <Link href={`/imports/${i.id}`}>Waiting for you to confirm</Link> : <span className="tag rejected">Removed</span>}</li>)}</ul></section>
  </>;
}
