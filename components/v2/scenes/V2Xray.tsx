import { profile } from "@/content/profile";
import { v2Id } from "@/content/v2";
import { V2Head } from "../shared/V2Head";

// 05 · full stack. A product window seen through an x-ray: a scan bar sweeps across it twice, first
// exposing the services behind the interface, then the data under the services.
export function V2Xray() {
  const d = profile.depth;
  const [ui, svc, data] = d.strata;
  return (
    <section className="v2-ch v2-xr" id={v2Id("xray")}>
      <div className="v2-in v2-xr-in">
        <div className="v2-xr-text">
          <V2Head ch="xray" kicker={d.kicker} headline={d.headline} mark="starts" />
          <p className="v2-lead v2-xr-lead">{d.lead}</p>
          <ol className="v2-xr-strata">
            {d.strata.map((s, i) => (
              <li key={s.t} className={`v2-xr-s v2-f-${s.c}`} data-i={i}>
                <h3>
                  <span className="v2-mono">L{i + 1}</span> {s.t}
                </h3>
                <p>{s.items.join(" · ")}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="v2-xr-win" id="v2XrWin" aria-hidden="true">
          <div className="v2-xr-bar">
            <i />
            <i />
            <i />
            <span className="v2-mono" id="v2XrUrl">
              layer://interface
            </span>
          </div>
          <div className="v2-xr-body">
            {/* L3 data: tables and relations */}
            <div className="v2-xr-l v2-xr-data v2-f-data">
              {data.items.map((it, i) => (
                <div key={it} className="v2-xr-tbl" data-i={i}>
                  <b>{it}</b>
                  <i />
                  <i />
                  <i />
                </div>
              ))}
              <svg className="v2-xr-rel" viewBox="0 0 100 100" preserveAspectRatio="none">
                <path className="v2-xr-rel-p" d="M48 26 H52" />
                <path className="v2-xr-rel-p" d="M48 74 H52" />
                <path className="v2-xr-rel-p" d="M25 48 V52" />
                <path className="v2-xr-rel-p" d="M75 48 V52" />
              </svg>
            </div>
            {/* L2 services: nodes and a live log */}
            <div className="v2-xr-l v2-xr-svc v2-f-svc">
              <div className="v2-xr-nodes">
                {svc.items.map((it) => (
                  <span key={it} className="v2-xr-node">
                    <i className="v2-a" />
                    {it}
                  </span>
                ))}
              </div>
              <div className="v2-xr-log v2-mono">
                <div className="v2-xr-log-roll v2-a">
                  {[0, 1].map((k) => (
                    <div key={k}>
                      <p>→ request · interface</p>
                      <p>⇢ route · service</p>
                      <p>⇣ query · data</p>
                      <p>← 200 · ok</p>
                      <p>→ event · published</p>
                      <p>← contract · valid</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {/* L1 interface: the surface everybody sees */}
            <div className="v2-xr-l v2-xr-ui v2-f-ui">
              <div className="v2-xr-side">
                <i />
                <i />
                <i />
                <i />
              </div>
              <div className="v2-xr-main">
                <div className="v2-xr-cards">
                  {ui.items.map((it) => (
                    <span key={it} className="v2-xr-card">
                      {it}
                    </span>
                  ))}
                </div>
                <div className="v2-xr-field">
                  <span>{ui.t}</span>
                  <i className="v2-xr-caret v2-a" />
                </div>
              </div>
            </div>
            <span className="v2-xr-scan" id="v2XrScan" />
          </div>
        </div>
      </div>
    </section>
  );
}
