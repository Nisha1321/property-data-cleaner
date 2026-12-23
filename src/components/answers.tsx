"use client";
import { useEffect, useState } from "react";
import type { Issue } from "@/lib/rules/houses";
import { useSend } from "./use-send";

const STORE = "reviewer-name";
const savedName = () => { try { return localStorage.getItem(STORE) ?? ""; } catch { return ""; } };

export function ReviewerName() {
  const [name, setName] = useState("");
  useEffect(() => setName(savedName()), []);
  return <label>Your name, for the history<input value={name} maxLength={60} placeholder="Reviewer" autoComplete="name"
    onChange={(e) => { setName(e.target.value); try { localStorage.setItem(STORE, e.target.value); } catch {} }} /></label>;
}

export function AcceptBlanks({ count }: { count: number }) {
  const { send, busy, error } = useSend();
  return <div className="stack"><button className="btn" disabled={busy} onClick={() => {
    if (confirm(`Accept ${count} suggested values? Each one came from another source for the same house.`)) send("/api/decisions/blanks", { reviewer: savedName() });
  }}>{busy ? "Accepting" : `Accept all ${count} suggested blanks`}</button>{error && <p className="error" role="alert">{error.message}</p>}</div>;
}

export function Answers({ issue, labels, fieldLabel }: { issue: Issue; labels: Record<string, string>; fieldLabel: string }) {
  const { send, busy, error, setError } = useSend();
  const [mode, setMode] = useState<"" | "edit" | "reject">("");
  const [text, setText] = useState("");
  const post = (b: object) => send("/api/decisions", { reviewer: savedName(), ...b });
  const field = (action: string, value?: unknown, extra: object = {}) => post({ kind: "field", target: issue.houseKey, field: issue.field, action, value, ...extra });
  const swap = (m: "" | "edit" | "reject") => { setMode(m); setText(""); setError(null); };

  if (issue.pair) return <div className="stack"><div className="row">
    <button className="btn main" data-key="1" disabled={busy} onClick={() => post({ kind: "match", target: issue.pair!.target, action: "same" })}>Same house</button>
    <button className="btn" data-key="2" disabled={busy} onClick={() => post({ kind: "match", target: issue.pair!.target, action: "different" })}>Different houses</button>
  </div>{error && <p className="error" role="alert">{error.message}</p>}</div>;

  const choices = issue.options.length ? issue.options : issue.suggestion != null ? [{ value: issue.suggestion, sources: [] }] : [];
  return <div className="stack">
    {mode === "" && <div className="opts">
      {choices.map((o, n) => <button key={String(o.value)} data-key={n + 1} className={`btn${o.value === issue.suggestion ? " main" : ""}`} disabled={busy} onClick={() => field("accept", o.value)}>
        <b>{issue.kind === "unusual" ? "Keep" : "Use"} {labels[String(o.value)] ?? String(o.value)}</b>{o.sources.length > 0 && <span>{o.sources.join(", ")}</span>}</button>)}
      <div className="row">
        <button className="btn" data-key="t" disabled={busy} onClick={() => swap("edit")}>Type a value</button>
        <button className="btn" data-key="b" disabled={busy} onClick={() => field("unknown")}>Leave it blank</button>
        <button className="btn plain" disabled={busy} onClick={() => swap("reject")}>Reject this house</button>
      </div>
    </div>}
    {mode !== "" && <form className="row" style={{ alignItems: "end" }} onSubmit={(e) => {
      e.preventDefault();
      if (mode === "edit") field("edit", text); else post({ kind: "house", target: issue.houseKey, action: "reject", note: text });
    }}>
      <label>{mode === "edit" ? `Correct ${fieldLabel}` : "Why should this house be left out?"}<input autoFocus required value={text} onChange={(e) => setText(e.target.value)} /></label>
      <button className="btn main" disabled={busy}>{mode === "edit" ? "Save value" : "Reject house"}</button>
      <button type="button" className="btn" disabled={busy} onClick={() => swap("")}>Go back</button>
    </form>}
    {error && <div className="row"><p className="error" role="alert">{error.message}</p>
      {error.canForce && mode === "edit" && <button className="btn" disabled={busy} onClick={() => field("edit", text, { force: true, note: "Outside the usual limits, confirmed by a person" })}>Use it anyway</button>}</div>}
  </div>;
}

export function Reopen({ kind, target, field, label }: { kind: "field" | "house" | "match"; target: string; field: string | null; label: string }) {
  const { send, busy, error } = useSend();
  return <><button className="btn plain" disabled={busy} onClick={() => send("/api/decisions", { reviewer: savedName(), kind, target, field, action: "reopen" })}>{label}</button>
    {error && <span className="error" role="alert">{error.message}</span>}</>;
}
