// Scroll-linked depth for /v3. One pass per frame.
//
//  data-px="s"   vertical offset = (viewport centre − element centre) × s
//  data-pxx="s"  the same distance, applied sideways
//  data-rot="d"  tilt in degrees across one viewport of travel
//  data-z="s"    scale offset across one viewport of travel
//  data-prog="a,b"  sets --p from 0 to 1 while the block crosses the viewport
//
// x/y use the CSS `translate` property. Rotation and scale use --v3-r / --v3-s,
// so they never share a transform with GSAP. Progress eases in both directions.

type Plane = {
  el: HTMLElement;
  sy: number;
  sx: number;
  rot: number;
  z: number;
  top: number;
  h: number;
  lastMove: string;
  lastVar: string;
};

type Prog = {
  el: HTMLElement;
  a: number;
  b: number;
  top: number;
  h: number;
  cur: number;
  last: string;
};

const num = (v: string | undefined, d = 0) => {
  const n = v === undefined || v === "" ? NaN : Number(v);
  return Number.isFinite(n) ? n : d;
};

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function createParallax(root: HTMLElement) {
  const wide = matchMedia("(min-width: 900px)");
  let planes: Plane[] = [];
  let progs: Prog[] = [];
  let vh = innerHeight;
  let vw = innerWidth;

  const skip = (el: HTMLElement) => {
    if (el.closest("#v3-overture, #v3-line")) return true;
    if (wide.matches && el.closest("#v3-reel")) return true;
    return false;
  };

  function collect() {
    const soft = wide.matches ? 1 : 0.62;
    planes = [];
    root.querySelectorAll<HTMLElement>("[data-px],[data-pxx],[data-rot],[data-z]").forEach((el) => {
      if (skip(el)) return;
      planes.push({
        el,
        sy: num(el.dataset.px) * soft,
        sx: num(el.dataset.pxx) * soft,
        rot: num(el.dataset.rot) * soft,
        z: num(el.dataset.z) * soft,
        top: 0,
        h: 0,
        lastMove: "",
        lastVar: "",
      });
    });
    progs = [];
    root.querySelectorAll<HTMLElement>("[data-prog]").forEach((el) => {
      const [a, b] = (el.dataset.prog ?? "").split(",");
      progs.push({ el, a: num(a, 0.85), b: num(b, 0.25), top: 0, h: 0, cur: -1, last: "" });
    });
  }

  function measure(y: number) {
    vh = innerHeight;
    vw = innerWidth;
    for (const p of planes) {
      p.el.style.translate = "";
      p.el.style.removeProperty("--v3-r");
      p.el.style.removeProperty("--v3-s");
    }
    for (const p of planes) {
      const r = p.el.getBoundingClientRect();
      p.top = r.top + y;
      p.h = r.height;
      p.lastMove = "";
      p.lastVar = "";
    }
    for (const p of progs) {
      const r = p.el.getBoundingClientRect();
      p.top = r.top + y;
      p.h = r.height;
      p.last = "";
    }
  }

  function update(y: number, dt: number, snap = false) {
    const mid = y + vh / 2;
    const capY = Math.min(vh * 0.12, 86);
    const capX = Math.min(vw * 0.075, 64);
    const k = snap ? 1 : 1 - Math.exp(-dt / 280);

    for (const p of planes) {
      const center = p.top + p.h / 2;
      const d = mid - center;
      if (Math.abs(d) > vh * 1.6 + p.h) continue;
      const ty = clamp(d * p.sy, -capY, capY);
      const tx = clamp(d * p.sx, -capX, capX);
      const move = `${tx.toFixed(2)}px ${ty.toFixed(2)}px`;
      if (move !== p.lastMove) {
        p.el.style.translate = move;
        p.lastMove = move;
      }
      if (p.rot || p.z) {
        const unit = clamp(d / vh, -1, 1);
        const vars = `${(unit * p.rot).toFixed(3)}deg ${(1 + unit * p.z).toFixed(4)}`;
        if (vars !== p.lastVar) {
          const [rot, scale] = vars.split(" ");
          p.el.style.setProperty("--v3-r", rot);
          p.el.style.setProperty("--v3-s", scale);
          p.lastVar = vars;
        }
      }
    }

    for (const p of progs) {
      const y0 = p.top - vh * p.a;
      const y1 = p.top + p.h - vh * p.b;
      const t = y1 <= y0 ? 1 : clamp((y - y0) / (y1 - y0), 0, 1);
      if (p.cur < 0 || snap) p.cur = t;
      else p.cur += (t - p.cur) * k;
      const v = p.cur.toFixed(4);
      if (v !== p.last) {
        p.el.style.setProperty("--p", v);
        p.last = v;
      }
    }
  }

  function refresh(y: number) {
    for (const p of planes) {
      p.el.style.translate = "";
      p.el.style.removeProperty("--v3-r");
      p.el.style.removeProperty("--v3-s");
    }
    collect();
    measure(y);
    update(y, 16, true);
  }

  function destroy() {
    for (const p of planes) {
      p.el.style.translate = "";
      p.el.style.removeProperty("--v3-r");
      p.el.style.removeProperty("--v3-s");
    }
    for (const p of progs) p.el.style.removeProperty("--p");
    planes = [];
    progs = [];
  }

  return { refresh, update, destroy, wide };
}
