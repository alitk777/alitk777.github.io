import { v4, v4Chapters } from "@/content/v4";
import { V4Chrome } from "@/components/v4/V4Chrome";
import { V4Shot } from "@/components/v4/V4Shot";
import { V4Boot } from "@/components/v4/V4Boot";

// Eleven steps of one sampling pass. The markup is the still version (readable without JS or motion);
// the motion layer turns it into one camera take through a single field of points that the scroll denoises.
export default function V4Page() {
  return (
    <>
      <a className="v4-skip" href="#core">
        {v4.ui.skip}
      </a>
      <canvas className="v4-canvas" id="v4Canvas" aria-hidden="true" />
      <div className="v4-grade" aria-hidden="true" />
      <V4Chrome />
      <main id="v4" className="v4-main">
        {v4Chapters.map((ch, i) => (
          <V4Shot key={ch.id} chapter={ch} index={i} />
        ))}
      </main>
      <V4Boot />
    </>
  );
}
