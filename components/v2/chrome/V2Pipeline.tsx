import { v2Chapters, v2Id } from "@/content/v2";

/** bottom pipeline: one segment per chapter, the running stage fills; labels only on hover/focus */
export function V2Pipeline() {
  return (
    <nav className="v2-pn" id="v2Pn" aria-label="Chapters">
      <span className="v2-pn-stat" aria-hidden="true">
        <b id="v2PnNo">00</b>/{String(v2Chapters.length - 1).padStart(2, "0")} <span id="v2PnSt">init</span>
      </span>
      <ol className="v2-pn-list">
        {v2Chapters.map((c, i) => (
          <li key={c.id}>
            <a className="v2-pn-seg" href={`#${v2Id(c.id)}`} data-ch={c.id} aria-label={`${c.label} (${c.stage})`}>
              <span className="v2-pn-fill" />
              <span className="v2-pn-tip" aria-hidden="true">
                <b>{String(i).padStart(2, "0")}</b> {c.label}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
