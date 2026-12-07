import { eq } from "drizzle-orm";
import { db } from "@/db";
import { backups } from "@/db/schema";

export const dynamic = "force-dynamic";

function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id: rawId } = await ctx.params;
  const id = parseId(rawId);
  if (!id) return Response.json({ ok: false, error: "Invalid id" }, { status: 400 });
  try {
    const [row] = await db.select().from(backups).where(eq(backups.id, id)).limit(1);
    if (!row) return Response.json({ ok: false, error: "Backup not found" }, { status: 404 });
    return Response.json({ ok: true, backup: row });
  } catch (e) {
    return Response.json({ ok: false, error: e instanceof Error ? e.message : "Database unavailable" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id: rawId } = await ctx.params;
  const id = parseId(rawId);
  if (!id) return Response.json({ ok: false, error: "Invalid id" }, { status: 400 });
  try {
    const deleted = await db.delete(backups).where(eq(backups.id, id)).returning({ id: backups.id });
    if (!deleted.length) return Response.json({ ok: false, error: "Backup not found" }, { status: 404 });
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ ok: false, error: e instanceof Error ? e.message : "Could not delete backup" }, { status: 500 });
  }
}
