import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { v2Chapters, v2Id } from "@/content/v2";
import { $, clamp, clamp01, docTop, qa } from "./dom";
import type { Engine, On } from "./types";

const ids = v2Chapters.map((c) => c.id);
const no = (i: number) => String(i).padStart(2, "0");

/** chapter positions, the bottom pipeline (stage fills as you read), smooth hops, tile veil for long jumps */
export function createNav(engine: Engine, on: On) {
  const segs = qa<HTMLAnchorElement>("#v2Pn a[data-ch]");
  const fills = segs.map((a) => a.querySelector<HTMLElement>(".v2-pn-fill"));
  const pnNo = $("v2PnNo");
  const pnSt = $("v2PnSt");
  let chY: Record<string, () => number> = {};
  let ys: number[] = ids.map(() => 0);
  let cur = -1;
  let veilOn = false;

  const yOf = (id: string) => {
    const f = chY[id];
    if (f) return Math.max(0, f());
    const el = document.getElementById(v2Id(id));
    return el ? Math.max(0, docTop(el)) : 0;
  };
  const measure = () => {
    ys = ids.map(yOf);
    sync();
  };
  function mark(i: number) {
    if (i === cur) return;
    cur = i;
    segs.forEach((a, k) => {
      a.classList.toggle("on", k === i);
      a.classList.toggle("done", k < i);
      if (k === i) a.setAttribute("aria-current", "step");
      else a.removeAttribute("aria-current");
      if (k !== i && fills[k]) fills[k]!.style.transform = "";
    });
    if (pnNo) pnNo.textContent = no(i);
    if (pnSt) pnSt.textContent = v2Chapters[i]?.stage ?? "";
  }
  function sync() {
    const now = engine.nowY();
    const y = now + window.innerHeight * 0.45;
    let i = 0;
    ys.forEach((v, k) => {
      if (v <= y) i = k;
    });
    mark(i);
    // the running stage fills like a job's progress bar
    const a = ys[i];
    const b = i + 1 < ys.length ? ys[i + 1] : document.documentElement.scrollHeight - window.innerHeight;
    const f = fills[i];
    if (f) f.style.transform = `scaleX(${b > a ? clamp01((now - a + window.innerHeight * 0.45) / (b - a)) : 1})`;
  }
  ScrollTrigger.addEventListener("refresh", measure);
  engine.lenis.on("scroll", sync);

  // ---- veil: the tile wall drops in, the page snaps behind it, the tiles lift again ----
  const veil = $("v2Veil")!;
  const tiles = qa<HTMLElement>(".v2-tile", veil);
  const lbl = $("v2VeilLbl")!;

  function veilJump(y: number, to: number, done?: () => void) {
    veilOn = true;
    veil.classList.add("on");
    lbl.textContent = `[${no(to)}] ${v2Chapters[to]?.stage ?? ""}`;
    const tv = gsap.timeline({
      onComplete: () => {
        veilOn = false;
        veil.classList.remove("on");
        done?.();
      },
    });
    tv.fromTo(tiles, { scale: 0 }, { scale: 1.02, duration: 0.42, ease: "power2.in", stagger: { each: 0.008, grid: [6, 10], from: "random" } })
      .fromTo(lbl, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.25 }, ">-0.1")
      .add(() => {
        try {
          engine.snap(y);
          mark(to);
        } catch {
          /* never leave the veil stuck */
        }
      })
      .to(lbl, { autoAlpha: 0, duration: 0.2 }, "+=0.35")
      .to(tiles, { scale: 0, duration: 0.42, ease: "power2.out", stagger: { each: 0.008, grid: [6, 10], from: "center" } }, "<0.05");
  }

  function navTo(id: string, done?: () => void) {
    const to = ids.indexOf(id);
    const y = to >= 0 ? yOf(id) : 0;
    if (to >= 0 && Math.abs(to - cur) >= 2) {
      veilJump(y, to, done);
      return;
    }
    const d = Math.abs(y - engine.nowY()) / window.innerHeight;
    engine.glide(y, clamp(0.8 + d * 0.3, 1.1, 2.8), done);
  }

  on(window, "resize", () => measure());

  return {
    setChapters(m: Record<string, () => number>) {
      chY = m;
      measure();
    },
    navTo,
    measure,
    veilOn: () => veilOn,
    current: () => Math.max(0, cur),
    dispose() {
      ScrollTrigger.removeEventListener("refresh", measure);
      engine.lenis.off("scroll", sync);
      segs.forEach((a, k) => {
        a.classList.remove("on", "done");
        a.removeAttribute("aria-current");
        if (fills[k]) fills[k]!.style.transform = "";
      });
    },
  };
}

export type Nav = ReturnType<typeof createNav>;
