"use client";

import { color } from "@/design/tokens";

// Replaces the whole document, possibly without the stylesheet, so it reads the tokens directly.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <head>
        <title>Error - A.R.A.G.O.N.</title>
      </head>
      <body
        style={{
          background: color.canvas.dark,
          color: color.fg.dark,
          display: "grid",
          placeContent: "center",
          gap: "1.5rem",
          justifyItems: "start",
          minHeight: "100vh",
          margin: 0,
          padding: "2rem",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <h1 style={{ fontSize: "2.25rem", lineHeight: 1.1, margin: 0, maxWidth: "18ch" }}>Something broke on our side</h1>
        <p style={{ margin: 0, maxWidth: "44ch", color: color["fg-muted"].dark }}>
          Try once more. If it happens again, it will probably end up as a blog post.
        </p>
        <button
          onClick={() => reset()}
          style={{
            background: color["accent-fill"].dark,
            color: color["on-accent"].dark,
            border: 0,
            borderRadius: 4,
            padding: "0.75rem 1.5rem",
            fontSize: "1rem",
            fontWeight: 500,
            cursor: "pointer",
          }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
