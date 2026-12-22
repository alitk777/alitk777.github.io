// v2 "The Build": chapter order and the few framing lines that belong to this version only.
// Every claim still comes from content/profile.ts; this file only adds structure, short chapter titles
// and build-pipeline vocabulary (stage names, statuses). No new facts, numbers or clients.
import { profile } from "@/content/profile";

export type V2Chapter = { id: string; stage: string; label: string };

/** pipeline order; `stage` is the build-step name shown on the bottom pipeline, `label` the human name */
export const v2Chapters: V2Chapter[] = [
  { id: "boot", stage: "init", label: "Intro" },
  { id: "whoami", stage: "whoami", label: "Who I am" },
  { id: "principle", stage: "principle", label: "Principle" },
  { id: "pipeline", stage: "lifecycle", label: "Lifecycle" },
  { id: "layers", stage: "architecture", label: "Architecture" },
  { id: "xray", stage: "full-stack", label: "Full stack" },
  { id: "flagship", stage: "core-insurance", label: "Core Insurance" },
  { id: "standards", stage: "leadership", label: "Leadership" },
  { id: "releases", stage: "releases", label: "Career" },
  { id: "modules", stage: "modules", label: "Toolkit" },
  { id: "deploy", stage: "deploy", label: "Contact" },
];

export const v2Id = (id: string) => `v2-${id}`;
export const v2No = (id: string) => String(v2Chapters.findIndex((c) => c.id === id)).padStart(2, "0");
export const v2Stage = (id: string) => v2Chapters.find((c) => c.id === id)?.stage ?? id;

export const fullName = `${profile.name.first} ${profile.name.last}`;

/** framing lines that only v2 needs (chapter titles and UI vocabulary, not claims) */
export const v2Copy = {
  boot: {
    kicker: "v2 · the build",
    cue: "Scroll, or press run",
  },
  releases: {
    kicker: "Career",
    headline: "Shipped one release at a time.",
    board: "Release board · newest first",
  },
  modules: {
    kicker: "Toolkit",
    headline: "The modules I build with, wired together.",
  },
  deploy: {
    status: "alireza.tavakoli",
  },
};

/** the modules graph: which skill groups wire into which (craft sits in the middle and feeds everything) */
/**
 * Patch-bay wires between skill modules (ids = `profile.skills[].id`, also the CSS grid areas in
 * styles/v2/scenes/modules.css). Only neighbours are wired, so a wire always runs through a gap.
 * Architecture is the hub in the middle.
 */
export const v2Wires: Array<[string, string]> = [
  ["arch", "front"],
  ["arch", "ui"],
  ["arch", "lang"],
  ["arch", "back"],
  ["arch", "tool"],
  ["front", "ui"],
  ["lang", "front"],
  ["back", "ui"],
  ["lang", "rt"],
  ["lang", "data"],
  ["back", "ops"],
  ["back", "lead"],
];

/** every skill group as a module, in profile order */
export const v2Modules = profile.skills;

/** the release board: every role, newest first (the degree sits under the board as the base image) */
export type V2Release = {
  id: string;
  when: string;
  title: string;
  org: string;
  where: string;
  status: "live" | "shipped" | "base";
  headline: string;
  points: string[];
  stack: string[];
};
export const v2Releases: V2Release[] = [
  ...profile.experience.map((r) => ({
    id: r.id,
    when: `${r.start} – ${r.end}`,
    title: r.title,
    org: r.company,
    where: `${r.place} · ${r.mode}`,
    status: (r.end === "Present" ? "live" : "shipped") as V2Release["status"],
    headline: r.headline,
    points: r.points,
    stack: r.stack ?? [],
  })),
];
