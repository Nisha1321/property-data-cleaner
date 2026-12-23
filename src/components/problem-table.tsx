import type { Report } from "@/lib/rules/report";

const N = ({ v, l }: { v: number; l: string }) => <td className={`n${v ? "" : " zero"}`} data-l={l}>{v}</td>;
export function ProblemTable({ report, before = false }: { report: Report; before?: boolean }) {
  const { lines, totals } = report;
  if (!lines.length) return <p>No problems found.</p>;
  return <div className="scroll"><table className="cards">
    <thead><tr><th>Problem</th><th className="n">Found</th><th className="n">Fixed by rules</th>{!before && <th className="n">Decided by a person</th>}<th className="n">Set aside</th><th className="n">{before ? "Needs a person" : "Still open"}</th></tr></thead>
    <tbody>
      {lines.map((l) => <tr key={l.id}><td>{l.label}</td><N v={l.found} l="Found" /><N v={l.auto} l="Fixed" />{!before && <N v={l.person} l="Decided" />}<N v={l.setAside} l="Set aside" /><N v={l.open} l={before ? "Needs a person" : "Open"} /></tr>)}
      <tr className="sum"><td>All problems</td><N v={totals.found} l="Found" /><N v={totals.auto} l="Fixed" />{!before && <N v={totals.person} l="Decided" />}<N v={totals.setAside} l="Set aside" /><N v={totals.open} l={before ? "Needs a person" : "Open"} /></tr>
    </tbody></table></div>;
}
