import type { Metadata } from "next";
import Image from "next/image";
import { CLIPS, GAMES } from "@/lib/games";
import { Closing } from "@/components/dots/Closing";
import { GamePlayer } from "@/components/dots/GamePlayer";
import { JsonLd, breadcrumb } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Games",
  description: `${GAMES.length} browser games I made for my kids and for the trade: a boom lift, a tower crane, a house you can overload. Free to play, no ads.`,
  alternates: { canonical: "/games" },
};

export default function GamesPage() {
  return (
    <>
      <JsonLd data={[breadcrumb([{ name: "Home", path: "/" }, { name: "Games", path: "/games" }])]} />
      <GamePlayer clips={CLIPS} count={GAMES.length} />
      <section className="wall">
        <h2 className="dots-h">All {GAMES.length}. Free, no ads.</h2>
        <p className="dots-lead">Built for my kids and for the trade. They open in your browser.</p>
        <ul>
          {GAMES.map((g) => (
            <li key={g.key}>
              <a href={g.href} rel="noopener">
                <Image src={`/games/tile-${g.key}.jpg`} alt="" width={480} height={480} sizes="(min-width:900px) 180px, 33vw" />
                <span>{g.name}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <Closing />
    </>
  );
}
