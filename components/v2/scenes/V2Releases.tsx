import { profile } from "@/content/profile";
import { v2Copy, v2Id, v2Releases } from "@/content/v2";
import { V2Head } from "../shared/V2Head";

const STATUS = { live: "live", shipped: "shipped", base: "base" } as const;

/** release notes for one row (inline in the static page, in the side panel in cinematic mode) */
function Notes({ r }: { r: (typeof v2Releases)[number] }) {
  return (
    <>
      <p className="v2-rel-hd">{r.headline}</p>
      {r.points.length > 0 && (
        <ul className="v2-rel-pts">
          {r.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
      {r.stack.length > 0 && (
        <ul className="v2-rel-stack">
          {r.stack.map((s) => (
            <li key={s} className="v2-chip">
              {s}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

// 08 · career. A departures board: every row flips in like a split-flap display, then the board steps
// through the releases while the notes panel rolls each one in like a slot drum.
export function V2Releases() {
  const e = profile.education;
  return (
    <section className="v2-ch v2-rel" id={v2Id("releases")}>
      <div className="v2-in v2-rel-in">
        <V2Head ch="releases" kicker={v2Copy.releases.kicker} headline={v2Copy.releases.headline} mark="one release" />
        <div className="v2-rel-grid">
          <div className="v2-rel-board" id="v2RelBoard">
            <p className="v2-rel-bh v2-mono">
              <span>{v2Copy.releases.board}</span>
              <span className="v2-rel-clock v2-a" aria-hidden="true" />
            </p>
            <ol className="v2-rel-rows">
              {v2Releases.map((r) => (
                <li key={r.id} className={`v2-rel-row is-${r.status}`} data-id={r.id}>
                  <p className="v2-rel-line">
                    <span className="v2-rel-when v2-mono" data-flap>
                      {r.when}
                    </span>
                    <span className="v2-rel-title">
                      <b data-flap>{r.org}</b>
                      <span>{r.title}</span>
                    </span>
                    <span className="v2-rel-stat v2-mono" data-flap>
                      {STATUS[r.status]}
                    </span>
                  </p>
                  <p className="v2-rel-where v2-mono">{r.where}</p>
                  <div className="v2-rel-notes">
                    <Notes r={r} />
                  </div>
                </li>
              ))}
            </ol>
            <p className="v2-rel-edu v2-mono">
              <span>base image</span> {e.degree} · {e.school} ({e.alias})
            </p>
          </div>

          <div className="v2-rel-panel" id="v2RelPanel" aria-hidden="true">
            {v2Releases.map((r) => (
              <article key={r.id} className={`v2-rel-card is-${r.status}`} data-id={r.id}>
                <p className="v2-rel-card-h v2-mono">
                  <span>release notes</span>
                  <span>{r.when}</span>
                </p>
                <h3>
                  {r.title} <span>· {r.org}</span>
                </h3>
                <Notes r={r} />
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
