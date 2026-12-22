import { v2Chapters } from "@/content/v2";
import { $, qa } from "./dom";
import type { Nav } from "./nav";
import type { Beat, Engine, On } from "./types";

const T = {
  paused: "paused",
  pausedScroll: "paused · you took the wheel",
  end: "build complete · press run to replay",
  top: "rebuilding from the top",
};

const label = (id: string) => {
  const i = v2Chapters.findIndex((x) => x.id === id);
  return i >= 0 ? `[${String(i).padStart(2, "0")}] ${v2Chapters[i].stage}` : "";
};

/** "run" mode: travels beat to beat and rests as long as each beat needs; the visitor's own input pauses it */
export function createAutoplay(engine: Engine, nav: Nav, on: On) {
  const ply = $("v2Run")!;
  const btn = $("v2RunB")!;
  const status = $("v2RunSt")!;
  const P = { on: false, spd: 1, tok: 0, timer: 0 as unknown as ReturnType<typeof setTimeout> };
  let beats: Beat[] = [];
  let userMoved = false;
  let closeT: ReturnType<typeof setTimeout> | undefined;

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
    P.timer = setTimeout(() => {
      if (tok !== P.tok || !P.on) return;
      if (i + 1 < beats.length) travel(i + 1);
      else finish();
    }, (beats[i].w * 1000) / P.spd);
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
  function pause(msg: string = T.paused) {
    if (!P.on) return;
    P.on = false;
    cancel();
    engine.halt();
    setSt("pause", msg);
  }
  function finish() {
    P.on = false;
    P.tok++;
    setSt("end", T.end);
  }
  function restart() {
    if (nav.veilOn()) return;
    cancel();
    P.on = true;
    ply.classList.remove("hint");
    setSt("play", T.top);
    nav.navTo(v2Chapters[0].id, () => {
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
      qa(".v2-runc-spd button", ply).forEach((x) => {
        x.classList.toggle("on", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
    }
    clearTimeout(closeT);
    if (P.on) closeT = setTimeout(() => setOpen(false), 1800);
  });
  on(document, "click", (e) => {
    if (!ply.contains(e.target as Node)) setOpen(false);
  });
  const cue = $("v2CueRun");
  if (cue) on(cue, "click", () => play());
  const replay = $("v2DepReplay");
  if (replay) on(replay, "click", () => restart());

  // the visitor takes over the moment they scroll themselves
  const userStop = (e: Event) => {
    userMoved = true;
    if (!P.on || nav.veilOn()) return;
    const t = e.target as HTMLElement | null;
    if (t?.closest?.("a, button, #v2Run")) return;
    pause(T.pausedScroll);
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
      if (P.on) pause();
    }
  });

  // chapter anchors anywhere on the page travel instead of jumping
  on(document, "click", (ev) => {
    const a = (ev.target as HTMLElement).closest?.('a[href^="#v2-"]') as HTMLAnchorElement | null;
    if (!a) return;
    const id = a.getAttribute("href")!.slice(4);
    if (!v2Chapters.some((c) => c.id === id)) return;
    ev.preventDefault();
    if (nav.veilOn()) return;
    const resume = P.on;
    if (resume) cancel();
    nav.navTo(id, resume ? () => P.on && run() : undefined);
  });
  // J / K step one stage at a time
  function step(dir: number) {
    const to = v2Chapters[Math.max(0, Math.min(v2Chapters.length - 1, nav.current() + dir))];
    if (!to || nav.veilOn()) return;
    if (P.on) pause();
    nav.navTo(to.id);
  }

  return {
    setBeats(b: Beat[]) {
      beats = b.slice().sort((x, y) => x.y() - y.y());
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
