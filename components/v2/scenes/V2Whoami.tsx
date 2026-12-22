import { profile } from "@/content/profile";
import { v2Id } from "@/content/v2";
import { V2Head } from "../shared/V2Head";

const SLATS = 9;

// 01 · whoami. The camera comes out of the kernel through a lime tile wall; the portrait opens like
// a set of blinds (a one-time reveal, nothing ever moves over the photo afterwards); facts compile in.
export function V2Whoami() {
  const s = profile.signal;
  return (
    <section className="v2-ch v2-who" id={v2Id("whoami")}>
      <div className="v2-in v2-who-in">
        <figure className="v2-who-fig">
          <span className="v2-who-frame">
            <picture>
              <source srcSet="/img/portrait-square.webp" type="image/webp" />
              <img
                src="/img/portrait-square.jpg"
                alt={`Portrait of ${profile.name.first} ${profile.name.last}`}
                width={720}
                height={720}
                loading="eager"
                decoding="async"
              />
            </picture>
            <span className="v2-who-slats" aria-hidden="true">
              {Array.from({ length: SLATS }, (_, i) => (
                <i key={i} />
              ))}
            </span>
          </span>
          {/* viewfinder brackets live outside the photo: idle life around it, never on it */}
          <span className="v2-who-vf v2-a" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <figcaption className="v2-who-cap v2-mono">
            <span className="v2-who-live" aria-hidden="true" />
            {profile.location}
          </figcaption>
        </figure>

        <div className="v2-who-text">
          <V2Head ch="whoami" kicker={s.kicker} headline={s.headline} mark="Architect" />
          <div className="v2-who-lines">
            {s.lines.map((l, i) => (
              <p key={i}>{l}</p>
            ))}
          </div>
          <dl className="v2-who-facts">
            {s.facts.map((f) => (
              <div key={f.label}>
                <dt data-count={f.value}>{f.value}</dt>
                <dd>{f.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
