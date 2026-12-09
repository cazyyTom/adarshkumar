/* ==========================================================================
   01 · Hero, video mode: your avatar video drawn as 66,000 dots.
   The video is decoded into frames once; the cursor then scrubs through them,
   so the head turn in the video follows the visitor's pointer.
   First frame = avatar looking toward the LEFT of the screen,
   last frame  = avatar looking toward the RIGHT (or set reverse: true).
   ========================================================================== */
import * as THREE from 'three';

/* ---------- tweakables ---------- */
export const VIDEO = {
  frames: 60,      // frames sampled from the video: more = smoother turn, slower load
  height: 4.7,     // height of the video frame in the scene (4.7 = full screen height on desktop)
  offsetY: 0,      // move the avatar up (+) or down (−), in the same units
  reverse: false,  // true if the head turns AWAY from the cursor (plays the frames backwards)
  relief: 0.35,    // fake depth from brightness: 0 = flat card, 0.6 = strong
  maxSide: 256,    // resolution each frame is sampled at (longest side, px)
  brightness: 1,   // overall dot brightness (0.6 dimmer … 1.4 brighter)
};

const N = 66000;

const vs = /* glsl */ `
precision highp sampler2DArray;
attribute vec2 aUv;
attribute float aRand;
uniform sampler2DArray uFrames;
uniform float uFrame, uFrameMax, uRelief, uGain;
uniform float uTime, uAssemble, uSize, uShine, uRingRadius;
uniform vec2 uHead;
uniform vec3 uLight, uRingCenter;
varying float vB, vA, vShine;

mat3 rotY(float a){ float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
mat3 rotX(float a){ float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }

float lumAt(vec2 uv){
  vec2 st = vec2(uv.x, 1. - uv.y);              // frame rows are stored top-down
  float f0 = floor(uFrame), f1 = min(f0 + 1., uFrameMax);
  return mix(texture(uFrames, vec3(st, f0)).r, texture(uFrames, vec3(st, f1)).r, uFrame - f0);
}

void main(){
  float L = lumAt(aUv);
  float vis = smoothstep(0.05, 0.2, L);

  // brightness as relief, then a small parallax tilt toward the light
  vec3 home = position;
  home.z = (L - 0.5) * uRelief;
  vec3 piv = vec3(0., -0.15, 0.);
  home = rotY(uHead.x * 0.3) * rotX(uHead.y * 0.5) * (home - piv) + piv;
  home.z += sin(uTime * 1.4 + aRand * 60.) * 0.006;

  // entrance from the loader ring (same as the 3D bust)
  float r2 = fract(sin(aRand * 91.7) * 43758.5453);
  float t = clamp((uAssemble - aRand * 0.45) / 0.55, 0., 1.);
  float e = t < 0.5 ? 4. * t * t * t : 1. - pow(-2. * t + 2., 3.) / 2.;
  float ang = aRand * 6.28318530718;
  float rr = uRingRadius * (1. + (r2 - 0.5) * 0.06);
  vec3 start = uRingCenter + vec3(sin(ang) * rr, cos(ang) * rr, 0.);
  vec3 pos = mix(start, home, e);
  pos += vec3(sin(aRand * 40. + uTime * 0.3), cos(aRand * 31.), 0.9 + r2 * 1.4) * sin(e * 3.14159265) * 0.45;

  // the cursor light brightens what it is near
  vec2 dl = uLight.xy - pos.xy;
  float lit = 1. / (1. + dot(dl, dl) * 0.9);

  float b = (0.2 + L * 0.75 + lit * 0.7 * L) * uGain;
  b *= 0.7 + r2 * 0.5;

  float band = home.y - home.x * 0.5 - uShine;
  float sh = exp(-band * band * 4.);
  b += sh * 1.3 * vis;

  vB = b; vShine = sh;
  vA = mix(0.75, 1., e) * mix(1., vis, e);   // every dot shows on the ring; dark ones fade as they land

  vec4 mv = modelViewMatrix * vec4(pos, 1.);
  gl_PointSize = uSize * (0.45 + r2 * r2 * 1.3) * (1. + sh * 0.6) / -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const fs = /* glsl */ `
uniform vec3 uInk, uCream;
varying float vB, vA, vShine;
void main(){
  float r = length(gl_PointCoord - 0.5);
  if (r > 0.5 || vA < 0.003) discard;
  vec3 ink = mix(uInk, uCream, vShine * 0.6);
  gl_FragColor = vec4(ink * vB, exp(-16. * r * r) * vA);
}`;

/* Resolve on `ev`; reject on a media error or after `ms`. Listeners and timer are cleaned up. */
const once = (el, ev, ms = 4000) =>
  new Promise((res, rej) => {
    const done = fn => arg => { clearTimeout(t); el.removeEventListener(ev, ok); el.removeEventListener('error', bad); fn(arg); };
    const ok = done(res);
    const bad = done(() => rej(new Error('This browser cannot decode the avatar video. Export it as H.264 MP4.')));
    const t = setTimeout(done(() => rej(new Error(`Video: no "${ev}" event within ${ms} ms`))), ms);
    el.addEventListener(ev, ok);
    el.addEventListener('error', bad);
  });

function mimeOf(url) {
  if (/\.webm(\?|$)/i.test(url)) return 'video/webm';
  if (/\.mov(\?|$)/i.test(url)) return 'video/quicktime';
  return 'video/mp4';
}

/* Decode the video into `frames` greyscale images, normalised so the background
   is 0 and the brightest part of the avatar is 255. */
async function extractFrames(buf, url, onProgress) {
  const src = URL.createObjectURL(new Blob([buf], { type: mimeOf(url) }));
  const v = document.createElement('video');
  v.muted = true;
  v.playsInline = true;
  v.preload = 'auto';
  v.src = src;
  try {
    await once(v, 'loadeddata', 15000);
    // recordings without a duration header report Infinity until you seek far ahead
    if (!Number.isFinite(v.duration)) {
      v.currentTime = 1e7;
      await once(v, 'seeked', 8000);
    }
    const dur = v.duration;
    const aspect = v.videoWidth / v.videoHeight;
    const S = VIDEO.maxSide;
    const GW = aspect >= 1 ? S : Math.round(S * aspect);
    const GH = aspect >= 1 ? Math.round(S / aspect) : S;
    const cv = document.createElement('canvas');
    cv.width = GW; cv.height = GH;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    const F = VIDEO.frames, PX = GW * GH;
    const lum = new Uint8Array(PX * F);

    for (let f = 0; f < F; f++) {
      const t = Math.max(0, Math.min(dur - 0.05, (f / (F - 1)) * dur));
      const seeked = once(v, 'seeked', 4000);
      v.currentTime = t;
      await seeked;
      ctx.drawImage(v, 0, 0, GW, GH);
      const px = ctx.getImageData(0, 0, GW, GH).data;
      const out = (VIDEO.reverse ? F - 1 - f : f) * PX;
      for (let i = 0; i < PX; i++) lum[out + i] = (px[i * 4] * 54 + px[i * 4 + 1] * 183 + px[i * 4 + 2] * 19) >> 8;
      onProgress((f + 1) / F);
    }

    // per-pixel max across frames → where the avatar ever is
    const maxL = new Uint8Array(PX);
    for (let f = 0; f < F; f++) for (let i = 0; i < PX; i++) if (lum[f * PX + i] > maxL[i]) maxL[i] = lum[f * PX + i];

    // background level: what the frame border looks like (should be near black)
    const border = [];
    for (let x = 0; x < GW; x++) border.push(maxL[x], maxL[(GH - 1) * GW + x]);
    for (let y = 0; y < GH; y++) border.push(maxL[y * GW], maxL[y * GW + GW - 1]);
    border.sort((a, b) => a - b);
    const bg = Math.min(200, border[Math.floor(border.length * 0.9)] + 6);
    const sorted = Array.from(maxL).sort((a, b) => a - b);
    const peak = Math.max(bg + 20, sorted[Math.floor(sorted.length * 0.995)]);
    const scale = 255 / (peak - bg);
    for (let i = 0; i < lum.length; i++) lum[i] = Math.max(0, Math.min(255, (lum[i] - bg) * scale));
    for (let i = 0; i < PX; i++) maxL[i] = Math.max(0, Math.min(255, (maxL[i] - bg) * scale));

    return { lum, maxL, GW, GH, F, aspect };
  } finally {
    v.removeAttribute('src');
    v.load();
    URL.revokeObjectURL(src);
  }
}

/* Place the 66,000 dots only where the avatar appears in some frame. */
function placeDots({ maxL, GW, GH, aspect }) {
  const H = VIDEO.height, W = H * aspect, cy = -0.15 + VIDEO.offsetY;
  const P = new Float32Array(N * 3), UV = new Float32Array(N * 2), R = new Float32Array(N);
  let area = 0;
  for (let i = 0; i < maxL.length; i++) if (maxL[i] > 10) area++;
  const covered = area > 0;
  let n = 0, tries = 0;
  while (n < N && tries < N * 400) {
    tries++;
    const u = Math.random(), v = Math.random();
    const m = maxL[Math.min(GH - 1, Math.floor((1 - v) * GH)) * GW + Math.min(GW - 1, Math.floor(u * GW))] / 255;
    if (covered && (m < 0.04 || Math.random() > 0.35 + 0.65 * m)) continue;
    P[n * 3] = (u - 0.5) * W;
    P[n * 3 + 1] = (v - 0.5) * H + cy;
    UV[n * 2] = u; UV[n * 2 + 1] = v;
    R[n] = Math.random();
    n++;
  }
  // all 66,000 dots land on the avatar, so a small avatar gets denser (brighter) dots:
  // dim it to roughly match a bust that fills ~35% of the frame
  const gain = Math.max(0.35, Math.min(1, Math.sqrt(area / maxL.length / 0.35)));
  return { P, UV, R, gain };
}

/**
 * @returns {{ points: THREE.Points, setTurn: (x:number) => void }}
 *   setTurn(-1 … 1): -1 shows the first frame, +1 the last.
 */
export async function createVideoAvatar(buf, url, uniforms, onProgress) {
  const fr = await extractFrames(buf, url, onProgress);
  const d = placeDots(fr);

  const tex = new THREE.DataArrayTexture(fr.lum, fr.GW, fr.GH, fr.F);
  tex.format = THREE.RedFormat;
  tex.type = THREE.UnsignedByteType;
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  tex.unpackAlignment = 1;
  tex.needsUpdate = true;

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(d.P, 3));
  g.setAttribute('aUv', new THREE.BufferAttribute(d.UV, 2));
  g.setAttribute('aRand', new THREE.BufferAttribute(d.R, 1));

  const u = {
    ...uniforms,
    uFrames: { value: tex },
    uFrame: { value: (fr.F - 1) / 2 },
    uFrameMax: { value: fr.F - 1 },
    uRelief: { value: VIDEO.relief },
    uGain: { value: d.gain * VIDEO.brightness },
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: vs, fragmentShader: fs, uniforms: u,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(g, mat);
  points.frustumCulled = false;

  return {
    points,
    setTurn(x) { u.uFrame.value = Math.max(0, Math.min(1, x * 0.5 + 0.5)) * (fr.F - 1); },
  };
}
