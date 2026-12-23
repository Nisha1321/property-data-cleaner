"use client";
import Link from "next/link";
import { useState } from "react";
import { HouseArt } from "./house-art";

export interface Cell { label: string; raw: string; clean: string; problem: boolean; fixed: boolean }
export interface Story { address: string; href: string; records: { source: string; cells: Cell[] }[]; final: { label: string; value: string; why: string }[]; ready: boolean }
const STEPS = ["As it arrived", "After the rules", "One record"];

/** Real records of one real house, from arrival to the single record people can use. */
export function OneHouse({ story, snow = false }: { story: Story; snow?: boolean }) {
  const [step, setStep] = useState(0);
  const { records } = story;
  const fixed = records.flatMap((r) => r.cells).filter((c) => c.fixed).length;
  const asked = records.flatMap((r) => r.cells).filter((c) => c.problem).length;
  const alike = new Set(records.map((r) => JSON.stringify(r.cells.map((c) => c.raw)))).size < records.length;
  const says = [`${records.length} records of the same house.${alike ? "" : " No two look alike."}`,
    `The rules corrected ${fixed} ${fixed === 1 ? "value" : "values"} and refused to guess ${asked}.`,
    story.ready ? "One record, and it says where each value came from." : "One record. The open values wait for a person."][step];
  return <div className="one">
    <div className="one-steps" role="group" aria-label="Steps">{STEPS.map((s, n) => <button key={s} aria-pressed={step === n} onClick={() => setStep(n)}>{s}</button>)}</div>
    <p className="one-says" aria-live="polite">{says}</p>
    {step < 2 ? <div className={`records step-${step}`} tabIndex={0} role="group" aria-label="Records of this house">{records.map((r, i) => <dl key={i} className="record"><HouseArt status="needs_review" name={story.href} snow={snow} /><div className="record-top">{r.source}</div>
      {r.cells.map((c) => <div key={c.label} className={c.problem ? "bad" : c.fixed ? "changed" : ""}><dt>{c.label}</dt>
        <dd>{step === 0 ? c.raw || <em>blank</em> : c.problem ? <><del>{c.raw || "blank"}</del> <span>ask</span></> : c.fixed ? <ins>{c.clean}</ins> : c.clean}</dd></div>)}</dl>)}</div>
      : <div className={`home ${story.ready ? "lit" : ""}`}><HouseArt status={story.ready ? "ready" : "needs_review"} name={story.href} snow={snow} /><dl className={`final ${story.ready ? "lit" : ""}`}><div className="record-top"><Link href={story.href}>{story.address}</Link></div>
        {story.final.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd><dd className="why">{f.why}</dd></div>)}</dl></div>}
    {step < 2 && <button className="btn main" onClick={() => setStep(step + 1)}>{step === 0 ? "Apply the rules" : "Join them into one"}</button>}
  </div>;
}
