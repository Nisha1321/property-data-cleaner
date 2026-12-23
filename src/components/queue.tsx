"use client";
import { useEffect, useRef, useState } from "react";

/** Lets a person work through the questions without the mouse. Each button says which key presses it. */
export function Queue({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLElement>(null);
  const at = useRef(-1);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const cards = () => [...(box.current?.querySelectorAll<HTMLElement>("article") ?? [])];
    const mark = (scroll: boolean) => {
      const all = cards();
      at.current = Math.min(at.current, all.length - 1);
      all.forEach((c, n) => c.classList.toggle("active", n === at.current));
      if (scroll) all[at.current]?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    };
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || t.closest("input, textarea, select")) return;
      const k = e.key.toLowerCase();
      if (k === "j" || k === "k") { at.current = Math.max(0, at.current + (k === "j" ? 1 : -1)); setOn(true); return mark(true); }
      const press = k === "u" ? document.querySelector<HTMLButtonElement>('.notice [data-key="u"]')
        : at.current >= 0 && /^[1-9tb]$/.test(k) ? cards()[at.current]?.querySelector<HTMLButtonElement>(`[data-key="${k}"]`) : null;
      if (press && !press.disabled) { e.preventDefault(); press.click(); }
    };
    // After an answer the list gets shorter, so the next question takes the same place.
    const watch = new MutationObserver(() => { if (at.current >= 0) mark(false); });
    if (box.current) watch.observe(box.current, { childList: true });
    addEventListener("keydown", key);
    return () => { removeEventListener("keydown", key); watch.disconnect(); };
  }, []);
  return <section ref={box} className={`stack queue ${on ? "keys" : ""}`}>
    <p className="hint keys-hint">You can also use the keyboard. Press <kbd>J</kbd> for the next question and <kbd>K</kbd> for the one before. Then <kbd>1</kbd> uses the first value, <kbd>T</kbd> types a value, <kbd>B</kbd> leaves it blank, and <kbd>U</kbd> takes back your last answer.</p>
    {children}</section>;
}
