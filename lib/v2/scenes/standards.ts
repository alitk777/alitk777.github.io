import { boxes, qa } from "../dom";
import { headIn } from "../text";
import { chapter } from "../chapter";
import type { Ctx, Scene } from "../types";

/**
 * 07 · leadership — fan and deal. The commitments drop in as one squared deck in the middle of the
 * table, fan out like a hand of cards, then get dealt one by one into the clean row the team reads.
 */
export function standards(ctx: Ctx): Scene {
  const list = document.getElementById("v2StCards");
  const cards = list ? qa<HTMLElement>(".v2-st-card", list) : [];
  // offset of each card from the deck spot (centre of the row)
  let off: { x: number; y: number }[] = cards.map(() => ({ x: 0, y: 0 }));
  const measure = () => {
    if (!list || !cards.length) return;
    const m = boxes(list, cards);
    off = m.b.map((b) => ({ x: m.w / 2 - (b.x + b.w / 2), y: m.h / 2 - (b.y + b.h / 2) }));
  };
  const c = chapter(ctx, "standards", 2.4, { onRefresh: measure });
  if (!c || !list || !cards.length) return { beats: [] };
  measure();
  const { tl, sec } = c;
  const mid = (cards.length - 1) / 2;
  const split = headIn(tl, sec, 0);

  cards.forEach((card, i) => {
    const d = i - mid;
    tl.fromTo(
      card,
      { x: () => off[i].x, y: () => off[i].y + 160, rotation: d * 2, autoAlpha: 0, transformOrigin: "50% 120%" },
      { y: () => off[i].y, autoAlpha: 1, duration: 0.6, ease: "power3.out" },
      0.3 + (cards.length - 1 - i) * 0.08
    )
      // the fan
      .to(card, { x: () => off[i].x + d * 54, rotation: d * 11, duration: 0.8, ease: "power2.inOut" }, 1.4)
      // the deal, last card first off the hand, flat onto its place
      .to(card, { x: 0, y: 0, rotation: 0, duration: 0.7, ease: "power3.inOut" }, 2.6 + i * 0.28);
  });
  tl.to({}, { duration: 1 });

  return {
    beats: [c.beat(2.1 / tl.duration(), 1.4, 3), c.beat(1, 4.5, 2)],
    chapters: { standards: c.land(0) },
    dispose() {
      c.dispose();
      split?.revert();
    },
  };
}
