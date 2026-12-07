"use client";

import { useEffect, useId } from "react";
import { toggleTheme, wireTheme } from "@/lib/theme";

// Small client buttons shared by the top bar, the finale and the footer.

/** Sun by day, moon by night; the icon morphs from CSS on html[data-theme], so the server markup never mismatches. */
export function ThemeButton({ className }: { className?: string }) {
  const cut = `cvMoon${useId().replace(/:/g, "")}`;
  useEffect(() => wireTheme(), []);
  return (
    <button
      type="button"
      id="cvTheme"
      className={className}
      aria-label="Switch between light and dark theme"
      title="Light / dark (T)"
      onClick={(e) => toggleTheme({ x: e.clientX || window.innerWidth - 40, y: e.clientY || 32 })}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="cv-theme-ic">
        <mask id={cut}>
          <rect width="24" height="24" fill="#fff" />
          <circle className="cut" cx="12" cy="12" r="6.5" fill="#000" />
        </mask>
        <circle className="body" cx="12" cy="12" r="5" mask={`url(#${cut})`} />
        <g className="rays">
          <path d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
        </g>
      </svg>
    </button>
  );
}
export function PrintButton({ className, label = "Save as PDF" }: { className?: string; label?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.print()}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14" />
      </svg>
      <span>{label}</span>
    </button>
  );
}

export function PaletteButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      aria-label="Open the command palette"
      onClick={() => window.dispatchEvent(new CustomEvent("cv:palette"))}
    >
      <kbd>⌘</kbd>
      <kbd>K</kbd>
    </button>
  );
}

export function ReplayButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new CustomEvent("cv:replay"))}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4h4" />
      </svg>
      <span>Replay the story</span>
    </button>
  );
}
