import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { color } from "@/design/tokens";

export const ogSize = { width: 1200, height: 630 };

const ink = color.fg.light;
const BARS = "M4.4 7.9h2.6v8.2H4.4zM8.5 4.4h2.6v15.2H8.5zM12.9 4.4h2.6v15.2h-2.6zM17 7.9h2.6v8.2H17z";

/** The share image: one line of ink on paper, framed like a card and signed with the seal. */
export async function ogImage(title: string) {
  const geist = await readFile(join(process.cwd(), "src/design/fonts/Geist-SemiBold.ttf"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", padding: 36, background: color.canvas.light, color: ink, fontFamily: "Geist" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 48, border: `2px solid ${ink}`, borderRadius: 6, background: color.raised.light }}>
          <div style={{ display: "flex", fontSize: 92, lineHeight: 1, letterSpacing: "-0.05em", maxWidth: 960 }}>{title}</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontSize: 36, letterSpacing: "-0.03em" }}>
            Aragon, by Craig Kunte
            <svg width="92" height="92" viewBox="0 0 24 24">
              <rect width="24" height="24" rx="1.5" fill={color.seal.light} />
              <path d={BARS} fill={color["on-seal"].light} />
            </svg>
          </div>
        </div>
      </div>
    ),
    { ...ogSize, fonts: [{ name: "Geist", data: geist, weight: 600, style: "normal" }] },
  );
}
