// Cloud veil for long jumps (2+ chapters away). Clouds are injected by the motion layer.
export function Veil() {
  return (
    <div className="cv-veil" id="cvVeil" aria-hidden="true">
      <div className="cv-veil-base" />
      <div className="cv-veil-title">
        <span id="cvVeilK" />
        <b id="cvVeilT" />
      </div>
    </div>
  );
}
