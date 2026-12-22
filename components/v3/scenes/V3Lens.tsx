import { profile } from "@/content/profile";
import { v3Id } from "@/content/v3";
import { V3Head } from "../shared/V3Head";

export function V3Lens() {
  const bp = profile.blueprint;
  return (
    <section
      className="v3-act v3-lens"
      id={v3Id("lens")}
      data-ch="lens"
      data-prog="0.96,0.08"
      tabIndex={-1}
    >
      <div className="v3-lens-hold">
        <div className="v3-in v3-lens-grid">
          <div className="v3-lens-copy">
            <V3Head id="lens" title={bp.headline} lead={bp.lead} />
            <ol className="v3-layers">
              {bp.layers.map((layer, i) => (
                <li key={layer.t} className={`v3-c-${layer.c}`} style={{ ["--i" as string]: i, ["--n" as string]: bp.layers.length }}>
                  <b>{layer.t}</b>
                  <span>{layer.d}</span>
                </li>
              ))}
            </ol>
            <ul className="v3-tags">
              {bp.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </div>

          <div className="v3-lens-stage" aria-hidden="true">
            <i className="v3-ring v3-ring-4" />
            <i className="v3-ring v3-ring-3" />
            <i className="v3-ring v3-ring-2" />
            <i className="v3-ring v3-ring-1" />
            <span className="v3-lens-core">Domain</span>
            <span className="v3-lens-cross" />
          </div>
        </div>
      </div>
    </section>
  );
}
