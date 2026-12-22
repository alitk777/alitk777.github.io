import { profile } from "@/content/profile";
import { v2Id } from "@/content/v2";
import { V2Head } from "../shared/V2Head";

type Layer = (typeof profile.blueprint.layers)[number];

/** one boundary, with the next one inside it; the chevrons in the corner point inward (dependency rule) */
function Box({ layers, depth }: { layers: Layer[]; depth: number }) {
  const [me, ...inner] = layers;
  return (
    <div className={`v2-lay-box v2-f-${me.c}`} data-depth={depth}>
      <p className="v2-lay-tab">
        <b>{me.t}</b>
        <span className="v2-lay-d">{me.d}</span>
      </p>
      {inner.length > 0 && <Box layers={inner} depth={depth + 1} />}
      <span className="v2-lay-in v2-a" aria-hidden="true" />
    </div>
  );
}

// 04 · architecture. A recursive pull-back: the camera starts inside the Domain box and keeps pulling
// back through Application, Presentation and Infrastructure until every boundary is in frame.
export function V2Layers() {
  const b = profile.blueprint;
  const outerFirst = [...b.layers].reverse();
  return (
    <section className="v2-ch v2-lay" id={v2Id("layers")}>
      <div className="v2-in v2-lay-in">
        <div className="v2-lay-text">
          <V2Head ch="layers" kicker={b.kicker} headline={b.headline} mark="The domain" />
          <p className="v2-lead v2-lay-lead">{b.lead}</p>
          <ul className="v2-lay-tags">
            {b.tags.map((t) => (
              <li key={t} className="v2-chip">
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="v2-lay-stage" id="v2LayStage">
          <div className="v2-lay-zoom" id="v2LayZoom">
            <Box layers={outerFirst} depth={0} />
          </div>
        </div>
      </div>
    </section>
  );
}
