import { flag, qa } from "../dom";
import { headIn } from "../text";
import { chapter } from "../chapter";
import type { Ctx, Scene } from "../types";

/**
 * 09 · toolkit — the patch bay. The board lies flat on the desk and tilts up to face the camera, the
 * modules seat themselves, then each wire is drawn in, plugs, and light starts running along it.
 */
export function modules(ctx: Ctx): Scene {
  const c = chapter(ctx, "modules", 2.4);
  const board = document.getElementById("v2ModBoard");
  if (!c || !board) return { beats: [] };
  const { tl, sec } = c;
  const nodes = qa<HTMLElement>(".v2-mod-node", board);
  const wires = qa<SVGGElement>(".v2-mod-wire", board);
  const bases = wires.map((w) => w.querySelector<SVGPathElement>(".v2-mod-w-base")!).filter(Boolean);
  const split = headIn(tl, sec, 0);
  // all wires plug within ~2.4s of timeline, however many modules the board has
  const step = Math.min(0.3, 2.4 / Math.max(wires.length, 1));

  tl.fromTo(board, { rotationX: 62, scale: 0.84, y: 60, transformOrigin: "50% 100%" }, { rotationX: 0, scale: 1, y: 0, duration: 1.6, ease: "power2.out" }, 0.1)
    .fromTo(nodes, { autoAlpha: 0, z: 0, y: -40 }, { autoAlpha: 1, y: 0, duration: 0.45, stagger: { each: 0.1, from: "center" }, ease: "back.out(1.8)" }, 0.6)
    .fromTo(bases, { strokeDasharray: 100, strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 0.55, stagger: step, ease: "power2.inOut" }, 1.7)
    .fromTo(".v2-mod-led", { scale: 0 }, { scale: 1, duration: 0.3, stagger: 0.06, ease: "back.out(3)" }, 1.8)
    .to({}, { duration: 1 });
  // a wire is "plugged" once its stroke is fully drawn: the runner light switches on
  const plugAt = wires.map((_, i) => 1.7 + i * step + 0.55);
  tl.eventCallback("onUpdate", () => {
    const t = tl.time();
    wires.forEach((w, i) => flag(w, "is-on", t >= plugAt[i]));
  });

  return {
    beats: [c.beat(1.6 / tl.duration(), 1, 3), c.beat(1, 4, 2)],
    chapters: { modules: c.land(0) },
    dispose() {
      c.dispose();
      split?.revert();
      wires.forEach((w) => w.classList.remove("is-on"));
    },
  };
}
