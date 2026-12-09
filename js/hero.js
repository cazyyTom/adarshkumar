/* ==========================================================================
   01 · Hero: a head-and-shoulders bust drawn from exactly 66,000 dots.
   Two sources, set on <section id="home">:
     data-video="..."  your avatar video; the cursor scrubs its head turn (js/hero-video.js)
     data-model="..."  a 3D bust (GLB) sampled into dots; used when there is no data-video
   ========================================================================== */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';
import { createVideoAvatar } from './hero-video.js';

// Colours go to the GPU exactly as written (#c9d4b8 etc.), no sRGB conversion.
THREE.ColorManagement.enabled = false;

/* ---------- model-specific settings: adjust when you swap in your own bust ---------- */
const MODEL = {
  // Centre the model and scale it to 1.9 units tall, so any bust lands where the placeholder does.
  normalize: true,
  // Region drawn denser and glinted with the visor. On the placeholder bust it is the leaf sprig
  // in the bun. For your own scan, set this to null (or describe a region, e.g. headphones).
  accent: (x, y, z) => x > 0.13 && y > 0.6 && (x - 0.02) ** 2 + (z + 0.06) ** 2 > 0.035,
  // Wraparound visor fitted to the face (fits the robotics theme; set false to hide it).
  visor: true,
};

const N = 66000;
const TAN15 = Math.tan((15 * Math.PI) / 180);
const TARGET = new THREE.Vector3(0, -0.15, 0);

const hero = document.getElementById('home');
const boot = window.__hero;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- renderer, camera ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.setClearColor(0x0f110d, 1);
let dpr = Math.min(devicePixelRatio, 2);
renderer.setPixelRatio(dpr);
hero.querySelector('.hero__stage').appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

/* ---------- shaders ---------- */
const bustVS = /* glsl */ `
attribute float aRand;
attribute float aPart;
attribute vec2 aShade;
uniform float uTime, uAssemble, uSize, uGlint, uShine, uRingRadius;
uniform vec2 uHead;
uniform vec3 uLight, uRingCenter;
varying float vB, vA, vShine, vGlint, vLens;

mat3 rotY(float a){ float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
mat3 rotX(float a){ float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }

void main(){
  // 1. head turn: full at the head, 25% at the shoulders, about (0,-1,0)
  float head = smoothstep(-1.3, -0.6, position.y);
  mat3 R = rotY(uHead.x * (0.25 + 0.75 * head)) * rotX(uHead.y * head);
  vec3 piv = vec3(0., -1., 0.);
  vec3 home = R * (position - piv) + piv;
  vec3 n = normalize(R * normal);

  // 2. breathing
  home += n * sin(uTime * 1.4 + aRand * 60.) * 0.006;

  // 3. entrance from the loader ring
  float r2 = fract(sin(aRand * 91.7) * 43758.5453);
  float t = clamp((uAssemble - aRand * 0.45) / 0.55, 0., 1.);
  float e = t < 0.5 ? 4. * t * t * t : 1. - pow(-2. * t + 2., 3.) / 2.;
  float ang = aRand * 6.28318530718;
  float rr = uRingRadius * (1. + (r2 - 0.5) * 0.06);
  vec3 start = uRingCenter + vec3(sin(ang) * rr, cos(ang) * rr, 0.); // 12 o'clock, clockwise
  vec3 pos = mix(start, home, e);
  pos += vec3(sin(aRand * 40. + uTime * 0.3), cos(aRand * 31.), 0.9 + r2 * 1.4) * sin(e * 3.14159265) * 0.45;

  // 4. light terms
  vec3 toL = uLight - pos;
  float lit = max(dot(n, normalize(toL)), 0.) / (1. + dot(toL, toL) * 0.32);
  float key = max(dot(n, normalize(vec3(-0.5, 0.6, 0.7))), 0.);
  float facing = normalize(normalMatrix * n).z;
  float rim = pow(1. - abs(facing), 3.);

  // 5. brightness
  float b = 0.3 + key * 0.22 + lit * 1.5 + rim * 0.14;
  b *= mix(0.55, 1., smoothstep(-0.3, 0.25, facing));

  // 6. depth
  float ridge = aShade.x;
  b *= ridge > 0. ? 1. + ridge * 0.7 : 1. + ridge * 0.5;
  b += aShade.y * (0.26 + key * 0.3);

  // 7. parts: 1 bust, 2 accent (leaf), 3 visor frame, 4 lens
  float isAccent = step(1.5, aPart) * step(aPart, 2.5);
  float isVisor = step(2.5, aPart);
  float isLens = step(3.5, aPart);
  b *= mix(1., 0.9, isAccent);
  b *= mix(1., 0.78, isVisor);
  b *= mix(1., 0.7, isLens);
  b *= 0.7 + r2 * 0.5;

  // 8. glint (accent + visor only), on home x
  float g = min(isAccent + isVisor, 1.) * (1. - smoothstep(0., 0.09, abs(position.x - uGlint)));
  b += g * 1.2;

  // 9. shine band, on the turned home position
  float band = home.y - home.x * 0.5 - uShine;
  float sh = exp(-band * band * 4.);
  b += sh * 1.3;

  vB = b; vA = mix(0.75, 1., e); vShine = sh; vGlint = g; vLens = isLens;

  vec4 mv = modelViewMatrix * vec4(pos, 1.);
  gl_PointSize = uSize * (0.45 + r2 * r2 * 1.3) * (1. + sh * 0.6) / -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const bustFS = /* glsl */ `
uniform vec3 uInk, uBlue, uCream;
varying float vB, vA, vShine, vGlint, vLens;
void main(){
  float r = length(gl_PointCoord - 0.5);
  if (r > 0.5) discard;
  float a = exp(-16. * r * r) * vA;
  vec3 ink = mix(uInk, uCream, vShine * 0.6);
  ink = mix(ink, uBlue, 0.6 * vLens);
  ink = mix(ink, uBlue, vGlint * 0.7);
  gl_FragColor = vec4(ink * vB, a);
}`;

const lightVS = /* glsl */ `
uniform float uOn, uDpr;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.);
  gl_PointSize = 240. * uDpr * uOn / -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const lightFS = /* glsl */ `
uniform float uOn;
void main(){
  float r = length(gl_PointCoord - 0.5) * 2.;
  if (r > 1.) discard;
  float core = 1. - smoothstep(0.08, 0.14, r);
  float glow = exp(-4. * r) * 0.45 + exp(-12. * r) * 0.7;
  gl_FragColor = vec4(vec3(1.), (core + glow) * uOn);
}`;

const dustVS = /* glsl */ `
attribute float aRand;
uniform float uTime, uOn, uDpr;
varying float vA;
void main(){
  vec3 p = position;
  p.y = mod(p.y + 6. + uTime * (0.03 + aRand * 0.05), 12.) - 6.;
  p.x += sin(uTime * 0.2 + aRand * 40.) * 0.15;
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_PointSize = 22. * uDpr * (0.5 + aRand) / -mv.z;
  vA = (0.1 + aRand * 0.18) * uOn;
  gl_Position = projectionMatrix * mv;
}`;
const dustFS = /* glsl */ `
uniform vec3 uInk;
varying float vA;
void main(){
  float r = length(gl_PointCoord - 0.5);
  if (r > 0.5) discard;
  gl_FragColor = vec4(uInk, exp(-16. * r * r) * vA);
}`;

const pointsMat = (vertexShader, fragmentShader, uniforms) =>
  new THREE.ShaderMaterial({
    vertexShader, fragmentShader, uniforms,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });

/* ---------- light + dust (exist before the model arrives) ---------- */
const lightU = { uOn: { value: reduce ? 1 : 0 }, uDpr: { value: dpr } };
const lightGeo = new THREE.BufferGeometry();
lightGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
const lightPts = new THREE.Points(lightGeo, pointsMat(lightVS, lightFS, lightU));
lightPts.frustumCulled = false;

const dustU = {
  uTime: { value: 0 }, uOn: { value: reduce ? 1 : 0 }, uDpr: { value: dpr },
  uInk: { value: new THREE.Color('#c9d4b8') },
};
{
  const D = 900, p = new Float32Array(D * 3), r = new Float32Array(D);
  for (let i = 0; i < D; i++) {
    p[i * 3] = -9 + Math.random() * 18;
    p[i * 3 + 1] = -6 + Math.random() * 12;
    p[i * 3 + 2] = -6 + Math.random() * 8;
    r[i] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('aRand', new THREE.BufferAttribute(r, 1));
  const dust = new THREE.Points(g, pointsMat(dustVS, dustFS, dustU));
  dust.frustumCulled = false;
  scene.add(dust);
}
scene.add(lightPts);

const bustU = {
  uTime: { value: 0 },
  uAssemble: { value: reduce ? 1 : 0 },
  uSize: { value: 26 * dpr },
  uGlint: { value: -9 },
  uShine: { value: 99 },
  uHead: { value: new THREE.Vector2() },
  uLight: { value: new THREE.Vector3(-1.4, 1.2, 1.6) },
  uRingCenter: { value: TARGET.clone() },
  uRingRadius: { value: 1 },
  uInk: { value: new THREE.Color('#c9d4b8') },
  uBlue: { value: new THREE.Color('#7fa8a3') },
  uCream: { value: new THREE.Color('#f0e5c8') },
};

/* ---------- resize: always 4.7 units tall, wider on narrow screens ---------- */
function resize() {
  const w = hero.clientWidth, h = hero.clientHeight;
  if (!w || !h) return;
  dpr = Math.min(devicePixelRatio, 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const d = Math.max(2.35 / TAN15, 1.7 / (TAN15 * camera.aspect));
  camera.position.set(0, -0.15, d);
  camera.lookAt(TARGET);
  camera.updateProjectionMatrix();
  const px = (2 * d * TAN15) / h; // one CSS pixel at the bust's depth
  bustU.uRingRadius.value = 92 * px;
  bustU.uSize.value = 26 * dpr;
  lightU.uDpr.value = dustU.uDpr.value = dpr;
}
new ResizeObserver(resize).observe(hero);
resize();

/* ==========================================================================
   Building the dots
   ========================================================================== */
function prepareGeometry(root) {
  root.updateMatrixWorld(true);
  let mesh = null;
  root.traverse(o => { if (!mesh && o.isMesh) mesh = o; });
  if (!mesh) throw new Error('No mesh in model');
  let geo = mesh.geometry.clone();
  geo.applyMatrix4(mesh.matrixWorld);
  if (!geo.attributes.normal) geo.computeVertexNormals();
  if (geo.index) geo = geo.toNonIndexed();
  for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k);
  if (MODEL.normalize) {
    geo.computeBoundingBox();
    const b = geo.boundingBox, c = b.getCenter(new THREE.Vector3());
    const s = 1.9 / (b.max.y - b.min.y);
    geo.translate(-c.x, -c.y, -c.z);
    geo.scale(s, s, s);
  }
  return geo;
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

/* Wraparound visor fitted to the face's front height map. Returns dots pushed. */
function buildVisor(push, cp, cn, M) {
  const X0 = -0.32, Y0 = 0.2, C = 0.01, GX = 64, GY = 25;
  const hm = new Float32Array(GX * GY).fill(-Infinity);
  for (let i = 0; i < M; i++) {
    const x = cp[i * 3], y = cp[i * 3 + 1], z = cp[i * 3 + 2];
    if (cn[i * 3 + 2] < 0.2 || x < X0 || x >= -X0 || y < Y0 || y >= 0.45) continue;
    const k = Math.floor((y - Y0) / C) * GX + Math.floor((x - X0) / C);
    if (z > hm[k]) hm[k] = z;
  }
  const face = (x, y) => {
    const gx = Math.floor((x - X0) / C), gy = Math.floor((y - Y0) / C);
    let m = -Infinity;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const a = gx + dx, b = gy + dy;
      if (a >= 0 && b >= 0 && a < GX && b < GY) m = Math.max(m, hm[b * GX + a]);
    }
    return m;
  };

  const W = 0.215, CL = 0.028;
  const top = x => 0.378 - 0.022 * (x / W) ** 2;
  const low = x => 0.282 + 0.032 * Math.exp(-((x / 0.034) ** 2)) + 0.026 * (x / W) ** 4;

  let front = -Infinity;
  for (let i = -6; i <= 6; i++) for (let j = 30; j <= 36; j++) front = Math.max(front, face(i * 0.01, j * 0.01));
  if (!Number.isFinite(front)) return 0; // no face found: skip the visor
  front += CL;

  let wrap = Infinity;
  for (let i = 0; i <= 43; i++) {
    const x = -W + i * 0.01;
    if (Math.abs(x) < 0.05) continue;
    let need = -Infinity;
    for (let y = low(x); y <= top(x) + 1e-9; y += 0.01) need = Math.max(need, face(x, y));
    if (Number.isFinite(need)) wrap = Math.min(wrap, (front - need - 0.7 * CL) / (x * x));
  }
  if (!Number.isFinite(wrap) || wrap <= 0) wrap = 2.4;

  const zAt = x => front - wrap * x * x;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const J = () => (Math.random() - 0.5) * 0.003;
  let count = 0;
  const dot = (x, y, z, part) => {
    const nx = 2 * wrap * x, l = Math.hypot(nx, 1);
    push(x + J(), y + J(), z + J(), nx / l, 0, 1 / l, part);
    count++;
  };

  for (let i = 0; i < 950; i++) { const x = rnd(-W, W), r = Math.random(); dot(x, top(x) - r * r * 0.016, zAt(x) + 0.004, 3); }
  for (let i = 0; i < 380; i++) { const x = rnd(-W, W); dot(x, low(x), zAt(x) + 0.002, 3); }
  for (const s of [-1, 1]) for (let i = 0; i < 70; i++) { const x = s * W; dot(x, rnd(low(x), top(x)), zAt(x), 3); }
  for (let i = 0; i < 1500; i++) { const x = rnd(-W, W); dot(x, rnd(low(x), top(x)), zAt(x), 4); }
  for (const s of [-1, 1]) for (let i = 0; i < 70; i++) {
    const k = Math.random(), e = s * W;
    dot(e + s * 0.03 * k, top(e) - 0.008, zAt(e) - 0.15 * k, 3);
  }
  return count;
}

/* Ridge (proud vs creased) and thin (loose strands) per dot, from candidate neighbours. */
function computeShade(P, Nn, n, cp, M) {
  const R = 0.03, H = M >> 1;
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (let i = 0; i < H; i++) {
    const x = cp[i * 3], y = cp[i * 3 + 1], z = cp[i * 3 + 2];
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
    if (z < z0) z0 = z; if (z > z1) z1 = z;
  }
  const gx = Math.ceil((x1 - x0) / R) + 1, gy = Math.ceil((y1 - y0) / R) + 1, gz = Math.ceil((z1 - z0) / R) + 1;
  const cellOf = new Int32Array(H), start = new Int32Array(gx * gy * gz + 1);
  for (let i = 0; i < H; i++) {
    const c = (Math.floor((cp[i * 3 + 2] - z0) / R) * gy + Math.floor((cp[i * 3 + 1] - y0) / R)) * gx + Math.floor((cp[i * 3] - x0) / R);
    cellOf[i] = c; start[c + 1]++;
  }
  for (let c = 0; c < gx * gy * gz; c++) start[c + 1] += start[c];
  // candidate coordinates copied into cell order, so each lookup reads memory sequentially
  const fill = start.slice(0, -1), sp = new Float32Array(H * 3);
  for (let i = 0; i < H; i++) {
    const s = fill[cellOf[i]]++;
    sp[s * 3] = cp[i * 3]; sp[s * 3 + 1] = cp[i * 3 + 1]; sp[s * 3 + 2] = cp[i * 3 + 2];
  }

  const ridge = new Float32Array(n), cnt = new Float32Array(n), R2 = R * R;
  for (let d = 0; d < n; d++) {
    const px = P[d * 3], py = P[d * 3 + 1], pz = P[d * 3 + 2];
    const cx = Math.floor((px - x0) / R), cy = Math.floor((py - y0) / R), cz = Math.floor((pz - z0) / R);
    const xa = Math.max(cx - 1, 0), xb = Math.min(cx + 1, gx - 1);
    let sx = 0, sy = 0, sz = 0, k = 0;
    for (let zz = Math.max(cz - 1, 0); zz <= Math.min(cz + 1, gz - 1); zz++) {
      for (let yy = Math.max(cy - 1, 0); yy <= Math.min(cy + 1, gy - 1); yy++) {
        // the three x-neighbour cells are adjacent in the sorted array: scan them as one run
        const row = (zz * gy + yy) * gx;
        for (let s = start[row + xa] * 3, e = start[row + xb + 1] * 3; s < e; s += 3) {
          const ox = sp[s] - px, oy = sp[s + 1] - py, oz = sp[s + 2] - pz;
          if (ox * ox + oy * oy + oz * oz < R2) { sx += ox; sy += oy; sz += oz; k++; }
        }
      }
    }
    ridge[d] = k ? -(sx * Nn[d * 3] + sy * Nn[d * 3 + 1] + sz * Nn[d * 3 + 2]) / k / R : 0;
    cnt[d] = k;
  }
  const absR = Float32Array.from(ridge, Math.abs).sort();
  const p90 = absR[Math.floor(0.9 * (n - 1))] || 1;
  const median = Float32Array.from(cnt).sort()[n >> 1] || 1;
  const out = new Float32Array(n * 2);
  for (let d = 0; d < n; d++) {
    out[d * 2] = Math.max(-1, Math.min(1, ridge[d] / p90));
    out[d * 2 + 1] = Math.max(0, Math.min(1, 1 - cnt[d] / (0.55 * median)));
  }
  return out;
}

const DEBUG = new URLSearchParams(location.search).has('debug');
const lap = (() => { let t = performance.now(); const log = (window.__heroTimes = []); return label => { const ms = Math.round(performance.now() - t); log.push([label, ms]); if (DEBUG) console.info(`[hero] ${label}: ${ms} ms`); t = performance.now(); }; })();

function buildDots(geo) {
  lap('start');
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(geo)).build();
  const M = N * 5;
  const cp = new Float32Array(M * 3), cn = new Float32Array(M * 3);
  const vp = new THREE.Vector3(), vn = new THREE.Vector3();
  for (let i = 0; i < M; i++) {
    sampler.sample(vp, vn);
    cp[i * 3] = vp.x; cp[i * 3 + 1] = vp.y; cp[i * 3 + 2] = vp.z;
    cn[i * 3] = vn.x; cn[i * 3 + 1] = vn.y; cn[i * 3 + 2] = vn.z;
  }

  const P = new Float32Array(N * 3), Nn = new Float32Array(N * 3), PART = new Float32Array(N);
  let n = 0;
  const push = (x, y, z, nx, ny, nz, part) => {
    P[n * 3] = x; P[n * 3 + 1] = y; P[n * 3 + 2] = z;
    Nn[n * 3] = nx; Nn[n * 3 + 1] = ny; Nn[n * 3 + 2] = nz;
    PART[n++] = part;
  };
  const pushCand = (i, part) => push(cp[i * 3], cp[i * 3 + 1], cp[i * 3 + 2], cn[i * 3], cn[i * 3 + 1], cn[i * 3 + 2], part);

  lap('sample 330k');
  // visor (parts 3, 4)
  const visorCount = MODEL.visor ? buildVisor(push, cp, cn, M) : 0;

  lap('visor');
  // accent region (part 2) skips the voxel cap: first 60% kept
  const accentIdx = [], bustIdx = [];
  for (let i = 0; i < M; i++) {
    if (MODEL.accent && MODEL.accent(cp[i * 3], cp[i * 3 + 1], cp[i * 3 + 2])) accentIdx.push(i);
    else bustIdx.push(i);
  }
  const accentKeep = Math.min(Math.floor(accentIdx.length * 0.6), N - visorCount - 10000);
  for (let j = 0; j < accentKeep; j++) pushCand(accentIdx[j], 2);

  // bust (part 1): even density through a capped voxel grid
  const nBust = N - n, V = 0.022;
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const i of bustIdx) {
    const x = cp[i * 3], y = cp[i * 3 + 1], z = cp[i * 3 + 2];
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
    if (z < z0) z0 = z; if (z > z1) z1 = z;
  }
  const vx = Math.ceil((x1 - x0) / V) + 1, vy = Math.ceil((y1 - y0) / V) + 1;
  const vz = Math.ceil((z1 - z0) / V) + 1;
  const vox = new Int32Array(bustIdx.length), counts = new Uint32Array(vx * vy * vz);
  bustIdx.forEach((i, k) => {
    const v = (Math.floor((cp[i * 3 + 2] - z0) / V) * vy + Math.floor((cp[i * 3 + 1] - y0) / V)) * vx + Math.floor((cp[i * 3] - x0) / V);
    vox[k] = v; counts[v]++;
  });
  const filled = counts.filter(c => c > 0);
  const need = Math.ceil(1.8 * nBust);
  const total = cap => { let s = 0; for (const c of filled) s += Math.min(c, cap); return s; };
  let lo = 1, hi = 1;
  for (const c of filled) if (c > hi) hi = c;
  if (total(hi) >= need) {
    while (lo < hi) { const mid = (lo + hi) >> 1; if (total(mid) >= need) hi = mid; else lo = mid + 1; }
  } else lo = hi;
  const cap = lo, kept = new Uint32Array(counts.length), pool = [];
  bustIdx.forEach((i, k) => { if (kept[vox[k]] < cap) { kept[vox[k]]++; pool.push(i); } });
  shuffle(pool);
  for (let j = 0; j < nBust; j++) pushCand(pool[j % pool.length], 1);

  lap('accent + voxel thinning');
  // depth values (model units)
  const shade = computeShade(P, Nn, n, cp, M);
  lap('shade');

  // world placement + random per dot + glint bounds
  const RAND = new Float32Array(N);
  let gMin = Infinity, gMax = -Infinity;
  for (let d = 0; d < N; d++) {
    P[d * 3] *= 2.8; P[d * 3 + 1] = P[d * 3 + 1] * 2.8 - 0.68; P[d * 3 + 2] *= 2.8;
    RAND[d] = Math.random();
    if (PART[d] > 1.5) { gMin = Math.min(gMin, P[d * 3]); gMax = Math.max(gMax, P[d * 3]); }
  }
  return { P, Nn, PART, RAND, shade, gMin, gMax };
}

/* ==========================================================================
   Timeline + interaction
   ========================================================================== */
let started = false, t0 = 0, visible = true, glintRange = null, avatar = null;
const light = bustU.uLight.value, lightT = new THREE.Vector3();
const headV = new THREE.Vector2(), headT = new THREE.Vector2();
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -2.6), ndc = new THREE.Vector2();
let pointer = null, isTouch = false, lastTouch = 0;

function setPointer(e) {
  const r = hero.getBoundingClientRect();
  pointer = { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -((e.clientY - r.top) / r.height) * 2 + 1 };
  isTouch = e.pointerType === 'touch';
  if (isTouch) lastTouch = performance.now();
}
hero.addEventListener('pointermove', setPointer);
hero.addEventListener('pointerdown', setPointer);
hero.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') pointer = null; });
new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(hero);

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!started) return;
  const t = (now - t0) / 1000;
  const k = rate => 1 - Math.exp(-dt * rate);

  const asm = reduce ? 1 : Math.min(1, t / 2.6);
  bustU.uAssemble.value = asm;
  bustU.uTime.value = dustU.uTime.value = reduce ? 0 : t;
  if (asm > 0.55 && hero.dataset.phase !== 'ready') hero.dataset.phase = 'ready';

  if (!reduce) {
    lightU.uOn.value += (Math.min(1, 1.6 * asm) - lightU.uOn.value) * k(4);
    dustU.uOn.value += (1 - dustU.uOn.value) * k(0.8);

    // shine: one diagonal band, 2.34 s → 4.54 s
    if (t >= 2.34 && t <= 4.54) {
      const s = (t - 2.34) / 2.2;
      bustU.uShine.value = 2.8 - (1 - (1 - s) ** 2) * 7.4;
    } else bustU.uShine.value = 99;

    // glint: from 4.6 s, every 4.2 s, 0.9 s across visor then accent
    if (glintRange && t >= 4.6 && (t - 4.6) % 4.2 < 0.9) {
      const g = ((t - 4.6) % 4.2) / 0.9;
      bustU.uGlint.value = glintRange[0] + (glintRange[1] - glintRange[0]) * g;
    } else bustU.uGlint.value = -9;
  }

  if (pointer && isTouch && now - lastTouch > 1500) pointer = null;
  let headRate = 1.5;
  if (pointer) {
    ndc.set(pointer.x, pointer.y);
    ray.setFromCamera(ndc, camera);
    ray.ray.intersectPlane(plane, lightT);
    headT.set(0.5 * pointer.x, 0.18 * pointer.y);
    headRate = 3;
  } else {
    const to = reduce ? 0 : t;
    lightT.set(1.9 * Math.sin(0.45 * to), 0.5 + 0.8 * Math.cos(0.33 * to), 2.6);
    headT.set(0.35 * Math.sin(0.45 * to), 0.12 * Math.cos(0.33 * to));
  }
  if (reduce) { light.copy(lightT); headV.set(0, 0); }
  else { light.lerp(lightT, k(5)); headV.lerp(headT, k(headRate)); }
  bustU.uHead.value.set(headV.x, -headV.y);
  if (avatar) avatar.setTurn(headV.x / 0.5); // head target spans -0.5 … 0.5
  lightPts.position.copy(light);

  if (visible) renderer.render(scene, camera);
}
requestAnimationFrame(frame);

const wait = ms => new Promise(r => setTimeout(r, ms));

async function initModel(buf) {
  const gltf = await new GLTFLoader().parseAsync(buf, '');
  await wait(0);
  const d = buildDots(prepareGeometry(gltf.scene));

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(d.P, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(d.Nn, 3));
  g.setAttribute('aRand', new THREE.BufferAttribute(d.RAND, 1));
  g.setAttribute('aPart', new THREE.BufferAttribute(d.PART, 1));
  g.setAttribute('aShade', new THREE.BufferAttribute(d.shade, 2));
  const bust = new THREE.Points(g, pointsMat(bustVS, bustFS, bustU));
  bust.frustumCulled = false;
  scene.add(bust);
  if (Number.isFinite(d.gMin)) glintRange = [d.gMin - 0.15, d.gMax + 0.15];
}

async function initVideo(buf) {
  avatar = await createVideoAvatar(buf, boot.video, bustU, p => boot.setProgress(0.8 + 0.2 * p));
  scene.add(avatar.points);
}

async function init() {
  try {
    const buf = await boot.model;
    if (boot.video) await initVideo(buf);
    else await initModel(buf);
    lap('ready');

    boot.setProgress(1);
    if (!reduce) await wait(380);
    t0 = performance.now();
    started = true;
  } catch (err) {
    console.error(err);
    boot.fail();
  }
}
init();
