import gsap from "gsap";
import { $, qa } from "./dom";
import type { Engine } from "./types";
import type { Sound } from "./sound";

type On = (t: EventTarget, type: string, fn: EventListener, opts?: AddEventListenerOptions) => void;

/** top bar solidity, the faint scrollbar waking up, the progress hairline and the pointer glow */
export function wireChrome(engine: Engine, on: On) {
  const html = document.documentElement;
  const top = $("cvTop");
  const bar = $("cvProgress");
  let t: ReturnType<typeof setTimeout> | undefined;
  const onScroll = () => {
    const y = engine.nowY();
    html.classList.add("cv-scrolling");
    clearTimeout(t);
    t = setTimeout(() => html.classList.remove("cv-scrolling"), 900);
    top?.classList.toggle("solid", y > 30);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  };
  engine.lenis.on("scroll", onScroll);

  const glow = $("cvGlow");
  if (glow && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const gx = gsap.quickTo(glow, "x", { duration: 0.9, ease: "power3.out" });
    const gy = gsap.quickTo(glow, "y", { duration: 0.9, ease: "power3.out" });
    on(window, "pointermove", (e) => {
      const p = e as PointerEvent;
      glow.classList.add("on");
      gx(p.clientX);
      gy(p.clientY);
    });
  }
  return () => {
    engine.lenis.off("scroll", onScroll);
    clearTimeout(t);
  };
}

/** the sound toggle in the controls and the palette action */
export function wireSound(sound: Sound, on: On) {
  const btns = qa<HTMLButtonElement>('[data-a="sound"]');
  const sync = () => btns.forEach((b) => b.setAttribute("aria-pressed", String(sound.enabled())));
  sync();
  btns.forEach((b) =>
    on(b, "click", () => {
      sound.set(!sound.enabled());
      sync();
    })
  );
  on(window, "cv:sound", () => {
    sound.set(!sound.enabled());
    sync();
  });
  on(window, "cv:theme-changed", () => sound.whoosh());
}

/** calm mode: no cinema, but the rail still follows and the palette still navigates */
export function wireStatic(on: On) {
  const links = qa<HTMLAnchorElement>("#cvRail a");
  const ids = links.map((a) => a.dataset.ch ?? "");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          const k = ids.indexOf(en.target.id);
          links.forEach((a, i) => a.classList.toggle("on", i === k));
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  ids.forEach((id) => {
    const el = document.getElementById(id);
    if (el) io.observe(el);
  });
  on(window, "cv:nav", (e) => document.getElementById((e as CustomEvent).detail?.id)?.scrollIntoView({ behavior: "smooth" }));
  const step = (dir: number) => {
    const k = links.findIndex((a) => a.classList.contains("on"));
    document.getElementById(ids[Math.max(0, Math.min(ids.length - 1, k + dir))])?.scrollIntoView({ behavior: "smooth" });
  };
  on(window, "cv:step", (e) => step((e as CustomEvent).detail?.dir ?? 1));
  on(window, "keydown", (ev) => {
    const e = ev as KeyboardEvent;
    if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement)?.closest?.("input, textarea, select")) return;
    const k = e.key.toLowerCase();
    if (k === "j" || k === "k") step(k === "j" ? 1 : -1);
  });
  on(window, "cv:replay", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  const top = $("cvTop");
  on(window, "scroll", () => top?.classList.toggle("solid", window.scrollY > 30), { passive: true });
  return () => io.disconnect();
}
