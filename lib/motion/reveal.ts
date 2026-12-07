import gsap from "gsap";
import { kickText, splitWords } from "./text";

/**
 * Typographic signature shared by every chapter head (the scene's own camera move is separate):
 * kicker decodes, headline words rise out of blur, lead fades in. Scrubbed while the head enters.
 */
export function revealHead(scope: Element, start = "top 82%", end = "top 22%") {
  const kick = scope.querySelector(".cv-kick");
  const h2 = scope.querySelector(".cv-split");
  const lead = scope.querySelector(".cv-lead");
  const tl = gsap.timeline({ scrollTrigger: { trigger: scope, start, end, scrub: 0.8 } });
  addHead(tl, kick, h2, lead, 0);
  return tl;
}

export function addHead(tl: gsap.core.Timeline, kick: Element | null, h2: Element | null, lead: Element | null, at: number) {
  if (kick) {
    const t = kickText(kick);
    const text = t.textContent ?? "";
    tl.fromTo(kick, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, at);
    tl.to(t, { duration: 0.5, scrambleText: { text, chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#", speed: 0.5 } }, at);
  }
  if (h2) {
    const w = splitWords(h2);
    tl.fromTo(
      w,
      { yPercent: 70, autoAlpha: 0, filter: "blur(10px)" },
      { yPercent: 0, autoAlpha: 1, filter: "blur(0px)", stagger: 0.05, duration: 0.5, ease: "power3.out" },
      at + 0.1
    );
  }
  if (lead) tl.fromTo(lead, { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4 }, at + 0.45);
}
