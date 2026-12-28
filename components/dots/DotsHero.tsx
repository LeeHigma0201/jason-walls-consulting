"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PROOF, type ProofId } from "@/lib/proof";
import { Dots, type Rect } from "./engine";

const GROUND: Record<ProofId, { ground: string; dot: string }> = {
  ai: { ground: "coral", dot: "#17110f" },
  google: { ground: "blue", dot: "#ffffff" },
  code: { ground: "mint", dot: "#17110f" },
};
const COUNT = Object.fromEntries(PROOF.map((p) => [p.id, p.dots])) as Record<ProofId, number>;

export function DotsHero() {
  const [id, setId] = useState<ProofId>("ai");
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const dots = useRef<Dots | null>(null);
  const shown = useRef<ProofId>("ai");

  useEffect(() => {
    const el = canvas.current, box = stage.current;
    if (!el || !box) return;
    // Layout position of the two phones, without the slide-in transform.
    const holes = (): Rect[] =>
      Array.from(box.querySelectorAll<HTMLElement>(".dh-phone")).map((p) => ({ x: p.offsetLeft, y: p.offsetTop, w: p.offsetWidth, h: p.offsetHeight }));
    const d = new Dots(el, holes, COUNT);
    dots.current = d;
    d.resize();
    d.show(shown.current, GROUND[shown.current].dot);
    const ro = new ResizeObserver(() => { if (d.resize()) d.show(shown.current, GROUND[shown.current].dot, true); });
    ro.observe(el);
    return () => { ro.disconnect(); d.stop(); dots.current = null; };
  }, []);

  function pick(next: ProofId) {
    if (next === shown.current) return;
    shown.current = next;
    setId(next);
    dots.current?.show(next, GROUND[next].dot);
  }

  const current = PROOF.find((p) => p.id === id)!;
  return (
    <section className="dh" data-ground={GROUND[id].ground} aria-label="What I build, in real numbers">
      <div className="dh-stage" ref={stage}>
        <canvas
          ref={canvas}
          role="img"
          aria-label={current.alt}
          onPointerDown={(e) => dots.current?.touch(e.clientX, e.clientY, true)}
          onPointerMove={(e) => dots.current?.touch(e.clientX, e.clientY, true)}
          onPointerUp={(e) => { if (e.pointerType !== "mouse") dots.current?.release(); }}
          onPointerLeave={() => dots.current?.release()}
          onPointerCancel={() => dots.current?.release()}
        />
        <div className={`dh-phone dh-phone-b${id === "code" ? " in" : ""}`} aria-hidden="true">
          <Image src="/dots/cr-02-phone.jpg" alt="" width={600} height={1240} sizes="300px" />
        </div>
        <div className={`dh-phone dh-phone-a${id === "code" ? " in" : ""}`} aria-hidden="true">
          <Image src="/dots/cr-01-phone.jpg" alt="" width={600} height={1240} sizes="320px" />
        </div>
      </div>
      <div className="dh-copy">
        {PROOF.map((p, i) => {
          const H = i === 0 ? "h1" : "h2";
          return (
            <div key={p.id} hidden={p.id !== id}>
              <H className="dots-h">{p.line1} <br />{p.line2}</H>
              <p className="dh-cap">{p.caption} <span>{p.source}</span></p>
            </div>
          );
        })}
        <div className="dh-tabs" role="group" aria-label="Pick a number">
          {PROOF.map((p) => (
            <button key={p.id} type="button" aria-pressed={p.id === id} onClick={() => pick(p.id)}>{p.tab}</button>
          ))}
        </div>
        <Link href="/check" className="dots-btn">Check your site</Link>
      </div>
    </section>
  );
}
