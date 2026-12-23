import { createHash } from "node:crypto";
import { cache } from "react";
import { db, ready, tx } from "./db";
import { MAX_ROWS, parseFile } from "./rules/csv";
import { buildHouses, type House, type Issue } from "./rules/houses";
import { pairKey } from "./rules/match";
import { buildReport } from "./rules/report";
import { checkValue, cleanRows, learnFromFile } from "./rules/row";
import { HOUSE_FIELDS, type CleanRow, type Decision, type HouseField, type Value } from "./rules/types";

export class UserError extends Error {
  constructor(message: string, readonly status = 400, readonly canForce = false) { super(message); }
}

export interface ImportInfo {
  id: number; filename: string; status: "preview" | "confirmed" | "discarded" | "removed"; rowCount: number;
  ignoredColumns: string[]; defaultSource: string; createdAt: string; confirmedAt: string | null;
}
const toImport = (r: Record<string, any>): ImportInfo => ({
  id: r.id, filename: r.filename, status: r.status, rowCount: r.row_count, ignoredColumns: r.ignored_columns,
  defaultSource: r.default_source, createdAt: r.created_at.toISOString(), confirmedAt: r.confirmed_at?.toISOString() ?? null,
});

export async function listImports(): Promise<ImportInfo[]> {
  await ready();
  return (await db().query("SELECT * FROM imports ORDER BY id DESC LIMIT 100")).rows.map(toImport);
}

async function loadRows(imports: ImportInfo[]): Promise<CleanRow[]> {
  if (!imports.length) return [];
  const { rows } = await db().query("SELECT import_id, row_no, raw FROM raw_rows WHERE import_id = ANY($1) ORDER BY import_id, row_no", [imports.map((i) => i.id)]);
  return imports.flatMap((i) => cleanRows(
    rows.filter((r) => r.import_id === i.id).map((r) => ({ importId: i.id, rowNo: r.row_no, raw: r.raw })),
    i.defaultSource, i.createdAt.slice(0, 10),
  ));
}

async function loadDecisions(): Promise<Decision[]> {
  const { rows } = await db().query("SELECT * FROM decisions ORDER BY id");
  return rows.map((r) => ({
    id: r.id, createdAt: r.created_at.toISOString(), reviewer: r.reviewer, kind: r.kind, target: r.target,
    field: r.field, action: r.action, value: r.value, seen: r.seen, note: r.note,
  }));
}

export interface State { imports: ImportInfo[]; rows: CleanRow[]; decisions: Decision[]; houses: House[]; issues: Issue[] }

/** Everything on screen comes from here: raw rows plus human decisions, worked out fresh once per page. */
export const loadState = cache(async (): Promise<State> => {
  await ready();
  const imports = await listImports();
  const [rows, decisions] = await Promise.all([loadRows(imports.filter((i) => i.status === "confirmed").reverse()), loadDecisions()]);
  return { imports, rows, decisions, ...buildHouses(rows, decisions) };
});

export async function createPreview(text: string, filename: string, defaultSource: string): Promise<number> {
  await ready();
  let file;
  try { file = parseFile(text); } catch (e) { throw new UserError((e as Error).message); }
  if (file.rows.length > MAX_ROWS) throw new UserError(`The limit is ${MAX_ROWS} rows.`);
  const hash = createHash("sha256").update(text).digest("hex");
  const same = await db().query("SELECT id FROM imports WHERE file_hash = $1 AND status = 'confirmed'", [hash]);
  if (same.rowCount) throw new UserError("This exact file is already imported. Importing it again would change nothing.", 409);
  return tx(async (c) => {
    const { rows: [{ id }] } = await c.query(
      "INSERT INTO imports (filename, file_hash, default_source, status, row_count, ignored_columns) VALUES ($1, $2, $3, 'preview', $4, $5) RETURNING id",
      [filename.slice(0, 200) || "upload.csv", hash, defaultSource.trim().slice(0, 60) || "Unknown source", file.rows.length, file.ignoredColumns]);
    await c.query("INSERT INTO raw_rows (import_id, row_no, raw) SELECT $1, n, r FROM jsonb_array_elements($2::jsonb) WITH ORDINALITY AS t(r, n)",
      [id, JSON.stringify(file.rows).replace(/\\u0000/g, "")]);
    return id as number;
  });
}

export async function loadPreview(id: number) {
  const now = await loadState();
  const info = now.imports.find((i) => i.id === id);
  if (!info || info.status !== "preview") return null;
  const rows = await loadRows([info]);
  const next = buildHouses([...now.rows, ...rows], now.decisions);
  const alone = buildHouses(rows, []);
  const known = new Set(now.houses.flatMap((h) => h.keys));
  const keys = new Set(rows.filter((r) => !r.rejected).map((r) => r.houseKey));
  const touched = next.houses.filter((h) => h.keys.some((k) => keys.has(k)));
  return {
    info, rows, report: buildReport(rows, alone.houses, alone.issues, []),
    newHouses: touched.filter((h) => !h.keys.some((k) => known.has(k))).length,
    updatedHouses: touched.filter((h) => h.keys.some((k) => known.has(k))).length,
    reopened: next.issues.filter((i) => i.reopened).length - now.issues.filter((i) => i.reopened).length,
  };
}

const MOVES = { confirm: ["preview", "confirmed", "confirmed_at"], discard: ["preview", "discarded", "removed_at"], remove: ["confirmed", "removed", "removed_at"] } as const;
export async function moveImport(id: number, move: keyof typeof MOVES) {
  await ready();
  const [from, to, stamp] = MOVES[move];
  try {
    const r = await db().query(`UPDATE imports SET status = $1, ${stamp} = now() WHERE id = $2 AND status = $3`, [to, id, from]);
    if (!r.rowCount) throw new UserError("This file has already been handled. Reload the page.", 409);
  } catch (e) {
    if ((e as { code?: string }).code === "23505") throw new UserError("This exact file is already imported.", 409);
    throw e;
  }
}

export interface DecisionInput {
  reviewer?: string; kind?: string; target?: string; field?: string | null; action?: string; value?: unknown; note?: string; force?: boolean;
}

/** Checks a person's answer against the current state before saving it. Answers are only ever added. */
export async function decide(input: DecisionInput) {
  const state = await loadState();
  await save([toDecision(input, state)]);
  // Work the house out again, so the page can say whether this answer finished it.
  const target = String(input.target).split(" <> ")[0];
  const { houses } = buildHouses(state.rows, await loadDecisions());
  const house = houses.find((h) => h.keys.includes(target));
  return { ready: house?.status === "ready", address: house?.address ?? "" };
}

/** Accepts every blank that another source can fill. Each house gets its own line in the history. */
export async function acceptSuggestedBlanks(reviewer: string): Promise<number> {
  const state = await loadState();
  const todo = state.issues.filter((i) => i.kind === "missing" && i.suggestion != null);
  await save(todo.map((i) => toDecision({
    reviewer, kind: "field", target: i.houseKey, field: i.field, action: "accept", value: i.suggestion, note: "Accepted together with other suggested blanks",
  }, state)));
  return todo.length;
}

type NewDecision = Omit<Decision, "id" | "createdAt">;
function toDecision(input: DecisionInput, state: State): NewDecision {
  const reviewer = String(input.reviewer ?? "").trim().slice(0, 60) || "Reviewer";
  const note = String(input.note ?? "").trim().slice(0, 500);
  const target = String(input.target ?? "");
  const base = { reviewer, note, target, field: null, value: null, seen: [] };

  if (input.kind === "match") {
    if (!["same", "different", "reopen"].includes(input.action ?? "")) throw new UserError("Unknown answer.");
    const [a, b] = target.split(" <> ");
    const exists = (k: string) => state.houses.some((h) => h.keys.includes(k));
    if (!a || !b || pairKey(a, b) !== target || !exists(a) || !exists(b)) throw new UserError("One of these houses is no longer here. Reload the page.", 409);
    return { ...base, kind: "match", action: input.action as Decision["action"] };
  }

  const house = state.houses.find((h) => h.keys.includes(target));
  if (!house) throw new UserError("This house is no longer here. Reload the page.", 409);
  if (input.kind === "house") {
    if (input.action !== "reject" && input.action !== "reopen") throw new UserError("Unknown answer.");
    if (input.action === "reject" && !note) throw new UserError("Say why this house is rejected.");
    return { ...base, kind: "house", target: house.key, action: input.action };
  }

  const field = HOUSE_FIELDS.find((f) => f === input.field) as HouseField | undefined;
  if (input.kind !== "field" || !field) throw new UserError("Unknown field.");
  // City and state answers belong to the row's original key, because they move it to another house.
  const own = field === "city" || field === "state" ? target : house.key;
  const shown = house.rows.flatMap((r) => [r.values[field], ...r.problems.filter((p) => p.field === field).map((p) => p.raw)]);
  const seen = [...new Set(shown.filter((v) => v != null).map((v) => String(v).trim().toLowerCase()))];
  const done = { ...base, kind: "field" as const, target: own, field, seen };
  if (input.action === "reopen") return { ...done, action: "reopen" };
  if (input.action === "unknown") return { ...done, action: "unknown" };
  if (input.action !== "accept" && input.action !== "edit") throw new UserError("Unknown answer.");

  const raw = String(input.value ?? "");
  const checked = checkValue(field, raw, learnFromFile([]), house.values.state);
  let value: Value = checked.value;
  if (checked.problem) {
    const canForce = checked.problem.kind === "impossible" && Number.isFinite(Number(raw.replace(/[$,\s]/g, "")));
    if (!canForce || !input.force) throw new UserError(`${checked.problem.message}.`, 422, canForce);
    value = Number(raw.replace(/[$,\s]/g, ""));
  }
  return { ...done, action: input.action, value };
}

async function save(ds: NewDecision[]) {
  if (!ds.length) return;
  await tx(async (c) => {
    for (const d of ds)
      await c.query("INSERT INTO decisions (reviewer, kind, target, field, action, value, seen, note) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
        [d.reviewer, d.kind, d.target, d.field, d.action, JSON.stringify(d.value), JSON.stringify(d.seen), d.note]);
  });
}
