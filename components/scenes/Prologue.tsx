import { profile } from "@/content/profile";
import { CoreOrb } from "@/components/shared/CoreOrb";

export function Prologue() {
  return (
    <section id="prologue" className="cv-sc cv-pro" aria-label="Prologue">
      <div className="cv-pro-text">
        <p className="cv-kick">
          <i /> Online CV · {profile.location}
        </p>
        <h1 className="cv-pro-name">
          <span className="cv-pro-first">{profile.name.first}</span>{" "}
          <span className="cv-pro-last">{profile.name.last}</span>
        </h1>
        <p className="cv-pro-role">
          <span className="cv-type" id="cvRoleType" data-words={profile.roles.join("|")}>
            {profile.title}
          </span>
          <i className="cv-caret" aria-hidden="true" />
        </p>
        <p className="cv-pro-tag">{profile.tagline}</p>
        <p className="cv-pro-lead">{profile.heroLead}</p>
        <div className="cv-cue" id="cvCue">
          <span className="cv-cue-mouse" aria-hidden="true">
            <i />
          </span>
          <span>
            Scroll to begin, or{" "}
            <button type="button" id="cvCuePlay" className="cv-cue-play">
              play the story
            </button>
          </span>
        </div>
      </div>
      <div className="cv-pro-map" id="cvProMap">
        <CoreOrb variant="prologue" />
      </div>
    </section>
  );
}
