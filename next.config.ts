import path from "node:path";
import type { NextConfig } from "next";
import { studioOrigins } from "./src/lib/aurelix/origins";

const studios = studioOrigins(process.env);
// `next build` always runs as production, so a build never carries source tags.
const tagSources = process.env.NODE_ENV === "development";

const deskHeaders = [
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  { key: "Referrer-Policy", value: "same-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Cache-Control", value: "private, no-store" },
];

const nextConfig: NextConfig = {
  // The preview bridge checks the same list the header below allows.
  env: { AURELIX_STUDIO_ORIGINS: studios.join(" ") },
  turbopack: tagSources ? { rules: { "*.tsx": { loaders: [path.resolve("tools/source-tagger.cjs")] } } } : {},
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      // This agent worked for one former employer and is no longer shown.
      { source: "/agents/sovereign-:rest(r\\d+)", destination: "/agents", permanent: true },
    ];
  },
  async headers() {
    // The strict rules are the default: only plain addresses, which is what every
    // public page has, get the public one.
    return [
      ...["/admin/:path*", "/:first([^/]*%[^/]*)/:path*"].map((source) => ({ source, headers: deskHeaders })),
      {
        source: "/((?!admin(?:/|$)|[^/]*%).*)",
        headers: [{ key: "Content-Security-Policy", value: `frame-ancestors 'self' ${studios.join(" ")}` }],
      },
    ];
  },
};

export default nextConfig;
