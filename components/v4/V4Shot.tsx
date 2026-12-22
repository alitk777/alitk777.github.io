import { Fragment, type CSSProperties } from "react";
import { contacts, profile } from "@/content/profile";
import { fullName, v4, v4Roles, type V4Chapter } from "@/content/v4";

/** `--at` is the chapter progress (0..1) at which an item arrives */
const at = (v: number) => ({ "--at": v }) as CSSProperties;
const hex = (n: number) => `#${n.toString(16).padStart(6, "0")}`;
/** deterministic noise per character, so server and client render the same markup */
const hash = (n: number) => Math.abs(Math.sin(n * 12.9898 + 4.1414) * 43758.5453) % 1;

/** a headline whose letters resolve out of noise: each one starts blurred and displaced, at its own moment */
function Noisy({ text, seed }: { text: string; seed: number }) {
  let k = seed * 97;
  return (
    <span className="v4-ln-in" aria-hidden="true">
      {text.split(" ").map((word, wi, all) => (
        <Fragment key={wi}>
        <span className="v4-wd">
          {Array.from(word).map((ch) => {
            k++;
            const style = {
              "--d": hash(k).toFixed(3),
              "--jx": `${((hash(k + 0.31) - 0.5) * 0.9).toFixed(2)}em`,
              "--jy": `${((hash(k + 0.77) - 0.5) * 0.7).toFixed(2)}em`,
            } as CSSProperties;
            return (
              <span key={k} className="v4-ch" style={style}>
                {ch}
              </span>
            );
          })}
        </span>
        {wi < all.length - 1 ? " " : null}
        </Fragment>
      ))}
    </span>
  );
}

/** a sentence generated token by token as the chapter plays (`--p`), like a model writing it */
function Tokens({ text, className }: { text: string; className: string }) {
  const words = text.split(" ");
  return (
    <span className={className} style={{ "--n": words.length } as CSSProperties}>
      {words.map((w, i) => (
        <span key={i} className="v4-tok" style={{ "--w": i } as CSSProperties}>
          {w}{" "}
        </span>
      ))}
    </span>
  );
}

export function V4Shot({ chapter: ch, index }: { chapter: V4Chapter; index: number }) {
  const H = index === 0 ? "h1" : "h2";
  const creed = ch.id === "creed";
  const full = ch.head.join(" ");
  return (
    <section
      id={ch.id}
      className={`v4-shot v4-shot-${ch.id}`}
      data-flow={ch.flow}
      style={{ "--span": ch.span, "--sky": hex(ch.mood[0]), "--hor": hex(ch.mood[1]) } as CSSProperties}
      aria-labelledby={`v4-h-${ch.id}`}
    >
      <div className="v4-panel">
        <p className="v4-kicker">
          <span className="v4-kicker-n">{String(index).padStart(2, "0")}</span>
          <span data-scramble>{ch.kicker}</span>
        </p>
        <H id={`v4-h-${ch.id}`} className="v4-head" tabIndex={-1}>
          <span className="v4-sr">{full}</span>
          {creed ? (
            <span aria-hidden="true">
              <Tokens text={full} className="v4-gen" />
            </span>
          ) : (
            ch.head.map((l, i) => (
              <span key={i} className="v4-ln" style={{ "--i": i } as CSSProperties}>
                <Noisy text={l} seed={index * 10 + i} />
              </span>
            ))
          )}
        </H>
        <Body id={ch.id} />
      </div>
    </section>
  );
}

function Body({ id }: { id: V4Chapter["id"] }) {
  switch (id) {
    case "noise":
      return (
        <>
          <p className="v4-role">{profile.roles.join(" · ")}</p>
          <p className="v4-lede">
            {profile.tagline} {v4.intro}
          </p>
          <div className="v4-cue">
            <span>{v4.cue}</span>
            <button type="button" className="v4-cta v4-cta-ghost" data-play>
              {v4.play}
            </button>
          </div>
        </>
      );
    case "core":
      return (
        <>
          <div className="v4-who">
            <picture className="v4-portrait">
              <source srcSet="/img/portrait-square.webp" type="image/webp" />
              <img src="/img/portrait-square.jpg" width={720} height={720} alt={fullName} loading="lazy" decoding="async" />
            </picture>
            <p className="v4-lede">{profile.signal.lines[0]}</p>
          </div>
          {profile.signal.lines.slice(1).map((l) => (
            <p key={l} className="v4-lede v4-in" style={at(0.1)}>
              {l}
            </p>
          ))}
          <dl className="v4-facts">
            {profile.signal.facts.map((f, i) => (
              <div key={f.label} className="v4-in" style={at(0.2 + i * 0.14)}>
                <dt>{f.value}</dt>
                <dd>{f.label}</dd>
              </div>
            ))}
          </dl>
        </>
      );
    case "creed":
      return (
        <>
          <p className="v4-lede v4-in" style={at(0.82)}>
            {profile.creed.follow}
          </p>
          <p className="v4-by">{fullName}</p>
        </>
      );
    case "cycle":
      return (
        <ol className="v4-stations" data-steps={profile.lifecycle.stations.length}>
          {profile.lifecycle.stations.map((s) => (
            <li key={s.k}>
              <small>{s.k}</small>
              <b>{s.t}</b>
              <span>{s.d}</span>
            </li>
          ))}
        </ol>
      );
    case "layers":
      return (
        <>
          <p className="v4-lede">{profile.blueprint.lead}</p>
          {/* the camera dives from the outside in, so the list lights from the last layer to the first */}
          <ol className="v4-layers" data-steps={profile.blueprint.layers.length} data-rev>
            {profile.blueprint.layers.map((l) => (
              <li key={l.t} data-flow={l.c}>
                <b>{l.t}</b>
                <span>{l.d}</span>
              </li>
            ))}
          </ol>
          <p className="v4-tags">{profile.blueprint.tags.join(" · ")}</p>
        </>
      );
    case "stack":
      return (
        <>
          <p className="v4-lede">{profile.depth.lead}</p>
          <ol className="v4-strata" data-steps={profile.depth.strata.length}>
            {profile.depth.strata.map((s) => (
              <li key={s.t} data-flow={s.c}>
                <b>{s.t}</b>
                <span>{s.items.join(" · ")}</span>
              </li>
            ))}
          </ol>
        </>
      );
    case "platform":
      return (
        <>
          <p className="v4-lede">{profile.flagship.lead}</p>
          <ul className="v4-params" data-steps={profile.flagship.params.length}>
            {profile.flagship.params.map((p, i) => (
              <li key={p} data-flow={(["core", "ui", "svc", "data", "ui", "svc"] as const)[i % 6]}>
                {p}
              </li>
            ))}
          </ul>
          <p className="v4-out v4-in" style={at(0.86)}>
            <small>{v4.outputLabel}</small> {profile.flagship.outcome}
          </p>
        </>
      );
    case "lead":
      return (
        <ol className="v4-commit" data-steps={profile.lead.commitments.length}>
          {profile.lead.commitments.map((c) => (
            <li key={c.t}>
              <b>{c.t}</b>
              <span>{c.d}</span>
            </li>
          ))}
        </ol>
      );
    case "pass":
      return (
        <>
          <ol className="v4-roles" data-steps={v4Roles.length}>
            {v4Roles.map((r) => (
              <li key={r.id}>
                <time>{r.start.slice(-4)}</time>
                <b>{r.title}</b>
                <span>
                  {r.company} · {r.span}
                </span>
              </li>
            ))}
          </ol>
          <p className="v4-note">{v4.educationLine}</p>
        </>
      );
    case "embed":
      return (
        <ul className="v4-groups" data-steps={profile.skills.length}>
          {profile.skills.map((g) => (
            <li key={g.id} data-flow={g.c}>
              <b>{g.group}</b>
              <small>{v4.ui.tools(g.items.length)}</small>
              <span>{g.items.join(" · ")}</span>
            </li>
          ))}
        </ul>
      );
    case "signal": {
      const links = contacts();
      return (
        <>
          <p className="v4-lede">{profile.finale.lead}</p>
          <p className="v4-output" aria-label={profile.tagline}>
            <small aria-hidden="true">{v4.outputLabel}</small>
            <span aria-hidden="true">
              <Tokens text={profile.tagline} className="v4-gen v4-gen-out" />
            </span>
          </p>
          {links.length ? (
            <div className="v4-actions">
              {links.map((l, i) => (
                <a key={l.href} className={`v4-cta${i ? " v4-cta-ghost" : ""}`} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
                  {l.label}
                </a>
              ))}
            </div>
          ) : null}
          <div className="v4-end">
            <button type="button" className="v4-replay" data-replay>
              {v4.ui.replay}
            </button>
            <nav aria-label="Other versions">
              {v4.versions.map((v) => (
                <a key={v.href} href={v.href}>
                  {v.label}
                </a>
              ))}
            </nav>
          </div>
        </>
      );
    }
  }
}
