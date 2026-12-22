import gsap from "gsap";
import { boxes, clamp, flag, lerp, plateau, qa } from "../dom";
import { headIn } from "../text";
import { chapter } from "../chapter";
import type { Ctx, Scene } from "../types";

/**
 * 03 · lifecycle — the staircase. The camera climbs diagonally (the track slides left and sinks) while
 * the kernel hops tread to tread in an arc; each job card goes queued → running → passed as it lands.
 */
export function pipeline(ctx: Ctx): Scene {
  const world = document.getElementById("v2LifeWorld");
  const track = document.getElementById("v2LifeTrack");
  const token = document.getElementById("v2LifeToken");
  const steps = world ? qa<HTMLElement>(".v2-life-step", world) : [];
  let geo = { ww: 0, tw: 0, tk: 58, s: [] as { cx: number; top: number; h: number }[] };
  const measure = () => {
    if (!world || !track || !steps.length) return;
    const m = boxes(track, steps);
    const ww = world.clientWidth;
    const last = m.b[m.b.length - 1];
    geo = {
      ww,
      tw: last.x + last.w,
      tk: token?.offsetWidth || 58,
      s: m.b.map((b) => ({ cx: b.x + b.w / 2, top: b.y, h: b.h })),
    };
  };
  const c = chapter(ctx, "pipeline", 3.2, { onRefresh: measure });
  if (!c || !world || !track || !token || !steps.length) return { beats: [] };
  measure();
  const { tl, sec } = c;
  const n = steps.length;
  const split = headIn(tl, sec, 0);

  tl.fromTo(steps, { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.4, stagger: 0.05, ease: "power3.out" }, 0)
    .fromTo(token, { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(2)" }, 0.3);

  const o = { p: 0 };
  const R = 6;
  tl.fromTo(
    o,
    { p: 0 },
    {
      p: 1,
      duration: R,
      onUpdate: () => {
        const g = geo;
        if (!g.s.length) return;
        const pos = plateau(o.p, n - 1, 0.42);
        const k = Math.min(n - 2, Math.floor(pos));
        const f = pos - k;
        const A = g.s[Math.max(0, k)];
        const B = g.s[Math.min(n - 1, k + 1)];
        const cx = lerp(A.cx, B.cx, f);
        const top = lerp(A.top, B.top, f) - Math.sin(Math.PI * f) * 46;
        // token sits on the tread (its box is bottom-left anchored in the track)
        gsap.set(token, { x: cx - g.tk / 2, y: top - track.offsetHeight + 4 });
        // camera: keep the token a third in from the left, sink as the stairs rise
        const camX = clamp(cx - g.ww * 0.36, 0, Math.max(0, g.tw - g.ww));
        const camY = (lerp(A.h, B.h, f) - g.s[0].h) * 0.55;
        gsap.set(track, { x: -camX, y: camY });
        steps.forEach((s, i) => {
          const done = o.p >= 0.999 || pos > i + 0.5;
          flag(s, "is-pass", done);
          flag(s, "is-run", !done && Math.abs(pos - i) <= 0.5);
        });
      },
    },
    0.2
  ).to({}, { duration: 0.6 });

  return {
    beats: [...steps.map((_, i) => c.beat((0.2 + (R * i) / (n - 1)) / tl.duration(), 1.6, 1.6)), c.beat(1, 1.5)],
    chapters: { pipeline: c.land(0) },
    dispose() {
      c.dispose();
      split?.revert();
      steps.forEach((s) => s.classList.remove("is-run", "is-pass"));
    },
  };
}
