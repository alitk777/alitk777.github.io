import { contacts, profile } from "@/content/profile";
import { v2Copy, v2Id } from "@/content/v2";
import { V2Head } from "../shared/V2Head";
import { V2Kernel } from "../shared/V2Kernel";

// Where each interest settles around the kernel (percent of the cell box). Hand-placed so no bubble
// covers another or the kernel, on the wide and the narrow layout alike.
const SPOTS = [
  [16, 12],
  [62, 6],
  [86, 30],
  [90, 62],
  [64, 90],
  [22, 92],
  [6, 66],
  [8, 36],
];

// 10 · deploy. The kernel returns, full size, and buds: every interest splits off it like a cell and
// drifts to its place. The terminal reports the build as deployed and the call to action sits under it.
export function V2Deploy() {
  const f = profile.finale;
  const links = contacts();
  return (
    <section className="v2-ch v2-dep" id={v2Id("deploy")}>
      <div className="v2-in v2-dep-in">
        <div className="v2-dep-text">
          <div className="v2-dep-term v2-mono" id="v2DepTerm">
            <p className="v2-dep-cmd">
              <span aria-hidden="true">$</span> deploy {v2Copy.deploy.status}
            </p>
            <p className="v2-dep-ok">✓ architecture</p>
            <p className="v2-dep-ok">✓ interface · services · data</p>
            <p className="v2-dep-ok">✓ standards</p>
            <p className="v2-dep-live">
              <i className="v2-a" aria-hidden="true" /> status: open to conversations
            </p>
          </div>
          <V2Head ch="deploy" kicker={f.kicker} headline={f.headline} mark="built to evolve." />
          <p className="v2-lead v2-dep-lead">{f.lead}</p>
          <div className="v2-dep-cta">
            {links.map((c) => (
              <a key={c.label} className="v2-dep-btn is-main" href={c.href} target="_blank" rel="noopener noreferrer">
                {c.label} <span>{c.value}</span>
              </a>
            ))}
            <button type="button" className={`v2-dep-btn${links.length ? "" : " is-main"}`} data-a="restart" id="v2DepReplay">
              ↺ Run the build again
            </button>
            <a className="v2-dep-btn" href="/">
              Classic version
            </a>
          </div>
        </div>

        <div className="v2-dep-cell" id="v2DepCell" aria-label="Interests">
          <V2Kernel id="v2DepKernel" className="v2-dep-k" />
          <ul className="v2-dep-buds">
            {profile.interests.map((t, i) => (
              <li
                key={t}
                className="v2-dep-bud"
                style={{ left: `${SPOTS[i % SPOTS.length][0]}%`, top: `${SPOTS[i % SPOTS.length][1]}%`, ["--d" as string]: `${(i % 4) * 0.7}s` }}
              >
                <span className="v2-a">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
