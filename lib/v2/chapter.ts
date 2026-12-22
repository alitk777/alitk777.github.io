import gsap from "gsap";
import type { ScrollTrigger } from "gsap/ScrollTrigger";
import { v2Id } from "@/content/v2";
import { docTop, stAt } from "./dom";
import type { Beat, Ctx } from "./types";

/**
 * Pins a chapter to exactly one screen when its content fits (CSS `.v2-pin`), otherwise lets it flow.
 * A chapter that does not fit is never clipped: it scrolls and its timeline scrubs across the viewport.
 */
function pinFits(sec: HTMLElement) {
  sec.classList.add("v2-pin");
  const inner = sec.querySelector<HTMLElement>(".v2-in");
  if (!inner) return true;
  const cs = getComputedStyle(sec);
  const need = inner.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
  const fits = need <= sec.clientHeight + 2;
  if (!fits) sec.classList.remove("v2-pin");
  return fits;
}

export type Chapter = {
  sec: HTMLElement;
  tl: gsap.core.Timeline;
  st: ScrollTrigger;
  pinned: boolean;
  /** autoplay rest at timeline progress p for w seconds (flowing chapters rest where they are fully read) */
  beat(p: number, w: number, r?: number): Beat;
  /** where the pipeline / veil lands for this chapter */
  land(p?: number): () => number;
  dispose(): void;
};

/**
 * One chapter's scrubbed timeline. `len` = screens of scroll while pinned (scaled by ctx.K).
 * `onRefresh` re-measures cached geometry whenever ScrollTrigger lays the page out again.
 */
export function chapter(
  ctx: Ctx,
  id: string,
  len: number,
  opts: { onRefresh?: () => void; onToggle?: (active: boolean) => void; scrub?: number } = {}
): Chapter | null {
  const sec = document.getElementById(v2Id(id));
  if (!sec) return null;
  const pinned = pinFits(sec);
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: pinned
      ? {
          trigger: sec,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * len * ctx.K)}`,
          pin: true,
          scrub: opts.scrub ?? 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: opts.onRefresh,
          onToggle: opts.onToggle ? (s) => opts.onToggle!(s.isActive) : undefined,
        }
      : {
          trigger: sec,
          start: "top 85%",
          end: "top 12%",
          scrub: opts.scrub ?? 0.6,
          invalidateOnRefresh: true,
          onRefresh: opts.onRefresh,
          onToggle: opts.onToggle ? (s) => opts.onToggle!(s.isActive) : undefined,
        },
  });
  const st = tl.scrollTrigger!;
  const restY = () => (pinned ? 0 : Math.max(docTop(sec), 0));
  return {
    sec,
    tl,
    st,
    pinned,
    beat: (p, w, r = 2.4) => ({ y: () => (pinned ? stAt(st, p) : restY()), w, r, ch: id }),
    land: (p = 0) => () => (pinned ? stAt(st, p) : docTop(sec)),
    dispose() {
      sec.classList.remove("v2-pin");
    },
  };
}

/** pads a timeline to an exact length so progress fractions in beats stay meaningful */
export function padTo(tl: gsap.core.Timeline, total: number) {
  const d = tl.duration();
  if (d < total) tl.to({}, { duration: total - d });
}
