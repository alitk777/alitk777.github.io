import type { ScrollTrigger } from "gsap/ScrollTrigger";

export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T | null;

export const qa = <T extends Element = HTMLElement>(sel: string, el: ParentNode = document): T[] =>
  Array.from(el.querySelectorAll(sel)) as T[];

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const clamp01 = (v: number) => clamp(v, 0, 1);

/** document top of an element, counting the pin-spacer ScrollTrigger wraps around pinned sections */
export function docTop(el: Element): number {
  const p = el.parentElement;
  const t = p && p.classList.contains("pin-spacer") ? p : el;
  return t.getBoundingClientRect().top + window.scrollY;
}

/** scroll position at progress p of a trigger */
export const stAt = (st: ScrollTrigger | undefined, p: number) => (st ? st.start + (st.end - st.start) * p : 0);

/** layout box relative to an ancestor — ignores transforms, so it is safe to measure mid-animation */
export function layoutBox(el: HTMLElement, ancestor: HTMLElement) {
  let x = 0;
  let y = 0;
  let n: HTMLElement | null = el;
  while (n && n !== ancestor) {
    x += n.offsetLeft;
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

/** smoothstep plateaus: holds on each of `steps` stops, travels between them */
export function plateau(p: number, steps: number, hold = 0.32) {
  if (steps <= 0) return 0;
  const s = clamp01(p) * steps;
  const k = Math.min(steps - 1, Math.floor(s));
  const f = s - k;
  const a = hold / 2;
  const t = clamp01((f - a) / (1 - hold));
  return k + t * t * (3 - 2 * t);
}

/** deterministic pseudo random, so scattered layouts are stable between rebuilds */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
