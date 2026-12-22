import { profile } from "@/content/profile";
import { v2Copy, v2Id, v2No } from "@/content/v2";
import { V2Kernel } from "../shared/V2Kernel";

/** one letter of the giant name; the motion layer drives its width axis (--w) */
function Chars({ word }: { word: string }) {
  return (
    <>
      {word.split("").map((c, i) => (
        <span key={i} className="v2-boot-c">
          {c}
        </span>
      ))}
    </>
  );
}

// 00 · init. The whole build at once: the name set huge on the width axis, the living kernel standing in
// for the O of TAVAKOLI, the four roles cycling, and the tagline. Scroll zooms the camera through the O.
export function V2Boot() {
  const last = profile.name.last.toUpperCase();
  const o = last.indexOf("O");
  return (
    <section className="v2-ch v2-boot" id={v2Id("boot")} aria-labelledby="v2BootName">
      <div className="v2-in v2-boot-in">
        <p className="v2-kick v2-boot-kick">
          <b>[{v2No("boot")}]</b> init · {v2Copy.boot.kicker}
        </p>

        <h1 className="v2-boot-name" id="v2BootName" aria-label={`${profile.name.first} ${profile.name.last}`}>
          <span className="v2-boot-line" aria-hidden="true">
            <Chars word={profile.name.first.toUpperCase()} />
          </span>
          <span className="v2-boot-line" aria-hidden="true">
            <Chars word={last.slice(0, o)} />
            <span className="v2-boot-o" id="v2BootO">
              <span className="v2-boot-o-ghost">O</span>
              <V2Kernel id="v2BootKernel" className="v2-boot-k" />
            </span>
            <Chars word={last.slice(o + 1)} />
          </span>
        </h1>

        <div className="v2-boot-row">
          <p className="v2-boot-role v2-mono">
            <span className="v2-boot-prompt" aria-hidden="true">
              $ role
            </span>{" "}
            <span id="v2BootRole" data-words={profile.roles.join("|")}>
              {profile.roles[0]}
            </span>
            <span className="v2-boot-caret v2-a" aria-hidden="true" />
            <span className="v2-sr">: {profile.roles.join(", ")}</span>
          </p>
          <p className="v2-boot-tag">{profile.tagline}</p>
          <p className="v2-boot-lead">{profile.heroLead}</p>
        </div>

        <p className="v2-boot-cue v2-mono" id="v2Cue">
          <span className="v2-boot-cue-dot v2-a" aria-hidden="true" />
          {v2Copy.boot.cue}
          <button type="button" className="v2-boot-cue-run" id="v2CueRun">
            ▶ run
          </button>
        </p>
      </div>
    </section>
  );
}
