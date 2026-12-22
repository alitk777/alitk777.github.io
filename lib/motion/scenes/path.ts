import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { $, clamp01, plateau, qa, stAt } from "../dom";
import { revealHead } from "../reveal";
import type { Ctx, Scene } from "../types";

// Dolly: the camera flies down a tunnel back through time. Each role waits deep in the dark, comes to
// the front, holds, and passes behind the viewer.
export function path(ctx: Ctx): Scene {
  const sec = $("path")!;
  const cards = qa(".cv-pa-card", $("cvPaCards")!);
  const years = qa("li", $("cvPaYears")!);
  const n = cards.length;
  const D = ctx.desktop ? 1500 : 1100;
  revealHead(sec.querySelector(".cv-pa-head")!, "top 85%", "top 20%");

  // A taller card (more lines, wrapped stack) must never run into the chapter heading: measure the room under
  // the heading and, when a card is taller than that, scale it down and keep it inside the free band.
  const head = sec.querySelector<HTMLElement>(".cv-pa-head")!;
  const GAP = 14;
  const FOOT = 22;
  const fit = () => {
    const H = sec.clientHeight;
    const headBottom = head.offsetTop + head.offsetHeight;
    const top = headBottom + GAP;
    const room = H - top - FOOT;
    const pref = H * (window.innerWidth <= 900 ? 0.61 : 0.56);
    sec.style.setProperty("--pa-head", `${headBottom}px`);
    sec.style.setProperty("--pa-top", `${top}px`);
    cards.forEach((c) => {
      const h = c.offsetHeight;
      const s = h > 0 ? Math.max(0.45, Math.min(1, room / h)) : 1;
      const half = (h * s) / 2;
      const y = Math.min(Math.max(pref, top + half), H - FOOT - half);
      gsap.set(c, { scale: s }); // gsap owns the card transform, so the fit goes through it
      c.style.setProperty("--pa-y", `${Math.round(y)}px`);
    });
  };
  fit();
  ScrollTrigger.addEventListener("refresh", fit);

  const setZ = cards.map((c) => gsap.quickSetter(c, "z", "px"));
  const setO = cards.map((c) => gsap.quickSetter(c, "opacity"));
  let active = -1;
  const render = (p: number) => {
    const t = plateau(p, n - 1, 0.4);
    cards.forEach((c, i) => {
      const rel = i - t;
      const o = rel > 0 ? 1 - rel / 1.6 : 1 + rel / 0.32;
      setZ[i](-rel * D);
      setO[i](clamp01(o));
      c.style.visibility = o <= 0.01 ? "hidden" : "visible";
    });
    const k = Math.round(t);
    if (k !== active) {
      active = k;
      years.forEach((y, i) => y.classList.toggle("on", i === k));
    }
  };

  const proxy = { p: 0 };
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: sec,
      start: "top top",
      end: () => `+=${window.innerHeight * n * 0.9 * ctx.K}`,
      pin: true,
      scrub: 1,
      invalidateOnRefresh: true,
    },
  });
  tl.to(proxy, { p: 1, duration: 1, ease: "none", onUpdate: () => render(proxy.p) });
  render(0);

  const st = tl.scrollTrigger;
  return {
    chapters: { path: () => stAt(st, 0) },
    beats: cards.map((_, i) => ({ y: () => stAt(st, i / (n - 1)), w: i < 3 ? 4.2 : 2.6, r: 2, ch: "path" })),
    dispose() {
      ScrollTrigger.removeEventListener("refresh", fit);
      cards.forEach((c) => (c.style.visibility = ""));
      years.forEach((y, i) => y.classList.toggle("on", i === 0));
    },
  };
}
