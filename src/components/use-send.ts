"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { announceReady } from "./notice";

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
      if (data.ready && data.address) announceReady(data.address);
      if (then) then(data); else start(() => router.refresh());
    } catch {
      setError({ message: "No connection. Nothing was saved. Try again.", canForce: false });
    } finally { setSending(false); }
  }
  return { send, busy: sending || refreshing, error, setError, router };
}
