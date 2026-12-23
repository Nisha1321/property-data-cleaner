import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import { Mark } from "@/components/house-art";
import { Nav } from "@/components/nav";
import { Notice } from "@/components/notice";
import { loadState } from "@/lib/store";

export const metadata: Metadata = { title: { default: "Porchlight: clean property data", template: "%s | Porchlight" }, description: "Turns messy property listings from five sources into data people can trust." };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };
export const dynamic = "force-dynamic";

async function NavWithCount() {
  // The menu must still work when the data cannot be loaded. The page itself shows what went wrong.
  const open = await loadState().then((s) => s.issues.filter((i) => i.blocking).length, () => 0);
  return <Nav open={open} />;
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body>
      <header className="top"><div className="top-in"><a href="/" className="brand"><Mark />Porchlight</a><Suspense fallback={<Nav open={0} />}><NavWithCount /></Suspense></div></header>
      <main>{children}</main><Notice />
    </body></html>
  );
}
