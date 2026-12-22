import { profile } from "@/content/profile";
import { v2Id } from "@/content/v2";
import { V2Head } from "../shared/V2Head";

// 07 · leadership. The commitments arrive as one deck, fan out like a hand of cards,
// then get dealt onto the table into a clean row the whole team can read.
export function V2Standards() {
  const l = profile.lead;
  return (
    <section className="v2-ch v2-st" id={v2Id("standards")}>
      <div className="v2-in v2-st-in">
        <V2Head ch="standards" kicker={l.kicker} headline={l.headline} mark="fast, safely." />
        <ol className="v2-st-cards" id="v2StCards">
          {l.commitments.map((c, i) => (
            <li key={c.t} className="v2-st-card">
              <p className="v2-st-no v2-mono">
                <span>std/{String(i + 1).padStart(2, "0")}</span>
                <i className="v2-st-tick v2-a" aria-hidden="true" style={{ ["--d" as string]: `${i * 0.6}s` }} />
              </p>
              <h3>{c.t}</h3>
              <p className="v2-st-d">{c.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
