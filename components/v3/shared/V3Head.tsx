import { v3Chapters, v3No } from "@/content/v3";

export function V3Head({ id, title, lead }: { id: string; title: string; lead?: string }) {
  const label = v3Chapters.find((c) => c.id === id)?.label ?? id;
  return (
    <header className="v3-head">
      <p className="v3-kicker">
        {v3No(id)} <span aria-hidden="true">—</span> {label}
      </p>
      <h2>{title}</h2>
      {lead ? <p className="v3-dek">{lead}</p> : null}
    </header>
  );
}
