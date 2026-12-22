import { flag, qa } from "../dom";
import { decoder, headIn } from "../text";
import { chapter } from "../chapter";
import type { Ctx, Scene } from "../types";

/**
 * 08 · career — the departures board. Rows flip down like split-flap modules while their cells decode;
 * then the board steps through the releases and the notes panel rolls each card in like a slot drum.
 */
export function releases(ctx: Ctx): Scene {
  const board = document.getElementById("v2RelBoard");
  const panel = document.getElementById("v2RelPanel");
  const c = chapter(ctx, "releases", 1.2 + 0.5 * (board?.querySelectorAll(".v2-rel-row").length ?? 4));
  if (!c || !board || !panel) return { beats: [] };
  const { tl, sec } = c;
  const rows = qa<HTMLElement>(".v2-rel-row", board);
  const cards = qa<HTMLElement>(".v2-rel-card", panel);
  const n = rows.length;
  const split = headIn(tl, sec, 0);

  tl.fromTo(board, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out" }, 0.2)
    .fromTo(panel, { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: 0.5, ease: "power2.out" }, 0.4)
    .fromTo(rows, { rotationX: -92, transformOrigin: "50% 0%", transformPerspective: 900 }, { rotationX: 0, duration: 0.45, stagger: 0.09, ease: "back.out(1.4)" }, 0.4);
  // every flap cell decodes as its row lands
  rows.forEach((r, i) => {
    qa<HTMLElement>("[data-flap]", r).forEach((cell) => {
      const set = decoder(cell);
      const o = { p: 0 };
      tl.fromTo(o, { p: 0 }, { p: 1, duration: 0.5, onUpdate: () => set(o.p) }, 0.5 + i * 0.09);
    });
  });

  // step through: newest first; each step holds, the next card rolls in from below
  const S0 = 1.6;
  const STEP = 0.9;
  cards.forEach((card, i) => {
    if (i === 0) return;
    tl.fromTo(card, { yPercent: 70, rotationX: -35, transformPerspective: 900, opacity: 0.2 }, { yPercent: 0, rotationX: 0, opacity: 1, duration: 0.4, ease: "power2.out" }, S0 + i * STEP - 0.15);
  });
  tl.to({}, { duration: Math.max(0, S0 + n * STEP - tl.duration()) });
  const cur = () => Math.max(0, Math.min(n - 1, Math.floor((tl.time() - S0 + 0.15) / STEP)));
  let last = -1;
  tl.eventCallback("onUpdate", () => {
    const k = cur();
    if (k === last) return;
    last = k;
    const id = rows[k]?.dataset.id;
    rows.forEach((r, i) => flag(r, "is-cur", i === k));
    cards.forEach((cd) => flag(cd, "is-cur", cd.dataset.id === id));
  });
  // a sensible state before the first scrub frame
  flag(rows[0], "is-cur", true);
  cards.forEach((cd) => flag(cd, "is-cur", cd.dataset.id === rows[0]?.dataset.id));

  return {
    beats: [c.beat(1.2 / tl.duration(), 1.2, 3), ...rows.map((_, i) => c.beat((S0 + i * STEP + 0.4) / tl.duration(), 2.4, 1.4))],
    chapters: { releases: c.land(0) },
    dispose() {
      c.dispose();
      split?.revert();
      rows.forEach((r) => r.classList.remove("is-cur"));
      cards.forEach((cd) => cd.classList.remove("is-cur"));
    },
  };
}
