import gsap from "gsap";
import { $, qa, stAt } from "../dom";
import { revealHead } from "../reveal";
import type { Ctx, Scene } from "../types";

// Orbit: an exploded isometric model of Clean Architecture; the camera swings down to a flat plan
// while the rings settle into one plane with the domain glowing at the centre.
export function blueprint(ctx: Ctx): Scene {
  const sec = $("blueprint")!;
  const cam = $("cvBpCam")!;
  const rings = qa(".cv-bp-ring", cam);
  const legend = qa(".cv-bp-legend li", sec);
  const tags = qa(".cv-bp-tags li", sec);
  revealHead(sec.querySelector(".cv-bp-text")!);

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: sec,
      start: "top top",
      end: () => `+=${window.innerHeight * 2.4 * ctx.K}`,
      pin: true,
      scrub: 1,
      invalidateOnRefresh: true,
    },
  });
  tl.fromTo(cam, { rotationX: 60, rotationZ: -62, scale: 0.74 }, { rotationX: 60, rotationZ: -40, scale: 0.8, duration: 0.3, ease: "none" }, 0).to(
    cam,
    { rotationX: 0, rotationZ: 0, scale: 1, duration: 0.7, ease: "power2.inOut" },
    0.35
  );
  rings.forEach((r) => {
    const i = +(r.dataset.i ?? 0);
    tl.fromTo(r, { z: (3 - i) * 85 }, { z: (3 - i) * 3, duration: 0.6, ease: "power2.inOut" }, 0.45);
  });
  tl.fromTo(tags, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, stagger: 0.04, duration: 0.15 }, 1.0).to({}, { duration: 0.25 });

  // legend and rings light one by one, inner → outer
  const marks = [0.2, 0.42, 0.64, 0.86];
  tl.eventCallback("onUpdate", () => {
    const p = tl.progress();
    legend.forEach((li, i) => li.classList.toggle("on", p >= marks[i]));
    rings.forEach((r) => r.classList.toggle("lit", p >= marks[+(r.dataset.i ?? 0)]));
  });

  const st = tl.scrollTrigger;
  return {
    chapters: { blueprint: () => stAt(st, 0) },
    beats: [
      { y: () => stAt(st, 0), w: 1.6, r: 1.6, ch: "blueprint" },
      { y: () => stAt(st, 0.5), w: 1.2, r: 2.6, ch: "blueprint" },
      { y: () => stAt(st, 1), w: 3.4, r: 2.6, ch: "blueprint" },
    ],
    dispose() {
      legend.forEach((li) => li.classList.remove("on"));
      rings.forEach((r) => r.classList.remove("lit"));
    },
  };
}
