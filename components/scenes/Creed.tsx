import { profile } from "@/content/profile";

// A real typewriter: the carriage (platen + sheet) travels under a fixed strike point,
// the sheet feeds up one line at every carriage return, keys dip as letters land.
export function Creed() {
  const c = profile.creed;
  const keys = Array.from({ length: 33 }, (_, i) => i);
  return (
    <section id="creed" className="cv-sc cv-creed" aria-label={c.kicker}>
      <p className="cv-kick cv-creed-kick">
        <i /> {c.kicker}
      </p>
      <div className="cv-tw" id="cvTw">
        <div className="cv-tw-window">
          <div className="cv-tw-carriage" id="cvTwCarriage">
            <div className="cv-tw-paper" id="cvTwPaper">
              <blockquote className="cv-tw-text" id="cvTwText">
                {c.line}
              </blockquote>
            </div>
            <div className="cv-tw-roller" aria-hidden="true">
              <i className="k l" />
              <i className="k r" />
            </div>
          </div>
          <i className="cv-tw-guide" aria-hidden="true" />
          <div className="cv-tw-body" aria-hidden="true">
            <div className="cv-tw-keys" id="cvTwKeys">
              {keys.map((k) => (
                <i key={k} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="cv-creed-after">
        <p className="cv-creed-follow">{c.follow}</p>
        <p className="cv-creed-sig">
          — {profile.name.first} {profile.name.last}
        </p>
      </div>
    </section>
  );
}
