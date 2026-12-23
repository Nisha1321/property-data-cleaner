import Link from "next/link";
import { HouseStreet } from "@/components/house-street";
import { agreement } from "@/lib/rules/export";
import { showValue } from "@/lib/rules/row";
import { loadState } from "@/lib/store";
import { houseLink, isHoliday } from "@/lib/view";

export default async function Houses({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status = "", q = "" } = await searchParams;
  const { houses } = await loadState();
  const ready = houses.filter((h) => h.status === "ready").length;
  if (!houses.length) return <section className="stack dusk"><h1>No houses yet</h1><p><Link href="/">Import a file</Link> to build the street.</p></section>;
  return <>
    <section className="row between dusk"><div className="stack"><h1>Walk down the street</h1><p className="lead">All {houses.length} houses. Open one to see where each of its numbers came from.</p></div><a className="btn main" href="/api/export">Export {ready} ready houses</a></section>
    <HouseStreet q={q} status={status} snow={isHoliday()} houses={houses.map((h) => ({
      key: h.key, href: houseLink(h.key), address: h.address, city: [h.values.city ?? "City unclear", h.values.state].filter(Boolean).join(", "), zip: String(h.values.zip ?? ""),
      price: h.values.list_price == null ? "Price open" : showValue("list_price", h.values.list_price), size: showValue("sqft", h.values.sqft), evidence: agreement(h), status: h.status,
    }))} />
  </>;
}
