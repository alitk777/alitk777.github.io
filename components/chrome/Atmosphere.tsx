// Film grain, aurora drift, a pointer glow and a hair-thin progress line. All decorative, all pointer-events: none.
export function Atmosphere() {
  return (
    <div className="cv-atmo" aria-hidden="true">
      <div className="cv-aurora">
        <i />
        <i />
        <i />
      </div>
      <div className="cv-grain" />
      <div className="cv-glow" id="cvGlow" />
      <div className="cv-progress">
        <i id="cvProgress" />
      </div>
    </div>
  );
}
