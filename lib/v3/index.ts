import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { paintChapter, wireAnchors, wirePointer, type On } from "./chrome";
import { createParallax } from "./parallax";
import { mountScenes } from "./scenes";

/**
 * /v3 "Prime" motion layer. Loaded after hydration; returns a disposer.
 * Lenis softens the scroll. ScrollTrigger films two shots. A single frame loop
 * drives depth layers, so every move plays again when the page is scrolled back up.
 */
export function boot(): () => void {
  const html = document.documentElement;
  const root = document.getElementById("v3");
  if (!root) return () => {};

  const offs: Array<() => void> = [];
  const on: On = (t, type, fn, opts) => {
    t.addEventListener(type, fn, opts);
    offs.push(() => t.removeEventListener(type, fn, opts));
  };
  const dispose = () => {
    offs.reverse().forEach((fn) => fn());
    offs.length = 0;
    html.classList.remove("v3-on");
    html.style.removeProperty("--v3-vel");
    html.style.removeProperty("--v3-depth");
  };

  paintChapter();

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    html.classList.remove("v3-js");
    on(window, "scroll", () => paintChapter(), { passive: true });
    return dispose;
  }

  gsap.registerPlugin(ScrollTrigger);
  if (window.scrollY < 4 && !location.hash) window.scrollTo(0, 0);

  const lenis = new Lenis({ lerp: 0.075, smoothWheel: true, wheelMultiplier: 0.8, touchMultiplier: 1.08 });
  lenis.on("scroll", ScrollTrigger.update);
  const px = createParallax(root);
  const bar = document.getElementById("v3Bar");
  const tc = document.getElementById("v3Tc");
  let max = 1;
  let vel = 0;
  let prev = lenis.scroll;
  let lastTime = 0;

  const tick = (time: number) => {
    lenis.raf(time * 1000);
    const dt = lastTime ? Math.min(48, (time - lastTime) * 1000) : 16;
    lastTime = time;
    const y = lenis.scroll;
    paintChapter();
    const aim = Math.max(-1, Math.min(1, (y - prev) / 16));
    prev = y;
    vel += (aim - vel) * (1 - Math.exp(-dt / 140));
    if (Math.abs(vel) < 0.0008) vel = 0;
    const depth = Math.max(0, Math.min(1, y / max));
    html.style.setProperty("--v3-vel", vel.toFixed(4));
    html.style.setProperty("--v3-depth", depth.toFixed(4));
    px.update(y, dt, dt > 180);
    if (bar) bar.style.transform = `scaleX(${Math.min(1, y / max).toFixed(4)})`;
    if (tc) {
      const seconds = Math.round(depth * 154);
      tc.textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    }
  };

  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  offs.push(() => {
    gsap.ticker.remove(tick);
    lenis.destroy();
    px.destroy();
    if (bar) bar.style.transform = "";
  });

  const mm = gsap.matchMedia();
  mm.add({ desktop: "(min-width: 900px)", mobile: "(max-width: 899px)" }, (context) => {
    return mountScenes(Boolean(context.conditions?.desktop));
  });
  offs.push(() => mm.revert());

  wireAnchors(lenis, on);
  offs.push(wirePointer(on));

  const sync = () => {
    max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    px.refresh(lenis.scroll);
  };
  let frame = 0;
  const remeasure = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      ScrollTrigger.refresh();
    });
  };
  const onRefresh = () => sync();
  ScrollTrigger.addEventListener("refresh", onRefresh);
  offs.push(() => ScrollTrigger.removeEventListener("refresh", onRefresh));

  const ro = new ResizeObserver(remeasure);
  ro.observe(document.body);
  offs.push(() => {
    ro.disconnect();
    cancelAnimationFrame(frame);
  });
  on(px.wide, "change", remeasure);
  on(window, "load", remeasure);
  document.fonts?.ready.then(remeasure).catch(() => {});

  sync();
  const hash = location.hash;
  const hashed = hash ? document.querySelector<HTMLElement>(hash) : null;
  if (hashed) lenis.scrollTo(hashed, { immediate: true, force: true });

  requestAnimationFrame(() => html.classList.add("v3-on"));

  return dispose;
}
