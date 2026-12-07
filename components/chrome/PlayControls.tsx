// One button under the rail. Pressing it opens play/pause, restart, speed and sound next to it.
export function PlayControls() {
  return (
    <div className="cv-ply" id="cvPly" data-st="idle">
      <button type="button" className="cv-ply-main" id="cvPlyB" aria-expanded="false" aria-label="Story controls">
        <svg className="i-play" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 5.5v13l10.5-6.5z" />
        </svg>
        <svg className="i-pause" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 5v14M16 5v14" />
        </svg>
        <i className="cv-ply-ring" />
      </button>
      <div className="cv-ply-panel" role="group" aria-label="Autoplay">
        <button type="button" data-a="toggle" className="cv-ply-tg">
          <span className="t-play">Play</span>
          <span className="t-pause">Pause</span>
        </button>
        <button type="button" data-a="restart" aria-label="Restart from the beginning">
          ↺
        </button>
        <span className="cv-ply-spd">
          <button type="button" data-s="0.75">0.75×</button>
          <button type="button" data-s="1" className="on">
            1×
          </button>
          <button type="button" data-s="1.35">1.35×</button>
        </span>
        <button type="button" data-a="sound" className="cv-ply-snd" aria-pressed="false" aria-label="Typewriter sound">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9z" />
            <path className="w" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
          </svg>
        </button>
        <span className="cv-ply-st" id="cvPlySt" aria-live="polite" />
      </div>
    </div>
  );
}
