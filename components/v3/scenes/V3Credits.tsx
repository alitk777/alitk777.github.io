import { contacts, profile } from "@/content/profile";
import { fullName, v3Chapters, v3Id, v3No } from "@/content/v3";

export function V3Credits() {
  const links = contacts();
  return (
    <section className="v3-act v3-credits" id={v3Id("credits")} data-ch="credits" tabIndex={-1}>
      <div className="v3-in v3-credits-in">
        <p className="v3-kicker">
          {v3No("credits")} <span aria-hidden="true">—</span> Credits
        </p>
        <h2 data-px="-0.05">
          <span>Let&apos;s build something</span>
          <span>built to evolve.</span>
        </h2>
        <p className="v3-dek">{profile.finale.lead}</p>
        <p className="v3-credits-meta">
          {profile.location}
          <span aria-hidden="true"> · </span>
          {profile.education.alias}
        </p>
        {links.length > 0 ? (
          <ul className="v3-reach">
            {links.map((link) => (
              <li key={link.label}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        ) : null}
        <nav className="v3-credits-nav" aria-label="All chapters">
          <ol>
            {v3Chapters.map((chapter) => (
              <li key={chapter.id}>
                <a href={`#${v3Id(chapter.id)}`}>
                  <b>{v3No(chapter.id)}</b> {chapter.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <p className="v3-credits-foot">
          © {fullName} · Prime · <a href="/v2">The Build</a> · <a href="/">Classic</a>
        </p>
      </div>
    </section>
  );
}
