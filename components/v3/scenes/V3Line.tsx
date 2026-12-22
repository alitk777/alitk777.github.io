import { profile } from "@/content/profile";
import { v3Id, v3No } from "@/content/v3";

const words = profile.creed.line.split(/\s+/);

export function V3Line() {
  return (
    <section
      className="v3-act v3-line"
      id={v3Id("line")}
      data-ch="line"
      data-prog="0.95,0.72"
      tabIndex={-1}
      aria-labelledby="v3LineTitle"
    >
      <div className="v3-line-hold">
        <div className="v3-in v3-line-in">
          <p className="v3-kicker">
            {v3No("line")} <span aria-hidden="true">—</span> The line
          </p>
          <h2
            className="v3-line-words"
            id="v3LineTitle"
            style={{ ["--n" as string]: words.length }}
          >
            {words.map((word, i) => (
              <span className="v3-word" key={`${word}-${i}`} style={{ ["--i" as string]: i }}>
                {word}
              </span>
            ))}
          </h2>
          <p className="v3-line-follow">{profile.creed.follow}</p>
        </div>
      </div>
    </section>
  );
}
