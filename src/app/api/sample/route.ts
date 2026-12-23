import { readFile } from "node:fs/promises";
import path from "node:path";
import { respond } from "@/lib/http";
import { createPreview } from "@/lib/store";

export const POST = () => respond(async () => ({
  id: await createPreview(await readFile(path.join(process.cwd(), "data", "messy-properties.csv"), "utf8"), "messy-properties.csv", ""),
}));
