import Link from "next/link";
import { SourceBuilding } from "@/components/house-art";
import { scoreSources } from "@/lib/rules/report";
import { loadState } from "@/lib/store";

export default async function Sources() {
  const { rows, imports } = await loadState();
  const live = imports.filter((i) => i.status === "confirmed").reverse();
  const now = scoreSources(rows);
  if (!now.length) return <section className="stack dusk"><h1>Sources</h1><p>Import a file to see how each source is doing. <Link href="/">Import a file</Link></p></section>;
  const each = live.map((i) => ({ i, s: scoreSources(rows.filter((r) => r.importId === i.id)) }));
  const pct = (n: number) => `${Math.round(n * 100)}%`;
  return <>
    <section className="dusk"><div className="stack"><h1>{now[0].source} needs the most help</h1>
      <p className="lead">The score is the share of rows that arrived with nothing for a person to check. It shows how tidy a source is. It does not prove that its values are true.</p></div>
      <ul className="street">{now.map((s) => <li key={s.source}><SourceBuilding rate={s.rate} /><b>{pct(s.rate)}</b>{s.source}</li>)}</ul></section>
    <section className="sheet"><table className="cards"><thead><tr><th>Source</th><th>Rows with no problems</th><th className="n">Score</th><th>Most common problem</th></tr></thead><tbody>
      {now.map((s) => <tr key={s.source}><td>{s.source}</td><td>{s.passed} of {s.rows}</td><td className="n">{pct(s.rate)}</td><td style={{ gridColumn: "1 / -1" }}>{s.worst ?? "None"}</td></tr>)}</tbody></table></section>
    <section className="sheet stack"><h2>Better or worse over time</h2>
      {live.length < 2 ? <p>This is the first file, so it is the starting point. Import the next one to see the change.</p> :
        <div className="scroll"><table><thead><tr><th>Source</th>{each.map(({ i }) => <th key={i.id} className="n">{i.filename}<br />{i.createdAt.slice(0, 10)}</th>)}<th className="n">Change</th></tr></thead><tbody>
          {now.map(({ source }) => { const r = each.map(({ s }) => s.find((x) => x.source === source)); const got = r.filter((x) => x != null); const d = got.length > 1 ? Math.round(got.at(-1)!.rate * 100) - Math.round(got.at(-2)!.rate * 100) : null;
            return <tr key={source}><td>{source}</td>{r.map((x, n) => <td key={n} className="n">{x ? <>{pct(x.rate)}<br /><span className="hint">{x.rows} rows</span></> : "No rows"}</td>)}<td className="n">{d == null ? "Too early" : d === 0 ? "Same" : `${Math.abs(d)} points ${d > 0 ? "better" : "worse"}`}</td></tr>; })}</tbody></table></div>}</section>
  </>;
}
