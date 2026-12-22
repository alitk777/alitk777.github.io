import type Lenis from "lenis";

/** A place where autoplay rests: y = scroll position, w = dwell (s), r = travel speed (s per screen). */
export type Beat = { y: () => number; w: number; r: number; ch: string };

export type Engine = {
  lenis: Lenis;
  nowY(): number;
  glide(y: number, dur: number, done?: () => void): void;
  /** instant jump; every scrub catches up at once so skipped scenes never replay behind the veil */
  snap(y: number): void;
  halt(): void;
};

export type Ctx = {
  root: HTMLElement;
  desktop: boolean;
  /** viewport is at least 720px tall */
  tall: boolean;
  /** shortens pin lengths on small screens */
  K: number;
  engine: Engine;
};

export type Scene = {
  beats: Beat[];
  /** where the rail / veil lands for a chapter, when it differs from the section's top */
  chapters?: Record<string, () => number>;
  dispose?: () => void;
};

export type On = (t: EventTarget, type: string, fn: EventListener, opts?: AddEventListenerOptions) => void;
