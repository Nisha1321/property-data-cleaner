"use client";
import { Children, useEffect, useRef, useState } from "react";
import { HouseArt } from "./house-art";

/** Every question in one list, each beside its house. The keys are for people who answer many in a row. */
export function Queue({ items, snow, children }: { items: { id: string; house: string }[]; snow: boolean; children: React.ReactNode }) {
  const box = useRef<HTMLElement>(null);
  const [at, setAt] = useState(-1);
  // After an answer the list gets shorter, so the next question takes the same place.
  const now = Math.min(at, items.length - 1);
  const state = useRef({ now, last: items.length - 1 });
  state.current = { now, last: items.length - 1 };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || t.closest("input, textarea, select")) return;
      const k = e.key.toLowerCase(), { now, last } = state.current;
      if (k === "j" || k === "k") {
        const to = Math.max(0, Math.min(last, now + (k === "j" ? 1 : -1)));
        setAt(to);
        box.current?.querySelectorAll(".card")[to]?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        return;
      }
      const press = k === "u" ? document.querySelector<HTMLButtonElement>('.notice [data-key="u"]')
        : /^[1-9tb]$/.test(k) ? box.current?.querySelector<HTMLButtonElement>(`.now [data-key="${k}"]`) : null;
      if (press && !press.disabled) { e.preventDefault(); press.click(); }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  if (!items.length) return null;
  const cards = Children.toArray(children);
  return <section ref={box} className="queue">
    {cards.map((c, n) => <div key={items[n]?.id ?? n} className={n === now ? "card now" : "card"}><HouseArt status="needs_review" name={items[n]?.house} snow={snow} />{c}</div>)}
  </section>;
}
