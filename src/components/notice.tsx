"use client";
import { useEffect, useState } from "react";

const EVENT = "house-ready";
export const announceReady = (address: string) => window.dispatchEvent(new CustomEvent(EVENT, { detail: address }));

/** Tells the reviewer that their answer finished a house. */
export function Notice() {
  const [address, setAddress] = useState("");
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const show = (e: Event) => { setAddress((e as CustomEvent<string>).detail); clearTimeout(timer); timer = setTimeout(() => setAddress(""), 6000); };
    window.addEventListener(EVENT, show);
    return () => { window.removeEventListener(EVENT, show); clearTimeout(timer); };
  }, []);
  return <div className="notice" aria-live="polite">{address && <p><i aria-hidden="true" />{address} is ready to use. Its lights are on.</p>}</div>;
}
