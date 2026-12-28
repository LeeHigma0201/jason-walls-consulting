import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Share card: the home page's first picture, the dot portrait on coral. Cascades to every route.
export const alt = "Jason Walls drawn in dots. AI cited my work 25.1K times.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// JetBrains Mono is read from app/fonts at build time so the image renders without a network call.
// Roboto Slab ships only as woff2 here, which the image renderer cannot read.
export default async function Image() {
  const [mono, face] = await Promise.all([
    readFile(join(process.cwd(), "app", "fonts", "JetBrainsMono-500.ttf")),
    readFile(join(process.cwd(), "public", "dots", "portrait.png")),
  ]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", backgroundColor: "#ff6a45", color: "#17110f", fontFamily: "JetBrains Mono", fontWeight: 500, position: "relative" }}>
        <img src={`data:image/png;base64,${face.toString("base64")}`} alt="" width={518} height={630} style={{ position: "absolute", right: 24, top: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 0 60px 68px", width: 680 }}>
          <div style={{ fontSize: 34 }}>Jason Walls</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 74, lineHeight: 1.06, letterSpacing: -4 }}>AI cited my work 25.1K times.</div>
            <div style={{ fontSize: 25, marginTop: 26 }}>Every dot is one.</div>
          </div>
          <div style={{ fontSize: 25 }}>Apps and sites that get found</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "JetBrains Mono", data: mono, weight: 500, style: "normal" }] },
  );
}
