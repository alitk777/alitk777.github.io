import { profile } from "@/content/profile";

// Skills arrive scattered and scrambled, then lock into their groups. Interests run on a ribbon below.
export function Toolkit() {
  const row = [...profile.interests, ...profile.interests];
  return (
    <section id="toolkit" className="cv-sc cv-tk" aria-label="Toolkit">
      <header className="cv-tk-head">
        <p className="cv-kick" data-scramble>
          <i /> Toolkit
        </p>
        <h2 className="cv-h2 cv-split">
          The tools I reach for, <em>and why they fit together.</em>
        </h2>
      </header>
      <div className="cv-tk-groups" id="cvTkGroups">
        {profile.skills.map((g) => (
          <div key={g.group} className={`cv-tk-g ${g.c}`}>
            <h3 className="cv-tk-gt" data-text={g.group}>
              {g.group}
            </h3>
            <ul>
              {g.items.map((s) => (
                <li key={s} className="cv-tk-chip" data-text={s}>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="cv-tk-ribbon" aria-label="Interests">
        <div className="cv-tk-row" id="cvTkRowA">
          <div className="cv-tk-run">
            {row.map((t, i) => (
              <span key={`a${i}`} aria-hidden={i >= profile.interests.length || undefined}>
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="cv-tk-row rev" id="cvTkRowB" aria-hidden="true">
          <div className="cv-tk-run">
            {[...row].reverse().map((t, i) => (
              <span key={`b${i}`}>{t}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
