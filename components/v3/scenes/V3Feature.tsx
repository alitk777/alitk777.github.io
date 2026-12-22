import { profile } from "@/content/profile";
import { v3Id } from "@/content/v3";
import { V3Head } from "../shared/V3Head";

export function V3Feature() {
  const flag = profile.flagship;
  return (
    <section className="v3-act v3-feat" id={v3Id("feature")} data-ch="feature" tabIndex={-1}>
      <div className="v3-in v3-feat-grid">
        <div>
          <V3Head id="feature" title={flag.headline} lead={flag.lead} />
          <p className="v3-feat-now">{flag.kicker}</p>
          <ul className="v3-notes">
            {flag.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
        <div className="v3-slate" data-prog="0.92,0.5" style={{ ["--n" as string]: flag.params.length }}>
          <p className="v3-slate-out">{flag.outcome}</p>
          <ul className="v3-params">
            {flag.params.map((param, i) => (
              <li key={param} style={{ ["--i" as string]: i }}>
                {param}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
