import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { $, clamp, docTop, qa, seeded } from "../dom";
import { revealHead } from "../reveal";
import type { Ctx, Scene } from "../types";

const GLYPHS = "!<>-_\\/[]{}=+*^?#01";

// Scatter → assemble: skills arrive from everywhere as noise and decode as they lock into their group.
// The interests ribbon leans with the speed of your scroll.
export function toolkit(ctx: Ctx): Scene {
  const sec = $("toolkit")!;
  const groups = $("cvTkGroups")!;
  const chips = qa<HTMLElement>(".cv-tk-chip", groups);
  const titles = qa<HTMLElement>(".cv-tk-gt", groups);
  const rowA = $("cvTkRowA")!;
  const rowB = $("cvTkRowB")!;
  revealHead(sec.querySelector(".cv-tk-head")!, "top 85%", "top 35%");

  const rnd = seeded(7);
  const spread = ctx.desktop ? 1 : 0.5;
  const tl = gsap.timeline({ scrollTrigger: { trigger: groups, start: "top 95%", end: "top 30%", scrub: 0.8 } });
  titles.forEach((t, i) => {
    const full = t.dataset.text ?? t.textContent ?? "";
    t.textContent = "";
    tl.to(t, { text: { value: full }, duration: 0.3, ease: "none" }, i * 0.05);
  });
  chips.forEach((c, i) => {
    const at = 0.05 + i * 0.018;
    tl.fromTo(
      c,
      {
        x: (rnd() - 0.5) * window.innerWidth * 0.9 * spread,
        y: (rnd() - 0.3) * window.innerHeight * 0.7 * spread,
        rotation: (rnd() - 0.5) * 70,
        scale: 0.6,
        autoAlpha: 0,
      },
      { x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: 0.45, ease: "power3.out" },
      at
    ).to(c, { duration: 0.3, scrambleText: { text: c.dataset.text ?? "", chars: GLYPHS, speed: 0.9, revealDelay: 0.1 } }, at + 0.15);
  });

  const skewA = gsap.quickTo(rowA, "skewX", { duration: 0.5, ease: "power3.out" });
  const skewB = gsap.quickTo(rowB, "skewX", { duration: 0.5, ease: "power3.out" });
  let rest: gsap.core.Tween | null = null;
  ScrollTrigger.create({
    trigger: rowA.parentElement!,
    start: "top bottom",
    end: "bottom top",
    onUpdate: (self) => {
      const v = clamp(self.getVelocity() / -250, -10, 10);
      skewA(v);
      skewB(-v);
      rest?.kill();
      rest = gsap.delayedCall(0.18, () => {
        skewA(0);
        skewB(0);
      });
    },
  });

  return {
    chapters: { toolkit: () => docTop(sec) },
    beats: [{ y: () => docTop(groups) - window.innerHeight * 0.32, w: 5.5, r: 1.6, ch: "toolkit" }],
    dispose() {
      titles.forEach((t) => (t.textContent = t.dataset.text ?? ""));
      chips.forEach((c) => (c.textContent = c.dataset.text ?? ""));
    },
  };
}
