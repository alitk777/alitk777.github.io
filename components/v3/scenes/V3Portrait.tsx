import { profile } from "@/content/profile";
import { v3Id } from "@/content/v3";
import { V3Head } from "../shared/V3Head";

const DEPTH = [0.05, -0.04, 0.045];

export function V3Portrait() {
  const s = profile.signal;
  return (
    <section className="v3-act v3-port" id={v3Id("portrait")} data-ch="portrait" tabIndex={-1}>
      <div className="v3-in v3-port-grid">
        <div className="v3-port-stage">
          <span className="v3-port-mat" data-px="-0.1" data-rot="5" aria-hidden="true" />
          <figure className="v3-port-fig" data-px="0.12" data-z="0.035">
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
          </figure>
          <span className="v3-port-bracket" data-px="-0.06" aria-hidden="true" />
        </div>

        <div className="v3-port-copy" data-px="-0.04">
          <V3Head id="portrait" title={s.headline.replace(/-/g, "\u2011")} />
          {s.lines.map((line) => (
            <p key={line} className="v3-prose">
              {line}
            </p>
          ))}
          <ul className="v3-facts">
            {s.facts.map((fact, i) => (
              <li key={fact.label} data-px={DEPTH[i] ?? 0.04}>
                <b>{fact.value}</b>
                <span>{fact.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
