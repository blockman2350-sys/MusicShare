"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DEFAULT_ARTIST } from "./categories";

type T = { slug: string; mimeType: string; title: string; artist: string; size: number; plays: number; createdAt: string; category: string; coverUrl: string | null };

export default function TrackRow({ track, canDelete = false }: { track: T; canDelete?: boolean }) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const mediaRef = useRef<HTMLMediaElement | null>(null);
  const [shown, setShown] = useState(false);
  const [playing, setPlaying] = useState(false);
  const onPlay = () => { setShown(true); setPlaying(true); };
  const toggle = () => {
    const m = mediaRef.current;
    if (!m) return;
    if (m.paused) m.play().catch(() => {}); else m.pause();
  };
  useEffect(() => {
    const h = (e: Event) => {
      if (e.target !== mediaRef.current) { setShown(false); setPlaying(false); }
    };
    document.addEventListener("play", h, true);
    return () => document.removeEventListener("play", h, true);
  }, []);
  const share = () => {
    navigator.clipboard.writeText(`${location.origin}/t/${track.slug}`);
    setCopied(true); setTimeout(() => setCopied(false), 1500);
  };
  const del = async () => {
    if (!confirm(`Delete "${track.title}"?`)) return;
    await fetch(`/api/tracks/${track.slug}`, { method: "DELETE" });
    router.refresh();
  };
  return (
    <li data-title={track.title} data-artist={track.artist || DEFAULT_ARTIST} data-cover={track.coverUrl ?? ""} className="rounded-xl border border-white/10 bg-white/5 p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg">
            {track.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={track.coverUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-xl">🎵</div>
            )}
            <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-lg text-white">{playing ? "⏸" : "▶"}</span>
          </button>
          <div className="min-w-0">
            <a href={`/t/${track.slug}`} className="block truncate font-semibold hover:underline">{track.title}</a>
            <p className="truncate text-sm text-zinc-400">
              {track.artist || DEFAULT_ARTIST}{track.plays > 0 && ` · ${track.plays} plays`}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2 text-sm">
          <button onClick={share} className="rounded-md border border-white/20 px-3 py-1 hover:bg-white/10">{copied ? "Copied!" : "Copy link"}</button>
          {canDelete && <button onClick={del} className="rounded-md bg-white/10 px-3 py-1 hover:bg-red-500">Delete</button>}
        </div>
      </div>
      {track.mimeType.startsWith("video/") ? (
        <video ref={mediaRef as React.RefObject<HTMLVideoElement>} controls playsInline preload="none" poster={track.coverUrl ?? undefined} src={`/api/tracks/${track.slug}`} onPlay={onPlay} onPause={() => setPlaying(false)} className={shown ? "fixed left-1/2 top-[4.25rem] z-20 max-h-64 w-[min(46rem,calc(100%-2rem))] -translate-x-1/2 rounded-lg bg-black shadow-2xl ring-1 ring-white/10" : "hidden"} />
      ) : (
        <audio ref={mediaRef as React.RefObject<HTMLAudioElement>} controls preload="none" src={`/api/tracks/${track.slug}`} onPlay={onPlay} onPause={() => setPlaying(false)} className={`mt-3 w-full ${shown ? "" : "hidden"}`} />
      )}
    </li>
  );
}
