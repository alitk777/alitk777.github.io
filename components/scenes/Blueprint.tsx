import { profile } from "@/content/profile";

// Clean Architecture as an exploded isometric model that the camera orbits down into a flat plan.
export function Blueprint() {
  const b = profile.blueprint;
  return (
    <section id="blueprint" className="cv-sc cv-bp" aria-label={b.kicker}>
      <div className="cv-bp-text">
        <p className="cv-kick" data-scramble>
          <i /> {b.kicker}
        </p>
        <h2 className="cv-h2 cv-split">
          Clean boundaries. <em>The domain at the centre.</em>
        </h2>
        <p className="cv-lead">{b.lead}</p>
        <ol className="cv-bp-legend">
          {b.layers.map((l, i) => (
            <li key={l.t} className={l.c} data-i={i}>
              <i />
              <b>{l.t}</b>
              <span>{l.d}</span>
            </li>
          ))}
        </ol>
        <ul className="cv-bp-tags">
          {b.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
      <div className="cv-bp-visual" aria-hidden="true">
        <div className="cv-bp-cam" id="cvBpCam">
          {[...b.layers].reverse().map((l, k) => {
            const i = b.layers.length - 1 - k;
            return (
              <div key={l.t} className={`cv-bp-ring ${l.c} r${i}`} data-i={i}>
                <span className="cv-bp-plate-l">{l.t}</span>
                {i === 0 && <i className="cv-bp-core" />}
              </div>
            );
          })}
          <i className="cv-bp-pk a" />
          <i className="cv-bp-pk b" />
          <i className="cv-bp-pk c" />
        </div>
      </div>
    </section>
  );
}
