import { profile } from "@/content/profile";
import { v3Id } from "@/content/v3";
import { V3Head } from "../shared/V3Head";

const DRIFT = [0.055, -0.05, 0.04, -0.045, 0.05];

export function V3Direction() {
  const lead = profile.lead;
  return (
    <section className="v3-act v3-dir" id={v3Id("direction")} data-ch="direction" tabIndex={-1}>
      <div className="v3-in">
        <V3Head id="direction" title={lead.headline} />
        <ol className="v3-commits">
          {lead.commitments.map((item, i) => (
            <li key={item.t} className="v3-commit" data-px={DRIFT[i] ?? 0.04} data-rot={i % 2 === 0 ? 1.4 : -1.4}>
              <span>0{i + 1}</span>
              <h3>{item.t}</h3>
              <p>{item.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
