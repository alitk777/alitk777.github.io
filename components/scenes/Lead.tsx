import { profile } from "@/content/profile";

// Five commitments stamped onto a blueprint sheet, one by one.
export function Lead() {
  const l = profile.lead;
  return (
    <section id="lead" className="cv-sc cv-ld" aria-label={l.kicker}>
      <div className="cv-ld-sheet" id="cvLdSheet">
        <header className="cv-ld-head">
          <p className="cv-kick" data-scramble>
            <i /> {l.kicker}
          </p>
          <h2 className="cv-h2 cv-split">
            Standards that let a team <em>move fast, safely.</em>
          </h2>
        </header>
        <ol className="cv-ld-grid">
          {l.commitments.map((c, i) => (
            <li key={c.t} className="cv-ld-card" data-i={i}>
              <span className="cv-ld-n">{String(i + 1).padStart(2, "0")}</span>
              <h3>{c.t}</h3>
              <p>{c.d}</p>
              <span className="cv-ld-seal" aria-hidden="true">
                <svg viewBox="0 0 40 40">
                  <circle cx="20" cy="20" r="17" />
                  <circle cx="20" cy="20" r="13" className="in" />
                  <path d="m14 20.5 4 4 8-9" />
                </svg>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
