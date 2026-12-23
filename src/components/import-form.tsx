"use client";
import { useSend } from "./use-send";

export function ImportForm({ sample }: { sample: boolean }) {
  const { send, busy, error, router } = useSend();
  const open = (d: { id: number }) => router.push(`/imports/${d.id}`);
  return (
    <form className="stack" onSubmit={(e) => { e.preventDefault(); send("/api/imports", new FormData(e.currentTarget), open); }}>
      <div className="row" style={{ alignItems: "end" }}>
        <label>CSV file<input type="file" name="file" accept=".csv,text/csv" required /></label>
        <label>Source, if the file has no source column<input name="source" placeholder="Partner feed" maxLength={60} /></label>
        <button className="btn main" disabled={busy}>{busy ? "Checking the file" : "Check this file"}</button>
        {sample && <button type="button" className="btn" disabled={busy} onClick={() => send("/api/sample", {}, open)}>Use the sample file</button>}
      </div>
      <p className="hint">You see a report first. Nothing is added until you confirm it.</p>
      {error && <p className="error" role="alert">{error.message}</p>}
    </form>
  );
}

export function ImportActions({ id, mode }: { id: number; mode: "preview" | "confirmed" }) {
  const { send, busy, error, router } = useSend();
  const go = (action: string, to?: string) => send(`/api/imports/${id}`, { action }, to ? () => { router.push(to); router.refresh(); } : undefined);
  return <div className="stack"><div className="row">
    {mode === "preview" ? <>
      <button className="btn main" disabled={busy} onClick={() => go("confirm", "/")}>Add this file</button>
      <button className="btn" disabled={busy} onClick={() => go("discard", "/")}>Discard it</button>
    </> : <button className="btn plain" disabled={busy} onClick={() => { if (confirm("Remove this file from the clean data? Your answers are kept in case you import it again.")) go("remove"); }}>Remove</button>}
  </div>{error && <p className="error" role="alert">{error.message}</p>}</div>;
}
