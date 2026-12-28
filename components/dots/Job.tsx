import Image from "next/image";
import type { Work } from "@/lib/work";

type Pic = { src: string; alt: string; w: number; h: number };

// One project on /work: name, one line, a button that opens it, its real screens. The full story is one tap away.
export function Job({ w, line, tone, pics, first = false }: { w: Work; line: string; tone: "coral" | "blue" | "mint" | "yellow"; pics: Pic[]; first?: boolean }) {
  const ground = first ? { "data-ground": tone } : { "data-tone": tone };
  return (
    <section className="job" id={w.slug} {...ground}>
      <div className="job-in">
        <div className="job-copy">
          <h2 className="dots-h">{w.name}</h2>
          <p className="job-line">{line}</p>
          <div className="job-links">
            {w.links.map((l, i) => (
              <a key={l.href} className={i === 0 ? "dots-btn" : "dots-link"} href={l.href} rel="noopener" aria-label={`Open ${l.label}`}>
                {i > 0 ? l.label.replace(`${w.name} on the `, "") : l.href.includes("apps.apple.com") ? "App Store" : "Open it"}
              </a>
            ))}
          </div>
        </div>
        <div className="job-pics">
          {pics.map((p) => (
            <Image key={p.src} src={p.src} alt={p.alt} width={p.w} height={p.h} sizes="340px" preload={first} className={pics.length === 1 ? "solo" : undefined} />
          ))}
        </div>
        <details className="more">
          <summary>The whole story</summary>
          <p>{w.summary}</p>
        </details>
      </div>
    </section>
  );
}
