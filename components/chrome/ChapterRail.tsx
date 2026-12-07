import { chapters } from "@/content/chapters";

// Dots with an active state. Labels only show on hover/focus or when the pointer comes near (::before hit area).
export function ChapterRail() {
  return (
    <nav className="cv-rail" id="cvRail" aria-label="Chapters">
      {chapters.map((c, i) => (
        <a key={c.id} href={`#${c.id}`} data-ch={c.id} className={i === 0 ? "on" : undefined}>
          <span>{c.label}</span>
        </a>
      ))}
    </nav>
  );
}
