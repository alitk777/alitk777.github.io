import { contacts, profile } from "@/content/profile";
import { cvVersions } from "@/content/versions";
import { CoreOrb } from "@/components/shared/CoreOrb";
import { PaletteButton, PrintButton, ReplayButton } from "@/components/chrome/ActionButtons";

// The living core returns. Every role and interest pops onto its orbit; the call to action sits beside it.
export function Finale() {
  const f = profile.finale;
  const links = contacts();
  return (
    <section id="finale" className="cv-sc cv-fin" aria-label="Contact">
      <div className="cv-fin-text">
        <p className="cv-kick" data-scramble>
          <i /> {f.kicker}
        </p>
        <h2 className="cv-h2 cv-fin-h cv-split">
          Let&apos;s build something <em>built to evolve.</em>
        </h2>
        <p className="cv-lead">{f.lead}</p>
        {links.length > 0 && (
          <ul className="cv-fin-links">
            {links.map((l) => (
              <li key={l.label}>
                <a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                  <span>{l.label}</span>
                  <b>{l.value}</b>
                </a>
              </li>
            ))}
          </ul>
        )}
        <div className="cv-fin-act">
          <PrintButton className="cv-btn cv-btn-solid" label="Save CV as PDF" />
          <ReplayButton className="cv-btn" />
          <PaletteButton className="cv-btn cv-btn-k" />
        </div>
        <nav className="cv-fin-vers" aria-label="Other versions of this CV">
          <p>Want another take on the same story?</p>
          <ul>
            {cvVersions.map((v) => (
              <li key={v.href}>
                <a href={v.href}>
                  <i>{v.tag}</i>
                  <b>{v.name}</b>
                  <small>{v.note}</small>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="cv-fin-orb">
        <CoreOrb variant="finale" />
      </div>
    </section>
  );
}
