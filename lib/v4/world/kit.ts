import * as THREE from "three";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** mostly eased, a little linear: a move that never fully stops inside a hold */
export const soft = (p: number) => smooth(0, 1, p) * 0.7 + p * 0.3;
export const TAU = Math.PI * 2;

/** deterministic random, so every visit samples the same world */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** the four flows of the profile; each colour means one flow everywhere (page, field, timeline) */
export const FLOW = {
  core: new THREE.Color(0xa68cff),
  ui: new THREE.Color(0x4fd6ff),
  svc: new THREE.Color(0x46f0b0),
  data: new THREE.Color(0xffb54a),
};
export type FlowId = keyof typeof FLOW;
export const SIGNAL = new THREE.Color(0xf2fbff);

/** one place per chapter; the field streams from one to the next and the camera follows */
export const STATIONS: [number, number, number][] = [
  [0, 0, 0], // noise
  [0, 0, 0], // core: the noise collapses into it
  [84, 6, -34], // creed
  [176, 0, -14], // cycle
  [236, 0, -116], // layers
  [196, 0, -226], // stack
  [96, 0, -282], // platform
  [0, 0, -224], // lead
  [-76, 0, -152], // pass (flies towards +z)
  [-66, 0, -12], // embed
  [0, 0, 0], // signal: back to the core
];

/** the lifecycle ride: camera angle on the ring at progress p, and how far ahead it looks */
export const RING_R = 26;
export const rideAngle = (p: number) => lerp(-0.9, 5.2, soft(p));
export const RIDE_LEAD = 0.78;
/** the embedding pan: look angle from inside the space at progress p. It rests on each of the ten
 *  clusters and whips to the next one, so even a narrow phone frame always holds a cluster. */
export const PAN_STOPS = 10;
export const panAngle = (p: number) => {
  const u = p * PAN_STOPS - 0.5;
  const k = Math.floor(u);
  const g = (k + smooth(0.55, 1, u - k) + 0.5) / PAN_STOPS;
  return lerp(-0.15, TAU * 0.86, g);
};

/** how present chapter n is right now (1 while it holds, crossfading during the flight) */
export const presence = (n: number, i: number, trans: number) =>
  n === i ? 1 - smooth(0, 0.45, trans) : n === i + 1 ? smooth(0.55, 1, trans) : 0;

/** a soft round light for halos (additive, so it never darkens) */
export function haloTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.16, "rgba(255,255,255,0.55)");
  grd.addColorStop(0.5, "rgba(255,255,255,0.1)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
