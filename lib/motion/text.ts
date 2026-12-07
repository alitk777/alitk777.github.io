import gsap from "gsap";
import { SplitText } from "gsap/SplitText";

/** split into words (never letters inside gradient spans) */
export function splitWords(el: Element | null): HTMLElement[] {
  if (!el) return [];
  return SplitText.create(el, { type: "words", wordsClass: "cv-w" }).words as HTMLElement[];
}

/** the text part of a kicker (`<p class="cv-kick"><i/> Text</p>`) wrapped once in a span, for scrambling */
export function kickText(kick: Element): HTMLElement {
  const done = kick.querySelector<HTMLElement>(".cv-kick-t");
  if (done) return done;
  const span = document.createElement("span");
  span.className = "cv-kick-t";
  Array.from(kick.childNodes).forEach((n) => {
    if (n.nodeType === 3) span.appendChild(n);
  });
  span.textContent = (span.textContent ?? "").trim();
  kick.appendChild(span);
  return span;
}

/** typewriter that types, holds, deletes and moves to the next word; pausable */
export function typeLoop(el: HTMLElement, words: string[]) {
  const original = el.textContent ?? "";
  let wi = 0;
  let ci = words[0].length;
  let dir = -1;
  let call: gsap.core.Tween | null = null;
  let running = false;
  el.textContent = words[0];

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
        return sched(2);
      }
      return sched(0.045 + Math.random() * 0.06);
    }
    ci--;
    el.textContent = w.slice(0, Math.max(0, ci));
    if (ci <= 0) {
      dir = 1;
      wi = (wi + 1) % words.length;
      return sched(0.32);
    }
    return sched(0.024);
  }

  return {
    play() {
      if (running) return;
      running = true;
      sched(dir < 0 && ci === words[wi].length ? 1.4 : 0.2);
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

/** scrubbable count-up for values like "10+" (text values scramble instead) */
export function countTo(tl: gsap.core.Timeline, el: HTMLElement, at: number) {
  const v = el.dataset.count ?? el.textContent ?? "";
  const m = v.match(/^(\d+)(.*)$/);
  if (m) {
    const n = +m[1];
    const o = { v: 0 };
    tl.to(o, { v: n, duration: 0.6, ease: "power2.out", onUpdate: () => (el.textContent = `${Math.round(o.v)}${m[2]}`) }, at);
    tl.add(() => (el.textContent = v), at + 0.61);
  } else {
    tl.to(el, { duration: 0.6, scrambleText: { text: v, chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ-.", speed: 0.6 } }, at);
  }
}
