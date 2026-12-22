import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { v4Chapters } from "@/content/v4";
import { makeCameraPath } from "./camera";
import { buildShapes } from "./shapes";
import { createField } from "./field";
import { createDust, createFocus, createPackets, createSky } from "./extras";
import { clamp, presence, smooth, STATIONS } from "./kit";

export type Shot = { i: number; p: number; trans: number; u: number; prog: (i: number) => number };

// finish: vignette, grain, and a lens split that opens with the speed of the scroll (the noise of a fast step)
const FINISH = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uSplit: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uSplit; varying vec2 vUv;
    void main(){
      vec2 d = vUv - 0.5;
      vec2 o = d * (0.001 + uSplit * 0.014);
      vec3 c = vec3(texture2D(tDiffuse, vUv + o).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - o).b);
      c *= 1.0 - smoothstep(0.32, 0.95, length(d)) * 0.5;
      c += (fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * (0.026 + uSplit * 0.03);
      gl_FragColor = vec4(c, 1.0);
    }`,
};

/** quality steps, best first; the film steps down when frames get slow */
const LEVELS = [
  { ratio: 1.6, bloom: true },
  { ratio: 1.25, bloom: true },
  { ratio: 1, bloom: true },
  { ratio: 0.85, bloom: false },
];

const frameGap = () => new Promise<void>((r) => setTimeout(r, 16));
const MOODS = v4Chapters.map((c) => ({ top: new THREE.Color(c.mood[0]), hor: new THREE.Color(c.mood[1]), shade: c.mood[2] }));

export async function createStage(canvas: HTMLCanvasElement, onProgress: (k: number) => void) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  const phone = matchMedia("(max-width: 860px)").matches;
  const small = phone || (navigator.hardwareConcurrency || 8) <= 4;
  const N = small ? 18000 : 36000;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.3, 5000);
  const sky = createSky(scene);
  const dust = createDust(scene, small ? 1400 : 2600);
  onProgress(0.1);
  await frameGap();
  const shapes = await buildShapes(N, (k) => onProgress(0.1 + k * 0.7), frameGap);
  const field = createField(scene, shapes, N);
  const packets = createPackets(scene, shapes);
  const focus = createFocus(scene);

  const target = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType });
  const composer = new EffectComposer(renderer, target);
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 1.05, 0.55, 0.42);
  const finish = new ShaderPass(FINISH);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  composer.addPass(finish);

  let level = small ? 1 : 0;
  let w = 1;
  let h = 1;
  let ratio = 1;
  const applyLevel = () => {
    const q = LEVELS[level];
    ratio = Math.min(window.devicePixelRatio || 1, q.ratio);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(ratio);
    composer.setSize(w, h);
    bloom.enabled = q.bloom;
  };
  const resize = () => {
    w = canvas.clientWidth || window.innerWidth;
    h = canvas.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    applyLevel();
  };
  resize();

  const path = makeCameraPath();
  const goalPos = new THREE.Vector3();
  const goalTgt = new THREE.Vector3();
  const pos = new THREE.Vector3();
  const tgt = new THREE.Vector3();
  const lens = new THREE.Vector3();
  const pointer = { x: 0, y: 0, sx: 0, sy: 0, at: -9 };
  const top = new THREE.Color();
  const hor = new THREE.Color();
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane();
  const hit = new THREE.Vector3();
  const centre = new THREE.Vector3();
  const ndc = new THREE.Vector2();
  const ball = new THREE.Vector3();
  let first = true;
  let slow = 0;
  let frames = 0;
  let spent = 0;
  let shade = "";
  let lastU = 0;
  let speed = 0;
  let ptrOn = 0;

  function render(shot: Shot, time: number, dt: number, intro: number) {
    // camera: scripted path, a little weight, a little parallax from the pointer
    const [fov, roll] = path.at(shot.i, shot.p, shot.trans, goalPos, goalTgt);
    const follow = first ? 1 : 1 - Math.exp(-dt * 7);
    pos.lerp(goalPos, follow);
    tgt.lerp(goalTgt, follow);
    first = false;
    const portrait = camera.aspect < 1 ? (1 - camera.aspect) * 0.95 : clamp(1.5 - camera.aspect, 0, 0.5) * 0.4;
    lens.subVectors(pos, tgt);
    const dist = lens.length();
    // wide shots step back on narrow screens; close shots widen the lens instead
    const inside = (shot.i === 8 || shot.i === 9 || shot.i === 3) && shot.trans === 0;
    const wide = smooth(12, 34, dist) * (inside ? 0 : 1);
    lens.multiplyScalar(1 + portrait * wide).add(tgt);
    pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 3);
    pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 3);
    camera.position.copy(lens);
    camera.up.set(0, 1, 0);
    camera.lookAt(tgt);
    const sway = Math.min(dist, 40);
    camera.translateX((pointer.sx + Math.sin(time * 0.21) * 0.25) * sway * 0.016);
    camera.translateY((-pointer.sy + Math.sin(time * 0.17) * 0.2) * sway * 0.011);
    camera.lookAt(tgt);
    if (roll) camera.rotateZ(roll);
    camera.fov = Math.min(100, fov + portrait * (1 - wide) * 22);
    // the subject sits beside the caption: to the right on wide screens, above it on tall ones
    const wideScreen = w > 860;
    const centred = shot.i === 0 ? 0.55 : 1;
    camera.setViewOffset(w, h, wideScreen ? -w * 0.19 * centred : 0, wideScreen ? 0 : h * 0.2, w, h);
    camera.updateProjectionMatrix();
    const scale = (h * ratio) / (2 * Math.tan((camera.fov * Math.PI) / 360));

    // colour script: each chapter has its sky; the flight between two crossfades them
    const a = MOODS[shot.i];
    const b = MOODS[Math.min(MOODS.length - 1, shot.i + 1)];
    const k = smooth(0, 1, shot.trans);
    top.copy(a.top).lerp(b.top, k);
    hor.copy(a.hor).lerp(b.hor, k);
    sky.set(top, hor, time, camera.position);
    const s = k > 0.5 ? b.shade : a.shade;
    if (s !== shade) {
      shade = s;
      document.documentElement.style.setProperty("--v4-shade", shade);
    }

    // pointer: a point on the plane through the chapter's station, facing the camera
    const ch = shot.trans > 0.5 ? Math.min(shapes.length - 1, shot.i + 1) : shot.i;
    ptrOn += ((time - pointer.at < 1.6 ? 1 : 0) - ptrOn) * Math.min(1, dt * 3);
    if (ptrOn > 0.01) {
      ndc.set(pointer.x, -pointer.y);
      ray.setFromCamera(ndc, camera);
      const [x, y, z] = STATIONS[ch];
      centre.set(x, y, z);
      camera.getWorldDirection(hit);
      plane.setFromNormalAndCoplanarPoint(hit, centre);
      field.pointer(ray.ray.intersectPlane(plane, hit), ptrOn);
    } else field.pointer(null, 0);

    const nx = Math.min(shapes.length - 1, shot.i + 1);
    camera.getWorldDirection(ball);
    ball.multiplyScalar(48).add(camera.position);
    field.set(shot.i, shot.trans, shot.prog(shot.i), shot.prog(nx), time, intro, ball);
    field.scale(scale);
    dust.set(time, scale);
    packets.set(shot.i, shot.trans, time, scale);

    // the focus light follows the caption list of the chapter we are in
    const sh = shapes[ch];
    const wFocus = presence(ch, shot.i, shot.trans);
    if (sh.nodes.length) {
      const count = sh.nodes.length;
      const step = Math.min(count - 1, Math.floor(shot.prog(ch) * count));
      const n = sh.rev ? count - 1 - step : step;
      focus.set(sh.nodes[n], sh.nodeColor[n], wFocus, dt, time, camera.position);
    } else focus.set(null, null, 0, dt, time, camera.position);

    const vel = dt > 0 ? Math.abs(shot.u - lastU) / dt : 0;
    lastU = shot.u;
    speed += (Math.min(1, vel * 0.9) - speed) * Math.min(1, dt * 6);
    bloom.strength = 1.0 + speed * 0.25;
    finish.uniforms.uTime.value = time;
    finish.uniforms.uSplit.value = speed;
    composer.render(dt);
  }

  /** measure real frame time and step quality down (never up, so it cannot oscillate);
   *  phones judge on a shorter window and step at the first slow one, before the heat builds up */
  function govern(raw: number) {
    if (raw > 0.25) return;
    spent += raw;
    if (++frames < (phone ? 30 : 50)) return;
    slow = spent / frames > 0.028 ? slow + 1 : 0;
    frames = 0;
    spent = 0;
    if (slow >= (phone ? 1 : 2) && level < LEVELS.length - 1) {
      level++;
      slow = 0;
      applyLevel();
    }
  }

  camera.position.set(0, 4, 120);
  camera.lookAt(0, 0, 0);
  field.warm(renderer, camera);
  await renderer.compileAsync(scene, camera);
  onProgress(0.95);

  return {
    render,
    govern,
    resize,
    pointer(x: number, y: number, time: number) {
      pointer.x = x;
      pointer.y = y;
      pointer.at = time;
    },
    /** after a hidden jump the camera must not glide across the world */
    cut() {
      first = true;
    },
    dispose() {
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      composer.dispose();
      target.dispose();
      renderer.dispose();
    },
  };
}
export type Stage = Awaited<ReturnType<typeof createStage>>;
