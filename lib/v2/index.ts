import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { pauseOffscreen } from "../offscreen";
import { createAutoplay } from "./autoplay";
import { wireChrome, wireCursor, wireLive, wireStatic } from "./chrome";
import { makeEngine } from "./engine";
import { playIntro } from "./intro";
import { createNav } from "./nav";
import { layWires } from "./wires";
import type { Ctx, On, Scene } from "./types";
import { opening } from "./scenes/opening";
import { principle } from "./scenes/principle";
import { pipeline } from "./scenes/pipeline";
import { layers } from "./scenes/layers";
import { xray } from "./scenes/xray";
import { flagship } from "./scenes/flagship";
import { standards } from "./scenes/standards";
import { releases } from "./scenes/releases";
import { modules } from "./scenes/modules";
import { deploy } from "./scenes/deploy";

// DOM order: pins must be created top to bottom so every pin-spacer is measured in place
const SCENES = [opening, principle, pipeline, layers, xray, flagship, standards, releases, modules, deploy];

/**
 * v2 motion layer entry. Loaded after hydration by V2MotionBoot; returns a disposer (React StrictMode).
 * The page reads fully without it: every scene's static markup is its final state.
 */
export function boot(): () => void {
  let disposed = false;
  let stop: (() => void) | null = null;
  const fonts = document.fonts?.ready ?? Promise.resolve();
  // the headlines are measured and split, so wait for the variable fonts (but never for long)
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
  const root = document.getElementById("v2");
  if (!root) return () => {};
  const offs: Array<() => void> = [];
  const on: On = (t, type, fn, opts) => {
    t.addEventListener(type, fn, opts);
    offs.push(() => t.removeEventListener(type, fn, opts));
  };

  // the patch-bay wires have no geometry in the markup: lay them in every mode
  offs.push(layWires());

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    html.classList.add("v2-booted", "v2-intro-off");
    offs.push(wireStatic());
    return () => {
      offs.reverse().forEach((f) => f());
      html.classList.remove("v2-booted");
    };
  }

  gsap.registerPlugin(ScrollTrigger, SplitText);
  html.classList.add("v2-booted", "v2-on");
  window.scrollTo(0, 0);
  offs.push(pauseOffscreen(root, "(max-width: 900px)", "v2-off"));

  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 });
  lenis.on("scroll", ScrollTrigger.update);
  const raf = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  offs.push(() => {
    gsap.ticker.remove(raf);
    lenis.destroy();
  });

  const engine = makeEngine(lenis);
  const nav = createNav(engine, on);
  offs.push(() => nav.dispose());
  const auto = createAutoplay(engine, nav, on);
  offs.push(() => auto.stop());
  offs.push(wireChrome(engine));
  offs.push(wireLive());
  offs.push(wireCursor(on));

  const mm = gsap.matchMedia();
  mm.add({ desktop: "(min-width: 901px)", mobile: "(max-width: 900px)", tall: "(min-height: 721px)" }, (c) => {
    const { desktop, tall } = c.conditions as { desktop: boolean; tall: boolean };
    const ctx: Ctx = { root, desktop, tall, K: desktop ? 1 : 0.75, engine };
    const scenes: Scene[] = [];
    SCENES.forEach((make) => {
      try {
        scenes.push(make(ctx));
      } catch (err) {
        // one broken scene must never take the page down
        console.error("[v2] scene failed", make.name, err);
      }
    });
    ScrollTrigger.refresh();
    auto.setBeats(scenes.flatMap((s) => s.beats));
    nav.setChapters(Object.assign({}, ...scenes.map((s) => s.chapters ?? {})));
    return () => scenes.forEach((s) => s.dispose?.());
  });
  offs.push(() => mm.revert());

  on(window, "load", () => ScrollTrigger.refresh());
  // late font swaps change headline widths: re-measure once they settle
  document.fonts?.ready.then(() => ScrollTrigger.refresh());

  const intro = playIntro(lenis, () => auto.startSoon(1600));
  offs.push(() => {
    intro.kill();
  });

  return () => {
    offs.reverse().forEach((f) => f());
    html.classList.remove("v2-booted", "v2-on");
  };
}
