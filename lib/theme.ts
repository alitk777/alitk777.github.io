// Light / dark theme. The preboot script in the layout already picked one before paint; this module only
// flips it. It lives outside the motion bundle on purpose: the switch must work in calm and reduced mode too.
// The flip is a cinematic moment of its own: the new theme spreads as a circle from the toggle.

export type Theme = "light" | "dark";

const KEY = "cv-theme";
const BAR: Record<Theme, string> = { light: "#F3EFE6", dark: "#0E1018" };

export const currentTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

function apply(t: Theme) {
  const d = document.documentElement;
  // no property transitions while flipping, or each element would fade on its own clock
  d.classList.add("cv-theming");
  d.dataset.theme = t;
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", BAR[t]));
  window.dispatchEvent(new CustomEvent("cv:theme-changed", { detail: { theme: t } }));
  requestAnimationFrame(() => requestAnimationFrame(() => d.classList.remove("cv-theming")));
}

function originOf(): { x: number; y: number } {
  const b = document.getElementById("cvTheme")?.getBoundingClientRect();
  return b && b.width ? { x: b.left + b.width / 2, y: b.top + b.height / 2 } : { x: window.innerWidth - 40, y: 32 };
}

export function setTheme(t: Theme, from: { x: number; y: number } = originOf(), save = true) {
  if (t === currentTheme()) return;
  if (save) {
    try {
      localStorage.setItem(KEY, t);
    } catch {}
  }
  const d = document.documentElement;
  const calm = d.classList.contains("cv-calm") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !("startViewTransition" in document)) {
    apply(t);
    return;
  }
  const r = Math.hypot(Math.max(from.x, window.innerWidth - from.x), Math.max(from.y, window.innerHeight - from.y));
  const vt = document.startViewTransition(() => apply(t));
  vt.ready
    .then(() =>
      d.animate(
        { clipPath: [`circle(0px at ${from.x}px ${from.y}px)`, `circle(${r}px at ${from.x}px ${from.y}px)`] },
        { duration: 820, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" }
      )
    )
    .catch(() => {});
}

export const toggleTheme = (from?: { x: number; y: number }) => setTheme(currentTheme() === "dark" ? "light" : "dark", from);

let wired = false;

/** One-time wiring: the palette event, the T key, and following the system while no choice is saved. */
export function wireTheme() {
  if (wired) return;
  wired = true;
  window.addEventListener("cv:theme", () => toggleTheme());
  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.key.toLowerCase() !== "t") return;
    const el = e.target as HTMLElement | null;
    if (el?.closest?.("input, textarea, select, [contenteditable]")) return;
    toggleTheme();
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch {}
    if (!saved) setTheme(e.matches ? "dark" : "light", originOf(), false);
  });
}
