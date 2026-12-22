import gsap from "gsap";
import { $, docTop, qa } from "../dom";
import { addHead } from "../reveal";
import type { Ctx, Scene } from "../types";

// The opening's living core returns; every role and interest pops out of it onto its orbit.
export function finale(_ctx: Ctx): Scene {
  const sec = $("finale")!;
  const orb = $("cvOrbFin")!;
  const core = orb.querySelector(".cv-orb-core");
  const nodes = qa<SVGGElement>(".cv-orb-node", orb);
  const orbits = qa(".cv-orb-orbit, .cv-run.ring", orb);
  const text = sec.querySelector(".cv-fin-text")!;
  const rest = qa(".cv-fin-links, .cv-fin-act, .cv-fin-vers", text);

  const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: "top 80%", end: "center center", scrub: 1 } });
  tl.fromTo(core, { scale: 0.15, autoAlpha: 0, svgOrigin: "300 300" }, { scale: 1, autoAlpha: 1, duration: 0.5, ease: "back.out(1.6)" }, 0)
    .fromTo(orbits, { scale: 0.4, autoAlpha: 0, svgOrigin: "300 300" }, { scale: 1, autoAlpha: 1, duration: 0.5, stagger: 0.08 }, 0.15);
  nodes.forEach((n, i) => {
    const m = (n.getAttribute("transform") ?? "").match(/translate\(([-\d.]+)[ ,]+([-\d.]+)\)/);
    const x = m ? +m[1] : 300;
    const y = m ? +m[2] : 300;
    tl.fromTo(n, { x: 300, y: 300, scale: 0, autoAlpha: 0 }, { x, y, scale: 1, autoAlpha: 1, duration: 0.4, ease: "back.out(1.5)" }, 0.35 + i * 0.05);
  });
  addHead(tl, text.querySelector(".cv-kick"), text.querySelector(".cv-split"), text.querySelector(".cv-lead"), 0.1);
  tl.fromTo(rest, { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.1, duration: 0.4 }, 0.6);

  const endY = () => docTop(sec) + sec.offsetHeight / 2 - window.innerHeight / 2;
  return {
    chapters: { finale: endY },
    beats: [{ y: endY, w: 6, r: 1.6, ch: "finale" }],
  };
}
