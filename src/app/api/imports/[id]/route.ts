import { respond } from "@/lib/http";
import { moveImport, UserError } from "@/lib/store";

export const POST = (req: Request, { params }: { params: Promise<{ id: string }> }) => respond(async () => {
  const { action } = await req.json().catch(() => ({}));
  if (action !== "confirm" && action !== "discard" && action !== "remove") throw new UserError("Unknown action.");
  const id = Number((await params).id);
  if (!Number.isInteger(id)) throw new UserError("Unknown file.", 404);
  await moveImport(id, action);
});
