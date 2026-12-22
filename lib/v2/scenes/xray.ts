import { flag, qa } from "../dom";
import { headIn } from "../text";
import { chapter } from "../chapter";
import type { Ctx, Scene } from "../types";

const URLS = ["layer://interface", "layer://services", "layer://data"];

/**
 * 05 · full stack — the x-ray. The window swings in on its own axis, then a scan bar sweeps across it
 * twice: the first pass peels the interface off the services, the second peels the services off the data.
 * The address bar and the strata list follow which layer is exposed. Drives --xs/--xa/--xb/--xo on the window.
 */
export function xray(ctx: Ctx): Scene {
  const c = chapter(ctx, "xray", 2.8);
  const win = document.getElementById("v2XrWin");
  if (!c || !win) return { beats: [] };
  const { tl, sec } = c;
  const strata = qa<HTMLElement>(".v2-xr-s", sec);
  const url = document.getElementById("v2XrUrl");
  const split = headIn(tl, sec.querySelector(".v2-xr-text") ?? sec, 0);

  const v = { xs: 0, xa: 0, xb: 0, xo: 0 };
  let layer = -1;
  const paint = () => {
    win.style.setProperty("--xs", v.xs.toFixed(2));
    win.style.setProperty("--xa", v.xa.toFixed(2));
    win.style.setProperty("--xb", v.xb.toFixed(2));
    win.style.setProperty("--xo", v.xo.toFixed(3));
    const L = v.xb >= 50 ? 2 : v.xa >= 50 ? 1 : 0;
    if (L !== layer) {
      layer = L;
      if (url) url.textContent = URLS[L];
      strata.forEach((s, i) => flag(s, "is-on", i === L));
    }
  };

  tl.fromTo(".v2-xr-lead", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.4)
    .fromTo(strata, { autoAlpha: 0, x: -30 }, { autoAlpha: 1, x: 0, duration: 0.45, stagger: 0.12, ease: "power2.out" }, 0.6)
    .fromTo(win, { rotationY: -24, rotationX: 8, scale: 0.9, transformPerspective: 1400 }, { rotationY: 0, rotationX: 0, scale: 1, duration: 1.2, ease: "power2.out" }, 0)
    // pass 1: the interface comes off
    .fromTo(v, { xo: 0 }, { xo: 1, duration: 0.2, onUpdate: paint }, 1.2)
    .fromTo(v, { xs: 0, xa: 0 }, { xs: 100, xa: 100, duration: 1.6, ease: "power1.inOut", onUpdate: paint, immediateRender: false }, 1.3)
    .to(v, { xo: 0, duration: 0.15, onUpdate: paint }, 2.9)
    .fromTo(v, { xs: 100 }, { xs: 0, duration: 0.01, onUpdate: paint, immediateRender: false }, 3.1)
    .to({}, { duration: 0.6 }, 3.1)
    // pass 2: the services come off, the data is left
    .to(v, { xo: 1, duration: 0.2, onUpdate: paint }, 3.7)
    .to(v, { xs: 100, xb: 100, duration: 1.6, ease: "power1.inOut", onUpdate: paint }, 3.8)
    .to(v, { xo: 0, duration: 0.2, onUpdate: paint }, 5.4)
    .to({}, { duration: 0.9 });
  paint();

  return {
    beats: [c.beat(1.2 / tl.duration(), 1.2, 3), c.beat(3.3 / tl.duration(), 1.8, 2), c.beat(1, 3, 2)],
    chapters: { xray: c.land(0) },
    dispose() {
      c.dispose();
      split?.revert();
      ["--xs", "--xa", "--xb", "--xo"].forEach((k) => win.style.removeProperty(k));
      strata.forEach((s) => s.classList.remove("is-on"));
      if (url) url.textContent = URLS[0];
    },
  };
}
