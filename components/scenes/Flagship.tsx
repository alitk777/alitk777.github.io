import { profile } from "@/content/profile";

const FLOW = ["ui", "svc", "data"] as const;

// Push into a product console: each parameter flies into the rule engine, a new product comes out.
export function Flagship() {
  const f = profile.flagship;
  const role = profile.experience[0];
  return (
    <section id="flagship" className="cv-sc cv-fs" aria-label="Core Insurance platform">
      <div className="cv-fs-stage" id="cvFsStage">
        <header className="cv-fs-head">
          <p className="cv-kick" data-scramble>
            <i /> {f.kicker}
          </p>
          <h2 className="cv-h2 cv-split">
            An insurance platform that is <em>configured, not rewritten.</em>
          </h2>
        </header>
        <div className="cv-fs-console" id="cvFsConsole">
          <div className="cv-fs-chrome" aria-hidden="true">
            <i />
            <i />
            <i />
            <span>core-insurance · product studio</span>
          </div>
          <div className="cv-fs-grid">
            <ul className="cv-fs-params">
              {f.params.map((p, i) => (
                <li key={p} className={FLOW[i % 3]} data-i={i}>
                  <span className="cv-fs-pdot" />
                  <span className="cv-fs-pname">{p}</span>
                  <span className="cv-fs-tgl" aria-hidden="true" />
                </li>
              ))}
            </ul>
            <div className="cv-fs-engine" id="cvFsEngine" aria-hidden="true">
              <svg viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="92" className="e1" />
                <circle cx="100" cy="100" r="74" className="e2" />
                <circle cx="100" cy="100" r="56" className="e3" />
                <circle cx="100" cy="100" r="92" className="cv-run svc" pathLength={100} />
                <circle cx="100" cy="100" r="74" className="cv-run ui back" pathLength={100} />
              </svg>
              <div className="cv-fs-core">
                <b id="cvFsCount">6</b>
                <span>/ 6 rules</span>
              </div>
              {f.params.map((p, i) => (
                <i key={p} className={`cv-fs-tok ${FLOW[i % 3]}`} data-i={i} />
              ))}
            </div>
            <div className="cv-fs-out" id="cvFsOut">
              <p className="cv-fs-out-k">Output</p>
              <p className="cv-fs-out-t">{f.outcome}</p>
              <ul>
                <li>Parameters configured</li>
                <li>Rules validated</li>
                <li>Product published</li>
              </ul>
              <span className="cv-fs-stamp" id="cvFsStamp">
                core code
                <b>untouched</b>
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="cv-fs-foot">
        <div className="cv-fs-role">
          <p className="cv-fs-role-t">{role.title}</p>
          <p className="cv-fs-role-m">
            {role.company} · {role.start} – {role.end} · {role.place} · {role.mode}
          </p>
        </div>
        <p className="cv-lead">{f.lead}</p>
        <ul className="cv-fs-notes">
          {f.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
