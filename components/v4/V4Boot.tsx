"use client";

import { useEffect } from "react";

// Loads the film (three.js + Lenis) after hydration, only on this route.
export function V4Boot() {
  useEffect(() => {
    // the still version (reduced motion, or the film failed) never downloads the 3D engine
    if (!document.documentElement.classList.contains("v4-film")) return;
    let alive = true;
    let dispose: (() => void) | undefined;
    import("@/lib/v4")
      .then((m) => {
        if (alive) dispose = m.boot();
      })
      .catch((err) => {
        console.error("[v4] film failed to load", err);
        document.documentElement.classList.replace("v4-film", "v4-still");
      });
    return () => {
      alive = false;
      dispose?.();
    };
  }, []);
  return null;
}
