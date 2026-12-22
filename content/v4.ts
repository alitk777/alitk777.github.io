// v4 "Noise to signal": chapter order, colour script and the few framing lines that belong to this version only.
// Every claim still comes from content/profile.ts. Nothing here adds a fact, a number or a client.
import { profile } from "@/content/profile";

export type V4Id = "noise" | "core" | "creed" | "cycle" | "layers" | "stack" | "platform" | "lead" | "pass" | "embed" | "signal";
/** the four flows of the profile (`c` in content/profile.ts); each keeps one colour everywhere */
export type V4Flow = "core" | "ui" | "svc" | "data";

export type V4Chapter = {
  id: V4Id;
  label: string;
  kicker: string;
  /** scroll length of the chapter, in viewport heights */
  span: number;
  /** headline, one entry per line */
  head: string[];
  /** sky top, horizon, caption shade (rgb) */
  mood: [number, number, string];
  flow: V4Flow;
};

/** wraps a sentence into balanced lines of about `max` characters (never in the middle of a word) */
export function lines(text: string, max = 18): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const n = Math.max(1, Math.round(text.length / max));
  const width = text.length / n;
  const out: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (cur && (next.length > width + 3 || /[.!?]$/.test(cur))) {
      out.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) out.push(cur);
  return out;
}

const NUM = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
/** the career as a forward pass: the first role is the input layer, today is the output */
export const v4Roles = [...profile.experience].reverse();

const c = (id: V4Id, label: string, kicker: string, span: number, head: string[], mood: V4Chapter["mood"], flow: V4Flow): V4Chapter => ({
  id,
  label,
  kicker,
  span,
  head,
  mood,
  flow,
});

export const v4Chapters: V4Chapter[] = [
  c("noise", "Noise", "Sample 1 of 1", 2.2, [profile.name.first, profile.name.last], [0x03040a, 0x0b0e1e, "4, 5, 12"], "core"),
  c("core", "Who I am", profile.signal.kicker, 3, lines(profile.signal.headline), [0x05061a, 0x1b1446, "6, 7, 20"], "core"),
  c("creed", "Principle", profile.creed.kicker, 3, lines(profile.creed.line, 26), [0x04060f, 0x131a3c, "5, 7, 18"], "ui"),
  c("cycle", "Lifecycle", profile.lifecycle.kicker, 3.4, lines(profile.lifecycle.headline), [0x03101a, 0x0b3444, "3, 13, 20"], "ui"),
  c("layers", "Architecture", profile.blueprint.kicker, 3, lines(profile.blueprint.headline), [0x080616, 0x271a54, "8, 6, 22"], "core"),
  c("stack", "Full stack", profile.depth.kicker, 3.2, lines(profile.depth.headline, 22), [0x03100c, 0x0b3a2b, "3, 15, 12"], "svc"),
  c("platform", "Core Insurance", profile.flagship.kicker, 3.4, lines(profile.flagship.headline, 20), [0x030f1a, 0x0d3352, "3, 12, 22"], "ui"),
  c("lead", "Leadership", profile.lead.kicker, 3, lines(profile.lead.headline, 20), [0x0a0618, 0x2c1b50, "9, 6, 22"], "core"),
  c(
    "pass",
    "Career",
    "Career · forward pass",
    3.8,
    [`${NUM[v4Roles.length] ?? v4Roles.length} roles.`, "One forward pass."],
    [0x110b04, 0x3c2a0f, "16, 11, 4"],
    "data",
  ),
  c("embed", "Toolkit", "Toolkit · embedding space", 3.2, ["Every tool,", "mapped by meaning."], [0x04070f, 0x16203e, "4, 7, 16"], "svc"),
  c("signal", "Contact", profile.finale.kicker, 2.6, lines(profile.finale.headline, 20), [0x04050d, 0x1a1636, "5, 5, 14"], "core"),
];

export const v4Id = (id: V4Id) => v4Chapters.findIndex((ch) => ch.id === id);
export const fullName = `${profile.name.first} ${profile.name.last}`;

const TOTAL = v4Chapters.reduce((s, ch) => s + ch.span, 0);
/** where each chapter starts on the denoising timeline, 0..1 (by scroll length) */
export const v4Starts = v4Chapters.reduce<number[]>((acc, ch, i) => [...acc, i === 0 ? 0 : acc[i - 1] + v4Chapters[i - 1].span / TOTAL], []);
/** diffusion step shown in the HUD: 1000 is pure noise, 0 is the signal */
export const stepOf = (f: number) => String(Math.max(0, Math.min(1000, Math.round(1000 * (1 - f))))).padStart(4, "0");

/** framing only — not claims */
export const v4 = {
  title: "Noise to signal",
  intro: "Scroll, and the noise resolves into a system: one sampling pass, eleven steps.",
  cue: "Scroll to denoise",
  play: "Autoplay",
  loader: "Sampling the latent space",
  versions: [
    { href: "/", label: "v1 Classic" },
    { href: "/v2", label: "v2 The Build" },
    { href: "/v3", label: "v3 Prime" },
  ],
  educationLine: `${profile.education.degree}, ${profile.education.school} (${profile.education.alias})`,
  outputLabel: "Output",
  ui: {
    play: "Play",
    pause: "Pause",
    speed: "Speed",
    timeline: "Denoising timeline",
    skip: "Skip to content",
    replay: "Sample again",
    tools: (n: number) => `${n} tools`,
  },
};
