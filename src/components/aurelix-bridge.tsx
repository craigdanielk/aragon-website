"use client";

import { useEffect } from "react";
import { startBridge } from "@/lib/aurelix/bridge";
import { framingStudio } from "@/lib/aurelix/origins";

// Set in next.config.ts, from the same list as the frame-ancestors header.
const ORIGINS = (process.env.AURELIX_STUDIO_ORIGINS ?? "").split(" ");

/** Does nothing unless the Aurelix Studio is the page directly around this one. */
export function AurelixBridge() {
  useEffect(() => {
    const studio = framingStudio(window, ORIGINS);
    if (studio) return startBridge(studio);
  }, []);
  return null;
}
