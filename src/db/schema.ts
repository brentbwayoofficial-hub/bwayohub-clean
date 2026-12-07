import { jsonb, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

/**
 * Optional cloud backups of the student's local NEXTLEVEL HUB state.
 * The app works fully offline with localStorage; this table simply stores
 * JSON snapshots the student explicitly chooses to save.
 */
export const backups = pgTable("backups", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(),
  data: jsonb("data").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Backup = typeof backups.$inferSelect;
