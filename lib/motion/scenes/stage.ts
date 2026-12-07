import gsap from "gsap";
import { $, layoutBox, qa, stAt } from "../dom";
import { countTo, kickText, splitWords, typeLoop } from "../text";
import type { Ctx, Scene } from "../types";

// Act I — one pinned stage. The prologue's living map slides to centre, the camera dives into the core,
// the core fills the screen and shrinks back down as an iris that now holds the portrait.
export function stage(ctx: Ctx): Scene {
  const stageEl = $("cvStage")!;
  const sig = $("signal")!;
  const map = $("cvProMap")!;
  const iris = $("cvIris")!;
  const glow = $("cvIrisGlow")!;
  const photo = iris.querySelector("img")!;
  const proText = stageEl.querySelector<HTMLElement>(".cv-pro-text")!;
  const parts = qa<SVGGElement>(".cv-orb-part", map);
  const wires = qa<SVGGElement>(".cv-orb-wire", map);
  const visual = sig.querySelector<HTMLElement>(".cv-sig-visual")!;
  const orbit = sig.querySelector(".cv-iris-orbit");
  const tag = sig.querySelector(".cv-iris-tag");
  const kick = sig.querySelector(".cv-kick")!;
  const kt = kickText(kick);
  const words = splitWords(sig.querySelector("h2"));
  const lines = qa(".cv-sig-lines p", sig);
  const facts = qa(".cv-sig-facts > div", sig);
  const nums = qa<HTMLElement>(".cv-sig-facts dt", sig);

  // geometry, re-measured on every refresh (layout boxes ignore transforms)
  const ZOOM = 2.2;
  const g = { mdx: 0, mdy: 0, dx: 0, dy: 0, s0: 0.2, cover: 4 };
  const measure = () => {
    const W = stageEl.offsetWidth;
    const H = stageEl.offsetHeight;
    const m = layoutBox(map, stageEl);
    const v = layoutBox(visual, stageEl);
    g.mdx = W / 2 - (m.x + m.w / 2);
    g.mdy = H / 2 - (m.y + m.h / 2);
    g.dx = W / 2 - (v.x + v.w / 2);
    g.dy = H / 2 - (v.y + v.h / 2);
    g.s0 = (m.w * (140 / 600) * ZOOM) / Math.max(1, v.w);
    g.cover = (Math.hypot(W, H) / Math.max(1, v.w)) * 1.08;
  };
  measure();

  // the hero is alive before any scroll: roles type themselves, parts light up as traffic reaches them
  const roleEl = $("cvRoleType")!;
  const roles = typeLoop(roleEl, (roleEl.dataset.words ?? "").split("|").filter(Boolean));
  let introDone = document.documentElement.classList.contains("cv-intro-off");

  const tl = gsap.timeline({
    defaults: { ease: "power2.inOut" },
    scrollTrigger: {
      trigger: stageEl,
      start: "top top",
      end: () => `+=${window.innerHeight * 3.4 * ctx.K}`,
      pin: true,
      // Lenis already smooths the wheel; a long scrub on top makes the big iris zoom float and overshoot
      scrub: 0.5,
      invalidateOnRefresh: true,
      onRefreshInit: measure,
      onUpdate: (self) => {
        sig.classList.toggle("live", self.progress > 0.7);
        if (self.progress > 0.12) roles.pause();
        else if (introDone) roles.play();
      },
    },
  });

  tl.to(proText, { x: () => -window.innerWidth * 0.14, autoAlpha: 0, duration: 0.8, ease: "power2.in" }, 0.3)
    .to(map, { x: () => g.mdx, y: () => g.mdy, duration: 0.8 }, 0.3)
    .to(parts, { scale: 0.5, autoAlpha: 0, duration: 0.5, stagger: 0.05, transformOrigin: "50% 50%" }, 0.7)
    .to(wires, { autoAlpha: 0, duration: 0.4 }, 0.8)
    .to(map, { scale: ZOOM, duration: 0.6, ease: "power2.in" }, 1.1)
    .fromTo(iris, { x: () => g.dx, y: () => g.dy, scale: () => g.s0, autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, 1.68)
    .fromTo(glow, { opacity: 1 }, { opacity: 1, duration: 0.01 }, 1.68)
    .to(iris, { scale: () => g.cover, duration: 0.6, ease: "power3.in" }, 1.72)
    .to(map, { autoAlpha: 0, duration: 0.2 }, 1.8)
    .to(iris, { x: 0, y: 0, scale: 1, duration: 0.9, ease: "power3.out" }, 2.4)
    // the disc lands as pure light; the face only shows once the iris is ~its own size, so it never balloons
    .to(glow, { opacity: 0, duration: 0.4, ease: "power1.inOut" }, 2.95)
    .fromTo(photo, { scale: 1.1 }, { scale: 1, duration: 0.5, ease: "power2.out" }, 2.95)
    .fromTo([orbit, tag], { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.4, stagger: 0.1 }, 3.05)
    .fromTo(kick, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, 2.9)
    .to(kt, { duration: 0.5, scrambleText: { text: kt.textContent ?? "", chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ/#", speed: 0.5 } }, 2.9)
    .fromTo(words, { yPercent: 60, autoAlpha: 0, filter: "blur(10px)" }, { yPercent: 0, autoAlpha: 1, filter: "blur(0px)", stagger: 0.06, duration: 0.5, ease: "power3.out" }, 3.0)
    .fromTo(lines, { x: 50, autoAlpha: 0 }, { x: 0, autoAlpha: 1, stagger: 0.15, duration: 0.5, ease: "power3.out" }, 3.3)
    .fromTo(facts, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.1, duration: 0.4, ease: "power3.out" }, 3.6);
  nums.forEach((n, i) => countTo(tl, n, 3.7 + i * 0.1));
  tl.to({}, { duration: 0.7 });

  const onIntro = () => {
    introDone = true;
    if ((tl.scrollTrigger?.progress ?? 0) < 0.12) roles.play();
  };
  window.addEventListener("cv:intro-done", onIntro);
  if (introDone) roles.play();

  let hitCall: gsap.core.Tween | null = null;
  const hit = () => {
    if ((tl.scrollTrigger?.progress ?? 0) < 0.2 && parts.length) {
      const p = parts[Math.floor(Math.random() * parts.length)];
      p.classList.add("hit");
      gsap.delayedCall(0.45, () => p.classList.remove("hit"));
    }
    hitCall = gsap.delayedCall(0.9 + Math.random() * 0.6, hit);
  };
  hit();

  const st = tl.scrollTrigger;
  const total = tl.duration();
  return {
    chapters: {
      prologue: () => 0,
      signal: () => stAt(st, 4.1 / total),
    },
    beats: [
      { y: () => 0, w: 4.2, r: 1.4, ch: "prologue" },
      { y: () => stAt(st, 2.0 / total), w: 0.2, r: 2.6, ch: "signal" },
      { y: () => stAt(st, 4.35 / total), w: 6, r: 2, ch: "signal" },
    ],
    dispose() {
      roles.kill();
      hitCall?.kill();
      window.removeEventListener("cv:intro-done", onIntro);
      sig.classList.remove("live");
    },
  };
}
