import { Fragment } from "react";
import { profile } from "@/content/profile";
import { v2Id, v2No } from "@/content/v2";

// The three phrases the highlighter marks. The sentence itself is his own, kept verbatim.
const MARKS = ["thoughtful architecture", "pragmatic engineering decisions", "continuous refinement"];

type Piece = { text: string; mark: boolean };

/** cuts the verbatim line into marked / unmarked pieces without changing a single character */
function pieces(line: string): Piece[] {
  const out: Piece[] = [];
  let rest = line;
  while (rest) {
    let hit = -1;
    let m = "";
    for (const k of MARKS) {
      const i = rest.indexOf(k);
      if (i >= 0 && (hit < 0 || i < hit)) {
        hit = i;
        m = k;
      }
    }
    if (hit < 0) {
      out.push({ text: rest, mark: false });
      break;
    }
    if (hit > 0) out.push({ text: rest.slice(0, hit), mark: false });
    out.push({ text: m, mark: true });
    rest = rest.slice(hit + m.length);
  }
  return out;
}

/** words as spans, spaces kept as real text nodes so copy/paste and screen readers see the exact sentence */
function Words({ text }: { text: string }) {
  const parts = text.split(/(\s+)/);
  return (
    <>
      {parts.map((p, i) =>
        /^\s+$/.test(p) || !p ? (
          <Fragment key={i}>{p}</Fragment>
        ) : (
          <span key={i} className="v2-pr-w">
            {p}
          </span>
        )
      )}
    </>
  );
}

// 02 · principle. A read-along: a reading head moves through his sentence, each word compiles from a
// narrow grey draft to full-width ink, and the highlighter swipes under the three ideas that carry it.
export function V2Principle() {
  const c = profile.creed;
  return (
    <section className="v2-ch v2-pr" id={v2Id("principle")}>
      <div className="v2-in v2-pr-in">
        <p className="v2-kick">
          <b>[{v2No("principle")}]</b> principle · {c.kicker}
        </p>
        <blockquote className="v2-pr-quote">
          <p className="v2-pr-line">
            {pieces(c.line).map((p, i) =>
              p.mark ? (
                <span key={i} className="v2-hl v2-pr-hl">
                  <Words text={p.text} />
                </span>
              ) : (
                <Words key={i} text={p.text} />
              )
            )}
            <span className="v2-pr-head v2-a" aria-hidden="true" />
          </p>
        </blockquote>
        <div className="v2-pr-follow">
          <svg className="v2-pr-loop v2-a" viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r="24" pathLength={100} />
            <path d="M50 14 L57 22 L47 25" />
          </svg>
          <p>{c.follow}</p>
        </div>
      </div>
    </section>
  );
}
