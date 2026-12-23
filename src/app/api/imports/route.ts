import { respond } from "@/lib/http";
import { createPreview, UserError } from "@/lib/store";

const MAX_BYTES = 3 * 1024 * 1024;
export const POST = (req: Request) => respond(async () => {
  const form = await req.formData().catch(() => { throw new UserError("Choose a CSV file."); });
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) throw new UserError("Choose a CSV file that is not empty.");
  if (file.size > MAX_BYTES) throw new UserError("This file is over 3 MB. Split it and import the parts.");
  const text = await file.text();
  if (text.includes("\u0000")) throw new UserError("This is not a CSV file. In Excel, use Save As and choose CSV.");
  return { id: await createPreview(text, file.name, String(form.get("source") ?? "")) };
});
