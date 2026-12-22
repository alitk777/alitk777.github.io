import gsap from "gsap";
import type Lenis from "lenis";
import { $, qa } from "./dom";

/**
 * The build curtain: the compile meter really counts 00 → 100 while the bar fills, the carbon tile wall
 * lifts from the centre out, and the name is set letter by letter on the width axis with the kernel
 * popping into the O. Scroll is held until the name is standing.
 */
export function playIntro(lenis: Lenis, onDone: () => void) {
  const html = document.documentElement;
  const intro = $("v2Intro");
  const finish = () => {
    html.classList.add("v2-intro-off");
    onDone();
  };
  if (!intro || html.classList.contains("v2-intro-off")) {
    finish();
    return gsap.timeline();
  }
  lenis.stop();
  const num = $("v2IntroNum");
  const bar = $("v2IntroBar");
  const tiles = qa<HTMLElement>(".v2-tile", intro);
  const chars = qa<HTMLElement>("#v2BootName .v2-boot-c");
  const rest = qa<HTMLElement>(".v2-boot-kick, .v2-boot-row > *, #v2Cue");
  const o = { v: 0 };

  const tl = gsap.timeline({
    onComplete: () => {
      lenis.start();
      finish();
    },
  });
  tl.to(o, {
    v: 100,
    duration: 1.7,
    ease: "power1.inOut",
    onUpdate: () => {
      const v = Math.round(o.v);
      if (num) num.textContent = v >= 100 ? "100" : String(v).padStart(2, "0");
      if (bar) bar.style.transform = `scaleX(${o.v / 100})`;
    },
  })
    .to(".v2-intro-meter", { autoAlpha: 0, y: -14, duration: 0.3, ease: "power2.in" }, "+=0.15")
    .to(tiles, { scale: 0, duration: 0.55, ease: "power2.in", stagger: { each: 0.014, grid: [6, 10], from: "center" } }, "<0.1")
    .fromTo(
      chars,
      { yPercent: 110, "--w": 30, autoAlpha: 0 },
      { yPercent: 0, "--w": 84, autoAlpha: 1, duration: 0.8, stagger: 0.035, ease: "power4.out" },
      "<0.3"
    )
    .fromTo("#v2BootKernel", { scale: 0, rotate: -120 }, { scale: 1, rotate: 0, duration: 1.1, ease: "elastic.out(1, 0.55)", clearProps: "transform" }, "<0.35")
    .fromTo(
      rest,
      { y: 18, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.08, ease: "power3.out", clearProps: "opacity,visibility,transform" },
      "<0.25"
    )
    .add(() => {
      intro.style.display = "none";
    });
  return tl;
}
