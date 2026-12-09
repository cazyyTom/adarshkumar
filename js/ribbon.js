/* ==========================================================================
   Ribbon: a strip of photo/video cards spiralling round the viewer on a fixed
   rail, then landing in a 3×2 grid. Ported from the Vante spec; the maths is
   unchanged, only made per-instance so two sections can share it.
   Everything comes from one number: scroll progress p through the section.
   ========================================================================== */
import * as THREE from 'three';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const out = t => 1 - (1 - t) ** 3;
const span = (p, a, b) => clamp((p - a) / (b - a));

const CARD_W = 2.1, CARD_H = 1.32, GAP = 0.03, STEP = CARD_W + GAP, NX = 28, NY = 3;
const FOV = 35, GZ = 8, RIB_A = 0.14, RIB_B = 0.63;
const VIDEO_RE = /\.(mp4|webm|mov|m4v)(\?.*)?$/i;

/* ---------- the rail (identical for every ribbon, built once) ---------- */
const SAMPLES = 1200, PH0 = -1.5, PH1 = Math.PI * 2 + 1.35;
const pathP = [], pathT = [];
let PATH_L = 1;
{
  const pts = [];
  for (let i = 0; i <= 160; i++) {
    const t = i / 160, ph = mix(PH0, PH1, t), cs = Math.cos(ph), u = 2 * t - 1;
    // a shallow arc close to the camera, then long runs far behind it
    const depth = cs > 0 ? 7.6 + 16.4 * cs ** 0.9 : 7.6 + 2.2 * cs;
    const edge = 0.84 + 0.5 * span(0.14 - t, 0, 0.14) + 0.8 * span(t, 0.84, 1);
    pts.push(new THREE.Vector3(edge * Math.sin(ph) * depth * 0.561, 0.5 * Math.sign(u) * Math.abs(u) ** 1.4 * depth * 0.63, -depth));
  }
  const path = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  path.arcLengthDivisions = 1500;
  PATH_L = path.getLength();
  for (let i = 0; i <= SAMPLES; i++) { const u = i / SAMPLES; pathP.push(path.getPointAt(u)); pathT.push(path.getTangentAt(u)); }
}
const at = (s, op, ot) => {
  const f = clamp(s / PATH_L) * SAMPLES, i = Math.min(SAMPLES - 1, Math.floor(f)), k = f - i;
  op.lerpVectors(pathP[i], pathP[i + 1], k);
  ot.lerpVectors(pathT[i], pathT[i + 1], k).normalize();
};

/* ---------- card shader ---------- */
// Placeholder colour = night #0f110d lifted 5% toward paper → #1a1c16
const vs = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const fs = `uniform sampler2D map,label;uniform vec2 cover;uniform float aspect,ready,radius,hasLabel,hover;varying vec2 vUv;
void main(){
  vec2 q=(abs(vUv-.5)-.5)*vec2(aspect,1.)+radius;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
  float px=fwidth(d),a=1.-smoothstep(-px,px,d);
  if(a<.01)discard;
  vec2 uv=vUv;if(!gl_FrontFacing)uv.x=1.-uv.x;
  vec3 c=mix(vec3(.102,.110,.086),texture2D(map,(uv-.5)*cover+.5).rgb,ready);
  c=mix(c,min(c*1.12+.03,vec3(1.)),hover);
  vec4 lb=texture2D(label,uv);c=mix(c,lb.rgb,lb.a*hasLabel);
  float edge=smoothstep(-.012-px,-.012,d);
  gl_FragColor=vec4(mix(c,vec3(.941,.898,.784),edge*(.1+.45*hover)),a);
}`;

/* An empty frame: numbered slot, drawn in the site's fonts and colours. */
function placeholderTexture(index, label, bare = false) {
  const cv = document.createElement('canvas');
  cv.width = 1024; cv.height = 644;
  const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.NoColorSpace;
  const draw = () => {
    g.fillStyle = '#1a1c16';
    g.fillRect(0, 0, 1024, 644);
    g.strokeStyle = 'rgba(240,229,200,.16)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(512 - 22, 322); g.lineTo(512 + 22, 322);
    g.moveTo(512, 322 - 22); g.lineTo(512, 322 + 22);
    g.stroke();
    if (bare) { tex.needsUpdate = true; return; } // the name overlay does the talking
    g.textBaseline = 'top';
    if ('letterSpacing' in g) g.letterSpacing = '4px';
    g.fillStyle = 'rgba(240,229,200,.6)';
    g.font = '500 40px "Geist Mono", monospace';
    g.textAlign = 'left';
    g.fillText(String(index + 1).padStart(2, '0'), 52, 48);
    g.fillStyle = 'rgba(240,229,200,.36)';
    g.font = '400 28px "Geist Mono", monospace';
    g.textAlign = 'right';
    g.fillText(label.toUpperCase(), 1024 - 52, 54);
    g.textAlign = 'left';
    g.fillStyle = 'rgba(127,138,106,.9)';
    g.textBaseline = 'alphabetic';
    g.fillText('ADD PHOTO OR VIDEO', 52, 644 - 52);
    tex.needsUpdate = true;
  };
  draw();
  Promise.all([
    document.fonts.load('500 40px "Geist Mono"'),
    document.fonts.load('400 28px "Geist Mono"'),
  ]).then(draw, () => {});
  return tex;
}

/* The card's name along its bottom edge, on a transparent canvas the shader lays
   over the photo, video or empty frame. open = draw a ↗ badge in the top-right
   corner so the card reads as something you can open. */
const LW = 1280, LH = Math.round(LW / (CARD_W / CARD_H));
function labelTexture(index, label, open = false) {
  const cv = document.createElement('canvas');
  cv.width = LW; cv.height = LH;
  const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.NoColorSpace;
  const draw = () => {
    g.clearRect(0, 0, LW, LH);
    // night-coloured fade so light photos still carry the text
    const fade = g.createLinearGradient(0, LH * 0.52, 0, LH);
    fade.addColorStop(0, 'rgba(15,17,13,0)');
    fade.addColorStop(1, 'rgba(15,17,13,.92)');
    g.fillStyle = fade;
    g.fillRect(0, 0, LW, LH);
    g.textBaseline = 'alphabetic';
    g.textAlign = 'left';
    if ('letterSpacing' in g) g.letterSpacing = '5px';
    g.fillStyle = 'rgba(127,168,163,.95)';           // --color-tech
    g.font = '500 30px "Geist Mono", monospace';
    g.fillText(String(index + 1).padStart(2, '0'), 64, LH - 128);
    if ('letterSpacing' in g) g.letterSpacing = '1px';
    g.fillStyle = '#f0e5c8';                          // --color-paper
    let size = 68;
    do { g.font = `600 ${size}px "Geist", sans-serif`; size -= 2; } while (g.measureText(label.toUpperCase()).width > LW - 128 && size > 30);
    g.fillText(label.toUpperCase(), 64, LH - 60);
    if (open) {
      const r = 50, cx = LW - 56 - r, cy = 56 + r, a = 17;
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fillStyle = 'rgba(15,17,13,.62)'; g.fill();
      g.lineWidth = 3; g.strokeStyle = 'rgba(240,229,200,.75)'; g.stroke();
      g.beginPath();
      g.moveTo(cx - a, cy + a); g.lineTo(cx + a, cy - a);
      g.moveTo(cx - a + 4, cy - a); g.lineTo(cx + a, cy - a); g.lineTo(cx + a, cy + a - 4);
      g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#f0e5c8'; g.stroke();
    }
    tex.needsUpdate = true;
  };
  draw();
  Promise.all([document.fonts.load('600 68px "Geist"'), document.fonts.load('500 30px "Geist Mono"')]).then(draw, () => {});
  return tex;
}

/**
 * @param {HTMLElement} track  the section (900vh) holding a sticky [data-r="stage"]
 * @param {{title:string, src?:string, href?:string}[]} items  first 6 land in the grid
 * @param {{labels?: boolean, onOpen?: (item: object, index: number) => void}} [opts]
 *   labels: print each title on its card (no hover pill)
 *   onOpen: called when a card in the final grid is clicked or tapped (instead of href)
 */
export function createRibbon(track, items, opts = {}) {
  const q = r => track.querySelector(`[data-r="${r}"]`);
  const stage = q('stage'), canvas = q('gl'), nameEl = q('name');
  const l1 = q('l1'), l2 = q('l2'), cap = q('cap'), rule = q('rule'), tapEl = q('tap');
  const introEls = ['hint', 'pager', 'cross', 'glow'].map(q).filter(Boolean);

  /* ---------- renderer ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0, 0);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);

  /* ---------- cards ---------- */
  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  blank.needsUpdate = true;
  const cards = items.map((item, i) => {
    const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
    const src = (item.src || '').trim();
    const mat = new THREE.ShaderMaterial({
      vertexShader: vs, fragmentShader: fs, transparent: true, side: THREE.DoubleSide,
      uniforms: {
        map: { value: src ? blank : placeholderTexture(i, item.title || '', !!opts.labels) },
        label: { value: opts.labels ? labelTexture(i, item.title || '', !!(opts.onOpen || item.href)) : blank },
        hasLabel: { value: opts.labels ? 1 : 0 },
        cover: { value: new THREE.Vector2(1, 1) },
        aspect: { value: CARD_W / CARD_H },
        ready: { value: src ? 0 : 1 },
        radius: { value: 0.018 },
        hover: { value: 0 },
      },
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.visible = false;
    scene.add(mesh);
    const c = { i, title: item.title || '', href: item.href || '', v: null, geo, mat, mesh, rect: null, qq: 0, load: null };
    const fit = (w, h) => {
      const va = w / h, ca = CARD_W / CARD_H;
      mat.uniforms.cover.value.set(va > ca ? ca / va : 1, va > ca ? 1 : va / ca);
    };
    if (src && VIDEO_RE.test(src)) {
      c.load = () => {
        const v = document.createElement('video');
        Object.assign(v, { crossOrigin: 'anonymous', muted: true, loop: true, playsInline: true, preload: 'auto' });
        v.setAttribute('playsinline', '');
        v.setAttribute('muted', '');
        const tex = new THREE.VideoTexture(v);
        tex.colorSpace = THREE.NoColorSpace;
        tex.minFilter = tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
        v.addEventListener('loadeddata', () => {
          fit(v.videoWidth, v.videoHeight);
          mat.uniforms.map.value = tex;
          mat.uniforms.ready.value = 1;
        });
        v.src = src;
        c.v = v;
      };
    } else if (src) {
      c.load = () => {
        new THREE.TextureLoader().load(src, tex => {
          tex.colorSpace = THREE.NoColorSpace;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
          fit(tex.image.width, tex.image.height);
          mat.uniforms.map.value = tex;
          mat.uniforms.ready.value = 1;
        });
      };
    }
    return c;
  });

  /* ---------- layout ---------- */
  let W = 1, H = 1, asp = 1, cols = 3, rows = 2, tanH = 0.3153;
  function resize() {
    W = stage.clientWidth; H = stage.clientHeight;
    if (!W || !H) return;
    asp = W / H;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(W, H, false);
    camera.aspect = asp;
    camera.fov = asp < 16 / 9 ? (Math.atan(0.561 / asp) * 360) / Math.PI : FOV;
    camera.updateProjectionMatrix();
    tanH = Math.tan((camera.fov * Math.PI) / 360);
    cols = asp < 0.9 ? 2 : 3;
    rows = asp < 0.9 ? 3 : 2;
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  function grid(i) {
    const vh = 2 * GZ * tanH, vw = vh * asp, gw = vw * (cols === 3 ? 0.74 : 0.88), gap = gw * 0.017;
    const cw = (gw - gap * (cols - 1)) / cols, ch = cw / (CARD_W / CARD_H), gh = ch * rows + gap * 1.6 * (rows - 1);
    const c = i % cols, r = Math.floor(i / cols);
    const shown = Math.min(cards.length, cols * rows), inRow = Math.min(cols, shown - r * cols);
    const shift = ((cols - inRow) * (cw + gap)) / 2; // centre an unfinished last row
    return { x: -gw / 2 + cw / 2 + c * (cw + gap) + shift, y: gh / 2 - ch / 2 - r * (ch + gap * 1.6), w: cw, h: ch, vw, vh, c, r };
  }

  /* ---------- scroll ---------- */
  let target = 0, p = 0, active = false, armed = false;
  function readScroll() {
    const r = track.getBoundingClientRect(), vh = innerHeight;
    target = clamp(-r.top / (r.height - vh));
    active = r.bottom > 0 && r.top < vh;
    if (!armed && r.top < vh * 2 && r.bottom > -vh) {
      armed = true; // start fetching media one screen before the section arrives
      cards.forEach(c => c.load && c.load());
    }
  }

  /* ---------- pose ---------- */
  const op = new THREE.Vector3(), ot = new THREE.Vector3(), up = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), vp = new THREE.Vector3();
  function poseRibbon(c, head) {
    const pos = c.geo.attributes.position, centre = head - c.i * STEP;
    for (let iy = 0; iy <= NY; iy++) for (let ix = 0; ix <= NX; ix++) {
      const k = iy * (NX + 1) + ix, lu = ix / NX - 0.5, lv = 0.5 - iy / NY;
      at(centre + lu * CARD_W, op, ot);
      // keep the sheet upright, leaning a little into the turn
      up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize();
      vp.copy(op).addScaledVector(up, lv * CARD_H);
      pos.setXYZ(k, vp.x, vp.y, vp.z);
    }
    pos.needsUpdate = true;
  }
  function poseGrid(c, qq) {
    const g = grid(c.i), pos = c.geo.attributes.position;
    const dx = (g.c - (cols - 1) / 2) * 1.2, dy = g.r < rows / 2 ? 1 : -1;
    const ox = dx * g.vw * 0.62 * (1 - qq), oy = dy * g.vh * (g.c === 1 ? 0.95 : 0.34) * (1 - qq);
    const tilt = (1 - qq) * 0.22 * (g.c - 1 || 0.5) * dy;
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    for (let iy = 0; iy <= NY; iy++) for (let ix = 0; ix <= NX; ix++) {
      const k = iy * (NX + 1) + ix, x = (ix / NX - 0.5) * g.w, y = (0.5 - iy / NY) * g.h;
      pos.setXYZ(k, g.x + ox + x * cs - y * sn, g.y + oy + x * sn + y * cs, -GZ - (1 - qq) * 0.6 * Math.sin((ix / NX) * Math.PI));
    }
    pos.needsUpdate = true;
    c.rect = g;
    c.qq = qq;
  }

  function render() {
    const pp = p;
    // headline runs right across the section in opposite directions
    const rise = 1 - out(span(pp, 0, 0.12));
    const run = mix(-50, 76, span(pp, 0, 0.58));
    l1.style.transform = `translate3d(${run}vw,${rise * 34}vh,0)`;
    l2.style.transform = `translate3d(${-run}vw,${rise * 34}vh,0)`;
    // off-screen on wide screens by now; on narrow ones the ends would peek in behind the grid
    l1.style.opacity = l2.style.opacity = 1 - span(pp, 0.56, 0.64);
    cap.style.opacity = 1 - span(pp, 0.52, 0.57);
    cap.style.transform = `translate(-50%,calc(-50% + ${rise * 34}vh))`;
    const intro = 1 - span(pp, 0, 0.05);
    for (const el of introEls) { el.style.opacity = intro; el.style.pointerEvents = intro < 0.05 ? 'none' : ''; }
    rule.style.transform = `scaleX(${ease(span(pp, 0.72, 0.86))})`;

    // ribbon, then the grid
    const pr = span(pp, RIB_A, RIB_B), head = mix(0, PATH_L + cards.length * STEP, pr);
    for (const c of cards) {
      const s = head - c.i * STEP, end = PATH_L - CARD_W;
      if (s < end) {
        c.mesh.visible = s > CARD_W; c.rect = null; c.qq = 0;
        if (c.mesh.visible) poseRibbon(c, head);
      } else if (c.i < cols * rows) {
        // each card flies to its slot the moment it leaves the rail
        const st = mix(RIB_A, RIB_B, (end + c.i * STEP) / (PATH_L + cards.length * STEP));
        const qq = out(span(pp, st, st + 0.13));
        c.mesh.visible = qq > 0.001;
        if (c.mesh.visible) poseGrid(c, qq);
      } else { c.mesh.visible = false; c.rect = null; c.qq = 0; }
    }
    if (hovered && hovered.qq < 0.9) setHover(null);
    // "click a card to view details", just under the grid once every card has landed
    if (tapEl) {
      const shown = cards.slice(0, cols * rows);
      tapEl.style.opacity = Math.min(...shown.map(c => span(c.qq, 0.9, 1)));
      const g = grid(shown.length - 1);
      tapEl.style.top = `${(0.5 - (g.y - g.h / 2) / g.vh) * H + 18}px`;
    }
    renderer.render(scene, camera);
  }

  /* ---------- hover / tap: name pill, link or onOpen ---------- */
  const clickable = c => !!(opts.onOpen || c.href);
  function hitAt(clientX, clientY) {
    const b = stage.getBoundingClientRect();
    const nx = (clientX - b.left) / W - 0.5, ny = 0.5 - (clientY - b.top) / H;
    for (const c of cards) {
      const g = c.rect; if (!g || c.qq < 0.9) continue; // a card counts once it has landed in the grid
      if (Math.abs(nx * g.vw - g.x) < g.w / 2 && Math.abs(ny * g.vh - g.y) < g.h / 2) return c;
    }
    return null;
  }
  let hovered = null;
  const setHover = c => {
    if (c === hovered) return;
    if (hovered) hovered.mat.uniforms.hover.value = 0;
    hovered = c;
    if (c) c.mat.uniforms.hover.value = 1;
  };
  stage.addEventListener('pointermove', e => {
    const hit = hitAt(e.clientX, e.clientY);
    stage.style.cursor = hit && clickable(hit) ? 'pointer' : '';
    setHover(e.pointerType === 'mouse' && hit && clickable(hit) ? hit : null);
    if (opts.labels) return; // the name is already printed on the card
    nameEl.style.opacity = hit ? 1 : 0;
    if (hit) {
      const b = stage.getBoundingClientRect();
      nameEl.textContent = hit.title;
      nameEl.style.transform = `translate(${e.clientX - b.left + 14}px,${e.clientY - b.top + 16}px)`;
    }
  });
  stage.addEventListener('pointerleave', () => { nameEl.style.opacity = 0; stage.style.cursor = ''; setHover(null); });
  stage.addEventListener('click', e => {
    if (e.target.closest('a, button')) return; // pills and arrows keep their own behaviour
    const hit = hitAt(e.clientX, e.clientY);
    if (!hit) return;
    if (opts.onOpen) opts.onOpen(items[hit.i], hit.i);
    else if (hit.href) window.open(hit.href, '_blank', 'noopener');
  });

  /* ---------- loop ---------- */
  let wasActive = false;
  function loop() {
    requestAnimationFrame(loop);
    readScroll();
    if (!active) {
      if (wasActive) for (const c of cards) if (c.v && !c.v.paused) c.v.pause();
      wasActive = false;
      return;
    }
    wasActive = true;
    p += (target - p) * 0.09;
    if (Math.abs(target - p) < 0.00005) p = target;
    for (const c of cards) {
      if (!c.v) continue;
      if (c.mesh.visible && c.v.paused) c.v.play().catch(() => {});
      else if (!c.mesh.visible && !c.v.paused) c.v.pause();
    }
    render();
  }
  readScroll();
  p = target;
  loop();
}
