"use client";

import { useEffect } from "react";

// Loads the Prime motion layer after hydration. The page is fully readable without it.
export function V3MotionBoot() {
  useEffect(() => {
    let alive = true;
    let dispose: (() => void) | undefined;
    import("@/lib/v3").then((m) => {
      if (alive) dispose = m.boot();
    });
    return () => {
      alive = false;
      dispose?.();
    };
  }, []);
  return null;
}
