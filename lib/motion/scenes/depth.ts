import gsap from "gsap";
import { $, qa, stAt } from "../dom";
import { revealHead } from "../reveal";
import type { Ctx, Scene } from "../types";

// Peel: the interface sheet lifts off toward the viewer, then the services sheet, down to the data.
export function depth(ctx: Ctx): Scene {
  const sec = $("depth")!;
  const panels = qa(".cv-dp-panel", sec);
  const meter = qa(".cv-dp-meter li", sec);
  const mark = $("cvDpMark");
  revealHead(sec.querySelector(".cv-dp-head")!);

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: sec,
      start: "top top",
      end: () => `+=${window.innerHeight * 2.6 * ctx.K}`,
      pin: true,
      scrub: 1,
      invalidateOnRefresh: true,
    },
  });
  gsap.set(panels.slice(1), { scale: 0.94, y: 22 });
  const peel = (i: number, at: number) => {
    tl.to(panels[i], { rotationX: 78, y: () => -window.innerHeight * 0.16, autoAlpha: 0, duration: 0.5, ease: "power2.in" }, at)
      .to(panels[i + 1], { scale: 1, y: 0, duration: 0.45, ease: "power2.out" }, at + 0.15);
    if (mark) tl.to(mark, { y: (i + 1) * 40, duration: 0.4, ease: "power2.inOut" }, at + 0.1);
  };
  peel(0, 0.35);
  peel(1, 1.25);
  tl.to({}, { duration: 0.5 });

  tl.eventCallback("onUpdate", () => {
    const t = tl.time();
    const k = t >= 1.5 ? 2 : t >= 0.6 ? 1 : 0;
    meter.forEach((li, i) => li.classList.toggle("on", i === k));
  });

  const st = tl.scrollTrigger;
  const total = tl.duration();
  return {
    chapters: { depth: () => stAt(st, 0) },
    beats: [
      { y: () => stAt(st, 0), w: 2.2, r: 1.6, ch: "depth" },
      { y: () => stAt(st, 1.0 / total), w: 2.4, r: 2.6, ch: "depth" },
      { y: () => stAt(st, 1), w: 2.8, r: 2.6, ch: "depth" },
    ],
    dispose() {
      meter.forEach((li, i) => li.classList.toggle("on", i === 0));
    },
  };
}
