"use client";
import { Children, useEffect, useRef, useState } from "react";
import { HouseArt } from "./house-art";

/** One question at a time, with the waiting houses above it. Also works as a list, and from the keyboard. */
export function Queue({ items, snow, children }: { items: { id: string; label: string; house: string }[]; snow: boolean; children: React.ReactNode }) {
  const box = useRef<HTMLElement>(null);
  const [at, setAt] = useState(0);
  const [list, setList] = useState(false);
  const last = items.length - 1;
  // After an answer the list gets shorter, so the next question takes the same place.
  const now = Math.max(0, Math.min(at, last));
  const go = (n: number) => setAt(Math.max(0, Math.min(n, last)));
  const move = useRef(go);
  move.current = go;
  const here = useRef(now);
  here.current = now;

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || t.closest("input, textarea, select")) return;
      const k = e.key.toLowerCase();
      if (k === "j" || k === "k") return move.current(here.current + (k === "j" ? 1 : -1));
      const press = k === "u" ? document.querySelector<HTMLButtonElement>('.notice [data-key="u"]')
        : /^[1-9tb]$/.test(k) ? box.current?.querySelector<HTMLButtonElement>(`.now [data-key="${k}"]`) : null;
      if (press && !press.disabled) { e.preventDefault(); press.click(); }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const door = box.current?.querySelector<HTMLElement>(".doors [aria-current]");
    if (door) door.parentElement!.parentElement!.scrollTo({ left: door.offsetLeft - door.parentElement!.parentElement!.clientWidth / 2 + 40, behavior: calm ? "auto" : "smooth" });
    if (list) box.current?.querySelector(".now")?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
  }, [now, list]);

  if (!items.length) return null;
  const cards = Children.toArray(children);
  return <section ref={box} className={`queue ${list ? "as-list" : "one-by-one"}`}>
    {!list && <ol className="doors" aria-label="Houses waiting for an answer">{items.map((x, n) => <li key={x.id}><button aria-current={n === now ? "true" : undefined} aria-label={`Question ${n + 1}: ${x.label}`} title={x.label} onClick={() => go(n)}><HouseArt status="needs_review" name={x.house} snow={snow} /></button></li>)}</ol>}
    <div className="queue-bar"><p>{list ? `${items.length} questions` : `Question ${now + 1} of ${items.length} here`}</p>
      {!list && <><button className="btn" disabled={now === 0} onClick={() => go(now - 1)}>Back</button><button className="btn" disabled={now === last} onClick={() => go(now + 1)}>Skip for now</button></>}
      <button className="btn plain" onClick={() => setList(!list)}>{list ? "Show one at a time" : "Show as a list"}</button></div>
    {cards.map((c, n) => <div key={items[n]?.id ?? n} className={n === now ? "card now" : "card"} hidden={!list && n !== now}>
      {!list && <HouseArt status="needs_review" name={items[n].house} snow={snow} />}{c}</div>)}
    <p className="hint keys-hint">You can also use the keyboard. Press <kbd>J</kbd> for the next question and <kbd>K</kbd> for the one before. Then <kbd>1</kbd> uses the first value, <kbd>T</kbd> types a value, <kbd>B</kbd> leaves it blank, and <kbd>U</kbd> takes back your last answer.</p>
  </section>;
}
