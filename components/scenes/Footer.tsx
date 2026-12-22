import { chapters } from "@/content/chapters";
import { profile } from "@/content/profile";
import { cvVersions } from "@/content/versions";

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
      <nav aria-label="Other versions of this CV">
        {cvVersions.map((v) => (
          <a key={v.href} href={v.href}>
            {v.tag} {v.name}
          </a>
        ))}
      </nav>
      <p>
        © {new Date().getFullYear()} {profile.name.first} {profile.name.last} · Designed and engineered in Tehran
      </p>
    </footer>
  );
}
