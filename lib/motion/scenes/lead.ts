import gsap from "gsap";
import { $, docTop, qa, stAt } from "../dom";
import { revealHead } from "../reveal";
import type { Ctx, Scene } from "../types";

// Stamp: each commitment drops onto the blueprint from above, the sheet takes the hit, a seal lands
// outside the card corner.
export function lead(ctx: Ctx): Scene {
  const sec = $("lead")!;
  const sheet = $("cvLdSheet")!;
  const cards = qa(".cv-ld-card", sec);
  const pinIt = ctx.desktop && ctx.tall;
  revealHead(sec.querySelector(".cv-ld-head")!, "top 85%", pinIt ? "top 15%" : "top 40%");

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: sec,
      start: pinIt ? "top top" : "top 60%",
      end: pinIt ? () => `+=${window.innerHeight * 1.9}` : "bottom 85%",
      pin: pinIt,
      scrub: 0.5,
      invalidateOnRefresh: true,
    },
  });
  const hits: number[] = [];
  cards.forEach((c, i) => {
    const t = 0.1 + i * 0.3;
    const seal = c.querySelector(".cv-ld-seal");
    tl.fromTo(c, { scale: 1.7, autoAlpha: 0, rotation: i % 2 ? 6 : -6, y: -40 }, { scale: 1, autoAlpha: 1, rotation: 0, y: 0, duration: 0.2, ease: "power4.in" }, t)
      .fromTo(sheet, { y: 0 }, { y: 5, duration: 0.03, ease: "power1.out", yoyo: true, repeat: 1 }, t + 0.2);
    if (seal) tl.fromTo(seal, { scale: 2.6, autoAlpha: 0, rotation: -50 }, { scale: 1, autoAlpha: 1, rotation: 12, duration: 0.1, ease: "back.out(3)" }, t + 0.24);
    hits.push(t + 0.2);
  });
  tl.to({}, { duration: 0.3 });

  let landed = 0;
  tl.eventCallback("onUpdate", () => {
    const k = hits.filter((h) => tl.time() >= h).length;
    if (k > landed) ctx.sound.thump();
    landed = k;
  });

  const st = tl.scrollTrigger;
  return {
    chapters: { lead: () => (pinIt ? stAt(st, 0) : docTop(sec)) },
    beats: pinIt
      ? [
          { y: () => stAt(st, 0), w: 0.8, r: 1.6, ch: "lead" },
          { y: () => stAt(st, 1), w: 3.4, r: 2.8, ch: "lead" },
        ]
      : [{ y: () => docTop(sec) + sec.offsetHeight - window.innerHeight, w: 4, r: 2.4, ch: "lead" }],
  };
}
