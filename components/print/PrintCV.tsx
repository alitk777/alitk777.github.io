import { contacts, profile } from "@/content/profile";

// A calm, one-to-two page A4 résumé rendered from the same content. Hidden on screen, shown when printing.
export function PrintCV() {
  const links = contacts();
  return (
    <article className="cv-print" aria-hidden="true">
      <header className="pr-head">
        <img src="/img/portrait-print.jpg" alt="" width={96} height={120} />
        <div>
          <h1>
            {profile.name.first} {profile.name.last}
          </h1>
          <p className="pr-title">{profile.title}</p>
          <p className="pr-meta">
            {profile.location}
            {links.map((l) => (
              <span key={l.label}> · {l.value}</span>
            ))}
          </p>
        </div>
      </header>

      <section>
        <h2>Profile</h2>
        <p>{profile.summary}</p>
        <p className="pr-quote">“{profile.creed.line}”</p>
      </section>

      <section>
        <h2>Experience</h2>
        {profile.experience.map((r) => (
          <div className="pr-role" key={r.id}>
            <div className="pr-role-h">
              <h3>
                {r.title} · {r.company}
              </h3>
              <span>
                {r.start} – {r.end}
              </span>
            </div>
            <p className="pr-role-m">
              {r.place} · {r.type} · {r.mode}
            </p>
            <ul>
              {r.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            {r.stack && <p className="pr-stack">{r.stack.join(" · ")}</p>}
          </div>
        ))}
      </section>

      <section className="pr-cols">
        <div>
          <h2>Skills</h2>
          {profile.skills.map((g) => (
            <p key={g.group} className="pr-skill">
              <b>{g.group}:</b> {g.items.join(", ")}
            </p>
          ))}
        </div>
        <div>
          <h2>Focus areas</h2>
          <p>{profile.interests.join(" · ")}</p>
          <h2>Education</h2>
          <p>
            <b>{profile.education.degree}</b>
            <br />
            {profile.education.school} ({profile.education.alias})
          </p>
        </div>
      </section>
    </article>
  );
}
