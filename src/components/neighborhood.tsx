"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Scene, Town } from "./neighborhood-scene";

/** The scene is a second way to see the data. Everything in it is also on the Houses page, for keyboards and screen readers. */
export function Neighborhood({ town, label, live = true }: { town: Town[]; label: string; live?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [pick, setPick] = useState<{ house: Town; x: number; y: number; touch: boolean } | null>(null);
  const [failed, setFailed] = useState(false);
  const data = useRef(town);
  data.current = town;

  useEffect(() => {
    let scene: Scene | undefined;
    let gone = false;
    import("./neighborhood-scene").then(({ createScene }) => {
      if (gone || !box.current) return;
      scene = createScene(box.current, data.current, {
        onHover: (house, x, y, touch) => setPick(house && live ? { house, x, y, touch } : null),
        onOpen: (house) => live && router.push(`/house?key=${encodeURIComponent(house.key)}`),
      });
    }).catch(() => setFailed(true));
    return () => { gone = true; scene?.dispose(); };
  }, [router, live]);

  if (failed) return <p className="hint">The 3D view cannot run in this browser. The Houses page has the same information.</p>;
  return <div className="town">
    <div ref={box} className="town-view" role="img" aria-label={label} />
    {pick && <div className="town-tip" style={{ left: pick.x, top: pick.y }}>
      <b>{pick.house.address}</b><span>{pick.house.city}</span><span>{pick.house.note}</span>
      {pick.touch && <button className="btn" onClick={() => router.push(`/house?key=${encodeURIComponent(pick.house.key)}`)}>Open house</button>}
    </div>}
  </div>;
}
