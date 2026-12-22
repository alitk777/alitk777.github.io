import * as THREE from "three";
import { profile } from "@/content/profile";
import { v4Roles } from "@/content/v4";
import { FLOW, SIGNAL, STATIONS, RING_R, RIDE_LEAD, TAU, clamp, lerp, panAngle, rideAngle, rng, type FlowId } from "./kit";

/** one shape of the field: where every point sits in one chapter, its colour, size and reveal order */
export type Shape = {
  pos: Float32Array;
  col: Float32Array;
  /** per point: size (world units), reveal order (0..1, or -1 = always lit) */
  meta: Float32Array;
  center: THREE.Vector3;
  /** slow turn around the station (rad/s); shapes with packets keep 0 so the paths stay true */
  spin: number;
  /** idle drift amplitude */
  jitter: number;
  /** how far unrevealed points float away (assembly) */
  loose: number;
  /** breathing scale amplitude */
  breath: number;
  /** points this far behind the progress dim again (a reading window), 0 = off */
  trail: number;
  /** where the focus light goes for each list item, world space */
  nodes: THREE.Vector3[];
  nodeColor: THREE.Color[];
  /** the list lights from the last item to the first */
  rev?: boolean;
  /** polylines the light packets run along, world space */
  paths: { pts: THREE.Vector3[]; color: THREE.Color }[];
};

const tmp = new THREE.Color();
const PAL: FlowId[] = ["core", "ui", "svc", "data"];
/** the four flows as one gradient, t in 0..1 */
function pal(t: number, out = tmp) {
  const x = clamp(t) * 3;
  const i = Math.min(2, Math.floor(x));
  return out.copy(FLOW[PAL[i]]).lerp(FLOW[PAL[i + 1]], x - i);
}

function make(N: number, station: number, seed: number) {
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const meta = new Float32Array(N * 2);
  const [sx, sy, sz] = STATIONS[station];
  const r = rng(seed);
  let k = 0;
  const gauss = () => {
    const u = Math.max(1e-6, r());
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * r());
  };
  /** a point in station space */
  const put = (x: number, y: number, z: number, c: THREE.Color, bright: number, size: number, order = -1) => {
    if (k >= N) return false;
    pos[k * 3] = x + sx;
    pos[k * 3 + 1] = y + sy;
    pos[k * 3 + 2] = z + sz;
    col[k * 3] = c.r * bright;
    col[k * 3 + 1] = c.g * bright;
    col[k * 3 + 2] = c.b * bright;
    meta[k * 2] = size;
    meta[k * 2 + 1] = order;
    k++;
    return true;
  };
  const quota = (f: number) => Math.floor(N * f);
  /** whatever is left becomes faint dust around the station */
  const finish = (R = 46) => {
    while (k < N) {
      const d = new THREE.Vector3(gauss(), gauss() * 0.6, gauss()).normalize().multiplyScalar(R * (0.5 + r() * 0.8));
      put(d.x, d.y, d.z, pal(r()), 0.07, 0.08);
    }
  };
  const world = (x: number, y: number, z: number) => new THREE.Vector3(x + sx, y + sy, z + sz);
  return { pos, col, meta, r, gauss, put, quota, finish, world, count: () => k, center: new THREE.Vector3(sx, sy, sz) };
}
type M = ReturnType<typeof make>;

const base = (m: M, extra: Partial<Shape>): Shape => ({
  pos: m.pos,
  col: m.col,
  meta: m.meta,
  center: m.center,
  spin: 0,
  jitter: 0.15,
  loose: 0,
  breath: 0,
  trail: 0,
  nodes: [],
  nodeColor: [],
  paths: [],
  ...extra,
});

/** a fibonacci sphere: evenly spread points on a sphere */
const fib = (i: number, n: number, R: number) => {
  const y = 1 - (2 * (i + 0.5)) / n;
  const rr = Math.sqrt(1 - y * y);
  const a = i * 2.399963229728653;
  return new THREE.Vector3(Math.cos(a) * rr * R, y * R, Math.sin(a) * rr * R);
};

/** 0 · pure noise: the sample before the first step */
function noise(N: number): Shape {
  const m = make(N, 0, 11);
  while (m.count() < N) {
    const R = 22 * Math.pow(m.r(), 0.5) + Math.abs(m.gauss()) * 8;
    const d = new THREE.Vector3(m.gauss(), m.gauss(), m.gauss()).normalize().multiplyScalar(R);
    m.put(d.x * 1.5, d.y, d.z, pal(m.r()).lerp(SIGNAL, 0.2), 0.32 + m.r() * 0.5, 0.12 + m.r() * 0.14);
  }
  return base(m, { spin: 0.02, jitter: 1.8 });
}

/** the living core with orbits (who I am, and the finale) */
function core(N: number, station: number, R: number, orbits: { r: number; flow: FlowId; tilt: [number, number] }[], seed: number, drawOrbits: boolean): Shape {
  const m = make(N, station, seed);
  const surf = m.quota(0.5);
  for (let i = 0; i < surf; i++) {
    const p = fib(i, surf, R + m.gauss() * 0.12);
    const t = (Math.atan2(p.z, p.x) / TAU + 0.5 + p.y / R / 4 + 1) % 1;
    m.put(p.x, p.y, p.z, pal(t).lerp(SIGNAL, 0.32), 0.5 + m.r() * 0.2, 0.12);
  }
  const inner = m.quota(0.14);
  for (let i = 0; i < inner; i++) {
    const p = new THREE.Vector3(m.gauss(), m.gauss(), m.gauss()).normalize().multiplyScalar(R * 0.92 * Math.cbrt(m.r()));
    m.put(p.x, p.y, p.z, FLOW.core, 0.22, 0.1);
  }
  const per = m.quota(0.3 / orbits.length);
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  orbits.forEach((o, j) => {
    q.setFromEuler(e.set(o.tilt[0], 0, o.tilt[1]));
    for (let i = 0; i < per; i++) {
      const a = (i / per) * TAU;
      // three beads per orbit: denser, brighter clumps that read as moving lights when the core turns
      const bead = i % 9 === 0;
      const ba = bead ? Math.round((a / TAU) * 3) * (TAU / 3) + m.gauss() * 0.05 : a;
      const p = new THREE.Vector3(Math.cos(ba) * o.r, m.gauss() * 0.18, Math.sin(ba) * o.r).applyQuaternion(q);
      m.put(p.x, p.y, p.z, FLOW[o.flow], bead ? 1.1 : 0.42, bead ? 0.16 : 0.11, drawOrbits ? j * 0.18 : -1);
    }
  });
  m.finish(60);
  return base(m, { spin: 0.1, jitter: 0.1, breath: 0.03 });
}

/** 2 · the creed: one line of signal, its words as tokens above it */
function creed(N: number): Shape {
  const m = make(N, 2, 23);
  const words = profile.creed.line.split(" ");
  const n = words.length;
  const L = 72;
  const wave = (x: number) => new THREE.Vector3(x, Math.sin(x * 0.085) * 4.5 + Math.sin(x * 0.031 + 1) * 2.5, Math.cos(x * 0.06) * 5);
  const rib = m.quota(0.55);
  for (let i = 0; i < rib; i++) {
    const x = -L + m.r() * 2 * L;
    const w = (m.r() - 0.5) * 2.2 * (0.6 + 0.4 * Math.sin(x * 0.3));
    const p = wave(x);
    m.put(p.x, p.y + w * 0.5 + m.gauss() * 0.2, p.z + w * 0.8 + m.gauss() * 0.2, tmp.copy(FLOW.ui).lerp(SIGNAL, 0.45), 0.36, 0.1, ((x + L) / (2 * L)) * 0.95);
  }
  const tok = m.quota(0.35);
  for (let i = 0; i < tok; i++) {
    const j = i % n;
    const x0 = -60 + (120 * (j + 0.5)) / n;
    const c = wave(x0);
    const wl = 1.2 + words[j].length * 0.22;
    m.put(
      c.x + (m.r() - 0.5) * 2 * wl,
      c.y + 2.6 + (m.r() - 0.5) * 1.4,
      c.z + m.gauss() * 0.25,
      pal(j / (n - 1)),
      0.75,
      0.12,
      (j + 1) / (n + 3) / 1.08,
    );
  }
  m.finish(50);
  const pts = Array.from({ length: 64 }, (_, i) => wave(-L + (2 * L * i) / 63).add(m.center));
  return base(m, { jitter: 0.22, trail: 0.2, paths: [{ pts, color: SIGNAL }] });
}

/** 3 · the lifecycle: a ring the camera rides, six stations on it */
function cycle(N: number): Shape {
  const m = make(N, 3, 31);
  const flows: FlowId[] = ["core", "ui", "svc", "data", "ui", "core"];
  const at = (a: number) => new THREE.Vector3(Math.sin(a) * RING_R, Math.sin(a * 3) * 1.2, Math.cos(a) * RING_R);
  const nodeA = flows.map((_, k) => rideAngle((k + 0.5) / 6) + RIDE_LEAD);
  const ring = m.quota(0.55);
  for (let i = 0; i < ring; i++) {
    const a = m.r() * TAU;
    const p = at(a);
    // colour of the ring follows the nearest station
    let best = 0;
    let bd = 9;
    nodeA.forEach((na, k) => {
      const d = Math.abs(((a - na + TAU * 5.5) % TAU) - Math.PI);
      if (Math.PI - d < bd) {
        bd = Math.PI - d;
        best = k;
      }
    });
    m.put(p.x + m.gauss() * 0.4, p.y + m.gauss() * 0.4, p.z + m.gauss() * 0.4, FLOW[flows[best]], 0.38, 0.1);
  }
  const nodes = m.quota(0.32);
  for (let i = 0; i < nodes; i++) {
    const k = i % 6;
    const p = at(nodeA[k]);
    m.put(p.x + m.gauss() * 1.4, p.y + m.gauss() * 1.4, p.z + m.gauss() * 1.4, FLOW[flows[k]], 0.9, 0.12, (k + 0.1) / 6 / 1.08);
  }
  const disc = m.quota(0.13);
  for (let i = 0; i < disc; i++) {
    const a = m.r() * TAU;
    const rr = Math.sqrt(m.r()) * (RING_R - 3);
    m.put(Math.sin(a) * rr, -2 + m.gauss() * 0.3, Math.cos(a) * rr, FLOW.ui, 0.09, 0.08);
  }
  m.finish(50);
  const pts = Array.from({ length: 97 }, (_, i) => at((i / 96) * TAU).add(m.center));
  return base(m, {
    jitter: 0.18,
    nodes: nodeA.map((a) => at(a).add(m.center)),
    nodeColor: flows.map((f) => FLOW[f]),
    paths: [{ pts, color: FLOW.ui }, { pts: [...pts].reverse(), color: FLOW.svc }],
  });
}

/** 4 · Clean Architecture: four shells around the domain, cut open where the camera dives in */
function layers(N: number): Shape {
  const m = make(N, 4, 41);
  const L = profile.blueprint.layers;
  const radii = [4.5, 10, 15.5, 21];
  const axis = new THREE.Vector3(0, 0.12, 1).normalize();
  const open = Math.cos((32 * Math.PI) / 180);
  const dom = m.quota(0.16);
  for (let i = 0; i < dom; i++) {
    const p = new THREE.Vector3(m.gauss(), m.gauss(), m.gauss()).normalize().multiplyScalar(radii[0] * Math.pow(m.r(), 0.4));
    m.put(p.x, p.y, p.z, tmp.copy(FLOW[L[0].c as FlowId]).lerp(SIGNAL, 0.25), 0.7, 0.11);
  }
  const share = [0.092, 0.221, 0.407];
  for (let s = 1; s < 4; s++) {
    const R = radii[s];
    const c = FLOW[L[s].c as FlowId];
    const n = m.quota(share[s - 1]);
    for (let i = 0; i < n; ) {
      const kind = m.r();
      let p: THREE.Vector3;
      if (kind < 0.45) {
        const lon = (Math.floor(m.r() * 12) / 12) * TAU;
        const lat = (m.r() - 0.5) * Math.PI;
        p = new THREE.Vector3(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon));
      } else if (kind < 0.7) {
        const lat = ((Math.floor(m.r() * 5) + 0.5) / 5 - 0.5) * Math.PI;
        const lon = m.r() * TAU;
        p = new THREE.Vector3(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon));
      } else p = new THREE.Vector3(m.gauss(), m.gauss(), m.gauss()).normalize();
      if (p.dot(axis) > open) continue;
      p.multiplyScalar(R + m.gauss() * 0.08);
      m.put(p.x, p.y, p.z, c, kind < 0.7 ? 0.42 : 0.2, 0.1);
      i++;
    }
  }
  m.finish(40);
  const rim = (R: number) => new THREE.Vector3(0, Math.sin(0.62) * R, Math.cos(0.62) * R).add(m.center);
  return base(m, {
    jitter: 0.12,
    breath: 0.015,
    nodes: radii.map(rim),
    nodeColor: L.map((l) => FLOW[l.c as FlowId]),
    rev: true,
  });
}

/** 5 · the full stack: three strata the camera descends through */
function stack(N: number): Shape {
  const m = make(N, 5, 53);
  const S = profile.depth.strata;
  const ys = [15, 0, -15];
  for (let s = 0; s < 3; s++) {
    const c = FLOW[S[s].c as FlowId];
    const order = s / 3 / 1.08;
    const n = m.quota(0.23);
    for (let i = 0; i < n; i++) {
      let x = (m.r() - 0.5) * 60;
      let z = (m.r() - 0.5) * 40;
      const grid = m.r() < 0.55;
      if (grid) {
        if (m.r() < 0.5) x = Math.round(x / 3) * 3;
        else z = Math.round(z / 3) * 3;
      }
      const y = ys[s] + Math.sin(x * 0.18 + z * 0.12 + s) * 0.8;
      m.put(x, y + m.gauss() * 0.05, z, c, grid ? 0.36 : 0.16, 0.1, order);
    }
    const t = m.quota(0.06);
    for (let i = 0; i < t; i++) {
      const j = i % 4;
      const a = m.r() * TAU;
      const rr = Math.sqrt(m.r()) * 1.1;
      m.put(-21 + j * 14 + Math.cos(a) * rr, ys[s] + m.r() * 4.5, Math.sin(a) * rr, tmp.copy(c).lerp(SIGNAL, 0.3), 0.85, 0.12, order);
    }
  }
  const pipesAt: [number, number][] = [[-14, -10], [14, -10], [-14, 10], [14, 10], [0, -16], [0, 16]];
  const pipes = m.quota(0.12);
  for (let i = 0; i < pipes; i++) {
    const [x, z] = pipesAt[i % pipesAt.length];
    m.put(x + m.gauss() * 0.12, -18 + m.r() * 36, z + m.gauss() * 0.12, SIGNAL, 0.22, 0.08);
  }
  m.finish(48);
  return base(m, {
    jitter: 0.16,
    nodes: ys.map((y) => m.world(0, y + 2.5, 0)),
    nodeColor: S.map((s) => FLOW[s.c as FlowId]),
    paths: pipesAt.map(([x, z], i) => {
      const pts = [m.world(x, 18, z), m.world(x, -18, z)];
      return { pts: i % 2 ? pts.reverse() : pts, color: i % 2 ? FLOW.svc : FLOW.ui };
    }),
  });
}

/** 6 · the configurable platform: six parameter streams assemble one product */
function platform(N: number): Shape {
  const m = make(N, 6, 67);
  const flows: FlowId[] = ["core", "ui", "svc", "data", "ui", "svc"];
  const src = flows.map((_, k) => {
    const a = (k / 6) * TAU + 0.3;
    const el = Math.sin(k * 1.3) * 0.38;
    return new THREE.Vector3(Math.cos(a) * Math.cos(el) * 34, Math.sin(el) * 34, Math.sin(a) * Math.cos(el) * 34);
  });
  const ctrl = src.map((s) => new THREE.Vector3(-s.z, s.y * 0.4, s.x).multiplyScalar(0.55).add(s.clone().multiplyScalar(0.35)));
  const curve = src.map((s, k) => new THREE.QuadraticBezierCurve3(s, ctrl[k], new THREE.Vector3()));
  const G = 6;
  const step = 2.4;
  const off = ((G - 1) * step) / 2;
  const cube = m.quota(0.34);
  for (let i = 0; i < cube; i++) {
    const a = [Math.floor(m.r() * G), Math.floor(m.r() * G), Math.floor(m.r() * G)];
    const v = new THREE.Vector3(a[0] * step - off, a[1] * step - off, a[2] * step - off);
    if (m.r() < 0.5) {
      const ax = Math.floor(m.r() * 3);
      if (a[ax] < G - 1) v.setComponent(ax, v.getComponent(ax) + m.r() * step);
    } else v.add(new THREE.Vector3(m.gauss(), m.gauss(), m.gauss()).multiplyScalar(0.14));
    const d = v.length() / (off * Math.sqrt(3));
    m.put(v.x, v.y, v.z, tmp.copy(FLOW.ui).lerp(SIGNAL, 0.5), 0.5, 0.1, d * 0.8);
  }
  const streams = m.quota(0.36);
  for (let i = 0; i < streams; i++) {
    const k = i % 6;
    const s = m.r();
    const p = curve[k].getPoint(s);
    const th = 0.15 + (1 - s) * 0.4;
    m.put(p.x + m.gauss() * th, p.y + m.gauss() * th, p.z + m.gauss() * th, FLOW[flows[k]], 0.42, 0.1, k / 6 / 1.08);
  }
  const nodes = m.quota(0.18);
  for (let i = 0; i < nodes; i++) {
    const k = i % 6;
    const p = src[k];
    m.put(p.x + m.gauss() * 1.3, p.y + m.gauss() * 1.3, p.z + m.gauss() * 1.3, FLOW[flows[k]], 0.95, 0.12, k / 6 / 1.08);
  }
  m.finish(52);
  return base(m, {
    jitter: 0.14,
    loose: 15,
    nodes: src.map((s) => s.clone().add(m.center)),
    nodeColor: flows.map((f) => FLOW[f]),
    paths: curve.map((c, k) => ({ pts: c.getPoints(40).map((p) => p.add(m.center)), color: FLOW[flows[k]] })),
  });
}

/** 7 · leadership: five commitments, a team around them, seen from above */
function lead(N: number): Shape {
  const m = make(N, 7, 71);
  const nodes = Array.from({ length: 5 }, (_, k) => {
    const a = (k / 5) * TAU + 0.6;
    return new THREE.Vector3(Math.cos(a) * 17, 0, Math.sin(a) * 17);
  });
  const team = Array.from({ length: 46 }, () => {
    const a = m.r() * TAU;
    const rr = 6 + Math.sqrt(m.r()) * 25;
    return new THREE.Vector3(Math.cos(a) * rr, m.gauss() * 1.6, Math.sin(a) * rr);
  });
  const near = team.map((t) => nodes.reduce((b, n, i) => (n.distanceTo(t) < nodes[b].distanceTo(t) ? i : b), 0));
  const edges: [THREE.Vector3, THREE.Vector3, number][] = [];
  nodes.forEach((n, k) => edges.push([n, nodes[(k + 1) % 5], k], [n, nodes[(k + 2) % 5], k]));
  team.forEach((t, i) => edges.push([t, nodes[near[i]], near[i]]));
  const big = m.quota(0.22);
  for (let i = 0; i < big; i++) {
    const k = i % 5;
    const p = nodes[k];
    m.put(p.x + m.gauss() * 1.3, p.y + m.gauss() * 1.3, p.z + m.gauss() * 1.3, k % 2 ? tmp.copy(FLOW.core).lerp(SIGNAL, 0.3) : FLOW.core, 1, 0.13, k / 5 / 1.08);
  }
  const small = m.quota(0.18);
  for (let i = 0; i < small; i++) {
    const t = team[i % team.length];
    m.put(t.x + m.gauss() * 0.35, t.y + m.gauss() * 0.35, t.z + m.gauss() * 0.35, tmp.copy(FLOW.ui).lerp(FLOW.svc, (i % 7) / 7), 0.55, 0.1);
  }
  const lines = m.quota(0.42);
  for (let i = 0; i < lines; i++) {
    const [a, b] = edges[i % edges.length];
    const s = m.r();
    m.put(lerp(a.x, b.x, s), lerp(a.y, b.y, s), lerp(a.z, b.z, s), FLOW.core, 0.22, 0.08);
  }
  const ground = m.quota(0.15);
  for (let i = 0; i < ground; i++) {
    const ring = 1 + Math.floor(m.r() * 4);
    const a = m.r() * TAU;
    m.put(Math.cos(a) * ring * 8, -3, Math.sin(a) * ring * 8, FLOW.ui, 0.1, 0.08);
  }
  m.finish(50);
  return base(m, {
    jitter: 0.14,
    nodes: nodes.map((n) => n.clone().add(m.center)),
    nodeColor: nodes.map(() => FLOW.core),
    paths: team.slice(0, 24).map((t, i) => ({ pts: [t.clone().add(m.center), nodes[near[i]].clone().add(m.center)], color: i % 2 ? FLOW.ui : FLOW.svc })),
  });
}

/** where the career layers sit along the pass (local z) and where the camera is at progress p */
export const LAYER_Z = (k: number) => -56 + k * 16;
export const passZ = (p: number) => -74 + 128 * p;

/** 8 · the career as a deep network: one layer per role, the camera flies through them, input to output */
function pass(N: number): Shape {
  const m = make(N, 8, 83);
  const n = v4Roles.length;
  const layer = v4Roles.map((role, k) => {
    const count = 10 + Math.min(8, role.points.length * 2) + k;
    return Array.from({ length: count }, (_, j) => {
      const a = (j / count) * TAU + k * 0.3;
      const rr = j % 2 ? 9.5 : 6.5;
      return new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, LAYER_Z(k));
    });
  });
  const colorOf = (k: number) => new THREE.Color().copy(FLOW.data).lerp(FLOW.ui, k / Math.max(1, n - 1));
  const order = (k: number) => k / n / 1.08;
  const nodes = m.quota(0.4);
  for (let i = 0; i < nodes; i++) {
    const k = i % n;
    const L = layer[k];
    const p = L[Math.floor(m.r() * L.length)];
    m.put(p.x + m.gauss() * 0.3, p.y + m.gauss() * 0.3, p.z + m.gauss() * 0.3, colorOf(k), 0.75, 0.11, order(k));
  }
  const links: [THREE.Vector3, THREE.Vector3, number][] = [];
  for (let k = 0; k < n - 1; k++)
    layer[k].forEach((a, j) => {
      const B = layer[k + 1];
      links.push([a, B[(j * 3) % B.length], k], [a, B[(j * 5 + 2) % B.length], k]);
    });
  const lines = m.quota(0.4);
  for (let i = 0; i < lines; i++) {
    const [a, b, k] = links[Math.floor(m.r() * links.length)];
    const s = m.r();
    m.put(lerp(a.x, b.x, s), lerp(a.y, b.y, s), lerp(a.z, b.z, s), colorOf(k + s), 0.16, 0.08, order(k));
  }
  const tunnel = m.quota(0.16);
  for (let i = 0; i < tunnel; i++) {
    const a = m.r() * TAU;
    const rr = 16 + m.r() * 16;
    m.put(Math.cos(a) * rr, Math.sin(a) * rr, -80 + m.r() * 160, colorOf(m.r() * (n - 1)), 0.07, 0.08);
  }
  m.finish(60);
  const r2 = rng(7);
  const paths = Array.from({ length: 14 }, (_, i) => ({
    pts: layer.map((L) => L[Math.floor(r2() * L.length)].clone().add(m.center)),
    color: i % 2 ? FLOW.data : SIGNAL,
  }));
  return base(m, {
    jitter: 0.12,
    nodes: layer.map((L) => L[1].clone().add(m.center)),
    nodeColor: layer.map((_, k) => colorOf(k)),
    paths,
  });
}

/** 9 · the toolkit as an embedding space: ten clusters around the camera, lit as the gaze reaches them */
function embed(N: number): Shape {
  const m = make(N, 9, 97);
  const S = profile.skills;
  const g = S.length;
  const centers = S.map((_, k) => {
    const a = panAngle((k + 0.5) / g);
    const R = 30 + (k % 3) * 4;
    return new THREE.Vector3(Math.sin(a) * R, 2 + Math.sin(k * 1.9) * 6, Math.cos(a) * R);
  });
  const total = S.reduce((s, x) => s + x.items.length, 0);
  const cl = m.quota(0.7);
  const item = S.map((s, k) =>
    s.items.map(() => centers[k].clone().add(new THREE.Vector3(m.gauss(), m.gauss() * 0.8, m.gauss()).multiplyScalar(2.6))),
  );
  for (let i = 0; i < cl; i++) {
    // groups get points in proportion to their tools
    let pick = Math.floor(m.r() * total);
    let k = 0;
    while (pick >= S[k].items.length) pick -= S[k++].items.length;
    const c = item[k][pick];
    const hub = m.r() < 0.12;
    const sp = hub ? 0.2 : 0.55;
    m.put(c.x + m.gauss() * sp, c.y + m.gauss() * sp, c.z + m.gauss() * sp, FLOW[S[k].c as FlowId], hub ? 1 : 0.5, hub ? 0.13 : 0.1, k / g / 1.08);
  }
  const far = m.quota(0.3);
  for (let i = 0; i < far; i++) {
    const d = new THREE.Vector3(m.gauss(), m.gauss() * 0.7, m.gauss()).normalize().multiplyScalar(55 + m.r() * 35);
    m.put(d.x, d.y, d.z, pal(m.r()), 0.08, 0.1);
  }
  m.finish(60);
  return base(m, {
    jitter: 0.12,
    nodes: centers.map((c) => c.clone().add(m.center)),
    nodeColor: S.map((s) => FLOW[s.c as FlowId]),
  });
}

/** every chapter's shape, in film order; built in slices so the loader keeps moving */
export async function buildShapes(N: number, onStep: (k: number) => void, gap: () => Promise<void>) {
  const makers: Array<() => Shape> = [
    () => noise(N),
    () =>
      core(N, 1, 9, [
        { r: 15, flow: "core", tilt: [0.35, 0.1] },
        { r: 19.5, flow: "ui", tilt: [-0.5, 0.4] },
        { r: 24, flow: "svc", tilt: [0.15, -0.6] },
      ], 17, false),
    () => creed(N),
    () => cycle(N),
    () => layers(N),
    () => stack(N),
    () => platform(N),
    () => lead(N),
    () => pass(N),
    () => embed(N),
    () =>
      core(N, 10, 10, [
        { r: 16, flow: "core", tilt: [0.4, 0.15] },
        { r: 21, flow: "ui", tilt: [-0.55, 0.35] },
        { r: 27, flow: "svc", tilt: [0.2, -0.5] },
        { r: 33, flow: "data", tilt: [-0.15, -0.2] },
      ], 101, true),
  ];
  const out: Shape[] = [];
  for (let i = 0; i < makers.length; i++) {
    out.push(makers[i]());
    onStep((i + 1) / makers.length);
    await gap();
  }
  return out;
}
