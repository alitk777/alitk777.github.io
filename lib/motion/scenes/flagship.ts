import gsap from "gsap";
import { $, docTop, layoutBox, qa, stAt } from "../dom";
import { revealHead } from "../reveal";
import type { Ctx, Scene } from "../types";

// Lens: push into the product console. Each parameter leaves its row on an arc and lands in the rule
// engine; when all six are in, a new product slides out and the stamp lands outside its corner.
export function flagship(ctx: Ctx): Scene {
  const sec = $("flagship")!;
  const stageEl = $("cvFsStage")!;
  const consoleEl = $("cvFsConsole")!;
  const engine = $("cvFsEngine")!;
  const core = engine.querySelector<HTMLElement>(".cv-fs-core")!;
  const count = $("cvFsCount")!;
  const out = $("cvFsOut")!;
  const stamp = $("cvFsStamp")!;
  const rows = qa(".cv-fs-params li", sec);
  const toks = qa(".cv-fs-tok", engine);
  const foot = sec.querySelector<HTMLElement>(".cv-fs-foot")!;
  revealHead(sec.querySelector(".cv-fs-head")!, "top 85%", "top 25%");

  const off = rows.map(() => ({ x: 0, y: 0 }));
  const measure = () => {
    const e = layoutBox(engine, consoleEl);
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h / 2;
    rows.forEach((r, i) => {
      const d = layoutBox(r.querySelector<HTMLElement>(".cv-fs-pdot")!, consoleEl);
      off[i] = { x: d.x + d.w / 2 - cx, y: d.y + d.h / 2 - cy };
    });
  };
  measure();

  const T0 = 0.6;
  const STEP = 0.28;
  const arrive = rows.map((_, i) => T0 + i * STEP + 0.38);
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: stageEl,
      start: "top top",
      end: () => `+=${window.innerHeight * 3 * ctx.K}`,
      pin: true,
      scrub: 1,
      invalidateOnRefresh: true,
      onRefreshInit: measure,
    },
  });
  tl.fromTo(consoleEl, { scale: 0.8, y: 40 }, { scale: 1, y: 0, duration: 0.5, ease: "power2.out" }, 0);
  rows.forEach((_, i) => {
    const t = T0 + i * STEP;
    tl.fromTo(toks[i], { x: () => off[i].x, y: () => off[i].y, autoAlpha: 0, scale: 1 }, { autoAlpha: 1, duration: 0.04 }, t)
      .to(toks[i], { x: 0, duration: 0.34, ease: "power1.inOut" }, t + 0.04)
      .to(toks[i], { y: 0, duration: 0.34, ease: "back.in(2.2)" }, t + 0.04)
      .to(toks[i], { autoAlpha: 0, scale: 0.3, duration: 0.06 }, t + 0.36);
  });
  tl.fromTo(out, { x: 70, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.4, ease: "power3.out" }, 2.4)
    .fromTo(stamp, { scale: 2.4, autoAlpha: 0, rotation: -30 }, { scale: 1, autoAlpha: 1, rotation: -10, duration: 0.22, ease: "back.out(2.4)" }, 2.75)
    .to(consoleEl, { scale: 0.96, duration: 0.4, ease: "power2.inOut" }, 3.0)
    .to({}, { duration: 0.25 });

  let landed = 0;
  let stamped = false;
  tl.eventCallback("onUpdate", () => {
    const t = tl.time();
    const k = arrive.filter((a) => t >= a).length;
    rows.forEach((r, i) => r.classList.toggle("on", t >= arrive[i] - 0.3));
    if (k !== landed) {
      if (k > landed) {
        core.classList.remove("pulse");
        void core.offsetWidth;
        core.classList.add("pulse");
        ctx.sound.key();
      }
      landed = k;
      count.textContent = String(k);
    }
    const s = t >= 2.85;
    if (s && !stamped) ctx.sound.thump();
    stamped = s;
  });
  count.textContent = "0";

  gsap.fromTo(
    qa(".cv-fs-role, .cv-fs-foot .cv-lead, .cv-fs-notes li", foot),
    { y: 30, autoAlpha: 0 },
    { y: 0, autoAlpha: 1, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: foot, start: "top 85%", end: "top 45%", scrub: 0.8 } }
  );

  const st = tl.scrollTrigger;
  return {
    chapters: { flagship: () => stAt(st, 0) },
    beats: [
      { y: () => stAt(st, 0), w: 1.8, r: 1.6, ch: "flagship" },
      { y: () => stAt(st, 0.55), w: 0.6, r: 3, ch: "flagship" },
      { y: () => stAt(st, 1), w: 2.6, r: 3, ch: "flagship" },
      { y: () => docTop(foot) - window.innerHeight * 0.2, w: 5, r: 1.6, ch: "flagship" },
    ],
    dispose() {
      count.textContent = String(rows.length);
      rows.forEach((r) => r.classList.remove("on"));
      core.classList.remove("pulse");
    },
  };
}
