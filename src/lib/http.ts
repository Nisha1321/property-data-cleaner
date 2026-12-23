import { NextResponse } from "next/server";
import { UserError } from "./store";

/** Turns expected mistakes into clear messages, and hides the details of unexpected ones. */
export async function respond(work: () => Promise<unknown>) {
  try {
    return NextResponse.json((await work()) ?? { ok: true });
  } catch (e) {
    if (e instanceof UserError) return NextResponse.json({ error: e.message, canForce: e.canForce }, { status: e.status });
    console.error(e);
    return NextResponse.json({ error: "Something went wrong on our side. Nothing was saved. Try again." }, { status: 500 });
  }
}
