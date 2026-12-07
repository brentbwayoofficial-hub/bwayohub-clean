import { desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { backups } from "@/db/schema";

export const dynamic = "force-dynamic";

const MAX_BYTES = 4 * 1024 * 1024;

export async function GET() {
  try {
    const rows = await db
      .select({ id: backups.id, label: backups.label, createdAt: backups.createdAt, size: sql<number>`length(${backups.data}::text)` })
      .from(backups)
      .orderBy(desc(backups.createdAt))
      .limit(20);
    return Response.json({ ok: true, backups: rows });
  } catch (e) {
    return Response.json({ ok: false, error: e instanceof Error ? e.message : "Database unavailable" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object" || typeof body.state !== "object" || body.state === null) {
      return Response.json({ ok: false, error: "A 'state' object is required." }, { status: 400 });
    }
    const label = typeof body.label === "string" && body.label.trim() ? body.label.trim().slice(0, 80) : `Backup ${new Date().toISOString().slice(0, 16).replace("T", " ")}`;
    const serialized = JSON.stringify(body.state);
    if (serialized.length > MAX_BYTES) {
      return Response.json({ ok: false, error: "Backup is too large (over 4 MB). Remove some screenshots first." }, { status: 413 });
    }
    const [row] = await db.insert(backups).values({ label, data: body.state }).returning({ id: backups.id, label: backups.label, createdAt: backups.createdAt });
    return Response.json({ ok: true, backup: row }, { status: 201 });
  } catch (e) {
    return Response.json({ ok: false, error: e instanceof Error ? e.message : "Could not save backup" }, { status: 500 });
  }
}
