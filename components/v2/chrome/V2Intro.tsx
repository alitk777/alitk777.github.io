import { V2Tiles } from "./V2Tiles";

/** curtain: a tile wall with a compile counter; the motion layer lifts it, CSS clears it if motion never boots */
export function V2Intro() {
  return (
    <div className="v2-intro" id="v2Intro" aria-hidden="true">
      <V2Tiles className="v2-intro-tiles" />
      <div className="v2-intro-meter">
        <span className="v2-intro-lbl">building alireza.tavakoli</span>
        <span className="v2-intro-num" id="v2IntroNum">
          00
        </span>
        <span className="v2-intro-bar">
          <i id="v2IntroBar" />
        </span>
      </div>
    </div>
  );
}
