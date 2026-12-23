import { respond } from "@/lib/http";
import { decide, UserError } from "@/lib/store";

export const POST = (req: Request) => respond(async () => {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") throw new UserError("No answer was sent.");
  return decide(body);
});
