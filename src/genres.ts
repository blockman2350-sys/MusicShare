import { db } from "@/db";
import { genres, tracks } from "@/db/schema";
import { sql } from "drizzle-orm";
import { DEFAULT_CATEGORY } from "../app/categories";

/** Genres for the dropdown: the saved list plus any category in use, A to Z. */
export async function listGenres(): Promise<string[]> {
  const rows = await db.execute<{ name: string }>(sql`
    SELECT name FROM ${genres}
    UNION SELECT DISTINCT ${tracks.category} FROM ${tracks}
    ORDER BY 1`);
  return rows.rows.map((r) => r.name).filter((n) => n && n !== DEFAULT_CATEGORY);
}

export async function addGenre(name: string) {
  if (!name || name === DEFAULT_CATEGORY) return;
  await db.insert(genres).values({ name }).onConflictDoNothing();
}
