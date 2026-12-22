import { profile } from "@/content/profile";
import { v3Copy, v3Id } from "@/content/v3";
import { V3Head } from "../shared/V3Head";

export function V3Frames() {
  const edu = profile.education;
  return (
    <section
      className="v3-act v3-frames"
      id={v3Id("frames")}
      data-ch="frames"
      data-prog="0.92,0.12"
      tabIndex={-1}
    >
      <div className="v3-in v3-frames-in">
        <V3Head id="frames" title={v3Copy.frames.title} />
        <div className="v3-spine" aria-hidden="true">
          <i />
        </div>
        <ol className="v3-frame-list">
          {profile.experience.map((role, i) => (
            <li key={role.id} className="v3-frame" data-px={i % 2 === 0 ? 0.055 : -0.05}>
              <div className="v3-sprocket" aria-hidden="true" />
              <article>
                <header>
                  <span className="v3-frame-no" data-px={i % 2 === 0 ? -0.07 : 0.065}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="v3-frame-when">
                    {role.start} – {role.end}
                    {role.end === "Present" ? <em>Now</em> : null}
                  </p>
                </header>
                <h3>{role.title}</h3>
                <p className="v3-frame-org">
                  {role.company} <span>· {role.place} · {role.mode}</span>
                </p>
                <p className="v3-frame-line">{role.headline}</p>
                {role.points.length > 0 ? (
                  <ul>
                    {role.points.slice(0, i < 2 ? 2 : 1).map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                ) : null}
                {role.stack && role.stack.length > 0 ? (
                  <ul className="v3-chips">
                    {role.stack.map((chip) => (
                      <li key={chip}>{chip}</li>
                    ))}
                  </ul>
                ) : null}
              </article>
              <div className="v3-sprocket" aria-hidden="true" />
            </li>
          ))}
          <li className="v3-frame v3-frame-edu" data-px="0.04">
            <div className="v3-sprocket" aria-hidden="true" />
            <article>
              <header>
                <span className="v3-frame-no">ED</span>
                <p className="v3-frame-when">Education</p>
              </header>
              <h3>{edu.degree}</h3>
              <p className="v3-frame-org">
                {edu.school} <span>· {edu.alias}</span>
              </p>
            </article>
            <div className="v3-sprocket" aria-hidden="true" />
          </li>
        </ol>
      </div>
    </section>
  );
}
