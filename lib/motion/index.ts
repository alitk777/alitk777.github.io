import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { TextPlugin } from "gsap/TextPlugin";
import Lenis from "lenis";
import { pauseOffscreen } from "../offscreen";
import { createAutoplay } from "./autoplay";
import { wireChrome, wireSound, wireStatic } from "./chrome";
import { makeEngine } from "./engine";
import { playIntro } from "./intro";
import { createNav } from "./nav";
import { createSound } from "./sound";
import type { Ctx, Scene } from "./types";
import { stage } from "./scenes/stage";
import { creed } from "./scenes/creed";
import { lifecycle } from "./scenes/lifecycle";
import { blueprint } from "./scenes/blueprint";
import { depth } from "./scenes/depth";
import { flagship } from "./scenes/flagship";
import { lead } from "./scenes/lead";
import { path } from "./scenes/path";
import { toolkit } from "./scenes/toolkit";
import { finale } from "./scenes/finale";

const SCENES = [stage, creed, lifecycle, blueprint, depth, flagship, lead, path, toolkit, finale];

/** boots after fonts are ready (the typewriter measures glyphs); returns a disposer for React StrictMode */
export function boot(): () => void {
  let disposed = false;
  let stop: (() => void) | null = null;
  const fonts = document.fonts?.ready ?? Promise.resolve();
  Promise.race([fonts, new Promise((r) => setTimeout(r, 1800))]).then(() => {
    if (!disposed) stop = start();
  });
  return () => {
    disposed = true;
    stop?.();
  };
}

function start(): () => void {
  const html = document.documentElement;
  const root = document.getElementById("cv");
  if (!root) return () => {};
  const offs: Array<() => void> = [];
  const on = (t: EventTarget, type: string, fn: EventListener, opts?: AddEventListenerOptions) => {
    t.addEventListener(type, fn, opts);
    offs.push(() => t.removeEventListener(type, fn, opts));
  };
  const sound = createSound();
  offs.push(() => sound.dispose());
  wireSound(sound, on);

  const reduce = html.classList.contains("cv-calm") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    html.classList.add("cv-booted", "cv-intro-off");
    offs.push(wireStatic(on));
    return () => offs.reverse().forEach((f) => f());
  }

  gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, TextPlugin);
  root.classList.add("cine");
  html.classList.add("cv-booted", "cv-cine");
  window.scrollTo(0, 0);
  offs.push(pauseOffscreen(root, "(max-width: 900px)", "cv-off"));

  const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
  lenis.on("scroll", ScrollTrigger.update);
  const raf = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  offs.push(() => {
    gsap.ticker.remove(raf);
    lenis.destroy();
  });

  const engine = makeEngine(lenis);
  const nav = createNav(engine, sound, on);
  offs.push(() => nav.dispose());
  const auto = createAutoplay(engine, nav, on);
  offs.push(() => auto.stop());
  offs.push(wireChrome(engine, on));

  const mm = gsap.matchMedia();
  mm.add({ desktop: "(min-width: 901px)", mobile: "(max-width: 900px)", tall: "(min-height: 721px)" }, (c) => {
    const { desktop, tall } = c.conditions as { desktop: boolean; tall: boolean };
    const ctx: Ctx = { root, desktop, tall, K: desktop ? 1 : 0.72, sound, engine };
    const scenes: Scene[] = [];
    SCENES.forEach((make) => {
      try {
        scenes.push(make(ctx));
      } catch (err) {
        // one broken scene must never take the page down
        console.error("[cv] scene failed", make.name, err);
      }
    });
    auto.setBeats(scenes.flatMap((s) => s.beats));
    ScrollTrigger.refresh();
    nav.setChapters(Object.assign({}, ...scenes.map((s) => s.chapters ?? {})));
    return () => scenes.forEach((s) => s.dispose?.());
  });
  offs.push(() => mm.revert());

  // late layout shifts (images, fonts) → one refresh
  const onLoad = () => ScrollTrigger.refresh();
  on(window, "load", onLoad);

  const intro = playIntro(lenis, () => auto.startSoon(1400));
  offs.push(() => intro.kill());

  return () => {
    offs.reverse().forEach((f) => f());
    root.classList.remove("cine");
    html.classList.remove("cv-booted", "cv-cine");
  };
}
