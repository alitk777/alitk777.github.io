import { profile } from "@/content/profile";

// Three strata stacked like sheets. Scrolling peels the interface away, then the services, down to the data.

function UiMock() {
  return (
    <div className="cv-mk cv-mk-ui" aria-hidden="true">
      <div className="cv-mk-side">
        <i className="on" />
        <i />
        <i />
        <i />
      </div>
      <div className="cv-mk-main">
        <div className="cv-mk-row">
          <i className="w40" />
          <i className="pill" />
        </div>
        <div className="cv-mk-cards">
          <span>
            <b className="w60" />
            <b className="big" />
          </span>
          <span>
            <b className="w40" />
            <b className="big" />
          </span>
          <span className="hl">
            <b className="w50" />
            <b className="big" />
          </span>
        </div>
        <div className="cv-mk-form">
          <span className="fld">
            <b className="w30" />
          </span>
          <span className="fld">
            <b className="w50" />
          </span>
          <span className="tgl" />
          <span className="btn" />
        </div>
      </div>
    </div>
  );
}

const CALLS = [
  ["GET", "/products/{id}/rules", "200", "12ms"],
  ["POST", "/quotes", "201", "38ms"],
  ["GET", "/coverages?active", "200", "9ms"],
  ["PUT", "/workflows/{id}", "200", "21ms"],
  ["POST", "/policies/issue", "202", "44ms"],
  ["GET", "/pricing/models", "200", "15ms"],
  ["PATCH", "/eligibility/{id}", "200", "18ms"],
  ["GET", "/audit/events", "200", "11ms"],
];

function ApiMock() {
  const rows = [...CALLS, ...CALLS];
  return (
    <div className="cv-mk cv-mk-api" aria-hidden="true">
      <div className="cv-mk-log">
        <div className="cv-mk-roll">
          {rows.map((r, i) => (
            <p key={i}>
              <b className={r[0].toLowerCase()}>{r[0]}</b>
              <span>{r[1]}</span>
              <em>{r[2]}</em>
              <i>{r[3]}</i>
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

const TABLES = [
  { t: "product", r: ["id", "code", "version", "status"] },
  { t: "rule", r: ["id", "product_id", "expression", "priority"] },
  { t: "policy", r: ["id", "product_id", "holder", "premium"] },
];

function DataMock() {
  return (
    <div className="cv-mk cv-mk-db" aria-hidden="true">
      {TABLES.map((t) => (
        <div className="cv-mk-tbl" key={t.t}>
          <p>{t.t}</p>
          {t.r.map((c) => (
            <span key={c} className={c === "id" ? "pk" : c.endsWith("_id") ? "fk" : undefined}>
              {c}
            </span>
          ))}
        </div>
      ))}
      <svg className="cv-mk-rel" viewBox="0 0 100 20" preserveAspectRatio="none">
        <path d="M30 10H37" />
        <path d="M63 10H70" />
      </svg>
    </div>
  );
}

const MOCK = { ui: <UiMock />, svc: <ApiMock />, data: <DataMock /> } as const;

export function Depth() {
  const d = profile.depth;
  const strata = d.strata;
  return (
    <section id="depth" className="cv-sc cv-dp" aria-label={d.kicker}>
      <header className="cv-dp-head">
        <p className="cv-kick" data-scramble>
          <i /> {d.kicker}
        </p>
        <h2 className="cv-h2 cv-split">
          The UI is where my work starts, <em>not where it ends.</em>
        </h2>
        <p className="cv-lead">{d.lead}</p>
      </header>
      <div className="cv-dp-body">
        <ol className="cv-dp-meter" aria-hidden="true">
          {strata.map((s, i) => (
            <li key={s.t} className={`${s.c}${i === 0 ? " on" : ""}`}>
              <i />
              <span>{String(i + 1).padStart(2, "0")}</span> {s.t}
            </li>
          ))}
          <b className="cv-dp-mark" id="cvDpMark" />
        </ol>
        <div className="cv-dp-stack" id="cvDpStack">
          {strata.map((s, i) => (
            <article key={s.t} className={`cv-dp-panel ${s.c}`} data-i={i}>
              <div className="cv-dp-bar">
                <span>
                  <b>{String(i + 1).padStart(2, "0")}</b> {s.t}
                </span>
                <i />
              </div>
              <div className="cv-dp-in">
                {MOCK[s.c as keyof typeof MOCK]}
                <ul className="cv-dp-items">
                  {s.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
