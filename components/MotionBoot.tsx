"use client";

import { useEffect } from "react";

// Loads the motion layer after hydration. The page is fully readable without it (static final states).
export function MotionBoot() {
  useEffect(() => {
    let alive = true;
    let dispose: (() => void) | undefined;
    import("@/lib/motion").then((m) => {
      if (alive) dispose = m.boot();
    });
    return () => {
      alive = false;
      dispose?.();
    };
  }, []);
  return null;
}
