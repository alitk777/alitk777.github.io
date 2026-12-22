import type { CSSProperties } from "react";
import { profile } from "@/content/profile";
import { fullName, stepOf, v4, v4Chapters, v4Starts } from "@/content/v4";

const W = 640;
const H = 40;
const N = 220;
/** the timeline is the sampling itself: pure noise on the left, a clean signal on the right (same on every visit) */
const curve = (() => {
  let d = "";
  for (let i = 0; i <= N; i++) {
    const x = i / N;
    const clean = Math.sin(x * Math.PI * 7) * 0.32 + Math.sin(x * Math.PI * 2.2) * 0.12;
    const n = ((Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1) - 0.5) * 2;
    const noise = n * 0.9 * Math.pow(1 - x, 1.4);
    const y = H / 2 - (clean * (0.3 + 0.7 * x) + noise) * (H / 2 - 3);
    d += `${i ? "L" : "M"}${((x * W) | 0) + 0.5} ${y.toFixed(1)}`;
  }
  return d;
})();

/** loader dots: each starts somewhere random and settles on the grid as the field loads */
const DOTS = Array.from({ length: 49 }, (_, i) => {
  const r = (k: number) => ((Math.abs(Math.sin((i + 1) * k) * 43758.5453) % 1) - 0.5) * 2;
  return { "--dx": `${(r(12.9898) * 26).toFixed(1)}px`, "--dy": `${(r(78.233) * 26).toFixed(1)}px` } as CSSProperties;
});

// Chrome of the film: sampling loader, a top bar with the running diffusion step, the denoising timeline
// (scrubber, play, speed) and the scan veil that hides long jumps.
export function V4Chrome() {
  return (
    <>
      <div className="v4-loader" id="v4Loader" role="status">
        <div className="v4-loader-grid" aria-hidden="true">
          {DOTS.map((s, i) => (
            <i key={i} style={s} />
          ))}
        </div>
        <p>
          {v4.loader} <span id="v4Pct">0%</span>
        </p>
      </div>

      <header className="v4-top">
        <a className="v4-brand" href="#noise">
          <b>{profile.monogram}</b>
          <span>{fullName}</span>
        </a>
        <p className="v4-hud" aria-hidden="true">
          <span>
            t=<b id="v4Step">{stepOf(0)}</b>
          </span>
          <small id="v4Label">{v4Chapters[0].label}</small>
        </p>
        <nav className="v4-versions" aria-label="Other versions">
          {v4.versions.map((v) => (
            <a key={v.href} href={v.href}>
              {v.label}
            </a>
          ))}
        </nav>
      </header>

      <nav className="v4-dock" aria-label={v4.ui.timeline}>
        <button type="button" className="v4-btn v4-btn-play" id="v4Play" aria-pressed="false" aria-label={v4.ui.play}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path className="v4-i-play" d="M8 5.5v13l11-6.5z" />
            <path className="v4-i-pause" d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" />
          </svg>
        </button>
        <button type="button" className="v4-btn v4-btn-speed" id="v4Speed" aria-label={v4.ui.speed}>
          1×
        </button>
        <div className="v4-track" id="v4Track">
          <svg className="v4-curve" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            <path d={curve} />
          </svg>
          <svg className="v4-curve v4-curve-lit" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            <path d={curve} />
          </svg>
          <i className="v4-track-head" aria-hidden="true" />
          <ol>
            {v4Chapters.map((ch, i) => (
              <li key={ch.id} style={{ left: `${(v4Starts[i] * 100).toFixed(2)}%` }}>
                <a href={`#${ch.id}`} data-i={i} aria-label={`t=${stepOf(v4Starts[i])}, ${ch.label}`}>
                  <span>
                    <b>t={stepOf(v4Starts[i])}</b> {ch.label}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </nav>

      <div className="v4-veil" id="v4Veil" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <i key={i} style={{ "--r": i } as CSSProperties} />
        ))}
        <p id="v4VeilT" />
      </div>
    </>
  );
}
