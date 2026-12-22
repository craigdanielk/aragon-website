import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { BARS, SHIELD } from "@/design/components/logo";
import { color } from "@/design/tokens";

export const ogSize = { width: 1200, height: 630 };

/** The share image: the mark on its own green, and one line. */
export async function ogImage(title: string) {
  const archivo = await readFile(join(process.cwd(), "src/design/fonts/Archivo-Bold.ttf"));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          fontFamily: "Archivo",
          background: color.signal.dark,
          color: color["on-signal"].dark,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 44, fontWeight: 700 }}>
          <svg width="74" height="85" viewBox="0 0 32 37">
            <path d={SHIELD} fill={color["on-signal"].dark} />
            <path d={BARS} fill={color.signal.dark} />
          </svg>
          ARAGON
        </div>
        <div style={{ display: "flex", fontSize: 100, lineHeight: 1.02, letterSpacing: "-0.035em", maxWidth: 1000 }}>{title}</div>
      </div>
    ),
    { ...ogSize, fonts: [{ name: "Archivo", data: archivo, weight: 700, style: "normal" }] },
  );
}
