import * as THREE from "three";
import type { Shape } from "./shapes";
import { rng, smooth } from "./kit";

// One field of points for the whole film. It only ever holds two shapes: the chapter it is in (A) and the
// next one (B). Every shape's buffers are uploaded once; changing chapter just swaps which two are bound.
// Between two shapes each point dissolves into noise and resolves again: the diffusion step, made visible.
const VERT = /* glsl */ `
  attribute vec3 aA; attribute vec3 aB; attribute vec3 aCA; attribute vec3 aCB; attribute vec2 aMA; attribute vec2 aMB; attribute vec4 aSeed;
  uniform float uMix, uTime, uScale, uPA, uPB, uIntro, uPtrOn, uTrA, uTrB;
  uniform vec3 uCA, uCB, uPtr, uBall;
  uniform vec4 uKA, uKB; // spin, jitter, loose, breath
  varying vec3 vCol; varying float vA;
  vec3 turn(vec3 p, vec3 c, float a, float br, float ph){
    vec3 d = p - c; float s = sin(a), co = cos(a);
    d = vec3(co * d.x + s * d.z, d.y, -s * d.x + co * d.z);
    return c + d * (1.0 + br * sin(uTime * 1.3 + ph * 0.3));
  }
  float reveal(float ord, float p, float tr){
    if (ord < 0.0) return 1.0;
    float r = smoothstep(ord - 0.05, ord + 0.02, p * 1.08);
    // a reading window: what the camera has passed dims again
    return tr > 0.0 ? r * mix(0.22, 1.0, smoothstep(p - tr - 0.14, p - tr, ord)) : r;
  }
  void main(){
    // each point leaves at its own moment, so the morph is a flow and not a jump
    float t = clamp(uMix * 1.2 - aSeed.x * 0.2, 0.0, 1.0);
    t = t * t * (3.0 - 2.0 * t);
    vec3 dir = normalize(aSeed.yzw - 0.5 + 0.0001);
    float rA = reveal(aMA.y, uPA, uTrA);
    float rB = reveal(aMB.y, uPB, uTrB);
    vec3 a = turn(aA, uCA, uTime * uKA.x, uKA.w, aSeed.x * 6.283) + dir * (1.0 - rA) * uKA.z;
    vec3 b = turn(aB, uCB, uTime * uKB.x, uKB.w, aSeed.x * 6.283) + dir * (1.0 - rB) * uKB.z;
    vec3 p = mix(a, b, t);
    float mid = sin(3.14159 * t);
    // mid-flight the shape collapses into a ball of noise that travels ahead of the camera, then opens as the next one
    vec3 ball = uBall + dir * (3.5 + aSeed.z * 9.0);
    p = mix(p, ball, mid * 0.78);
    float jit = mix(uKA.y, uKB.y, t) + mid * 4.0;
    float ph = aSeed.x * 6.283;
    p += vec3(sin(uTime * 0.71 + ph + p.y * 0.13), sin(uTime * 0.63 + ph * 1.3 + p.z * 0.13), sin(uTime * 0.57 + ph * 1.7 + p.x * 0.13))
       * jit * (0.35 + aSeed.y * 0.65);
    p += dir * (1.0 - uIntro) * (24.0 + aSeed.z * 30.0);
    // the pointer parts the field a little
    vec3 dp = p - uPtr; float dl = length(dp);
    p += dp / (dl + 0.001) * uPtrOn * smoothstep(8.0, 0.0, dl) * 3.2;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float depth = max(0.001, -mv.z);
    float rev = max(mix(rA, rB, t), mid * 0.8);
    float px = mix(aMA.x, aMB.x, t) * (0.6 + 0.4 * rev) * (1.0 + mid * 0.7) * uScale / depth;
    // sub-pixel points keep their light instead of flickering
    float k = clamp(px / 1.6, 0.0, 1.0);
    gl_PointSize = clamp(max(px, 1.6), 0.0, 42.0);
    vCol = mix(aCA, aCB, t) * (0.16 + 0.84 * rev) * (1.0 - mid * 0.3) * k;
    vA = smoothstep(0.6, 4.0, depth) * (1.0 - smoothstep(220.0, 520.0, depth));
    gl_Position = projectionMatrix * mv;
  }`;
const FRAG = /* glsl */ `
  varying vec3 vCol; varying float vA;
  void main(){
    vec2 d = gl_PointCoord - 0.5;
    float r = dot(d, d) * 4.0;
    if (r > 1.0) discard;
    float a = 1.0 - r;
    gl_FragColor = vec4(vCol * a * a * vA, 1.0);
  }`;

type Bound = { pos: THREE.BufferAttribute; col: THREE.BufferAttribute; meta: THREE.BufferAttribute };

export function createField(scene: THREE.Scene, shapes: Shape[], N: number) {
  const geo = new THREE.BufferGeometry();
  const bound: Bound[] = shapes.map((s) => ({
    pos: new THREE.BufferAttribute(s.pos, 3),
    col: new THREE.BufferAttribute(s.col, 3),
    meta: new THREE.BufferAttribute(s.meta, 2),
  }));
  const seed = new Float32Array(N * 4);
  const r = rng(5);
  for (let i = 0; i < seed.length; i++) seed[i] = r();
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 4));
  // three needs a `position`; the shader never reads it, the first shape stands in
  geo.setAttribute("position", bound[0].pos);
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(80, 0, -130), 2000);

  const uniforms = {
    uMix: { value: 0 },
    uTime: { value: 0 },
    uScale: { value: 600 },
    uPA: { value: 0 },
    uPB: { value: 0 },
    uIntro: { value: 0 },
    uPtrOn: { value: 0 },
    uTrA: { value: 0 },
    uTrB: { value: 0 },
    uCA: { value: new THREE.Vector3() },
    uCB: { value: new THREE.Vector3() },
    uPtr: { value: new THREE.Vector3(0, -9999, 0) },
    uBall: { value: new THREE.Vector3() },
    uKA: { value: new THREE.Vector4() },
    uKB: { value: new THREE.Vector4() },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);

  let pair = -1;
  const bind = (i: number) => {
    const j = Math.min(shapes.length - 1, i + 1);
    const A = bound[i];
    const B = bound[j];
    geo.setAttribute("aA", A.pos);
    geo.setAttribute("aCA", A.col);
    geo.setAttribute("aMA", A.meta);
    geo.setAttribute("aB", B.pos);
    geo.setAttribute("aCB", B.col);
    geo.setAttribute("aMB", B.meta);
    const a = shapes[i];
    const b = shapes[j];
    uniforms.uCA.value.copy(a.center);
    uniforms.uCB.value.copy(b.center);
    uniforms.uKA.value.set(a.spin, a.jitter, a.loose, a.breath);
    uniforms.uKB.value.set(b.spin, b.jitter, b.loose, b.breath);
    uniforms.uTrA.value = a.trail;
    uniforms.uTrB.value = b.trail;
  };
  /** upload every shape once while the loader is still up, so no chapter stalls on its first visit */
  const warm = (renderer: THREE.WebGLRenderer, camera: THREE.Camera) => {
    for (let i = 0; i < shapes.length; i += 2) {
      bind(i);
      renderer.render(scene, camera);
    }
    pair = -1;
  };

  return {
    warm,
    /** chapter i, flight 0..1 to the next, progress of both, time, and where the travelling ball sits */
    set(i: number, trans: number, pA: number, pB: number, time: number, intro: number, ball: THREE.Vector3) {
      uniforms.uBall.value.copy(ball);
      if (i !== pair) {
        pair = i;
        bind(i);
      }
      uniforms.uMix.value = smooth(0.04, 0.94, trans);
      uniforms.uPA.value = pA;
      uniforms.uPB.value = pB;
      uniforms.uTime.value = time;
      uniforms.uIntro.value = intro;
    },
    /** pixels per world unit at distance 1 */
    scale(v: number) {
      uniforms.uScale.value = v;
    },
    pointer(p: THREE.Vector3 | null, on: number) {
      if (p) uniforms.uPtr.value.copy(p);
      uniforms.uPtrOn.value = on;
    },
    /** the spin the shape has right now, so lights placed on it can follow */
    spinOf(i: number, time: number) {
      return shapes[i].spin * time;
    },
  };
}
export type Field = ReturnType<typeof createField>;
