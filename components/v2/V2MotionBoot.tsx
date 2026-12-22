"use client";

import { useEffect } from "react";

// Loads the v2 motion layer after hydration. The page is fully readable without it (static final states).
export function V2MotionBoot() {
  useEffect(() => {
    let alive = true;
    let dispose: (() => void) | undefined;
    import("@/lib/v2").then((m) => {
      if (alive) dispose = m.boot();
    });
    return () => {
      alive = false;
      dispose?.();
    };
  }, []);
  return null;
}
