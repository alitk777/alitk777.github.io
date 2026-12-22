import { profile } from "@/content/profile";
import { v2Id } from "@/content/v2";
import { V2Head } from "../shared/V2Head";

// 06 · Core Insurance. Two planes on one rig: a configuration console and the product it shapes.
// The camera starts close on the console (switches flip one by one, each change runs down the bus and
// fills a slot on the product), then trucks across and racks focus onto the product as it goes live.
export function V2Flagship() {
  const f = profile.flagship;
  return (
    <section className="v2-ch v2-fl" id={v2Id("flagship")}>
      <div className="v2-in v2-fl-in">
        <div className="v2-fl-text">
          <V2Head ch="flagship" kicker={f.kicker} headline={f.headline} mark="configured" />
          <p className="v2-lead v2-fl-lead">{f.lead}</p>
        </div>

        <div className="v2-fl-rig" id="v2FlRig">
          <div className="v2-fl-con" id="v2FlCon">
            <p className="v2-fl-con-h v2-mono">
              <span>configuration</span>
              <span className="v2-fl-con-dot v2-a" aria-hidden="true" />
            </p>
            <ul className="v2-fl-params">
              {f.params.map((p) => (
                <li key={p} className="v2-fl-param">
                  <span>{p}</span>
                  <i className="v2-fl-sw" aria-hidden="true">
                    <i />
                  </i>
                </li>
              ))}
            </ul>
          </div>

          <svg className="v2-fl-bus" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
            <path className="v2-fl-bus-base" d="M0 20 H100" />
            <path className="v2-run-path v2-fl-bus-run" d="M0 20 H100" pathLength={100} />
          </svg>
          <span className="v2-fl-pk" id="v2FlPk" aria-hidden="true" />

          <div className="v2-fl-prod" id="v2FlProd">
            <p className="v2-fl-prod-h">
              <span className="v2-mono">insurance product</span>
              <span className="v2-fl-status v2-mono">
                <b className="v2-fl-draft">draft</b>
                <b className="v2-fl-live">live</b>
              </span>
            </p>
            <ul className="v2-fl-slots">
              {f.params.map((p) => (
                <li key={p} className="v2-fl-slot">
                  <i aria-hidden="true">✓</i>
                  {p}
                </li>
              ))}
            </ul>
            <p className="v2-fl-out">{f.outcome}</p>
          </div>
        </div>

        <ul className="v2-fl-notes">
          {f.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
