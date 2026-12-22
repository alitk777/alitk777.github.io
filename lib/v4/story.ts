import { stepOf, v4Chapters, v4Starts } from "@/content/v4";
import type { Shot } from "./world/stage";
import { clamp, ease, smooth } from "./world/kit";

/** the part of a chapter's scroll that holds; the rest flies to the next place */
export const HOLD = 0.72;
const LAST = v4Chapters.length - 1;
const GLYPHS = "01<>/{}[]=+*#%&ABCDEFGHJKLMNPQRSTUVWXYZ";

// The script: turns a scroll position into a shot, and plays the captions that belong to it.
export function createStory() {
  const sections = v4Chapters.map((c) => document.getElementById(c.id)!);
  const panels = sections.map((s) => s.querySelector<HTMLElement>(".v4-panel")!);
  const lists = panels.map((p) => p.querySelector<HTMLElement>("[data-steps]"));
  const kickers = panels.map((p) => p.querySelector<HTMLElement>("[data-scramble]"));
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>(".v4-track a"));
  const stepEl = document.getElementById("v4Step")!;
  const labelEl = document.getElementById("v4Label")!;
  const dock = document.querySelector<HTMLElement>(".v4-dock")!;
  let tops: number[] = [];
  let end = 1;
  let current = -1;
  let step = "";
  const shown = panels.map(() => ({ v: -1, p: -1, step: -2 }));
  let scramble: { el: HTMLElement; text: string; t0: number } | null = null;

  function measure() {
    tops = sections.map((s) => s.offsetTop);
    end = Math.max(tops[LAST] + 1, document.documentElement.scrollHeight - window.innerHeight);
  }
  const lengthOf = (i: number) => Math.max(1, (i === LAST ? end : tops[i + 1]) - tops[i]);
  const yOf = (i: number, q: number) => tops[i] + lengthOf(i) * q;
  /** where a chapter reads best: captions in, camera still holding */
  const restOf = (i: number) => (i === 0 ? 0 : i === LAST ? end : yOf(i, HOLD * 0.86));
  const indexAt = (y: number) => {
    let i = 0;
    while (i < LAST && y >= tops[i + 1] - 0.5) i++;
    return i;
  };
  const fracOf = (i: number, q: number) => v4Starts[i] + q * ((i === LAST ? 1 : v4Starts[i + 1]) - v4Starts[i]);

  function read(y: number): Shot {
    const i = indexAt(y);
    const q = clamp((y - tops[i]) / lengthOf(i));
    const trans = i < LAST ? clamp((q - HOLD) / (1 - HOLD)) : 0;
    const p = i < LAST ? clamp(q / HOLD) : q;
    return { i, p, trans, u: i + ease(trans), prog: (n) => (n < i ? 1 : n > i ? 0 : p) };
  }

  /** active item of a chapter's list, or -1 */
  const stepAt = (n: number, p: number) => {
    const list = lists[n];
    if (!list) return -1;
    const count = Number(list.dataset.steps) || 1;
    const s = Math.min(count - 1, Math.floor(p * count));
    return list.hasAttribute("data-rev") ? count - 1 - s : s;
  };

  function paint(shot: Shot, y: number, now: number) {
    const { i, trans } = shot;
    panels.forEach((el, n) => {
      const v = n === i ? 1 - smooth(0, 0.42, trans) : n === i + 1 ? smooth(0.62, 1, trans) : 0;
      const prog = shot.prog(n);
      const s = shown[n];
      if (Math.abs(s.v - v) > 0.002) {
        s.v = v;
        el.style.setProperty("--v", v.toFixed(3));
        el.classList.toggle("live", v > 0.02);
        el.classList.toggle("on", v > 0.3);
      }
      if (v > 0 && Math.abs(s.p - prog) > 0.002) {
        s.p = prog;
        el.style.setProperty("--p", prog.toFixed(3));
      }
      const st = v > 0 ? stepAt(n, prog) : -1;
      if (st !== s.step && lists[n]) {
        s.step = st;
        Array.from(lists[n]!.children).forEach((li, k) => li.classList.toggle("on", k === st));
      }
    });
    // the diffusion step runs through the flights too, so the HUD never stops
    const q = clamp((y - tops[i]) / lengthOf(i));
    const f = fracOf(i, q);
    const t = stepOf(f);
    if (t !== step) stepEl.textContent = step = t;
    dock.style.setProperty("--day", `${(f * 100).toFixed(2)}%`);
    const near = trans > 0.5 ? i + 1 : i;
    if (near !== current) {
      current = near;
      labelEl.textContent = v4Chapters[near].label;
      links.forEach((a, n) => (n === near ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
      const k = kickers[near];
      if (k) {
        if (scramble) scramble.el.textContent = scramble.text;
        scramble = { el: k, text: k.dataset.text ?? (k.dataset.text = k.textContent ?? ""), t0: now };
      }
    }
    // the kicker decodes from random glyphs, left to right
    if (scramble) {
      const { el, text, t0 } = scramble;
      const done = clamp((now - t0) / 0.7);
      const cut = Math.floor(done * text.length);
      let out = text.slice(0, cut);
      for (let c = cut; c < text.length; c++) out += text[c] === " " ? " " : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      el.textContent = out;
      if (done >= 1) scramble = null;
    }
  }

  /** inverse of the timeline: fraction → scroll position */
  const yOfFrac = (f: number) => {
    const x = clamp(f);
    let i = 0;
    while (i < LAST && x >= v4Starts[i + 1]) i++;
    const a = v4Starts[i];
    const b = i === LAST ? 1 : v4Starts[i + 1];
    return Math.min(end, yOf(i, clamp((x - a) / Math.max(1e-6, b - a))));
  };
  /** scroll speed (px/s) that gives every chapter its own running time */
  const filmSpeed = (i: number) => lengthOf(i) / (v4Chapters[i].span * 3.4);

  return { measure, read, paint, restOf, yOfFrac, filmSpeed, end: () => end, current: () => Math.max(0, current) };
}
export type Story = ReturnType<typeof createStory>;
