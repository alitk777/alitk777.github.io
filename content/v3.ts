// v3 "Prime": chapter order and the few framing lines that belong to this version only.
// Every claim still comes from content/profile.ts. Nothing here adds a fact, a number or a client.
import { profile } from "@/content/profile";

export type V3Chapter = { id: string; label: string };

/** film order. `label` is the name on the reel and in the chapter scrubber */
export const v3Chapters: V3Chapter[] = [
  { id: "overture", label: "Overture" },
  { id: "portrait", label: "Portrait" },
  { id: "line", label: "The line" },
  { id: "reel", label: "Lifecycle" },
  { id: "lens", label: "Architecture" },
  { id: "strata", label: "Full stack" },
  { id: "feature", label: "Now" },
  { id: "direction", label: "Leadership" },
  { id: "frames", label: "Career" },
  { id: "kit", label: "Toolkit" },
  { id: "credits", label: "Credits" },
];

export const v3Id = (id: string) => `v3-${id}`;
export const v3No = (id: string) => String(v3Chapters.findIndex((c) => c.id === id) + 1).padStart(2, "0");

export const fullName = `${profile.name.first} ${profile.name.last}`;

/** framing only — not claims */
export const v3Copy = {
  overture: { mark: "Prime", cue: "Scroll the reel" },
  frames: { title: "Shipped, one release at a time." },
  kit: { title: "What I build with." },
};
