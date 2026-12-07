import { profile } from "@/content/profile";

export function Signal() {
  const s = profile.signal;
  return (
    <section id="signal" className="cv-sc cv-sig" aria-label={s.kicker}>
      <div className="cv-sig-visual">
        <div className="cv-iris" id="cvIris">
          <picture>
            <source srcSet="/img/portrait-square.webp" type="image/webp" />
            <img src="/img/portrait-square.jpg" alt={`Portrait of ${profile.name.first} ${profile.name.last}`} width={720} height={720} />
          </picture>
          <i className="cv-iris-tint" />
          <i className="cv-iris-glow" id="cvIrisGlow" />
        </div>
        <svg className="cv-iris-orbit" viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="97" className="o1" />
          <circle cx="100" cy="100" r="97" className="cv-run svc" pathLength={100} />
          <g className="o2">
            <circle cx="100" cy="3" r="2.2" />
            <circle cx="197" cy="100" r="1.6" />
          </g>
        </svg>
        <span className="cv-iris-tag">
          <i /> {profile.location}
        </span>
      </div>
      <div className="cv-sig-text">
        <p className="cv-kick" data-scramble>
          <i /> {s.kicker}
        </p>
        <h2 className="cv-h2 cv-split">
          Front-end at heart. <em>Architect by habit.</em>
        </h2>
        <div className="cv-sig-lines">
          {s.lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
        <dl className="cv-sig-facts">
          {s.facts.map((f) => (
            <div key={f.label}>
              <dt data-count={f.value}>{f.value}</dt>
              <dd>{f.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
