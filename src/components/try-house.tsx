"use client";
import { useState } from "react";
import { HouseArt } from "./house-art";

const FIELDS = [["Price", "$134,000", "$12", true], ["Size", "2,282 sq ft", "9 sq ft", true], ["ZIP", "30354", "3035", true], ["City", "Atlanta", "Atalnta", true], ["Beds", "5", "", false]] as const;
/** A pretend house to play with. It follows the same rule as the real ones. */
export function TryHouse({ snow }: { snow: boolean }) {
  const [state, setState] = useState<Record<string, "good" | "wrong" | "blank">>({ Price: "wrong" });
  const get = (f: string) => state[f] ?? "good";
  const stuck = FIELDS.filter(([f, , , must]) => must && get(f) !== "good").map(([f]) => f);
  const beds = get("Beds") !== "good";
  return <div className="try"><div className="try-house"><HouseArt status={stuck.length ? "needs_review" : "ready"} name="porch" snow={snow} />
    <p aria-live="polite">{stuck.length ? <><b>The lights are off.</b> A person must settle the {stuck.map((f) => (f === "ZIP" ? f : f.toLowerCase())).join(", ").replace(/, ([^,]*)$/, " and $1")}.</> : <><b>The lights are on.</b> {beds ? "Beds can stay blank. It does not stop a house from being used." : "This house goes into the export."}</>}</p></div>
    <div className="try-fields">{FIELDS.map(([f, good, wrong]) => <div key={f} role="group" aria-label={f}><span>{f}</span>
      {([["good", good], ...(wrong ? [["wrong", wrong]] : []), ["blank", "blank"]] as ["good" | "wrong" | "blank", string][]).map(([k, v]) => <button key={k} aria-pressed={get(f) === k} className={k} onClick={() => setState({ ...state, [f]: k })}>{v}</button>)}</div>)}</div></div>;
}
