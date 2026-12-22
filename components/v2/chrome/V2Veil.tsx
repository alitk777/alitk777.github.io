import { V2Tiles } from "./V2Tiles";

/** long-jump veil: tiles drop in, the page snaps behind them, tiles lift */
export function V2Veil() {
  return (
    <div className="v2-veil" id="v2Veil" aria-hidden="true">
      <V2Tiles className="v2-veil-tiles" />
      <span className="v2-veil-lbl" id="v2VeilLbl" />
    </div>
  );
}
