import type { ScrollTrigger } from "gsap/ScrollTrigger";

export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T | null;

export const qa = <T extends Element = HTMLElement>(sel: string, el: ParentNode = document): T[] =>
  Array.from(el.querySelectorAll(sel)) as T[];

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const clamp01 = (v: number) => clamp(v, 0, 1);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** document top of an element, counting the pin-spacer ScrollTrigger wraps around pinned sections */
export function docTop(el: Element): number {
  const p = el.parentElement;
  const t = p && p.classList.contains("pin-spacer") ? p : el;
  return t.getBoundingClientRect().top + window.scrollY;
}

/** scroll position at progress p of a trigger */
export const stAt = (st: ScrollTrigger | undefined, p: number) => (st ? st.start + (st.end - st.start) * p : 0);

export type Box = { x: number; y: number; w: number; h: number };

/**
 * Layout boxes of `els` relative to `container`, as if neither carried a GSAP transform.
 * Safe to call mid-animation: transforms are lifted for the measurement and put back at once.
 */
export function boxes(container: HTMLElement, els: HTMLElement[]) {
  const all = [container, ...els];
  const saved = all.map((e) => e.style.transform);
  all.forEach((e) => (e.style.transform = "none"));
  const c = container.getBoundingClientRect();
  const b: Box[] = els.map((e) => {
    const r = e.getBoundingClientRect();
    return { x: r.left - c.left, y: r.top - c.top, w: r.width, h: r.height };
  });
  all.forEach((e, i) => (e.style.transform = saved[i]));
  return { w: c.width, h: c.height, b };
}

/** smoothstep plateaus: holds on each integer stop of [0, steps], travels between them */
export function plateau(p: number, steps: number, hold = 0.32) {
  if (steps <= 0) return 0;
  const s = clamp01(p) * steps;
  const k = Math.min(steps - 1, Math.floor(s));
  const f = s - k;
  const a = hold / 2;
  const t = clamp01((f - a) / (1 - hold));
  return k + t * t * (3 - 2 * t);
}

/** toggles a class only when the state really changes (no style churn on every scrub frame) */
export function flag(el: Element, cls: string, on: boolean) {
  if (el.classList.contains(cls) !== on) el.classList.toggle(cls, on);
}
