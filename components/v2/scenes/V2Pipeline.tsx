import { profile } from "@/content/profile";
import { v2Id } from "@/content/v2";
import { V2Head } from "../shared/V2Head";
import { V2Kernel } from "../shared/V2Kernel";

// 03 · lifecycle. Six stages built as a staircase of job cards that rises to the right. The camera
// climbs it diagonally while the kernel hops from tread to tread; each job goes queued → running → passed.
export function V2Pipeline() {
  const l = profile.lifecycle;
  return (
    <section className="v2-ch v2-life" id={v2Id("pipeline")}>
      <div className="v2-in v2-life-in">
        <V2Head ch="pipeline" kicker={l.kicker} headline={l.headline} mark="The whole road." />
        <div className="v2-life-world" id="v2LifeWorld">
          <div className="v2-life-track" id="v2LifeTrack">
            <ol className="v2-life-steps">
              {l.stations.map((s, i) => (
                <li key={s.k} className="v2-life-step" style={{ ["--i" as string]: i }}>
                  <div className="v2-life-card">
                    <p className="v2-life-meta v2-mono">
                      <span>job {s.k}</span>
                      <span className="v2-life-st" aria-hidden="true">
                        <i className="v2-life-spin v2-a" />
                        <b className="v2-life-q">queued</b>
                        <b className="v2-life-r">running</b>
                        <b className="v2-life-p">passed</b>
                      </span>
                    </p>
                    <h3 className="v2-life-t">{s.t}</h3>
                    <p className="v2-life-d">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <span className="v2-life-token" id="v2LifeToken" aria-hidden="true">
              <V2Kernel className="v2-life-k" nucleus={false} />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
