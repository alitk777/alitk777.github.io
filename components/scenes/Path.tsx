import { profile } from "@/content/profile";

// Rewinding the timeline: role cards come from deep in the tunnel toward the viewer, then pass behind.
export function Path() {
  const e = profile.experience;
  const stars = Array.from({ length: 36 }, (_, i) => i);
  return (
    <section id="path" className="cv-sc cv-pa" aria-label="Career">
      <header className="cv-pa-head">
        <p className="cv-kick" data-scramble>
          <i /> Career
        </p>
        <h2 className="cv-h2 cv-split">
          Rewinding <em>the timeline.</em>
        </h2>
      </header>
      <div className="cv-pa-tunnel" id="cvPaTunnel">
        <div className="cv-pa-stars" aria-hidden="true">
          {stars.map((i) => (
            <i
              key={i}
              style={
                {
                  "--x": `${((i * 37) % 100) - 50}`,
                  "--y": `${((i * 61) % 100) - 50}`,
                  "--dl": `${-((i * 0.53) % 6)}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
        <div className="cv-pa-cards" id="cvPaCards">
          {e.map((r) => (
            <article key={r.id} className="cv-pa-card">
              <p className="cv-pa-when">
                {r.start} – {r.end}
                {r.end === "Present" && <i className="cv-pa-live">Now</i>}
              </p>
              <h3>{r.title}</h3>
              <p className="cv-pa-co">
                {r.company} <span>· {r.type} · {r.mode}</span>
              </p>
              <p className="cv-pa-place">{r.place}</p>
              <p className="cv-pa-hl">{r.headline}</p>
              {r.points.length > 0 && (
                <ul>
                  {r.points.slice(0, 3).map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              )}
              {r.stack && (
                <p className="cv-pa-stack">
                  {r.stack.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </p>
              )}
            </article>
          ))}
          <article className="cv-pa-card cv-pa-edu">
            <p className="cv-pa-when">Education</p>
            <h3>{profile.education.degree}</h3>
            <p className="cv-pa-co">
              {profile.education.school} <span>· {profile.education.alias}</span>
            </p>
            <p className="cv-pa-hl">Where the habit of thinking in systems started.</p>
          </article>
        </div>
      </div>
      <ol className="cv-pa-years" id="cvPaYears" aria-hidden="true">
        {e.map((r, i) => (
          <li key={r.id} className={i === 0 ? "on" : undefined}>
            {r.start.slice(-4)}
          </li>
        ))}
        <li>B.Sc.</li>
      </ol>
    </section>
  );
}
