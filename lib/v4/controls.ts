import type Lenis from "lenis";
import { stepOf, v4, v4Chapters, v4Starts } from "@/content/v4";
import type { Story } from "./story";
import { clamp } from "./world/kit";

export type On = (t: EventTarget, type: string, fn: (e: Event) => void, opts?: AddEventListenerOptions) => void;

const SPEEDS = [1, 1.35, 0.75];

// The viewer is in charge: the denoising timeline (click or drag), autoplay, speed, keys and anchors.
export function createControls(lenis: Lenis, story: Story, cut: () => void, on: On) {
  const $ = (id: string) => document.getElementById(id)!;
  const playBtn = $("v4Play");
  const speedBtn = $("v4Speed");
  const track = $("v4Track");
  const veil = $("v4Veil");
  const title = $("v4VeilT");
  let playing = false;
  let speed = 0;
  let head = 0;
  let busy = false;
  const timers: ReturnType<typeof setTimeout>[] = [];
  const later = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms));

  function setPlaying(v: boolean) {
    if (playing === v) return;
    playing = v;
    playBtn.setAttribute("aria-pressed", String(v));
    playBtn.setAttribute("aria-label", v ? v4.ui.pause : v4.ui.play);
    if (v) head = lenis.scroll;
    else lenis.scrollTo(lenis.scroll, { immediate: true, force: true });
  }
  const snap = (y: number) => {
    lenis.scrollTo(y, { immediate: true, force: true });
    head = y;
  };
  function toggle() {
    if (busy) return;
    if (!playing && lenis.scroll >= story.end() - 4) {
      jump(0, () => setPlaying(true));
      return;
    }
    setPlaying(!playing);
  }
  /** one frame of autoplay */
  function advance(dt: number) {
    if (!playing || busy) return;
    head = Math.min(story.end(), head + story.filmSpeed(story.current()) * SPEEDS[speed] * Math.min(dt, 0.05));
    lenis.scrollTo(head, { immediate: true, force: true });
    if (head >= story.end()) setPlaying(false);
  }

  /** a neighbour is a flight; anything further is a cut behind the scan veil */
  function jump(i: number, done?: () => void) {
    if (busy) return;
    const y = story.restOf(i);
    if (Math.abs(i - story.current()) <= 1) {
      lenis.scrollTo(y, { duration: 2.4, force: true, easing: (t) => -(Math.cos(Math.PI * t) - 1) / 2, onComplete: () => done?.() });
      return;
    }
    busy = true;
    title.textContent = `t=${stepOf(v4Starts[i])}  ${v4Chapters[i].label}`;
    veil.classList.add("on");
    requestAnimationFrame(() => requestAnimationFrame(() => veil.classList.add("closed")));
    later(760, () => {
      snap(y);
      cut();
    });
    later(1250, () => veil.classList.remove("closed"));
    later(1950, () => {
      veil.classList.remove("on");
      busy = false;
      done?.();
    });
  }

  on(playBtn, "click", toggle);
  document.querySelectorAll("[data-play]").forEach((b) => on(b, "click", toggle));
  document.querySelectorAll("[data-replay]").forEach((b) =>
    on(b, "click", () => {
      setPlaying(false);
      jump(0, () => setPlaying(true));
    }),
  );
  on(speedBtn, "click", () => {
    speed = (speed + 1) % SPEEDS.length;
    speedBtn.textContent = `${SPEEDS[speed]}×`;
  });

  on(document, "click", (e) => {
    const a = (e.target as HTMLElement).closest?.('a[href^="#"]');
    if (!a) return;
    const i = v4Chapters.findIndex((c) => `#${c.id}` === a.getAttribute("href"));
    if (i < 0) return;
    e.preventDefault();
    if (drag.moved) return;
    setPlaying(false);
    jump(i, () => {
      // keyboard users continue from the chapter they chose
      if (a.classList.contains("v4-skip")) document.getElementById(v4Chapters[i].id)?.querySelector<HTMLElement>("h1, h2")?.focus?.();
    });
  });

  // scrub the sampling by dragging along the timeline
  const drag = { on: false, moved: false, x: 0 };
  const scrub = (x: number) => {
    const r = track.getBoundingClientRect();
    snap(story.yOfFrac(clamp((x - r.left) / r.width)));
  };
  on(track, "pointerdown", (ev) => {
    const e = ev as PointerEvent;
    drag.on = true;
    drag.moved = false;
    drag.x = e.clientX;
    setPlaying(false);
  });
  on(window, "pointermove", (ev) => {
    const e = ev as PointerEvent;
    if (!drag.on || busy) return;
    if (!drag.moved && Math.abs(e.clientX - drag.x) < 5) return;
    drag.moved = true;
    scrub(e.clientX);
  });
  on(window, "pointerup", (ev) => {
    const e = ev as PointerEvent;
    if (!drag.on) return;
    drag.on = false;
    if (!drag.moved && !(e.target as HTMLElement).closest("a")) scrub(e.clientX);
    later(0, () => (drag.moved = false));
  });
  on(window, "pointercancel", () => (drag.on = false));
  on(track, "dragstart", (e) => e.preventDefault());

  // the visitor takes the camera back the moment they scroll
  on(window, "wheel", () => setPlaying(false), { passive: true });
  on(
    window,
    "touchstart",
    (e) => {
      if (!(e.target as HTMLElement).closest(".v4-dock, button, a")) setPlaying(false);
    },
    { passive: true },
  );
  on(window, "keydown", (ev) => {
    const e = ev as KeyboardEvent;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const onControl = !!(e.target as HTMLElement).closest?.("a, button, input, textarea");
    const k = e.key.toLowerCase();
    if (e.key === " " && !onControl) {
      e.preventDefault();
      toggle();
    } else if (k === "j" || k === "k") {
      setPlaying(false);
      jump(clamp(story.current() + (k === "j" ? 1 : -1), 0, v4Chapters.length - 1));
    } else if (/^(arrowup|arrowdown|pageup|pagedown|home|end)$/.test(k)) setPlaying(false);
  });

  return { advance, jump, dispose: () => timers.forEach(clearTimeout) };
}
