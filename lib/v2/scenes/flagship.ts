import gsap from "gsap";
import { boxes, clamp01, flag, qa } from "../dom";
import { headIn } from "../text";
import { chapter } from "../chapter";
import type { Ctx, Scene } from "../types";

/**
 * 06 · Core Insurance — truck and rack focus. The camera starts close on the configuration console;
 * switches flip one by one and each change runs down the bus as a packet that fills a slot on the
 * product. Then the camera trucks across to the product, focus racks onto it and it goes live.
 */
export function flagship(ctx: Ctx): Scene {
  const rig = document.getElementById("v2FlRig");
  const con = document.getElementById("v2FlCon");
  const prod = document.getElementById("v2FlProd");
  const pk = document.getElementById("v2FlPk");
  const bus = rig?.querySelector<HTMLElement>(".v2-fl-bus") ?? null;
  // bus ends in rig space: the packet travels from a to b (horizontal on wide screens, vertical on narrow)
  let g = { ax: 0, ay: 0, bx: 0, by: 0, cx: 0, rw: 1 };
  const measure = () => {
    if (!rig || !bus || !con) return;
    const m = boxes(rig, [bus, con]);
    const b = m.b[0];
    const vertical = b.h > b.w * 1.5 || getComputedStyle(bus).rotate === "90deg";
    g = vertical
      ? { ax: 0, ay: b.y, bx: 0, by: b.y + b.h, cx: m.b[1].x + m.b[1].w / 2, rw: m.w }
      : { ax: b.x, ay: 0, bx: b.x + b.w, by: 0, cx: m.b[1].x + m.b[1].w / 2, rw: m.w };
  };
  const c = chapter(ctx, "flagship", 3, { onRefresh: measure });
  if (!c || !rig || !con || !prod || !pk || !bus) return { beats: [] };
  measure();
  const { tl, sec } = c;
  const params = qa<HTMLElement>(".v2-fl-param", con);
  const slots = qa<HTMLElement>(".v2-fl-slot", prod);
  const n = params.length;
  const split = headIn(tl, sec.querySelector(".v2-fl-text") ?? sec, 0);

  tl.fromTo(".v2-fl-lead", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.4)
    // close on the console
    .fromTo(
      rig,
      // origin on the top edge: the rig grows downwards and never climbs into the headline
      { scale: 1.22, x: () => (g.rw / 2 - g.cx) * 1.22 * 0.6, transformOrigin: "50% 0%" },
      { scale: 1.08, x: () => (g.rw / 2 - g.cx) * 1.08 * 0.5, duration: 3.6 },
      0
    )
    .fromTo(prod, { filter: "blur(3px)", opacity: 0.55 }, { filter: "blur(1.5px)", opacity: 0.8, duration: 3.6 }, 0);

  const o = { p: 0 };
  const R = 3.2;
  tl.fromTo(
    o,
    { p: 0 },
    {
      p: 1,
      duration: R,
      onUpdate: () => {
        const s = clamp01(o.p) * n; // param index + travel fraction
        const k = Math.min(n - 1, Math.floor(s));
        const f = s - k;
        params.forEach((el, i) => flag(el, "is-on", i < k || (i === k && f > 0.08) || o.p >= 1));
        slots.forEach((el, i) => flag(el, "is-on", i < k || (i === k && f > 0.92) || o.p >= 1));
        const t = clamp01((f - 0.1) / 0.8);
        const on = o.p < 1 && f > 0.08 && f < 0.95;
        gsap.set(pk, { x: g.ax + (g.bx - g.ax) * t, y: g.ay + (g.by - g.ay) * t, autoAlpha: on ? 1 : 0 });
      },
    },
    0.4
  )
    // truck across, rack focus onto the product, it goes live
    .to(rig, { scale: 1, x: 0, duration: 1.4, ease: "power2.inOut" }, 3.7)
    .to(prod, { filter: "blur(0px)", opacity: 1, duration: 1, ease: "power2.out" }, 3.8)
    .fromTo(con, { filter: "blur(0px)", opacity: 1 }, { filter: "blur(1.5px)", opacity: 0.6, duration: 0.8, immediateRender: false }, 3.8)
    .fromTo(prod, { scale: 1 }, { scale: 1.04, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out", immediateRender: false }, 5.12)
    // deep focus again: the whole rig readable, as on the static page
    .to(con, { filter: "blur(0px)", opacity: 1, duration: 0.7 }, 5.6)
    .fromTo(".v2-fl-notes li", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.1 }, 5.6)
    .to({}, { duration: 0.8 });
  // the product is live from 5.1 on, whichever way the visitor scrubs
  tl.eventCallback("onUpdate", () => flag(prod, "is-live", tl.time() >= 5.1));

  return {
    beats: [c.beat(0.4 / tl.duration(), 1, 3), c.beat(3.7 / tl.duration(), 1.2, 1.6), c.beat(1, 3.5, 2)],
    chapters: { flagship: c.land(0) },
    dispose() {
      c.dispose();
      split?.revert();
      params.forEach((el) => el.classList.remove("is-on"));
      slots.forEach((el) => el.classList.remove("is-on"));
      prod.classList.remove("is-live");
    },
  };
}
