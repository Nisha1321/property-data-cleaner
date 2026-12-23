"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [["/", "Overview"], ["/review", "Review"], ["/houses", "Houses"], ["/sources", "Sources"], ["/guide", "Guide"]] as const;
export function Nav({ open }: { open: number }) {
  const path = usePathname();
  return <nav className="nav" aria-label="Main">{LINKS.map(([href, label]) => (
    <Link key={href} href={href} aria-current={path === href || (href === "/houses" && path === "/house") ? "page" : undefined}>
      {label}{href === "/review" && open > 0 && <> <b>{open}</b></>}
    </Link>))}</nav>;
}
