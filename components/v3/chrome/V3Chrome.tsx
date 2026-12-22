import { profile } from "@/content/profile";
import { fullName, v3Chapters, v3Id, v3No } from "@/content/v3";

export function V3Chrome() {
  return (
    <>
      <div className="v3-letterbox v3-letterbox-top" aria-hidden="true">
        <i />
      </div>
      <div className="v3-letterbox v3-letterbox-bot" aria-hidden="true">
        <i />
      </div>
      <div className="v3-progress" id="v3Bar" aria-hidden="true" />
      <div className="v3-orb v3-orb-a" aria-hidden="true" />
      <div className="v3-orb v3-orb-b" aria-hidden="true" />
      <div className="v3-wash" aria-hidden="true" />
      <div className="v3-glow" id="v3Glow" aria-hidden="true" />
      <div className="v3-grain" aria-hidden="true" />

      <header className="v3-top">
        <a className="v3-top-id" href={`#${v3Id("overture")}`} aria-label="Back to the overture">
          <span className="v3-top-mark" aria-hidden="true">
            {profile.monogram}
          </span>
          <span className="v3-top-name">
            {profile.name.first} <b>{profile.name.last}</b>
          </span>
        </a>
        <p className="v3-top-tc" id="v3Tc" aria-hidden="true">
          00:00
        </p>
        <nav className="v3-top-vers" aria-label="Other versions">
          <a href="/v2" title="Open The Build">
            The Build
          </a>
          <a href="/" title="Open the classic version">
            Classic
          </a>
        </nav>
      </header>

      <nav className="v3-rail" aria-label="Chapters">
        <p className="v3-rail-name">
          <span id="v3NowNo">{v3No("overture")}</span>
          <span id="v3NowLabel">{v3Chapters[0].label}</span>
        </p>
        <ol>
          {v3Chapters.map((c) => (
            <li key={c.id}>
              <a href={`#${v3Id(c.id)}`} data-go={c.id} aria-label={`${v3No(c.id)} ${c.label}`}>
                <i />
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="v3-iris" id="v3Iris" aria-hidden="true">
        <span className="v3-iris-ring" />
        <span className="v3-iris-mark">{fullName}</span>
      </div>
    </>
  );
}
