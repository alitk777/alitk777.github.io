import { profile } from "@/content/profile";
import { v3Copy, v3Id } from "@/content/v3";
import { V3Head } from "../shared/V3Head";

export function V3Kit() {
  return (
    <section className="v3-act v3-kit" id={v3Id("kit")} data-ch="kit" data-prog="0.85,0.2" tabIndex={-1}>
      <div className="v3-in">
        <V3Head id="kit" title={v3Copy.kit.title} />
        <div className="v3-mods">
          {profile.skills.map((group, i) => (
            <article key={group.id} className={`v3-mod v3-c-${group.c}`} data-px={i % 2 === 0 ? 0.045 : -0.04}>
              <header>
                <h3>{group.group}</h3>
                <span>{String(group.items.length).padStart(2, "0")}</span>
              </header>
              <ul>
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <ul className="v3-interests" data-pxx="0.1">
          {profile.interests.map((interest) => (
            <li key={interest}>{interest}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
