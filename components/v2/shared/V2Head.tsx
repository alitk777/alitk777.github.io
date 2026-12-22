import { v2No, v2Stage } from "@/content/v2";

/**
 * The shared chapter head: a build-stage kicker ([NN] stage · label) and a width-squeezed display headline.
 * `mark` wraps one phrase of the headline in the acid highlighter. The motion layer decodes the kicker and
 * "compiles" the headline words from narrow to full width; the static markup is already the final state.
 */
export function V2Head({
  ch,
  kicker,
  headline,
  mark,
  as: Tag = "h2",
  className = "",
}: {
  ch: string;
  kicker: string;
  headline: string;
  mark?: string;
  as?: "h2" | "h1";
  className?: string;
}) {
  const i = mark ? headline.indexOf(mark) : -1;
  return (
    <header className={`v2-head ${className}`}>
      <p className="v2-kick">
        <b>[{v2No(ch)}]</b>
        <span className="v2-kick-st">{v2Stage(ch)}</span>
        <span className="v2-kick-t">· {kicker}</span>
      </p>
      <Tag className="v2-h2">
        {i < 0 ? (
          headline
        ) : (
          <>
            {headline.slice(0, i)}
            <span className="v2-hl">{mark}</span>
            {headline.slice(i + (mark?.length ?? 0))}
          </>
        )}
      </Tag>
    </header>
  );
}
