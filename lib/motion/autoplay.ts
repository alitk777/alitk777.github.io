import { chapters } from "@/content/chapters";
import { $, qa } from "./dom";
import type { Nav } from "./nav";
import type { Beat, Engine } from "./types";

type On = (t: EventTarget, type: string, fn: EventListener, opts?: AddEventListenerOptions) => void;

/** travels beat to beat and rests as long as each beat needs; any input from the visitor pauses it */
export function createAutoplay(engine: Engine, nav: Nav, on: On) {
  const ply = $("cvPly")!;
  const btn = $("cvPlyB")!;
  const status = $("cvPlySt")!;
  const P = { on: false, spd: 1, tok: 0, timer: 0 as unknown as ReturnType<typeof setTimeout> };
  let beats: Beat[] = [];
  let userMoved = false;
  let closeT: ReturnType<typeof setTimeout> | undefined;

  const label = (id: string) => chapters.find((c) => c.id === id)?.label ?? "";
  const setSt = (s: string, msg = "") => {
    ply.dataset.st = s;
    status.textContent = msg;
  };

  function cancel() {
    P.tok++;
    clearTimeout(P.timer);
  }
  function travel(i: number) {
    const tok = P.tok;
    const b = beats[i];
    const y = b.y();
    const d = Math.abs(y - engine.nowY()) / window.innerHeight;
    setSt("play", label(b.ch));
    if (d < 0.01) return dwell(i);
    engine.glide(y, Math.min(10, Math.max(0.9, d * b.r)) / P.spd, () => {
      if (tok === P.tok && P.on) dwell(i);
    });
  }
  function dwell(i: number) {
    const tok = P.tok;
    const b = beats[i];
    P.timer = setTimeout(() => {
      if (tok !== P.tok || !P.on) return;
      if (i + 1 < beats.length) travel(i + 1);
      else finish();
    }, (b.w * 1000) / P.spd);
  }
  function run() {
    const y = engine.nowY();
    let i = 0;
    while (i < beats.length && beats[i].y() < y - 8) i++;
    if (i >= beats.length) return finish();
    travel(i);
  }
  function play() {
    if (!beats.length || nav.veilOn()) return;
    P.on = true;
    ply.classList.remove("hint");
    run();
  }
  function pause(msg = "Paused") {
    if (!P.on) return;
    P.on = false;
    cancel();
    engine.halt();
    setSt("pause", msg);
  }
  function finish() {
    P.on = false;
    P.tok++;
    setSt("end", "The end. Replay?");
  }
  function restart() {
    if (nav.veilOn()) return;
    cancel();
    P.on = true;
    ply.classList.remove("hint");
    setSt("play", "From the top");
    nav.navTo("prologue", () => {
      if (P.on) run();
    });
  }
  function toggle() {
    if (P.on) pause();
    else if (ply.dataset.st === "end") restart();
    else play();
  }

  const setOpen = (o: boolean) => {
    ply.classList.toggle("open", o);
    btn.setAttribute("aria-expanded", String(o));
  };
  on(btn, "click", () => setOpen(!ply.classList.contains("open")));
  on(ply, "click", (e) => {
    const b = (e.target as HTMLElement).closest("button");
    if (!b || b === btn) return;
    const a = b.dataset.a;
    const s = b.dataset.s;
    if (a === "toggle") toggle();
    else if (a === "restart") restart();
    if (s) {
      P.spd = +s;
      qa(".cv-ply-spd button", ply).forEach((x) => x.classList.toggle("on", x === b));
    }
    clearTimeout(closeT);
    if (P.on) closeT = setTimeout(() => setOpen(false), 1600);
  });
  on(document, "click", (e) => {
    if (!ply.contains(e.target as Node)) setOpen(false);
  });
  const cue = $("cvCuePlay");
  if (cue) on(cue, "click", () => play());

  // the visitor takes over the moment they scroll themselves
  const userStop = (e: Event) => {
    userMoved = true;
    if (!P.on || nav.veilOn()) return;
    const t = e.target as HTMLElement | null;
    if (t?.closest?.("a, button, input, #cvPly, .cv-pal")) return;
    pause("Paused by your scroll");
  };
  on(window, "wheel", userStop, { passive: true });
  on(window, "touchstart", userStop, { passive: true });
  on(window, "keydown", (ev) => {
    const e = ev as KeyboardEvent;
    const tag = ((e.target as HTMLElement)?.tagName ?? "").toLowerCase();
    if (/input|textarea|select/.test(tag)) return;
    if (e.key === " " && tag !== "button" && tag !== "a") {
      e.preventDefault();
      userMoved = true;
      toggle();
      return;
    }
    if (e.key === "Escape") setOpen(false);
    const k = e.metaKey || e.ctrlKey || e.altKey ? "" : e.key.toLowerCase();
    if (k === "j" || k === "k") {
      userMoved = true;
      step(k === "j" ? 1 : -1);
      return;
    }
    if (/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End)$/.test(e.key)) {
      userMoved = true;
      if (P.on) pause("Paused by keyboard");
    }
  });

  on(window, "cv:play", () => play());
  on(window, "cv:replay", () => restart());
  on(window, "cv:pause", (e) => pause((e as CustomEvent).detail?.reason));

  // anchors anywhere on the page travel instead of jumping
  on(document, "click", (ev) => {
    const a = (ev.target as HTMLElement).closest?.('a[href^="#"]') as HTMLAnchorElement | null;
    if (!a) return;
    ev.preventDefault();
    if (nav.veilOn()) return;
    const resume = P.on;
    if (resume) cancel();
    nav.navTo(a.getAttribute("href")!.slice(1), resume ? () => P.on && run() : undefined);
  });
  // J / K (and the palette) step one chapter at a time, like flipping pages
  function step(dir: number) {
    const to = chapters[Math.max(0, Math.min(chapters.length - 1, nav.current() + dir))];
    if (!to || nav.veilOn()) return;
    if (P.on) pause("Paused");
    nav.navTo(to.id);
  }
  on(window, "cv:step", (e) => step((e as CustomEvent).detail?.dir ?? 1));

  on(window, "cv:nav", (e) => {
    const id = (e as CustomEvent).detail?.id;
    if (id && !nav.veilOn()) {
      if (P.on) pause("Paused");
      nav.navTo(id);
    }
  });

  return {
    setBeats(b: Beat[]) {
      beats = b;
    },
    startSoon(ms: number) {
      setTimeout(() => {
        if (!userMoved && engine.nowY() < 10) play();
        else ply.classList.add("hint");
      }, ms);
    },
    stop() {
      P.on = false;
      cancel();
    },
  };
}
