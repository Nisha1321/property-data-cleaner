"use client";
import { useEffect, useState } from "react";
import { useSend } from "./use-send";

interface News { text: string; ready: boolean; undo?: object }
const EVENT = "answer-saved";
export const announce = (news: News) => window.dispatchEvent(new CustomEvent(EVENT, { detail: news }));

/** Confirms an answer, says when it finished a house, and offers to take it back. */
export function Notice() {
  const [news, setNews] = useState<News | null>(null);
  const { send, busy, error } = useSend();
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const show = (e: Event) => { setNews((e as CustomEvent<News>).detail); clearTimeout(timer); timer = setTimeout(() => setNews(null), 9000); };
    window.addEventListener(EVENT, show);
    return () => { window.removeEventListener(EVENT, show); clearTimeout(timer); };
  }, []);
  return <div className="notice" aria-live="polite">{news && <p className={news.ready ? "lit" : ""}><i aria-hidden="true" /><span>{error?.message ?? news.text}</span>
    {news.undo && <button data-key="u" disabled={busy} onClick={() => send("/api/decisions", news.undo, () => setNews({ text: "Taken back. The question is open again.", ready: false }))}>{busy ? "Taking back" : "Take back"}</button>}</p>}</div>;
}
