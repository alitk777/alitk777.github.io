import { profile } from "@/content/profile";

const GLYPH: Record<string, React.ReactNode> = {
  Discover: (
    <>
      <circle cx="21" cy="21" r="11" />
      <path d="m29 29 9 9" />
      <path className="g-sweep" d="M21 13a8 8 0 0 1 8 8" />
    </>
  ),
  Model: (
    <>
      <circle cx="12" cy="14" r="4" />
      <circle cx="36" cy="12" r="4" />
      <circle cx="24" cy="34" r="4" />
      <path d="M15.5 16 21 31M32.5 14.5 27 31M16 13.6l16-1.2" />
    </>
  ),
  Architect: (
    <>
      <path className="g-l1" d="m24 8 16 8-16 8-16-8z" />
      <path className="g-l2" d="m8 24 16 8 16-8" />
      <path className="g-l3" d="m8 32 16 8 16-8" />
    </>
  ),
  Build: (
    <>
      <path d="m16 14-9 10 9 10M32 14l9 10-9 10" />
      <path className="g-blink" d="m27 10-6 28" />
    </>
  ),
  Deploy: (
    <g className="g-bob">
      <path d="M24 6c6 5 8 12 8 20l-4 6h-8l-4-6c0-8 2-15 8-20z" />
      <circle cx="24" cy="19" r="3" />
      <path d="m16 26-5 6 7 1M32 26l5 6-7 1M21 37l3 5 3-5" />
    </g>
  ),
  Evolve: (
    <g className="g-spin">
      <path d="M38 24a14 14 0 1 1-4.1-9.9" />
      <path d="M38 10v6h-6" />
      <circle cx="24" cy="24" r="3" />
    </g>
  ),
};

export function Lifecycle() {
  const l = profile.lifecycle;
  return (
    <section id="lifecycle" className="cv-sc cv-lc" aria-label={l.kicker}>
      <header className="cv-lc-head">
        <p className="cv-kick" data-scramble>
          <i /> {l.kicker}
        </p>
        <h2 className="cv-h2 cv-split">
          Not just the last mile. <em>The whole road.</em>
        </h2>
      </header>
      <div className="cv-lc-view">
        <div className="cv-lc-track" id="cvLcTrack">
          <div className="cv-lc-line" aria-hidden="true">
            <i className="cv-lc-fill" id="cvLcFill" />
          </div>
          {l.stations.map((s) => (
            <article className="cv-lc-st" key={s.k}>
              <span className="cv-lc-dot" aria-hidden="true" />
              <svg className="cv-lc-glyph" viewBox="0 0 48 48" aria-hidden="true">
                {GLYPH[s.t]}
              </svg>
              <span className="cv-lc-k">{s.k}</span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </article>
          ))}
        </div>
        <i className="cv-lc-token" id="cvLcToken" aria-hidden="true" />
      </div>
    </section>
  );
}
