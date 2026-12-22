import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { V2_BLOBS } from "@/components/v2/shared/V2Kernel";
import { clamp01 } from "./dom";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_<>#";

/**
 * Scrub-safe decoder: at progress p the first p·n characters are final, the rest are build noise.
 * Deterministic per (p, index), so scrubbing back and forth never flickers differently.
 */
export function decoder(el: HTMLElement) {
  const final = el.textContent ?? "";
  let last = -1;
  return (p: number) => {
    const n = Math.round(clamp01(p) * final.length);
    if (n === last) return;
    last = n;
    if (n >= final.length) {
      el.textContent = final;
      return;
    }
    let s = final.slice(0, n);
    for (let i = n; i < final.length; i++) {
      const c = final[i];
      s += c === " " || c === "·" ? c : GLYPHS[(i * 7 + n * 3) % GLYPHS.length];
    }
    el.textContent = s;
  };
}

/** adds a decode of `el` to a (scrubbed) timeline */
export function decodeIn(tl: gsap.core.Timeline, el: HTMLElement | null, at: number | string, duration = 0.5) {
  if (!el) return;
  const set = decoder(el);
  const o = { p: 0 };
  tl.fromTo(o, { p: 0 }, { p: 1, duration, ease: "none", onUpdate: () => set(o.p) }, at);
}

/**
 * The shared chapter head "compiles": the kicker decodes, each headline word grows from a narrow,
 * light draft to the full width and weight, then the highlighter swipes under the marked phrase.
 * Returns the split so the scene can revert it.
 */
export function headIn(tl: gsap.core.Timeline, scope: ParentNode, at: number | string = 0) {
  const h = scope.querySelector<HTMLElement>(".v2-h2");
  decodeIn(tl, scope.querySelector<HTMLElement>(".v2-kick-t"), at, 0.45);
  if (!h) return null;
  const split = SplitText.create(h, { type: "words", wordsClass: "v2-w" });
  tl.fromTo(
    split.words,
    { "--w": 28, "--g": 320, autoAlpha: 0.12, y: 14 },
    { "--w": 74, "--g": 780, autoAlpha: 1, y: 0, duration: 0.42, stagger: 0.05, ease: "power2.out" },
    at
  );
  const hl = h.querySelectorAll(".v2-hl");
  if (hl.length) tl.fromTo(hl, { "--hl": 0 }, { "--hl": 1, duration: 0.3, ease: "power2.inOut" }, ">-0.12");
  return split;
}

/** scrub-safe count-up for values like "10+"; anything without a leading number decodes instead */
export function countIn(tl: gsap.core.Timeline, el: HTMLElement, at: number | string, duration = 0.5) {
  const v = el.dataset.count ?? el.textContent ?? "";
  const m = v.match(/^(\d+)(.*)$/);
  if (!m) return decodeIn(tl, el, at, duration);
  const o = { v: 0 };
  tl.fromTo(
    o,
    { v: 0 },
    {
      v: +m[1],
      duration,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = o.v >= +m[1] ? v : `${Math.round(o.v)}${m[2]}`;
      },
    },
    at
  );
}

/** typewriter: types, holds, deletes, moves to the next word. Idle motion, so it pauses off-screen. */
export function typeLoop(el: HTMLElement, words: string[]) {
  const original = el.textContent ?? "";
  let wi = 0;
  let ci = words[0]?.length ?? 0;
  let dir = -1;
  let call: gsap.core.Tween | null = null;
  let running = false;
  const sched = (s: number) => {
    call = gsap.delayedCall(s, step);
  };
  function step() {
    if (!running) return;
    const w = words[wi];
    if (dir > 0) {
      ci++;
      el.textContent = w.slice(0, ci);
      if (ci >= w.length) {
        dir = -1;
        return sched(2.2);
      }
      return sched(0.045 + Math.random() * 0.05);
    }
    ci--;
    el.textContent = w.slice(0, Math.max(0, ci));
    if (ci <= 0) {
      dir = 1;
      wi = (wi + 1) % words.length;
      return sched(0.3);
    }
    return sched(0.022);
  }
  return {
    play() {
      if (running || words.length < 2) return;
      running = true;
      sched(1.6);
    },
    pause() {
      running = false;
      call?.kill();
    },
    kill() {
      running = false;
      call?.kill();
      el.textContent = original;
    },
  };
}

/** the kernel's soft body keeps changing shape: a slow loop through the three blob outlines */
export function morphLoop(svg: Element | null) {
  const body = svg?.querySelector<SVGPathElement>(".v2-k-body");
  if (!body) return null;
  const tl = gsap.timeline({ repeat: -1, defaults: { duration: 2.6, ease: "sine.inOut" } });
  tl.to(body, { attr: { d: V2_BLOBS[1] } })
    .to(body, { attr: { d: V2_BLOBS[2] } })
    .to(body, { attr: { d: V2_BLOBS[0] } });
  return tl;
}
