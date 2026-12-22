/** autoplay: one "run" button; pressing it opens play/pause, restart and speed next to it */
export function V2Run() {
  return (
    <div className="v2-runc" id="v2Run" data-st="idle">
      <button className="v2-runc-btn" id="v2RunB" type="button" aria-expanded="false" aria-controls="v2RunP">
        <span className="v2-runc-ico" aria-hidden="true" />
        <span className="v2-sr">Story controls</span>
      </button>
      <div className="v2-runc-panel" id="v2RunP">
        <button type="button" data-a="toggle" className="v2-runc-tog">
          <span className="v2-runc-play">Run</span>
          <span className="v2-runc-pause">Pause</span>
        </button>
        <button type="button" data-a="restart" aria-label="Restart from the beginning">
          ↺
        </button>
        <span className="v2-runc-spd" role="group" aria-label="Speed">
          <button type="button" data-s="0.75">0.75×</button>
          <button type="button" data-s="1" className="on">
            1×
          </button>
          <button type="button" data-s="1.35">1.35×</button>
        </span>
      </div>
      <span className="v2-runc-st" id="v2RunSt" aria-live="polite" />
    </div>
  );
}
