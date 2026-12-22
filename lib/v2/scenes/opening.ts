import gsap from "gsap";
import { v2Id } from "@/content/v2";
import { $, boxes, qa, stAt } from "../dom";
import { countIn, headIn, morphLoop, typeLoop } from "../text";
import type { Ctx, Scene } from "../types";

const TOTAL = 9;
const WHO_AT = 8.1;

/**
 * Act I, one pinned stage. Boot: the name breathes on its width axis, roles type themselves, the kernel
 * changes shape. Scroll: the camera dives into the O (the kernel), its acid body fills the screen and
 * breaks into a lime tile wall; the tiles fall away onto "who I am", the blinds open on the portrait,
 * the head compiles and the facts count up.
 */
export function opening(ctx: Ctx): Scene {
  const stage = $("v2Stage");
  const boot = $(v2Id("boot"));
  const who = $(v2Id("whoami"));
  const name = $("v2BootName");
  const kernel = document.getElementById("v2BootKernel") as unknown as SVGSVGElement | null;
  if (!stage || !boot || !who || !name || !kernel) return { beats: [] };

  const tilesWrap = stage.querySelector<HTMLElement>(".v2-stage-tiles");
  const tiles = qa<HTMLElement>(".v2-tile", stage);
  const chars = qa<HTMLElement>(".v2-boot-c", name);
  const rest = qa<HTMLElement>(".v2-boot-kick, .v2-boot-row, #v2Cue", boot);
  const nuc = kernel.querySelectorAll(".v2-k-nuc, .v2-k-sheen, .v2-k-ping");

  // the dive: scale the name around the kernel's centre until its body covers the whole screen
  let ox = 0;
  let oy = 0;
  let S = 30;
  const measure = () => {
    const k = boxes(name, [kernel as unknown as HTMLElement]).b[0];
    ox = k.x + k.w / 2;
    oy = k.y + k.h / 2;
    S = Math.max(8, (Math.hypot(window.innerWidth, window.innerHeight) / (k.w * 0.72)) * 1.15);
  };
  measure();

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: stage,
      start: "top top",
      end: () => `+=${Math.round(window.innerHeight * 3.4 * ctx.K)}`,
      pin: true,
      scrub: 0.5,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onRefresh: measure,
      onUpdate: (s) => idle(s.progress < 0.03),
    },
  });
  const st = tl.scrollTrigger!;

  tl.fromTo(rest, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -36, duration: 1.1, stagger: 0.12, ease: "power2.in" }, 0)
    .fromTo(
      name,
      { scale: 1 },
      { scale: () => S, transformOrigin: () => `${ox}px ${oy}px`, duration: 4, ease: "power3.in" },
      0.3
    )
    .fromTo(chars, { autoAlpha: 1 }, { autoAlpha: 0, duration: 1.4, stagger: { each: 0.05, from: "edges" } }, 1.4)
    .fromTo(nuc, { autoAlpha: 1 }, { autoAlpha: 0, duration: 1.2 }, 1.2)
    // the screen is all acid now: swap the boot for the tile wall, then let the tiles fall away
    .set(boot, { autoAlpha: 0 }, 4.3)
    .set(tilesWrap, { visibility: "visible" }, 4.3)
    .fromTo(
      tiles,
      { scale: 1.02, rotate: 0 },
      { scale: 0, rotate: 35, duration: 1.4, ease: "power2.in", stagger: { each: 0.016, grid: [6, 10], from: "center" } },
      4.4
    )
    .set(tilesWrap, { visibility: "hidden" }, 6.6)
    .fromTo(".v2-who-fig", { scale: 0.86, y: 30 }, { scale: 1, y: 0, duration: 1.6, ease: "power3.out" }, 4.6)
    .fromTo(".v2-who-slats i", { rotationY: 0 }, { rotationY: 90, duration: 0.9, stagger: 0.07, ease: "power2.inOut" }, 5.4)
    // edge-on slats still show a sliver under the parent's perspective: nothing may stay on the photo
    .fromTo(".v2-who-slats", { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.25 }, 6.75)
    .fromTo(".v2-who-vf", { scale: 1.25, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.8, ease: "back.out(2)" }, 5.9)
    .fromTo(".v2-who-cap", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 6.3);
  const split = headIn(tl, who, 5.3);
  tl.fromTo(".v2-who-lines p", { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 0.6, stagger: 0.15, ease: "power2.out" }, 6.3)
    .fromTo(".v2-who-facts > div", { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.12, ease: "back.out(1.6)" }, 6.8);
  qa<HTMLElement>(".v2-who-facts dt", who).forEach((dt, i) => countIn(tl, dt, 6.9 + i * 0.12, 0.8));
  if (tl.duration() < TOTAL) tl.to({}, { duration: TOTAL - tl.duration() });

  // ---- idle life on the boot screen ----
  const roleEl = $("v2BootRole");
  const roles = typeLoop(roleEl!, (roleEl?.dataset.words ?? "").split("|").filter(Boolean));
  const morph = morphLoop(kernel);
  let waving = false;
  let alive = false;
  const wave = () => {
    const t = gsap.ticker.time;
    chars.forEach((c, i) => c.style.setProperty("--w", (76 + 8 * Math.sin(t * 1.3 - i * 0.55)).toFixed(1)));
  };
  function idle(on: boolean) {
    if (!alive || on === waving) return;
    waving = on;
    if (on) {
      gsap.ticker.add(wave);
      roles.play();
      morph?.play();
    } else {
      gsap.ticker.remove(wave);
      roles.pause();
      morph?.pause();
    }
  }
  // starts once the intro has set the name (it owns --w until then)
  const startIdle = gsap.delayedCall(document.documentElement.classList.contains("v2-intro-off") ? 0.2 : 4.4, () => {
    alive = true;
    idle(st.progress < 0.03);
  });

  return {
    beats: [
      { y: () => 0, w: 5, r: 2.4, ch: "boot" },
      { y: () => stAt(st, 3.2 / TOTAL), w: 0.4, r: 4.2, ch: "boot" },
      { y: () => stAt(st, WHO_AT / TOTAL), w: 6, r: 2.6, ch: "whoami" },
    ],
    chapters: { boot: () => 0, whoami: () => stAt(st, WHO_AT / TOTAL) },
    dispose() {
      startIdle.kill();
      alive = false;
      gsap.ticker.remove(wave);
      roles.kill();
      morph?.kill();
      chars.forEach((c) => c.style.removeProperty("--w"));
      split?.revert();
    },
  };
}
