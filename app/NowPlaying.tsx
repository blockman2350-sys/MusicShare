"use client";
import { useEffect, useState } from "react";

type Info = { title: string; artist: string; cover: string; paused: boolean; el: HTMLMediaElement };

// Sticky bar at the top showing whichever track in #tracklist is playing (or last played).
export default function NowPlaying() {
  const [info, setInfo] = useState<Info | null>(null);

  useEffect(() => {
    const read = (e: Event, paused: boolean) => {
      const el = e.target;
      if (!(el instanceof HTMLMediaElement)) return;
      const li = el.closest<HTMLElement>("#tracklist li");
      if (!li) return;
      setInfo({ title: li.dataset.title ?? "", artist: li.dataset.artist ?? "", cover: li.dataset.cover ?? "", paused, el });
    };
    const play = (e: Event) => read(e, false);
    const pause = (e: Event) => read(e, true);
    // media events don't bubble, so listen in the capture phase
    document.addEventListener("play", play, true);
    document.addEventListener("pause", pause, true);
    document.addEventListener("ended", pause, true);
    return () => {
      document.removeEventListener("play", play, true);
      document.removeEventListener("pause", pause, true);
      document.removeEventListener("ended", pause, true);
    };
  }, []);

  if (!info) return null;
  const toggle = () => { if (info.el.paused) info.el.play().catch(() => {}); else info.el.pause(); };
  return (
    <div className="sticky top-0 z-10 border-b border-white/10 bg-zinc-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-2">
        {info.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={info.cover} alt="" className="h-10 w-10 shrink-0 rounded-md object-cover" />
        ) : (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-indigo-500 to-fuchsia-500">🎵</div>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[10px] uppercase tracking-wider text-indigo-300">{info.paused ? "Paused" : "Now playing"}</p>
          <p className="truncate text-sm font-semibold">{info.title}</p>
          <p className="truncate text-xs text-zinc-400">{info.artist}</p>
        </div>
        <button onClick={toggle} aria-label={info.paused ? "Play" : "Pause"} className="rounded-md bg-white/10 px-3 py-1 text-sm hover:bg-white/20">{info.paused ? "▶" : "⏸"}</button>
      </div>
    </div>
  );
}
