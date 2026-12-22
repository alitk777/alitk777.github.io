import { profile } from "@/content/profile";
import { fullName, v2Chapters, v2Id } from "@/content/v2";

/** repeats the pipeline as plain links (its labels are hover-only and hidden on small screens) */
export function V2Footer() {
  return (
    <footer className="v2-foot">
      <div className="v2-in v2-foot-in">
        <nav aria-label="All chapters" className="v2-foot-nav">
          <ol>
            {v2Chapters.map((c, i) => (
              <li key={c.id}>
                <a href={`#${v2Id(c.id)}`}>
                  <b className="v2-mono">{String(i).padStart(2, "0")}</b> {c.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <p className="v2-foot-meta v2-mono">
          © {fullName} · {profile.location} · v2 the build ·{" "}
          <a href="/">classic version</a>
        </p>
      </div>
    </footer>
  );
}
