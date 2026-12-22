"use client";

import { useEffect, useRef } from "react";
import { cvVersions } from "@/content/versions";

/** Top-bar menu to the other takes of this CV. A plain <details>, closed on outside click and Escape. */
export function VersionsMenu({ className }: { className?: string }) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onDown = (e: Event) => {
      if (el.open && !el.contains(e.target as Node)) el.open = false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && el.open) {
        el.open = false;
        el.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <details ref={ref} className={`cv-vers ${className ?? ""}`}>
      <summary className="cv-top-btn cv-vers-btn" title="Other versions of this CV">
        <span>Versions</span>
        <svg viewBox="0 0 24 24" aria-hidden="true" className="cv-vers-caret">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      <ul className="cv-vers-list">
        <li>
          <span className="cv-vers-here" aria-current="page">
            <i>v1</i>
            <b>Classic</b>
            <small>You are here</small>
          </span>
        </li>
        {cvVersions.map((v) => (
          <li key={v.href}>
            <a href={v.href}>
              <i>{v.tag}</i>
              <b>{v.name}</b>
              <small>{v.note}</small>
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
