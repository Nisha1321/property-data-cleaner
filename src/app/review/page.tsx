import Link from "next/link";
import { AcceptBlanks, ReviewerName } from "@/components/answers";
import { Queue } from "@/components/queue";
import { IssueCard } from "@/components/issue-card";
import type { IssueKind } from "@/lib/rules/houses";
import { loadState } from "@/lib/store";
import { count, KIND_LABELS } from "@/lib/view";

const PAGE = 20;
export default async function Review({ searchParams }: { searchParams: Promise<{ kind?: string; later?: string }> }) {
  const q = await searchParams;
  const { issues, houses } = await loadState();
  const later = q.later === "1";
  const now = issues.filter((i) => i.blocking);
  const list = later ? issues.filter((i) => !i.blocking) : now;
  const shown = q.kind ? list.filter((i) => i.kind === q.kind) : list;
  const kinds = [...new Set(now.map((i) => i.kind))] as IssueKind[];
  const blanks = issues.filter((i) => i.kind === "missing" && i.suggestion != null).length;
  const place = new Map(houses.map((h) => [h.key, [h.values.city, h.values.state].filter(Boolean).join(", ")]));
  return <>
    <section className="stack dusk"><h1>{now.length ? `${count(now.length, "question")} only a person can answer` : "Every important question is answered"}</h1>
      <p className="lead">Each answer helps turn a house&rsquo;s lights on. The most harmful problems come first. You can take back any answer on the house page.</p>
      <div className="row" style={{ alignItems: "end" }}><ReviewerName />{blanks > 0 && <AcceptBlanks count={blanks} />}</div></section>
    <nav className="filters" aria-label="Filter questions">
      <Link href="/review" aria-current={!q.kind && !later ? "page" : undefined}>All {now.length}</Link>
      {kinds.map((k) => <Link key={k} href={`/review?kind=${k}`} aria-current={q.kind === k && !later ? "page" : undefined}>{KIND_LABELS[k]} {now.filter((i) => i.kind === k).length}</Link>)}
      <Link href="/review?later=1" aria-current={later ? "page" : undefined}>Can wait {issues.length - now.length}</Link>
    </nav>
    <Queue>{shown.slice(0, PAGE).map((i) => <IssueCard key={i.id} issue={i} place={place.get(i.houseKey) ?? ""} />)}
      {!shown.length && <p>Nothing here. {now.length ? <Link href="/review">See all questions</Link> : <a href="/api/export">Export the clean data</a>}</p>}
      {shown.length > PAGE && <p className="hint">Showing {PAGE} of {shown.length}. More appear as you answer.</p>}</Queue>
  </>;
}
