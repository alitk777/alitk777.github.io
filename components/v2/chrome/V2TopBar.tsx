import { profile } from "@/content/profile";
import { v2Id } from "@/content/v2";

export function V2TopBar() {
  return (
    <header className="v2-top">
      <a className="v2-top-id" href={`#${v2Id("boot")}`} aria-label="Back to the beginning">
        <span className="v2-top-mark" aria-hidden="true">
          {profile.monogram}
        </span>
        <span className="v2-top-name">
          {profile.name.first} <b>{profile.name.last}</b>
        </span>
        <span className="v2-top-ver" aria-hidden="true">
          v2 · the build
        </span>
      </a>
      <nav className="v2-top-vers" aria-label="Other versions">
        <a className="v2-top-classic" href="/v3" title="Open Prime, the cinematic version">
          Prime
        </a>
        <a className="v2-top-classic" href="/" title="Open the classic version of this CV">
          <span aria-hidden="true">↩</span> Classic version
        </a>
      </nav>
    </header>
  );
}
