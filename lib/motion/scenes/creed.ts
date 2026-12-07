import gsap from "gsap";
import { $, clamp, clamp01, qa, stAt } from "../dom";
import type { Ctx, Scene } from "../types";

const esc = (c: string) => (c === " " ? "&nbsp;" : c.replace(/&/g, "&amp;").replace(/</g, "&lt;"));

function wrap(text: string, n: number) {
  const out: string[] = [];
  let line = "";
  text.split(/\s+/).forEach((w) => {
    if (!line) line = w;
    else if ((line + " " + w).length <= n) line += " " + w;
    else {
      out.push(line + " ");
      line = w;
    }
  });
  if (line) out.push(line);
  return out;
}

// The typewriter. Scroll is the typist: each step strikes a letter at the fixed guide while the carriage
// slides left; at a line end the bell rings, the carriage returns and the sheet feeds up one line.
export function creed(ctx: Ctx): Scene {
  const sec = $("creed")!;
  const win = sec.querySelector<HTMLElement>(".cv-tw-window")!;
  const carriage = $("cvTwCarriage")!;
  const paper = $("cvTwPaper")!;
  const text = $("cvTwText")!;
  const keys = qa("i", $("cvTwKeys")!);
  const after = sec.querySelector(".cv-creed-after");
  const original = text.textContent ?? "";

  const N = ctx.desktop ? 30 : 20;
  const lines = wrap(original.trim(), N);
  text.setAttribute("aria-label", original);
  text.innerHTML = lines
    .map(
      (l) =>
        `<span class="cv-tw-l" aria-hidden="true">${[...l]
          .map((ch) => `<span class="cv-tw-c" style="--ink:${(0.74 + Math.random() * 0.26).toFixed(2)};--rot:${((Math.random() - 0.5) * 2.6).toFixed(1)}deg">${esc(ch)}</span>`)
          .join("")}</span>`
    )
    .join("");
  const chars = qa<HTMLElement>(".cv-tw-c", text);
  const pos: { line: number; col: number }[] = [];
  lines.forEach((l, li) => [...l].forEach((_, ci) => pos.push({ line: li, col: ci + 1 })));

  const m = { fs: 32, lh: 52, cw: 19, pp: 48, top: 104 };
  const layout = () => {
    m.fs = ctx.desktop ? Math.round(clamp(window.innerWidth * 0.024, 22, 36)) : 17;
    m.lh = Math.round(m.fs * 1.6);
    win.style.setProperty("--fs", `${m.fs}px`);
    win.style.setProperty("--lh", `${m.lh}px`);
    m.cw = chars[0] ? chars[0].getBoundingClientRect().width : m.fs * 0.6;
    if (!m.cw || m.cw < 4) m.cw = m.fs * 0.6;
    m.pp = Math.round(m.fs * 1.5);
    m.top = m.lh * 2;
    win.style.setProperty("--pp", `${m.pp}px`);
    win.style.setProperty("--pw", `${Math.round(N * m.cw + m.pp * 2)}px`);
  };
  layout();

  const xTo = gsap.quickTo(carriage, "x", { duration: 0.34, ease: "power3.out" });
  const yTo = gsap.quickTo(paper, "y", { duration: 0.5, ease: "power3.out" });
  const place = (line: number, col: number, now = false) => {
    const x = -(m.pp + col * m.cw);
    const y = -(m.top + (line + 1) * m.lh) + 6;
    if (now) {
      gsap.set(carriage, { x });
      gsap.set(paper, { y });
    } else {
      xTo(x);
      yTo(y);
    }
  };
  place(0, 0, true);

  let shown = 0;
  const T = chars.length;
  const render = (p: number) => {
    const n = Math.round(clamp01((p - 0.04) / 0.78) * T);
    if (n === shown) return;
    const fwd = n > shown;
    const prevLine = shown > 0 ? pos[shown - 1].line : 0;
    if (fwd) for (let i = shown; i < n; i++) chars[i].classList.add("on");
    else for (let i = n; i < shown; i++) chars[i].classList.remove("on");
    shown = n;
    const at = n > 0 ? pos[n - 1] : { line: 0, col: 0 };
    place(at.line, at.col);
    if (fwd) {
      ctx.sound.key();
      const k = keys[(chars[n - 1].textContent ?? "a").charCodeAt(0) % keys.length];
      if (k) {
        k.classList.add("hit");
        gsap.delayedCall(0.09, () => k.classList.remove("hit"));
      }
      if (at.line !== prevLine) ctx.sound.bell();
    }
  };

  const proxy = { p: 0 };
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: sec,
      start: "top top",
      end: () => `+=${window.innerHeight * 2.6 * ctx.K}`,
      pin: true,
      scrub: 0.6,
      invalidateOnRefresh: true,
      onRefreshInit: layout,
      onRefresh: () => {
        const at = shown > 0 ? pos[shown - 1] : { line: 0, col: 0 };
        place(at.line, at.col, true);
      },
    },
  });
  tl.to(proxy, { p: 1, duration: 1, ease: "none", onUpdate: () => render(proxy.p) }, 0);
  if (after) tl.fromTo(after, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.1 }, 0.86);

  const st = tl.scrollTrigger;
  return {
    chapters: { creed: () => stAt(st, 0) },
    beats: [
      { y: () => stAt(st, 0), w: 0.9, r: 1.6, ch: "creed" },
      { y: () => stAt(st, 0.98), w: 3.6, r: 3.4, ch: "creed" },
    ],
    dispose() {
      text.textContent = original;
      text.removeAttribute("aria-label");
      ["--fs", "--lh", "--pp", "--pw"].forEach((v) => win.style.removeProperty(v));
    },
  };
}
