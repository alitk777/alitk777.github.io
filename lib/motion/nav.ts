import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { chapters } from "@/content/chapters";
import { $, clamp, docTop, qa } from "./dom";
import type { Engine } from "./types";
import type { Sound } from "./sound";

type On = (t: EventTarget, type: string, fn: EventListener, opts?: AddEventListenerOptions) => void;

/** chapter positions, the rail's active dot, a smooth hop to neighbours and a cloud veil for long jumps */
export function createNav(engine: Engine, sound: Sound, on: On) {
  const ids = chapters.map((c) => c.id as string);
  const rail = $("cvRail");
  const links = rail ? qa<HTMLAnchorElement>("a", rail) : [];
  let chY: Record<string, () => number> = {};
  let ys: number[] = ids.map(() => 0);
  let cur = 0;
  let veilOn = false;

  const yOf = (id: string) => {
    const f = chY[id];
    if (f) return Math.max(0, f());
    const el = document.getElementById(id);
    return el ? Math.max(0, docTop(el)) : 0;
  };
  const measure = () => {
    ys = ids.map(yOf);
    sync();
  };
  function sync() {
    const y = engine.nowY() + window.innerHeight * 0.45;
    let i = 0;
    ys.forEach((v, k) => {
      if (v <= y) i = k;
    });
    if (i !== cur) {
      cur = i;
      links.forEach((a, k) => a.classList.toggle("on", k === i));
    }
  }
  ScrollTrigger.addEventListener("refresh", measure);
  engine.lenis.on("scroll", sync);

  // ---- veil: ~16 soft clouds close in, the page snaps behind them, the clouds drift away ----
  const veil = $("cvVeil")!;
  const base = veil.querySelector<HTMLElement>(".cv-veil-base")!;
  const title = veil.querySelector<HTMLElement>(".cv-veil-title")!;
  const clouds: { el: HTMLElement; cx: number; cy: number }[] = [];
  for (let i = 0; i < 16; i++) {
    const el = document.createElement("i");
    const hx = ((i % 4) + 0.5) * 25 + Math.random() * 14 - 7;
    const hy = (Math.floor(i / 4) + 0.5) * 25 + Math.random() * 14 - 7;
    let ang = Math.atan2(hy - 50, hx - 50);
    if (Math.hypot(hx - 50, hy - 50) < 8) ang = Math.random() * Math.PI * 2;
    el.style.left = `${hx}%`;
    el.style.top = `${hy}%`;
    el.style.setProperty("--s", `${46 + Math.random() * 30}vmax`);
    veil.insertBefore(el, title);
    clouds.push({ el, cx: Math.cos(ang), cy: Math.sin(ang) });
  }

  function veilJump(y: number, to: number, done?: () => void) {
    veilOn = true;
    veil.classList.add("on");
    $("cvVeilT")!.textContent = chapters[to]?.label ?? "";
    $("cvVeilK")!.textContent = `Chapter ${String(to + 1).padStart(2, "0")} / ${String(ids.length).padStart(2, "0")}`;
    sound.whoosh();
    const far = Math.max(window.innerWidth, window.innerHeight) * 0.85;
    const tv = gsap.timeline({
      onComplete: () => {
        veilOn = false;
        veil.classList.remove("on");
        gsap.set(veil, { visibility: "hidden" });
        done?.();
      },
    });
    tv.set(veil, { visibility: "visible" });
    clouds.forEach((c) =>
      tv.fromTo(c.el, { x: c.cx * far, y: c.cy * far, scale: 0.6, opacity: 0 }, { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.8, ease: "power3.out" }, Math.random() * 0.2)
    );
    tv.to(base, { opacity: 1, duration: 0.45, ease: "power1.in" }, 0.3)
      .fromTo(title, { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "power2.out" }, 0.55)
      .add(() => {
        try {
          engine.snap(y);
          cur = to;
          links.forEach((a, k) => a.classList.toggle("on", k === to));
        } catch {
          /* never leave the veil stuck */
        }
      }, 0.95)
      .addLabel("out", 1.6)
      .to(title, { autoAlpha: 0, scale: 1.04, duration: 0.3 }, "out")
      .to(base, { opacity: 0, duration: 0.7, ease: "power1.out" }, "out+=0.1");
    clouds.forEach((c) =>
      tv.to(c.el, { x: c.cx * far * 1.1, y: c.cy * far * 1.1, scale: 1.45, opacity: 0, duration: 1, ease: "power2.inOut" }, `out+=${(Math.random() * 0.15).toFixed(2)}`)
    );
  }

  function navTo(id: string, done?: () => void) {
    const to = ids.indexOf(id);
    const y = to >= 0 ? yOf(id) : 0;
    if (to >= 0 && Math.abs(to - cur) >= 2) {
      veilJump(y, to, done);
      return;
    }
    const d = Math.abs(y - engine.nowY()) / window.innerHeight;
    engine.glide(y, clamp(0.8 + d * 0.25, 1.1, 2.6), done);
  }

  return {
    setChapters(m: Record<string, () => number>) {
      chY = m;
      measure();
    },
    navTo,
    measure,
    veilOn: () => veilOn,
    current: () => cur,
    dispose() {
      ScrollTrigger.removeEventListener("refresh", measure);
      engine.lenis.off("scroll", sync);
      clouds.forEach((c) => c.el.remove());
    },
    on,
  };
}

export type Nav = ReturnType<typeof createNav>;
