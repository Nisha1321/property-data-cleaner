"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { announce } from "./notice";

export interface Failure { message: string; canForce: boolean }
/** Sends a request, then reloads what is on screen. Keeps the button busy until the new data is there. */
export function useSend() {
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [refreshing, start] = useTransition();
  const [error, setError] = useState<Failure | null>(null);
  async function send(url: string, body: unknown, then?: (data: any) => void) {
    setSending(true); setError(null);
    try {
      const form = body instanceof FormData;
      const res = await fetch(url, { method: "POST", body: form ? body : JSON.stringify(body), headers: form ? {} : { "content-type": "application/json" } });
      const data = await res.json().catch(() => ({ error: "The server did not answer properly. Try again." }));
      if (!res.ok) return setError({ message: data.error, canForce: !!data.canForce });
      const b = body as Record<string, unknown>;
      if (url === "/api/decisions" && b.action !== "reopen") announce({
        ready: !!data.ready, text: data.ready && data.address ? `${data.address} is ready to use. Its lights are on.` : "Answer saved.",
        undo: { reviewer: b.reviewer, kind: b.kind, target: b.target, field: b.field, action: "reopen" },
      });
      then?.(data);
      if (!then || b.action === "reopen") start(() => router.refresh());
    } catch {
      setError({ message: "No connection. Nothing was saved. Try again.", canForce: false });
    } finally { setSending(false); }
  }
  return { send, busy: sending || refreshing, error, setError, router };
}
