import gsap from "gsap";
import { boxes, clamp01, qa } from "../dom";
import { decodeIn } from "../text";
import { chapter } from "../chapter";
import type { Ctx, Scene } from "../types";

/**
 * 02 · principle — a read-along. The camera dollies back from a close-up of the sentence while a reading
 * head (the caret) travels word by word; every word compiles from a narrow grey draft to full-width ink
 * and the highlighter swipes under each of the three ideas as the head passes it.
 */
export function principle(ctx: Ctx): Scene {
  const line = document.querySelector<HTMLElement>(".v2-pr-line");
  const words = line ? qa<HTMLElement>(".v2-pr-w", line) : [];
  const head = line?.querySelector<HTMLElement>(".v2-pr-head") ?? null;
  let pos: { x: number; y: number; h: number }[] = [];
  const measure = () => {
    if (!line) return;
    // measure the finished sentence: every word at full width, wherever the scrub currently is
    const fvs = words.map((w) => w.style.fontVariationSettings);
    words.forEach((w) => (w.style.fontVariationSettings = ""));
    // the quote is what the camera scales: measure inside it with its transform lifted
    const quote = line.parentElement as HTMLElement;
    const [L, ...bs] = boxes(quote, [line, ...words]).b;
    pos = bs.map((b) => ({ x: b.x - L.x + b.w + 3, y: b.y - L.y + b.h * 0.08, h: b.h }));
    words.forEach((w, i) => (w.style.fontVariationSettings = fvs[i]));
  };
  const c = chapter(ctx, "principle", 2.2, { onRefresh: measure });
  if (!c || !line || !words.length) return { beats: [] };
  measure();
  const { tl, sec } = c;
  const n = words.length;
  const R = 6; // reading span inside the timeline

  decodeIn(tl, sec.querySelector<HTMLElement>(".v2-kick"), 0, 0.4);
  tl.fromTo(".v2-pr-quote", { scale: 1.14, x: () => -window.innerWidth * 0.04 }, { scale: 1, x: 0, transformOrigin: "0% 50%", duration: R + 0.6, ease: "power1.out" }, 0)
    .fromTo(
      words,
      { autoAlpha: 0.14, fontVariationSettings: '"wdth" 50, "wght" 360' },
      { autoAlpha: 1, fontVariationSettings: '"wdth" 80, "wght" 760', duration: 0.5, stagger: (R - 0.5) / n, ease: "power2.out" },
      0.3
    );
  // each highlight swipes the moment the head reaches the last word under it
  qa<HTMLElement>(".v2-pr-hl", line).forEach((hl) => {
    const last = qa<HTMLElement>(".v2-pr-w", hl).pop();
    const k = last ? words.indexOf(last) : 0;
    tl.fromTo(hl, { "--hl": 0 }, { "--hl": 1, duration: 0.45, ease: "power2.inOut" }, 0.3 + ((k + 1) * (R - 0.5)) / n);
  });
  const o = { p: 0 };
  tl.fromTo(
    o,
    { p: 0 },
    {
      p: 1,
      duration: R,
      onUpdate: () => {
        if (!head || !pos.length) return;
        const k = Math.min(n - 1, Math.floor(clamp01(o.p) * n));
        const b = pos[k];
        gsap.set(head, { x: b.x, y: b.y, height: b.h * 0.84 });
      },
    },
    0.3
  ).fromTo(".v2-pr-follow", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power2.out" }, R + 0.1)
    .fromTo(".v2-pr-loop", { rotate: -180, scale: 0.4 }, { rotate: 0, scale: 1, duration: 0.8, ease: "back.out(1.7)" }, R + 0.2)
    .to({}, { duration: 0.8 });

  return {
    beats: [c.beat(0.45, 1.2, 3), c.beat(1, 4)],
    chapters: { principle: c.land(0) },
    dispose: c.dispose,
  };
}
