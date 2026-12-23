"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Scene, Town } from "./neighborhood-scene";

const STAGES = [["As it arrived", "usable with nothing changed"], ["After the rules", "safe fixes and repeats joined"], ["Now", "with people's answers"]] as const;

/** The scene is a second way to see the data. Everything in it is also on the Houses page, for keyboards and screen readers. */
export function Neighborhood({ town, label, live = true }: { town: Town[]; label: string; live?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | undefined>(undefined);
  const router = useRouter();
  const [pick, setPick] = useState<{ house: Town; x: number; y: number; touch: boolean } | null>(null);
  const [failed, setFailed] = useState(false);
  const [city, setCity] = useState("");
  const [stage, setStage] = useState(2);
  const data = useRef(town);
  data.current = town;

  useEffect(() => {
    let gone = false;
    import("./neighborhood-scene").then(({ createScene }) => {
      if (gone || !box.current) return;
      scene.current = createScene(box.current, data.current, {
        onHover: (house, x, y, touch) => setPick(house && live ? { house, x, y, touch } : null),
        onOpen: (house) => live && router.push(`/house?key=${encodeURIComponent(house.key)}`),
      });
    }).catch(() => setFailed(true));
    return () => { gone = true; scene.current?.dispose(); scene.current = undefined; };
  }, [router, live]);
  useEffect(() => scene.current?.focus(city), [city]);
  useEffect(() => scene.current?.stage(stage), [stage]);

  if (failed) return <p className="hint">The 3D view cannot run in this browser. The Houses page has the same information.</p>;
  const sizes = new Map<string, number>();
  for (const h of town) sizes.set(h.city, (sizes.get(h.city) ?? 0) + 1);
  const cities = [...sizes].sort((a, b) => b[1] - a[1]).slice(0, 11).map(([c]) => c);
  const here = town.filter((h) => !city || h.city === city);
  return <div className="town-wrap">
    {live && cities.length > 1 && <div className="cities" role="group" aria-label="Look at one city">
      {["", ...cities].map((c) => <button key={c} aria-pressed={city === c} onClick={() => setCity(c)}>{c || "All cities"}</button>)}</div>}
    <div className={`town ${city ? "near" : ""}`}>
      <div ref={box} className="town-view" role="img" aria-label={label} />
      {pick && <div className="town-tip" style={{ left: pick.x, top: pick.y }}>
        <b>{pick.house.address}</b><span>{pick.house.city}</span><span>{pick.house.note}</span>
        {pick.touch && <button className="btn" onClick={() => router.push(`/house?key=${encodeURIComponent(pick.house.key)}`)}>Open house</button>}
      </div>}
    </div>
    {live && <div className="stages" role="group" aria-label="See the data at each step">
      {STAGES.map(([name, what], n) => <button key={name} aria-pressed={stage === n} onClick={() => setStage(n)}>
        <b>{here.filter((h) => h.stages[n]).length}</b><span>{name}<small>{what}</small></span></button>)}</div>}
  </div>;
}
