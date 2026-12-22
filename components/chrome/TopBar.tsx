import { profile } from "@/content/profile";
import { PaletteButton, PrintButton, ThemeButton } from "./ActionButtons";
import { VersionsMenu } from "./VersionsMenu";

export function TopBar() {
  return (
    <header className="cv-top" id="cvTop">
      <a className="cv-top-id" href="#prologue" aria-label="Back to the beginning">
        <span className="cv-mono-mark">{profile.monogram}</span>
        <span className="cv-top-name">
          {profile.name.first} <b>{profile.name.last}</b>
        </span>
      </a>
      <div className="cv-top-act">
        <VersionsMenu />
        <PrintButton className="cv-top-btn" label="Save CV" />
        <ThemeButton className="cv-top-btn cv-top-theme" />
        <PaletteButton className="cv-top-btn cv-top-k" />
      </div>
    </header>
  );
}
