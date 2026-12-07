import type Lenis from "lenis";
import type { Sound } from "./sound";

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
  tall: boolean;
  /** shortens pin lengths on small screens */
  K: number;
  sound: Sound;
  engine: Engine;
};

export type Scene = {
  beats: Beat[];
  chapters?: Record<string, () => number>;
  dispose?: () => void;
};
