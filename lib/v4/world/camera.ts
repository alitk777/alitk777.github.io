import * as THREE from "three";
import { clamp, ease, lerp, panAngle, RIDE_LEAD, RING_R, rideAngle, soft, STATIONS } from "./kit";
import { passZ } from "./shapes";

type P = [number, number, number];
type Shot = {
  /** camera position and target at chapter progress p, relative to the chapter's station */
  at: (p: number) => [P, P];
  /** lens at progress p (degrees) */
  fov: (p: number) => number;
  /** horizon roll at progress p (radians) */
  roll?: (p: number) => number;
  /** control point used when flying out (leave forwards, not back through the shape) */
  exit?: P;
};

const mix = (a: P, b: P, t: number): P => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const orbit = (a: number, r: number, y: number): P => [Math.sin(a) * r, y, Math.cos(a) * r];
const fixed = (v: number) => () => v;
const ring = (a: number, r: number, y: number): P => [Math.sin(a) * r, y, Math.cos(a) * r];

// Eleven chapters, eleven different moves: push in, orbit, lateral track, ride, dive through the shells,
// vertical descent, roll, crane to top-down, fly-through, pan from inside, pull away.
const SHOTS: Shot[] = [
  { fov: fixed(42), at: (p) => [[0, 4, lerp(120, 76, soft(p))], [0, 0, 0]] },
  {
    fov: fixed(38),
    at: (p) => {
      const k = soft(p);
      return [orbit(lerp(0.3, 2.5, k), lerp(50, 36, k), lerp(16, 5, k)), [0, 0, 0]];
    },
  },
  {
    fov: fixed(36),
    at: (p) => {
      const x = lerp(-62, 60, soft(p));
      return [[x, 4, 40], [x + 6, 1, 0]];
    },
  },
  {
    fov: fixed(56),
    at: (p) => {
      const a = rideAngle(p);
      return [ring(a, RING_R + 7, 5 + Math.sin(a * 2) * 0.8), ring(a + RIDE_LEAD, RING_R, 0)];
    },
  },
  {
    fov: (p) => lerp(48, 30, soft(p)),
    exit: [0, 30, 60],
    at: (p) => {
      const k = soft(p);
      return [[lerp(8, 0, k), lerp(14, 1.6, k), lerp(80, 8.4, k)], [0, lerp(-1, 0.4, k), 0]];
    },
  },
  {
    fov: fixed(44),
    at: (p) => {
      const k = soft(p);
      // the aim crosses the strata (y 15 / 0 / -15) as the caption lights them and stops just under Data
      const y = lerp(37, -9, k);
      return [[lerp(-14, 10, k), y, lerp(50, 42, k)], [lerp(-4, 4, k), y - 13, 0]];
    },
  },
  {
    fov: fixed(40),
    roll: (p) => lerp(-0.42, 0.2, soft(p)),
    at: (p) => {
      const k = soft(p);
      return [orbit(lerp(-0.7, 1.2, k), lerp(60, 46, k), lerp(5, 15, k)), [0, 0, 0]];
    },
  },
  {
    fov: fixed(42),
    at: (p) => {
      const k = soft(p);
      return [mix([0, 5, 46], [0, 72, 8], k), [0, 0, lerp(-2, 0, k)]];
    },
  },
  {
    fov: fixed(58),
    exit: [0, 10, 120],
    at: (p) => {
      const z = passZ(p);
      return [[Math.sin(p * 4) * 1.4, 1.4 + Math.cos(p * 3) * 0.8, z], [0, 0, z + 40]];
    },
  },
  {
    fov: fixed(54),
    at: (p) => {
      const a = panAngle(p);
      return [[0, 2, 0], [Math.sin(a) * 30, 2 + Math.sin(p * 5) * 1.5, Math.cos(a) * 30]];
    },
  },
  {
    fov: fixed(40),
    at: (p) => {
      const k = ease(clamp(p / 0.9));
      return [orbit(lerp(0, 0.55, k), lerp(40, 132, k), lerp(6, 38, k)), [0, lerp(0, 6, k), 0]];
    },
  },
];

export function makeCameraPath() {
  const a = { pos: new THREE.Vector3(), tgt: new THREE.Vector3(), fov: 40, roll: 0 };
  const b = { pos: new THREE.Vector3(), tgt: new THREE.Vector3(), fov: 40, roll: 0 };
  const c1 = new THREE.Vector3();
  const c2 = new THREE.Vector3();
  const back = new THREE.Vector3();
  const curve = new THREE.CubicBezierCurve3();

  const sample = (i: number, p: number, out: typeof a) => {
    const s = SHOTS[i];
    const [pos, tgt] = s.at(p);
    const [x, y, z] = STATIONS[i];
    out.pos.set(pos[0] + x, pos[1] + y, pos[2] + z);
    out.tgt.set(tgt[0] + x, tgt[1] + y, tgt[2] + z);
    out.fov = s.fov(p);
    out.roll = s.roll?.(p) ?? 0;
  };

  /** chapter i at progress p, or the flight (trans 0..1) from its end to the start of the next; returns fov, roll */
  const at = (i: number, p: number, trans: number, pos: THREE.Vector3, tgt: THREE.Vector3): [number, number] => {
    sample(i, p, a);
    if (trans <= 0 || i >= SHOTS.length - 1) {
      pos.copy(a.pos);
      tgt.copy(a.tgt);
      return [a.fov, a.roll];
    }
    sample(i, 1, a);
    sample(i + 1, 0, b);
    const d = a.pos.distanceTo(b.pos);
    const exit = SHOTS[i].exit;
    if (exit) {
      const [x, y, z] = STATIONS[i];
      c1.set(exit[0] + x, exit[1] + y, exit[2] + z);
    } else {
      back.subVectors(a.pos, a.tgt).normalize();
      c1.copy(a.pos).addScaledVector(back, d * 0.16);
      c1.y += d * 0.2;
    }
    back.subVectors(b.pos, b.tgt).normalize();
    c2.copy(b.pos).addScaledVector(back, d * 0.16);
    c2.y += d * 0.2;
    const k = ease(trans);
    curve.v0.copy(a.pos);
    curve.v1.copy(c1);
    curve.v2.copy(c2);
    curve.v3.copy(b.pos);
    curve.getPoint(k, pos);
    tgt.lerpVectors(a.tgt, b.tgt, ease(clamp(trans * 1.12)));
    return [lerp(a.fov, b.fov, k), lerp(a.roll, b.roll, k)];
  };
  return { at };
}
