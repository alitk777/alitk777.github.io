// Boot curtain: a terminal types who this is, then the letterbox opens onto the prologue.
// Without the motion layer it clears itself (CSS timeout / preboot guard).
export function IntroCurtain() {
  return (
    <div className="cv-intro" id="cvIntro" aria-hidden="true">
      <div className="cv-intro-bar cv-intro-top" />
      <div className="cv-intro-bar cv-intro-bot" />
      <div className="cv-intro-term">
        <p className="cv-intro-line">
          <span className="cv-intro-prompt">~ $</span> <span id="cvIntroCmd" />
          <i className="cv-caret" />
        </p>
        <p className="cv-intro-out" id="cvIntroOut" />
        <div className="cv-intro-load">
          <i id="cvIntroBar" />
        </div>
      </div>
    </div>
  );
}
