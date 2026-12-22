import gsap from "gsap";
import { boxes, clamp01, lerp, plateau, qa } from "../dom";
import { headIn } from "../text";
import { chapter } from "../chapter";
import type { Ctx, Scene } from "../types";

type Frame = { s: number; x: number; y: number };

/**
 * 04 · architecture — a recursive pull-back. The camera opens inside the Domain box and pulls back
 * boundary by boundary (Application, Presentation, Infrastructure), resting on each one, until the
 * whole onion is in frame. Each boundary's label lights up as it enters the shot.
 */
export function layers(ctx: Ctx): Scene {
  const stage = document.getElementById("v2LayStage");
  const zoom = document.getElementById("v2LayZoom");
  const boxEls = zoom ? qa<HTMLElement>(".v2-lay-box", zoom) : []; // outer first
  let frames: Frame[] = [];
  const measure = () => {
    if (!stage || !zoom || !boxEls.length) return;
    const m = boxes(zoom, boxEls);
    const sw = stage.clientWidth;
    const sh = stage.clientHeight || m.h;
    // innermost first, the identity (whole set in frame, exactly the static layout) last
    frames = m.b
      .slice(1)
      .reverse()
      .map((b) => {
        const s = Math.min((sw * 0.9) / b.w, (sh * 0.9) / b.h);
        return { s, x: sw / 2 - (b.x + b.w / 2) * s, y: sh / 2 - (b.y + b.h / 2) * s };
      });
    frames.push({ s: 1, x: 0, y: 0 });
  };
  const c = chapter(ctx, "layers", 2.8, { onRefresh: measure });
  if (!c || !stage || !zoom || boxEls.length < 2) return { beats: [] };
  measure();
  const { tl, sec } = c;
  const tabs = boxEls.map((b) => b.querySelector<HTMLElement>(":scope > .v2-lay-tab"));
  const split = headIn(tl, sec.querySelector(".v2-lay-text") ?? sec, 0);
  tl.fromTo(".v2-lay-lead", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.5).fromTo(
    ".v2-lay-tags li",
    { autoAlpha: 0, scale: 0.6 },
    { autoAlpha: 1, scale: 1, duration: 0.3, stagger: 0.06, ease: "back.out(2)" },
    0.8
  );

  const o = { p: 0 };
  const R = 5;
  const hops = boxEls.length - 1;
  tl.fromTo(
    o,
    { p: 0 },
    {
      p: 1,
      duration: R,
      onUpdate: () => {
        if (!frames.length) return;
        const pos = plateau(o.p, hops, 0.4);
        const k = Math.min(hops - 1, Math.floor(pos));
        const f = pos - k;
        const A = frames[k];
        const B = frames[k + 1];
        // zoom in log space so every boundary takes the same visual time to pass
        const s = Math.exp(lerp(Math.log(A.s), Math.log(B.s), f));
        gsap.set(zoom, { transformOrigin: "0 0", scale: s, x: lerp(A.x, B.x, f), y: lerp(A.y, B.y, f) });
        // box at depth d enters the shot at hop (hops - d)
        tabs.forEach((t, d) => {
          if (t) t.style.opacity = String(0.15 + 0.85 * clamp01(pos - (hops - d) + 1.2));
        });
      },
    },
    0
  ).to({}, { duration: 0.6 });

  return {
    beats: [...Array.from({ length: hops + 1 }, (_, i) => c.beat((R * i) / hops / tl.duration(), i === hops ? 4 : 1.6, 2))],
    chapters: { layers: c.land(0) },
    dispose() {
      c.dispose();
      split?.revert();
      tabs.forEach((t) => t && (t.style.opacity = ""));
    },
  };
}
