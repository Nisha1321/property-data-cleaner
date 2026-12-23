import { notFound } from "next/navigation";
import { ImportActions } from "@/components/import-form";
import { OutcomeBoard } from "@/components/outcome-board";
import { loadPreview } from "@/lib/store";
import { count, isHoliday } from "@/lib/view";

export default async function Preview({ params }: { params: Promise<{ id: string }> }) {
  const p = await loadPreview(Number((await params).id) || 0);
  if (!p) notFound();
  const { report: r, info } = p;
  const rejected = p.rows.filter((x) => x.rejected);
  return <>
    <section className="stack dusk"><h1>{r.totals.open ? `${count(r.totals.open, "problem")} in this file ${r.totals.open === 1 ? "needs" : "need"} a person` : "This file needs no review"}</h1>
      <p className="lead">{info.filename} has {count(r.rows.received, "row")} about {count(r.houses.total, "house")}. Adding it brings in {count(p.newHouses, "new house")}{p.updatedHouses > 0 && ` and adds records to ${count(p.updatedHouses, "house")} you already have`}.
        {p.reopened > 0 && ` It disagrees with ${count(p.reopened, "value")} a person approved. Approved values stay, and the review page will ask again.`}</p>
      <ImportActions id={info.id} mode="preview" /></section>
    <section className="wide"><h2>What we found</h2><OutcomeBoard report={r} snow={isHoliday()} before /></section>
    {info.ignoredColumns.length > 0 && <section className="sheet stack"><h2>Columns we do not use</h2><p>{info.ignoredColumns.join(", ")}. They stay with the original rows.</p></section>}
    {rejected.length > 0 && <section className="sheet stack"><h2>Rows that cannot be used</h2><ul className="log">{rejected.slice(0, 50).map((x) => <li key={x.rowNo}>Row {x.rowNo + 1}: {x.rejected}</li>)}</ul></section>}
  </>;
}
