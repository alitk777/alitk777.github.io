import * as THREE from "three";
import type { Shape } from "./shapes";
import { haloTexture, presence, rng, smooth } from "./kit";

/** the latent space itself: a dark sky that takes each chapter's colour */
export function createSky(scene: THREE.Scene) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uTime: { value: 0 } },
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 uTop, uHor; uniform float uTime; varying vec3 vD;
      void main(){
        float h = clamp(vD.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 c = mix(uHor, uTop, smoothstep(0.32, 0.86, h));
        c *= 0.8 + 0.2 * smoothstep(0.0, 0.5, h);
        c += (fract(sin(dot(vD.xz * 91.0 + uTime * 0.01, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.006;
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 32, 16), mat);
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  scene.add(sky);
  return {
    set(top: THREE.Color, hor: THREE.Color, time: number, at: THREE.Vector3) {
      mat.uniforms.uTop.value.copy(top);
      mat.uniforms.uHor.value.copy(hor);
      mat.uniforms.uTime.value = time;
      sky.position.copy(at);
    },
  };
}

/** far dust that gives the flights their depth and parallax */
export function createDust(scene: THREE.Scene, count: number) {
  const r = rng(9);
  const pos = new Float32Array(count * 3);
  const sd = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = -260 + r() * 640;
    pos[i * 3 + 1] = -140 + r() * 300;
    pos[i * 3 + 2] = -480 + r() * 660;
    sd[i] = r();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aS", new THREE.BufferAttribute(sd, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uScale: { value: 600 } },
    vertexShader: `attribute float aS; uniform float uTime, uScale; varying float vA;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); float d = max(1.0, -mv.z);
        gl_PointSize = clamp(0.35 * uScale / d, 1.0, 3.0);
        vA = (0.25 + 0.75 * (0.5 + 0.5 * sin(uTime * (0.4 + aS) + aS * 40.0))) * smoothstep(2.0, 30.0, d) * (0.12 + aS * 0.2);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard;
        gl_FragColor = vec4(vec3(0.72, 0.84, 1.0) * (1.0 - r) * vA, 1.0); }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  scene.add(pts);
  return {
    set(time: number, scale: number) {
      mat.uniforms.uTime.value = time;
      mat.uniforms.uScale.value = scale;
    },
  };
}

/** a path measured once, so a packet can be placed at any fraction of its length */
function measure(pts: THREE.Vector3[]) {
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const L = acc[acc.length - 1] || 1;
  return {
    L,
    at(f: number, out: THREE.Vector3) {
      const d = f * L;
      let i = 1;
      while (i < acc.length - 1 && acc[i] < d) i++;
      const s = (d - acc[i - 1]) / Math.max(1e-6, acc[i] - acc[i - 1]);
      return out.lerpVectors(pts[i - 1], pts[i], s);
    },
  };
}

/** light packets running along each chapter's paths: requests, messages, a forward pass */
export function createPackets(scene: THREE.Scene, shapes: Shape[]) {
  const r = rng(13);
  type P = { ch: number; path: ReturnType<typeof measure>; off: number; speed: number; color: THREE.Color; size: number };
  const list: P[] = [];
  shapes.forEach((s, ch) => {
    if (!s.paths.length) return;
    const per = Math.max(2, Math.round(44 / s.paths.length));
    s.paths.forEach((p) => {
      const m = measure(p.pts);
      for (let k = 0; k < per; k++)
        list.push({ ch, path: m, off: r(), speed: (7 + r() * 9) / m.L, color: p.color, size: 0.5 + r() * 0.35 });
    });
  });
  const n = list.length;
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const size = new Float32Array(n);
  const geo = new THREE.BufferGeometry();
  const pa = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage);
  const ca = new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute("position", pa);
  geo.setAttribute("aCol", ca);
  geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
  list.forEach((p, i) => (size[i] = p.size));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uScale: { value: 600 } },
    vertexShader: `attribute vec3 aCol; attribute float aSize; uniform float uScale; varying vec3 vC;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); float d = max(0.5, -mv.z);
        gl_PointSize = clamp(aSize * uScale / d, 0.0, 30.0); vC = aCol * smoothstep(1.0, 6.0, d);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vC; void main(){ vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard;
        float a = exp(-r * 3.2); gl_FragColor = vec4(vC * a * 1.6, 1.0); }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  scene.add(pts);
  const v = new THREE.Vector3();
  return {
    set(i: number, trans: number, time: number, scale: number) {
      mat.uniforms.uScale.value = scale;
      list.forEach((p, k) => {
        // packets arrive only after the shape has resolved, and leave before it dissolves
        const w = presence(p.ch, i, trans) * (p.ch === i ? 1 - smooth(0, 0.2, trans) : smooth(0.85, 1, trans));
        if (w <= 0.001) {
          col[k * 3] = col[k * 3 + 1] = col[k * 3 + 2] = 0;
          return;
        }
        const f = (p.off + time * p.speed) % 1;
        p.path.at(f, v);
        pos[k * 3] = v.x;
        pos[k * 3 + 1] = v.y;
        pos[k * 3 + 2] = v.z;
        // fade in and out at the ends of the path
        const e = smooth(0, 0.06, f) * (1 - smooth(0.94, 1, f)) * w;
        col[k * 3] = p.color.r * e;
        col[k * 3 + 1] = p.color.g * e;
        col[k * 3 + 2] = p.color.b * e;
      });
      pa.needsUpdate = true;
      ca.needsUpdate = true;
    },
  };
}

/** the focus light: moves to the item the caption list is on */
export function createFocus(scene: THREE.Scene) {
  const mat = new THREE.SpriteMaterial({ map: haloTexture(), color: 0xffffff, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
  const s = new THREE.Sprite(mat);
  s.scale.setScalar(9);
  s.renderOrder = 5;
  scene.add(s);
  const goal = new THREE.Vector3();
  const tint = new THREE.Color();
  let ready = false;
  return {
    set(target: THREE.Vector3 | null, color: THREE.Color | null, w: number, dt: number, time: number, cam: THREE.Vector3) {
      if (target && color) {
        goal.copy(target);
        if (!ready) s.position.copy(goal);
        ready = true;
        tint.lerp(color, Math.min(1, dt * 5));
      }
      s.position.lerp(goal, 1 - Math.exp(-dt * 6));
      const d = s.position.distanceTo(cam);
      // a close light would blind the frame: it shrinks and fades as the camera nears it
      const near = smooth(6, 22, d);
      mat.opacity = w * near * (0.55 + 0.15 * Math.sin(time * 2.4));
      mat.color.copy(tint);
      s.scale.setScalar(7 + Math.sin(time * 2.4) * 0.6);
      s.visible = mat.opacity > 0.01;
    },
  };
}
