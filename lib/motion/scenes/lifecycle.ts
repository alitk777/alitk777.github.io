import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { $, plateau, qa, stAt } from "../dom";
import { revealHead } from "../reveal";
import type { Ctx, Scene } from "../types";

// Sideways travel: the page stops, the road moves. A token holds the centre, stations light as it passes.
export function lifecycle(ctx: Ctx): Scene {
  const sec = $("lifecycle")!;
  const track = $("cvLcTrack")!;
  const fill = $("cvLcFill")!;
  const sts = qa(".cv-lc-st", track);
  const n = sts.length;
  revealHead(sec.querySelector(".cv-lc-head")!);

  const g = { first: 0, last: 0 };
  const measure = () => {
    const dots = sts.map((s) => {
      const d = s.querySelector<HTMLElement>(".cv-lc-dot")!;
      return s.offsetLeft + d.offsetLeft + d.offsetWidth / 2;
    });
    g.first = dots[0];
    g.last = dots[n - 1];
    track.style.setProperty("--lc-span", `${g.last - g.first}px`);
  };
  measure();
  ScrollTrigger.addEventListener("refreshInit", measure);

  const ease = (t: number) => plateau(t, n - 1, 0.42) / (n - 1);
  const xAt = (p: number) => window.innerWidth / 2 - (g.first + p * (g.last - g.first));

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: sec,
      start: "top top",
      end: () => `+=${window.innerHeight * (n - 1) * 0.75 * ctx.K}`,
      pin: true,
      scrub: 1,
      invalidateOnRefresh: true,
    },
  });
  tl.fromTo(track, { x: () => xAt(0) }, { x: () => xAt(1), duration: 1, ease }, 0).fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: 1, ease }, 0);
  tl.eventCallback("onUpdate", () => {
    const at = ease(tl.progress()) * (n - 1);
    sts.forEach((s, i) => s.classList.toggle("on", at >= i - 0.35));
  });
  sts[0].classList.add("on");

  const st = tl.scrollTrigger;
  return {
    chapters: { lifecycle: () => stAt(st, 0) },
    beats: sts.map((_, i) => ({ y: () => stAt(st, i / (n - 1)), w: i === 0 ? 2.4 : 1.9, r: 2.2, ch: "lifecycle" })),
    dispose() {
      ScrollTrigger.removeEventListener("refreshInit", measure);
      sts.forEach((s) => s.classList.remove("on"));
      track.style.removeProperty("--lc-span");
    },
  };
}
