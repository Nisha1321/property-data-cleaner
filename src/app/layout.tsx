import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Nav } from "@/components/nav";
import { loadState } from "@/lib/store";

export const metadata: Metadata = { title: "Property Data Cleaner", description: "Turns messy property listings from five sources into data people can trust." };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };
export const dynamic = "force-dynamic";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { issues } = await loadState();
  return (
    <html lang="en"><body>
      <header className="top"><div className="top-in"><a href="/" className="brand">Property Data Cleaner</a><Nav open={issues.filter((i) => i.blocking).length} /></div></header>
      <main>{children}</main>
    </body></html>
  );
}
