/* ==========================================================================
   02 · Education: one GSAP timeline on one ScrollTrigger.
   Progress map:  0–.12 hold · .12–.55 panel → arch · .25–.85 stats + count-up
                  .55–.75 connector lines · .85–1 settle, then unpin.
   ========================================================================== */
const { gsap, ScrollTrigger } = window;
gsap.registerPlugin(ScrollTrigger);

const sec = document.getElementById('education');
const panel = sec.querySelector('.edu__panel');
const grad = sec.querySelector('.edu__grad');
const word = sec.querySelector('.edu__word');
const content = sec.querySelector('.edu__content');
const svg = sec.querySelector('.edu__lines');
const stats = [...sec.querySelectorAll('.edu__stat')]; // one row under the arch: l, c, r
const SVGNS = 'http://www.w3.org/2000/svg';

/* ---------- tweakables ---------- */
const PIN_LENGTH = '+=300%';
const ARCH = { minWidth: 320, widthVw: 0.23, top: 0.1, bottom: 0.3 }; // fractions of the pinned box
const STATS_GAP = 0.08; // space between the arch's base and the stats row (fraction of height)
const T = { morph: [0.12, 0.55], stats: 0.25, stagger: 0.04, fly: 0.3, count: 0.45, lines: [0.55, 0.75], settle: 0.85 };

const nums = stats.map(li => {
  const el = li.querySelector('.edu__num');
  return {
    el,
    value: parseFloat(el.dataset.value) || 0,
    decimals: parseInt(el.dataset.decimals || '0', 10),
    prefix: el.dataset.prefix || '',
    suffix: el.dataset.suffix || '',
  };
});
const fmt = (n, v) => n.prefix + v.toFixed(n.decimals) + n.suffix;
const setNum = (n, v) => { n.el.textContent = fmt(n, v); };

/* connector lines: one path + one dot per stat */
const lines = stats.map(() => {
  const path = document.createElementNS(SVGNS, 'path');
  path.setAttribute('pathLength', '1');
  const dot = document.createElementNS(SVGNS, 'circle');
  dot.setAttribute('r', '2');
  svg.append(path, dot);
  return { path, dot };
});

let geo = null;
function layout() {
  const W = sec.clientWidth, H = sec.clientHeight;
  const aw = Math.min(Math.max(ARCH.widthVw * W, ARCH.minWidth), W * 0.8);
  const al = (W - aw) / 2, at = ARCH.top * H, ab = ARCH.bottom * H;
  geo = { W, H, aw, al, at, ab, r: aw / 2 };
  sec.style.setProperty('--arch-w', `${aw}px`);
  sec.style.setProperty('--arch-l', `${al}px`);

  // keep the text inside the arch's straight part, centred when there is room
  const h = content.offsetHeight;
  const minTop = at + aw / 2 + 12, maxTop = H - ab - h - 12;
  const top = Math.max(minTop, Math.min(H / 2 - h / 2, maxTop));
  sec.style.setProperty('--content-top', `${top}px`);

  // the stats row hangs below the arch
  sec.style.setProperty('--stats-top', `${H - ab + Math.max(24, STATS_GAP * H)}px`);

  // connector lines: up from each number, then in to the arch's base
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const base = H - ab, row = li0 => li0.offsetParent; // stats sit in the absolutely positioned <ul>
  stats.forEach((li, i) => {
    const pos = li.dataset.pos, ul = row(li);
    const x0 = ul.offsetLeft + li.offsetLeft + li.offsetWidth / 2;
    const y0 = ul.offsetTop + li.offsetTop - 12;
    const x2 = pos === 'l' ? al + aw * 0.2 : pos === 'r' ? al + aw * 0.8 : al + aw / 2;
    const y1 = y0 - (y0 - base) * 0.5;
    lines[i].path.setAttribute('d', `M${x0} ${y0} V${y1} L${x2} ${base}`);
    lines[i].dot.setAttribute('cx', x2);
    lines[i].dot.setAttribute('cy', base);
  });
}
const archClip = () =>
  `inset(${geo.at}px ${geo.al}px ${geo.ab}px ${geo.al}px round ${geo.r}px ${geo.r}px 0px 0px)`;
const FULL = 'inset(0px 0px 0px 0px round 0px 0px 0px 0px)';

function clearLayout() {
  ['--arch-w', '--arch-l', '--content-top', '--stats-top'].forEach(p => sec.style.removeProperty(p));
}

const mm = gsap.matchMedia();
mm.add(
  {
    desktop: '(min-width: 768px)',
    reduce: '(prefers-reduced-motion: reduce)',
  },
  ctx => {
    const { desktop, reduce } = ctx.conditions;

    /* ---------- ≥768px, motion allowed: the pinned sequence ---------- */
    if (desktop && !reduce) {
      layout();
      ScrollTrigger.addEventListener('refreshInit', layout);
      nums.forEach(n => setNum(n, 0));

      // numbers are read straight off the timeline's playhead, so they are right
      // even when the page loads (or reloads) already scrolled past this section
      const countEase = gsap.parseEase('power1.out');
      const syncNums = () => nums.forEach((n, i) => {
        const k = gsap.utils.clamp(0, 1, (tl.time() - (T.stats + i * T.stagger)) / T.count);
        setNum(n, n.value * countEase(k));
      });
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        onUpdate: syncNums,
        scrollTrigger: {
          trigger: sec,
          start: 'top top',
          end: PIN_LENGTH,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onToggle: self => { panel.style.willChange = self.isActive ? 'clip-path' : ''; },
          onRefresh: () => syncNums(),
        },
      });

      const [m0, m1] = T.morph;
      tl.fromTo(panel, { clipPath: FULL }, { clipPath: () => archClip(), ease: 'power2.inOut', duration: m1 - m0 }, m0)
        .fromTo(grad, { opacity: 0 }, { opacity: 1, duration: m1 - m0 }, m0)
        .fromTo(word, { opacity: 0 }, { opacity: 1, duration: m1 - m0 }, m0);

      stats.forEach((li, i) => {
        const at = T.stats + i * T.stagger;
        tl.fromTo(li, { y: 90, opacity: 0 }, { y: 0, opacity: 1, ease: 'power3.out', duration: T.fly }, at);
      });

      const [l0, l1] = T.lines;
      tl.fromTo(lines.map(l => l.path), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: l1 - l0 }, l0)
        .fromTo(lines.map(l => l.dot), { opacity: 0 }, { opacity: 1, duration: 0.04 }, l1 - 0.04)
        .to({}, { duration: 1 - T.settle }, T.settle); // hold the final state until progress 1

      return () => {
        ScrollTrigger.removeEventListener('refreshInit', layout);
        panel.style.willChange = '';
        nums.forEach(n => setNum(n, n.value));
        clearLayout();
      };
    }

    /* ---------- ≥768px, reduced motion: final arch layout, no pin ---------- */
    if (desktop && reduce) {
      const apply = () => {
        layout();
        gsap.set(panel, { clipPath: archClip() });
        gsap.set([grad, word], { opacity: 1 });
      };
      apply();
      addEventListener('resize', apply);
      return () => { removeEventListener('resize', apply); clearLayout(); };
    }

    /* ---------- <768px: static card, numbers count up once in view ---------- */
    if (!reduce) {
      nums.forEach(n => setNum(n, 0));
      const io = new IntersectionObserver(entries => {
        if (!entries.some(e => e.isIntersecting)) return;
        io.disconnect();
        nums.forEach((n, i) => {
          const o = { v: 0 };
          gsap.to(o, { v: n.value, duration: 1.6, delay: i * 0.12, ease: 'power2.out', onUpdate: () => setNum(n, o.v) });
        });
      }, { threshold: 0.35 });
      io.observe(sec.querySelector('.edu__stats'));
      return () => { io.disconnect(); nums.forEach(n => setNum(n, n.value)); };
    }
  }
);
