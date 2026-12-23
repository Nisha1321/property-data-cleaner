import { respond } from "@/lib/http";
import { acceptSuggestedBlanks } from "@/lib/store";

export const POST = (req: Request) => respond(async () => {
  const body = await req.json().catch(() => ({}));
  return { accepted: await acceptSuggestedBlanks(String(body?.reviewer ?? "")) };
});
