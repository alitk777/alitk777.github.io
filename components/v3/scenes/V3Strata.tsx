import { profile } from "@/content/profile";
import { v3Id } from "@/content/v3";
import { V3Head } from "../shared/V3Head";

export function V3Strata() {
  const depth = profile.depth;
  return (
    <section className="v3-act v3-strata" id={v3Id("strata")} data-ch="strata" tabIndex={-1}>
      <div className="v3-in">
        <V3Head id="strata" title={depth.headline} lead={depth.lead} />
        <div className="v3-bands">
          {depth.strata.map((band, i) => {
            const dir = i % 2 === 0 ? -0.18 : 0.18;
            return (
              <article key={band.t} className={`v3-band v3-c-${band.c}`} data-pxx={dir} data-px={i % 2 === 0 ? 0.04 : -0.035}>
                <span className="v3-band-no" data-pxx={dir * -0.55} aria-hidden="true">
                  0{i + 1}
                </span>
                <div>
                  <h3>{band.t}</h3>
                  <ul>
                    {band.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
