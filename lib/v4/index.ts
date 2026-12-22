import Lenis from "lenis";
import { createStory } from "./story";
import { createControls, type On } from "./controls";
import { createStage, type Stage } from "./world/stage";
import { smooth } from "./world/kit";

const MIN_LOADER = 1500;

/** boots the film; returns a disposer (React StrictMode mounts twice) */
export function boot(): () => void {
  const html = document.documentElement;
  if (!html.classList.contains("v4-film")) return () => {};
  let disposed = false;
  let stage: Stage | null = null;
  const offs: Array<() => void> = [];
  const on: On = (t, type, fn, opts) => {
    t.addEventListener(type, fn, opts);
    offs.push(() => t.removeEventListener(type, fn, opts));
  };
  const dispose = () => {
    disposed = true;
    offs.reverse().forEach((f) => f());
    offs.length = 0;
    stage?.dispose();
    stage = null;
    html.classList.remove("v4-booted");
  };
  const still = (why: unknown) => {
    console.warn("[v4] showing the still version", why);
    dispose();
    html.classList.replace("v4-film", "v4-still");
  };

  const started = performance.now();
  const pct = document.getElementById("v4Pct");
  const loader = document.getElementById("v4Loader");
  const progress = (k: number) => {
    loader?.style.setProperty("--load", k.toFixed(3));
    if (pct) pct.textContent = `${Math.round(k * 100)}%`;
  };

  (async () => {
    const canvas = document.getElementById("v4Canvas") as HTMLCanvasElement | null;
    if (!canvas) return;
    progress(0.04);
    const made = await createStage(canvas, (k) => !disposed && progress(k));
    // too slow and the page already fell back to the still version: stay there
    if (disposed || !html.classList.contains("v4-film")) return made.dispose();
    stage = made;

    window.scrollTo(0, 0);
    const lenis = new Lenis({ lerp: 0.075, smoothWheel: true, wheelMultiplier: 0.85 });
    offs.push(() => lenis.destroy());
    const story = createStory();
    story.measure();
    const controls = createControls(lenis, story, () => stage?.cut(), on);
    offs.push(controls.dispose);

    let raf = 0;
    let last = performance.now();
    let clock = 0;
    let revealed = 0;
    // phones: once the film holds still (after the reveal), the world only breathes, so it is drawn
    // every other frame with the time it owes; any scroll or autoplay step brings back every frame
    const phone = matchMedia("(max-width: 860px)");
    let idle = 0;
    let owed = 0;
    let skip = false;
    let lastY = -1;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.1);
      const raw = (now - last) / 1000;
      last = now;
      clock += dt;
      controls.advance(dt);
      lenis.raf(now);
      const y = lenis.scroll;
      const shot = story.read(y);
      story.paint(shot, y, clock);
      if (phone.matches) {
        idle = Math.abs(y - lastY) < 0.05 ? idle + dt : 0;
        lastY = y;
        owed += dt;
        const settled = revealed > 0 && clock - revealed > 3.4 && idle > 0.6;
        skip = settled && !skip;
        if (skip) return;
        stage!.render(shot, clock, Math.min(owed, 0.1), revealed ? smooth(0, 3.2, clock - revealed) : 0);
        owed = 0;
        if (revealed && clock - revealed > 2 && !settled) stage!.govern(raw);
        return;
      }
      stage!.render(shot, clock, dt, revealed ? smooth(0, 3.2, clock - revealed) : 0);
      if (revealed && clock - revealed > 2) stage!.govern(raw);
    };
    stage.render(story.read(0), 0, 0.016, 0);
    progress(1);
    await new Promise((r) => setTimeout(r, Math.max(250, MIN_LOADER - (performance.now() - started))));
    if (disposed || !html.classList.contains("v4-film")) return;
    raf = requestAnimationFrame((t) => {
      last = t;
      html.classList.add("v4-booted");
      revealed = 0.001;
      frame(t);
    });
    offs.push(() => cancelAnimationFrame(raf));

    const resize = () => {
      stage?.resize();
      story.measure();
    };
    on(window, "resize", resize);
    const watch = new ResizeObserver(() => story.measure());
    watch.observe(document.getElementById("v4")!);
    offs.push(() => watch.disconnect());
    on(window, "pointermove", (ev) => {
      const e = ev as PointerEvent;
      if (e.pointerType === "mouse") stage?.pointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1, clock);
    });
    on(document, "visibilitychange", () => {
      last = performance.now();
    });
    on(canvas, "webglcontextlost", (e) => {
      e.preventDefault();
      still("webgl context lost");
    });

    // a link to a chapter (#pass) opens on that chapter
    const hash = location.hash.slice(1);
    const target = hash ? document.getElementById(hash) : null;
    if (target?.classList.contains("v4-shot")) {
      const i = Array.from(document.querySelectorAll(".v4-shot")).indexOf(target);
      lenis.scrollTo(story.restOf(i), { immediate: true, force: true });
      stage.cut();
    }
  })().catch(still);

  return dispose;
}
