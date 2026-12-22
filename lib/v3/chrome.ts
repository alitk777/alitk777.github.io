import gsap from "gsap";
import type Lenis from "lenis";
import { v3Chapters } from "@/content/v3";

export type On = (t: EventTarget, type: string, fn: (e: Event) => void, opts?: AddEventListenerOptions) => void;

const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

/** Chapter from what is actually on screen. Pins make IntersectionObserver lie; the reading line does not. */
export function paintChapter(): void {
  const no = document.getElementById("v3NowNo");
  const label = document.getElementById("v3NowLabel");
  const links = document.querySelectorAll<HTMLAnchorElement>(".v3-rail a[data-go]");
  const mark = innerHeight * 0.42;
  let id = v3Chapters[0]?.id ?? "";
  document.querySelectorAll<HTMLElement>(".v3-act[data-ch]").forEach((section) => {
    if (section.getBoundingClientRect().top <= mark) id = section.dataset.ch || id;
  });
  const i = v3Chapters.findIndex((c) => c.id === id);
  if (i < 0) return;
  const num = String(i + 1).padStart(2, "0");
  if (no && no.textContent !== num) no.textContent = num;
  if (label && label.textContent !== v3Chapters[i].label) label.textContent = v3Chapters[i].label;
  links.forEach((link) => {
    const on = link.dataset.go === id;
    if (link.classList.contains("is-on") !== on) link.classList.toggle("is-on", on);
    if (on) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
}

export function wireAnchors(lenis: Lenis, on: On) {
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#v3-"]').forEach((anchor) => {
    on(anchor, "click", (event) => {
      const id = anchor.getAttribute("href");
      const target = id ? document.querySelector<HTMLElement>(id) : null;
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target, { duration: 1.55, easing: easeOut, force: true });
      if (id) history.replaceState(null, "", id);
      target.focus({ preventScroll: true });
    });
  });
}

/** A slow pool of light that follows the pointer. Desktop only. */
export function wirePointer(on: On): () => void {
  const glow = document.getElementById("v3Glow");
  if (!glow || !matchMedia("(pointer: fine)").matches) return () => {};
  const xTo = gsap.quickTo(glow, "x", { duration: 1.15, ease: "power3.out" });
  const yTo = gsap.quickTo(glow, "y", { duration: 1.15, ease: "power3.out" });
  const move = (event: Event) => {
    const point = event as PointerEvent;
    xTo(point.clientX);
    yTo(point.clientY);
  };
  on(window, "pointermove", move);
  return () => gsap.killTweensOf(glow);
}
