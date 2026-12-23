import { exportCsv } from "@/lib/rules/export";
import { loadState } from "@/lib/store";

export const dynamic = "force-dynamic";
export async function GET() {
  const { houses } = await loadState();
  return new Response("\uFEFF" + exportCsv(houses), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="clean-properties-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
