"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function GenreManager({ genres, counts }: { genres: string[]; counts: Record<string, number> }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [err, setErr] = useState("");

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true); setErr("");
    const res = await fetch("/api/genres", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }) });
    setBusy(false);
    if (!res.ok) { setErr((await res.json().catch(() => ({}))).error || "Could not add genre"); return; }
    setName("");
    router.refresh();
  }

  async function remove(g: string) {
    const n = counts[g] ?? 0;
    const msg = n > 0
      ? `Delete the genre "${g}"? Its ${n} track${n === 1 ? "" : "s"} will be kept and moved to Uncategorized.`
      : `Delete the genre "${g}"?`;
    if (!confirm(msg)) return;
    setBusy(true); setErr("");
    const res = await fetch(`/api/genres?name=${encodeURIComponent(g)}`, { method: "DELETE" });
    setBusy(false);
    if (!res.ok) { setErr((await res.json().catch(() => ({}))).error || "Could not delete genre"); return; }
    router.refresh();
  }

  return (
    <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
      <p className="font-semibold">Genres</p>
      <p className="text-zinc-400">These appear in the upload dropdown. Deleting one keeps its tracks and moves them to Uncategorized.</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {genres.map((g) => (
          <li key={g} className="flex items-center gap-1 rounded-full bg-white/10 py-1 pl-3 pr-1">
            <span>{g}{counts[g] ? ` (${counts[g]})` : ""}</span>
            <button type="button" onClick={() => remove(g)} disabled={busy} aria-label={`Delete genre ${g}`}
              className="flex h-5 w-5 items-center justify-center rounded-full text-zinc-400 hover:bg-red-500 hover:text-white disabled:opacity-40">×</button>
          </li>
        ))}
        {genres.length === 0 && <li className="text-zinc-500">No genres yet.</li>}
      </ul>
      <form onSubmit={add} className="mt-3 flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Add a genre"
          className="flex-1 rounded-lg bg-black/30 px-3 py-1.5 outline-none ring-1 ring-white/10 focus:ring-indigo-400" />
        <button disabled={busy || !name.trim()} className="rounded-md bg-indigo-500 px-3 py-1 hover:bg-indigo-400 disabled:opacity-40">Add</button>
      </form>
      {err && <p className="mt-2 text-red-400">{err}</p>}
    </div>
  );
}
