// Chapter order = story order. The rail, the veil titles, the command palette and autoplay all read this list.
export const chapters = [
  { id: "prologue", label: "Prologue" },
  { id: "signal", label: "Who I am" },
  { id: "creed", label: "Principle" },
  { id: "lifecycle", label: "Lifecycle" },
  { id: "blueprint", label: "Architecture" },
  { id: "depth", label: "Full stack" },
  { id: "flagship", label: "Core Insurance" },
  { id: "lead", label: "Leadership" },
  { id: "path", label: "Career" },
  { id: "toolkit", label: "Toolkit" },
  { id: "finale", label: "Contact" },
] as const;

export type ChapterId = (typeof chapters)[number]["id"];
