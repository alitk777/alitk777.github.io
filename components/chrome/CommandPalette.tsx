"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { chapters } from "@/content/chapters";

type Item = { group: string; label: string; hint?: string; run: () => void };

const emit = (name: string, detail?: unknown) => window.dispatchEvent(new CustomEvent(name, { detail }));

// ⌘K / Ctrl+K / "/" — a developer's way through the story: jump to a chapter, play, print, sound, motion.
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const items = useMemo<Item[]>(
    () => [
      ...chapters.map((c, i) => ({
        group: "Chapters",
        label: c.label,
        hint: String(i + 1).padStart(2, "0"),
        run: () => emit("cv:nav", { id: c.id }),
      })),
      { group: "Actions", label: "Play the story", hint: "Space", run: () => emit("cv:play") },
      { group: "Actions", label: "Replay from the beginning", run: () => emit("cv:replay") },
      { group: "Actions", label: "Save CV as PDF", hint: "Print", run: () => window.print() },
      { group: "Actions", label: "Switch light / dark theme", hint: "T", run: () => emit("cv:theme") },
      { group: "Actions", label: "Toggle typewriter sound", run: () => emit("cv:sound") },
      { group: "Actions", label: "Next chapter", hint: "J", run: () => emit("cv:step", { dir: 1 }) },
      { group: "Actions", label: "Previous chapter", hint: "K", run: () => emit("cv:step", { dir: -1 }) },
      {
        group: "Actions",
        label: "Toggle motion (calm mode)",
        run: () => {
          try {
            const off = localStorage.getItem("cv-motion") === "off";
            localStorage.setItem("cv-motion", off ? "on" : "off");
          } catch {}
          location.reload();
        },
      },
    ],
    []
  );

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? items.filter((i) => `${i.group} ${i.label}`.toLowerCase().includes(t)) : items;
  }, [items, q]);

  const close = useCallback(() => {
    setOpen(false);
    setQ("");
    setSel(0);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase() ?? "";
      const typing = /input|textarea|select/.test(tag);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "/" && !typing && !open) {
        e.preventDefault();
        setOpen(true);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("cv:palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("cv:palette", onOpen);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      emit("cv:pause", { reason: "Palette open" });
      requestAnimationFrame(() => input.current?.focus());
    }
  }, [open]);

  if (!open) return null;

  const run = (i: Item | undefined) => {
    if (!i) return;
    close();
    // let the dialog leave before the camera moves
    setTimeout(i.run, 60);
  };

  let lastGroup = "";
  return (
    <div className="cv-pal" role="dialog" aria-modal="true" aria-label="Command palette" onMouseDown={close}>
      <div className="cv-pal-box" onMouseDown={(e) => e.stopPropagation()}>
        <div className="cv-pal-in">
          <span aria-hidden="true">›</span>
          <input
            ref={input}
            value={q}
            placeholder="Jump to a chapter or run an action…"
            onChange={(e) => {
              setQ(e.target.value);
              setSel(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") close();
              else if (e.key === "ArrowDown") {
                e.preventDefault();
                setSel((s) => Math.min(list.length - 1, s + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setSel((s) => Math.max(0, s - 1));
              } else if (e.key === "Enter") run(list[sel]);
            }}
            aria-label="Search commands"
          />
          <kbd>esc</kbd>
        </div>
        <ul className="cv-pal-list" role="listbox">
          {list.length === 0 && <li className="cv-pal-empty">Nothing matches “{q}”.</li>}
          {list.map((i, k) => {
            const head = i.group !== lastGroup ? i.group : null;
            lastGroup = i.group;
            return (
              <li key={`${i.group}-${i.label}`} role="presentation">
                {head && <p className="cv-pal-g">{head}</p>}
                <button
                  type="button"
                  role="option"
                  aria-selected={k === sel}
                  className={k === sel ? "on" : undefined}
                  onMouseEnter={() => setSel(k)}
                  onClick={() => run(i)}
                >
                  <span>{i.label}</span>
                  {i.hint && <kbd>{i.hint}</kbd>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
