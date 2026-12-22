import { profile } from "@/content/profile";
import { v3Id } from "@/content/v3";
import { V3Head } from "../shared/V3Head";

export function V3Reel() {
  const life = profile.lifecycle;
  return (
    <section className="v3-act v3-reel" id={v3Id("reel")} data-ch="reel" tabIndex={-1}>
      <div className="v3-reel-stage">
        <div className="v3-in v3-reel-head">
          <V3Head id="reel" title={life.headline} />
        </div>
        <div className="v3-reel-window">
          <div className="v3-playhead" aria-hidden="true" />
          <ol id="v3Track" className="v3-reel-track">
            {life.stations.map((station, i) => (
              <li key={station.k} className="v3-stop" data-px={i % 2 === 0 ? 0.05 : -0.045}>
                <span className="v3-stop-k">{station.k}</span>
                <h3>{station.t}</h3>
                <p>{station.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
