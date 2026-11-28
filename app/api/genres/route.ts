import { db } from "@/db";
import { genres, tracks } from "@/db/schema";
import { isAdmin } from "@/auth";
import { eq } from "drizzle-orm";
import { addGenre } from "@/genres";
import { DEFAULT_CATEGORY } from "../../categories";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Owner login required" }, { status: 401 });
  const { name } = await req.json().catch(() => ({ name: "" }));
  const clean = typeof name === "string" ? name.trim().slice(0, 40) : "";
  if (!clean || clean === DEFAULT_CATEGORY) return Response.json({ error: "Enter a genre name" }, { status: 400 });
  await addGenre(clean);
  return Response.json({ ok: true });
}

/** Deletes a genre. Its tracks are kept and move to "Uncategorized". */
export async function DELETE(req: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Owner login required" }, { status: 401 });
  const name = new URL(req.url).searchParams.get("name")?.trim();
  if (!name || name === DEFAULT_CATEGORY) return Response.json({ error: "Invalid genre" }, { status: 400 });
  const moved = await db.transaction(async (tx) => {
    await tx.delete(genres).where(eq(genres.name, name));
    const r = await tx.update(tracks).set({ category: DEFAULT_CATEGORY }).where(eq(tracks.category, name));
    return r.rowCount ?? 0;
  });
  return Response.json({ ok: true, moved });
}
