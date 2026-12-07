import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";
import type { Engine } from "./types";

const sine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

export function makeEngine(lenis: Lenis): Engine {
  return {
    lenis,
    nowY: () => lenis.scroll,
    glide(y, dur, done) {
      lenis.scrollTo(y, { duration: dur, easing: sine, force: true, onComplete: () => done?.() });
    },
    snap(y) {
      lenis.scrollTo(y, { immediate: true, force: true });
      ScrollTrigger.update();
      ScrollTrigger.getAll().forEach((st) => {
        // not every trigger owns a scrub tween (callbacks-only, non-scrub): guard before forcing it
        const tw = (st as unknown as { getTween?: () => { progress?: (v: number) => void } | undefined }).getTween?.();
        if (tw && typeof tw.progress === "function") tw.progress(1);
      });
    },
    halt() {
      lenis.scrollTo(window.scrollY, { immediate: true, force: true });
    },
  };
}
