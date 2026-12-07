import { chapters } from "@/content/chapters";
import { profile } from "@/content/profile";

// Repeats the chapter links for widths where the rail hides.
export function Footer() {
  return (
    <footer className="cv-foot">
      <nav aria-label="All chapters">
        {chapters.map((c) => (
          <a key={c.id} href={`#${c.id}`}>
            {c.label}
          </a>
        ))}
      </nav>
      <p>
        © {new Date().getFullYear()} {profile.name.first} {profile.name.last} · Designed and engineered in Tehran
      </p>
    </footer>
  );
}
