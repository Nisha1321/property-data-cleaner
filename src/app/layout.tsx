import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import { Nav } from "@/components/nav";
import { loadState } from "@/lib/store";

export const metadata: Metadata = { title: "Property Data Cleaner", description: "Turns messy property listings from five sources into data people can trust." };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };
export const dynamic = "force-dynamic";

async function NavWithCount() {
  const { issues } = await loadState();
  return <Nav open={issues.filter((i) => i.blocking).length} />;
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body>
      <header className="top"><div className="top-in"><a href="/" className="brand">Property Data Cleaner</a><Suspense fallback={<Nav open={0} />}><NavWithCount /></Suspense></div></header>
      <main>{children}</main>
    </body></html>
  );
}
