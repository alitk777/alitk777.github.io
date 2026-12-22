import { profile } from "@/content/profile";
import { v3Copy, v3Id, v3No } from "@/content/v3";

export function V3Overture() {
  return (
    <section className="v3-act v3-ov" id={v3Id("overture")} data-ch="overture" tabIndex={-1} aria-labelledby="v3Name">
      <div className="v3-ov-clip">
        <p className="v3-ghost" id="v3Ghost" aria-hidden="true">
          {v3Copy.overture.mark}
        </p>
        <i className="v3-shaft v3-shaft-a" id="v3ShaftA" aria-hidden="true" />
        <i className="v3-shaft v3-shaft-b" id="v3ShaftB" aria-hidden="true" />

        <div className="v3-ov-cam" id="v3OvCam">
          <p className="v3-kicker">
            {v3No("overture")} <span aria-hidden="true">—</span> Overture
            <span className="v3-kicker-dim"> · {profile.location}</span>
          </p>
          <h1 id="v3Name">
            <span id="v3First">{profile.name.first}</span>
            <span id="v3Last">{profile.name.last}</span>
          </h1>
          <span className="v3-ov-rule" id="v3Rule" aria-hidden="true" />
          <p className="v3-roles" id="v3Roles" aria-hidden="true">
            {profile.roles.map((role) => (
              <span className="v3-role" key={role}>
                {role}
              </span>
            ))}
          </p>
          <p className="v3-sr">{profile.roles.join(", ")}</p>
          <p className="v3-ov-tag">{profile.tagline}</p>
          <p className="v3-ov-lead">{profile.heroLead}</p>
        </div>

        <p className="v3-cue" id="v3Cue">
          <b aria-hidden="true" />
          {v3Copy.overture.cue}
        </p>
      </div>
    </section>
  );
}
