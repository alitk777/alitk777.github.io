import { boxes, qa } from "../dom";
import { headIn, morphLoop } from "../text";
import { chapter } from "../chapter";
import type { Ctx, Scene } from "../types";

/**
 * 10 · deploy — the finale. The terminal types the deploy log line by line; the kernel from the opening
 * grows back to full size and buds: every interest splits off its body and drifts to its own spot.
 */
export function deploy(ctx: Ctx): Scene {
  const cell = document.getElementById("v2DepCell");
  const kernel = document.getElementById("v2DepKernel");
  const buds = cell ? qa<HTMLElement>(".v2-dep-bud", cell) : [];
  let off: { x: number; y: number }[] = buds.map(() => ({ x: 0, y: 0 }));
  const measure = () => {
    if (!cell || !buds.length) return;
    const m = boxes(cell, buds);
    off = m.b.map((b) => ({ x: m.w / 2 - (b.x + b.w / 2), y: m.h / 2 - (b.y + b.h / 2) }));
  };
  const c = chapter(ctx, "deploy", 1.8, { onRefresh: measure });
  if (!c || !cell || !kernel) return { beats: [] };
  measure();
  const { tl, sec } = c;
  const lines = qa<HTMLElement>("#v2DepTerm > p", sec);

  tl.fromTo(lines, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.35, stagger: 0.28, ease: "steps(14)" }, 0);
  const split = headIn(tl, sec.querySelector(".v2-dep-text") ?? sec, 1.2);
  tl.fromTo(".v2-dep-lead", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 1.8)
    .fromTo(".v2-dep-cta > *", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.08, ease: "back.out(1.6)" }, 2.1)
    .fromTo(kernel, { scale: 0.35, rotate: -60 }, { scale: 1, rotate: 0, duration: 1.4, ease: "elastic.out(1, 0.6)" }, 0.2);
  buds.forEach((b, i) => {
    tl.fromTo(
      b,
      { x: () => off[i].x, y: () => off[i].y, scale: 0.15, autoAlpha: 0 },
      { x: 0, y: 0, scale: 1, autoAlpha: 1, duration: 0.8, ease: "power3.out" },
      1 + i * 0.16
    );
  });
  tl.to({}, { duration: 0.8 });

  // idle: the kernel never stops changing shape (one path, a few attributes: cheap)
  const morph = morphLoop(kernel);

  return {
    beats: [c.beat(0.6 / tl.duration(), 1, 3), c.beat(1, 6, 2)],
    chapters: { deploy: c.land(0) },
    dispose() {
      c.dispose();
      split?.revert();
      morph?.kill();
    },
  };
}
