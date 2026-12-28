"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Clip } from "@/lib/games";

// One game at a time: its real footage, six round pictures to switch, one button that opens the game.
export function GamePlayer({ clips, count }: { clips: Clip[]; count: number }) {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const g = clips[at];

  useEffect(() => {
    const v = video.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.muted = true;
    v.play().catch(() => {}); // Low Power Mode refuses; the play button still works.
  }, [at]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    v.muted = true;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };
  const pick = (i: number) => {
    if (i === at) return;
    setPlaying(false);
    setAt(i);
  };

  return (
    <section className="gp" data-ground={g.tone}>
      <h1 className="dots-h">I made {count} games. <span>Tap one.</span></h1>
      <div className="gp-stage">
        <div className="gp-screen">
          <video
            key={g.key} ref={video} src={`/games/${g.key}.mp4`} poster={`/games/${g.key}-start.jpg`} aria-label={`${g.name} being played, no sound`}
            muted playsInline loop preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          />
          <button type="button" className="gp-toggle" onClick={toggle} aria-label={playing ? "Pause the clip" : "Play the clip"}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={playing ? "M6 4h4v16H6zM14 4h4v16h-4z" : "M7 4l13 8-13 8z"} fill="currentColor" /></svg>
          </button>
        </div>
      </div>
      <div className="gp-copy">
        <div className="gp-picks" role="group" aria-label="Pick a game">
          {clips.map((c, i) => (
            <button key={c.key} type="button" aria-pressed={i === at} aria-label={c.name} onClick={() => pick(i)}>
              <Image src={`/games/tile-${c.key}.jpg`} alt="" width={96} height={96} />
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <h2 className="dots-h3">{g.name}</h2>
          <p className="gp-line">{g.line}</p>
        </div>
        <a className="dots-btn" href={g.href} rel="noopener" aria-label={`Play it: ${g.name}`}>Play it</a>
      </div>
    </section>
  );
}
