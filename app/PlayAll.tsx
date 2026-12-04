"use client";
import { useEffect, useRef, useState } from "react";

// Plays every track or video in the list below (#tracklist) one after another, so each
// track doesn't have to be started by hand. Only one track plays at a time.
export default function PlayAll() {
  const [on, setOn] = useState(false);
  const onRef = useRef(false);
  const set = (v: boolean) => { onRef.current = v; setOn(v); };
  const [shuffle, setShuffle] = useState(false);
  const shuffleRef = useRef(false);
  const queue = useRef<HTMLMediaElement[]>([]);
  const toggleShuffle = () => { shuffleRef.current = !shuffleRef.current; queue.current = []; setShuffle(shuffleRef.current); };
  const audios = () => Array.from(document.querySelectorAll<HTMLMediaElement>("#tracklist audio, #tracklist video"));

  useEffect(() => {
    const ended = (e: Event) => {
      if (!onRef.current) return;
      const list = audios();
      const cur = e.target as HTMLMediaElement;
      let next: HTMLMediaElement | undefined;
      if (shuffleRef.current) {
        queue.current = queue.current.filter((a) => a !== cur && list.includes(a));
        next = queue.current.shift();
      } else next = list[list.indexOf(cur) + 1];
      if (!next) return set(false);
      next.play().catch(() => set(false));
      next.scrollIntoView({ block: "center", behavior: "smooth" });
    };
    const played = (e: Event) => {
      for (const a of audios()) if (a !== e.target) a.pause();
    };
    // media events don't bubble, so listen in the capture phase
    document.addEventListener("ended", ended, true);
    document.addEventListener("play", played, true);
    return () => {
      document.removeEventListener("ended", ended, true);
      document.removeEventListener("play", played, true);
    };
  }, []);

  const start = () => {
    const list = audios();
    if (!list.length) return;
    let first = list[0];
    if (shuffleRef.current) {
      const q = [...list];
      for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; }
      first = q.shift()!;
      queue.current = q;
    }
    set(true);
    first.currentTime = 0;
    first.play().catch(() => set(false));
    first.scrollIntoView({ block: "center", behavior: "smooth" });
  };
  const stop = () => { set(false); audios().forEach((a) => a.pause()); };

  const shuffleBtn = (
    <button onClick={toggleShuffle} aria-pressed={shuffle} className={`rounded-md px-3 py-1 text-sm ${shuffle ? "bg-indigo-500 hover:bg-indigo-400" : "bg-white/10 hover:bg-white/20"}`}>🔀 Shuffle{shuffle ? " on" : ""}</button>
  );
  return (
    <span className="inline-flex gap-2">
      {on ? (
        <button onClick={stop} className="rounded-md bg-white/10 px-3 py-1 text-sm hover:bg-white/20">■ Stop</button>
      ) : (
        <button onClick={start} className="rounded-md bg-indigo-500 px-3 py-1 text-sm hover:bg-indigo-400">{shuffle ? "▶ Shuffle play" : "▶ Play all"}</button>
      )}
      {shuffleBtn}
    </span>
  );
}
