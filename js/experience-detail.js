/* ==========================================================================
   Details view: a full-screen page that opens when a work or project card is
   tapped. Each item has its own link (#experience/knox, #project/profilometer),
   so the browser's back button closes it and a link can be shared.
   Content lives in js/content.js.
   ========================================================================== */

const VIDEO_RE = /\.(mp4|webm|mov|m4v)(\?.*)?$/i;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

/**
 * @param {HTMLDialogElement} dlg
 * @param {object[]} items  WORK or PROJECTS from content.js
 * @param {{route?: string, section?: string, kind?: string, others?: string}} [o]
 *   route: link prefix (#route/id) · section: id of the section it closes back to
 *   kind: eyebrow text · others: label for the previous/next links
 */
export function initExperienceDetails(dlg, items, o = {}) {
  const { route = 'experience', section = 'experience', kind = 'Experience', others = 'Other experiences' } = o;
  const ROUTE = new RegExp(`^#${route}\\/([\\w-]+)$`);
  const titleId = `${dlg.id}-title`;
  const byId = new Map(items.map((it, i) => [it.id, i]));
  let index = -1, savedY = 0, pushed = false, hideTimer = 0;

  /* ---------- building the view ---------- */
  function mediaFrame(m, n) {
    const fig = el('figure', 'xd__media-item');
    const src = (m.src || '').trim();
    // keep the file's own shape when its size is known
    const shape = (w, h) => {
      if (!w || !h) return;
      fig.style.setProperty('--arw', w);
      fig.style.setProperty('--arh', h);
      fig.style.setProperty('--r', (w / h).toFixed(4));
      fig.classList.add('has-ar', h > w ? 'is-tall' : 'is-wide');
    };
    shape(m.w, m.h);
    if (!src) {
      fig.classList.add('is-empty');
      fig.append(el('span', 'xd__media-ph', `${m.caption || `Media ${String(n + 1).padStart(2, '0')}`} · coming soon`));
    } else if (VIDEO_RE.test(src)) {
      const v = el('video');
      Object.assign(v, { src, muted: true, loop: true, autoplay: true, playsInline: true, preload: 'auto' });
      if (m.poster) v.poster = m.poster;
      v.setAttribute('muted', '');
      v.setAttribute('playsinline', '');
      v.disablePictureInPicture = true;
      if (m.alt || m.caption) v.setAttribute('aria-label', m.alt || m.caption);
      if (!m.w) v.addEventListener('loadedmetadata', () => shape(v.videoWidth, v.videoHeight), { once: true });
      // some phones refuse autoplay until the page has been touched; try again then
      v.addEventListener('canplay', () => { if (v.paused && dlg.open) v.play().catch(() => {}); }, { once: true });
      fig.append(v);
    } else {
      const img = el('img');
      Object.assign(img, { src, alt: m.alt || m.caption || '', loading: 'lazy', decoding: 'async' });
      if (!m.w) img.addEventListener('load', () => shape(img.naturalWidth, img.naturalHeight), { once: true });
      fig.append(img);
    }
    if (src && m.caption) fig.append(el('figcaption', '', m.caption));
    return fig;
  }

  function render(i) {
    const it = items[i];
    const n = items.length;
    dlg.replaceChildren();
    dlg.setAttribute('aria-labelledby', titleId);

    // top bar
    const bar = el('div', 'xd__bar');
    const back = el('button', 'xd__back', '← Back');
    back.type = 'button';
    back.addEventListener('click', close);
    const count = el('span', 'xd__count', `${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`);
    const x = el('button', 'xd__close');
    x.type = 'button';
    x.setAttribute('aria-label', 'Close');
    x.innerHTML = '<span aria-hidden="true">✕</span>';
    x.addEventListener('click', close);
    bar.append(back, count, x);

    // heading
    const inner = el('div', 'xd__inner');
    const head = el('header', 'xd__head');
    head.append(el('p', 'eyebrow xd__eyebrow', `• ${kind}`));
    const h = el('h2', 'xd__title', it.title);
    h.id = titleId;
    head.append(h);
    const meta = el('p', 'xd__meta');
    if (it.org) meta.append(el('span', '', it.org));
    if (it.period) meta.append(el('span', '', it.period));
    head.append(meta);
    // tools and methods, as small tags
    if (it.tags && it.tags.length) {
      const tags = el('ul', 'xd__tags');
      tags.setAttribute('aria-label', 'Tools and methods');
      it.tags.forEach(t => tags.append(el('li', '', t)));
      head.append(tags);
    }
    // official site, Instagram…: each opens in a new tab
    if (it.links && it.links.length) {
      const links = el('ul', 'xd__links');
      links.setAttribute('aria-label', 'Links');
      it.links.forEach(l => {
        const a = el('a', 'xd__link');
        a.href = l.href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.append(el('span', '', l.label), el('span', 'xd__link-arrow', '↗'));
        a.setAttribute('aria-label', `${l.label} (opens in a new tab)`);
        const li = el('li');
        li.append(a);
        links.append(li);
      });
      head.append(links);
    }

    // summary + roles
    const body = el('div', 'xd__body');
    const sum = el('div', 'xd__summary');
    (it.summary || []).forEach(t => sum.append(el('p', '', t)));
    body.append(sum);
    // short list of results or responsibilities: under the summary, or in the
    // side column when there is no role timeline
    if (it.highlights && it.highlights.length) {
      const box = el('div', 'xd__highlights');
      box.append(el('h3', 'xd__sub', it.highlightsTitle || 'Highlights'));
      const ul = el('ul');
      it.highlights.forEach(t => ul.append(el('li', '', t)));
      box.append(ul);
      (it.timeline && it.timeline.length ? sum : body).append(box);
    }
    if (it.timeline && it.timeline.length) {
      const tl = el('ol', 'xd__timeline');
      tl.setAttribute('aria-label', 'Roles');
      it.timeline.forEach((r, k) => {
        const li = el('li', k === it.timeline.length - 1 ? 'is-now' : '');
        li.append(el('span', 'xd__when', r.when), el('strong', 'xd__role', r.role));
        if (r.text) li.append(el('span', 'xd__text', r.text));
        tl.append(li);
      });
      body.append(tl);
    }

    // a story worth calling out (e.g. a conversation at an event)
    let feature = null;
    if (it.feature) {
      feature = el('section', 'xd__feature');
      feature.setAttribute('aria-label', it.feature.title);
      if (it.feature.eyebrow) feature.append(el('p', 'xd__feature-eyebrow', it.feature.eyebrow));
      feature.append(el('h3', 'xd__feature-title', it.feature.title));
      (it.feature.text || []).forEach(t => feature.append(el('p', 'xd__feature-text', t)));
    }

    // media
    const media = el('section', 'xd__media');
    media.setAttribute('aria-label', 'Photos and videos');
    (it.media || []).forEach((m, k) => media.append(mediaFrame(m, k)));
    // two landscape clips + one portrait: stack the landscapes beside the portrait
    const figs = [...media.children], kinds = c => figs.filter(f => f.classList.contains(c)).length;
    if (figs.length === 3 && kinds('is-tall') === 1 && kinds('is-wide') === 2) media.classList.add('xd__media--trio');

    // previous / next
    const nav = el('nav', 'xd__nav');
    nav.setAttribute('aria-label', others);
    const prev = items[(i - 1 + n) % n], next = items[(i + 1) % n];
    const link = (it2, dir) => {
      const a = el('a', `xd__step xd__step--${dir}`);
      a.href = `#${route}/${it2.id}`;
      a.append(el('span', 'xd__step-dir', dir === 'prev' ? '← Previous' : 'Next →'), el('span', 'xd__step-name', it2.title));
      a.addEventListener('click', e => { e.preventDefault(); show(byId.get(it2.id), 'replace'); });
      return a;
    };
    nav.append(link(prev, 'prev'), link(next, 'next'));

    inner.append(head, body);
    if (feature) inner.append(feature);
    if (media.childElementCount) inner.append(media);
    inner.append(nav);
    dlg.append(bar, inner);
  }

  /* ---------- open / close ---------- */
  function show(i, mode /* 'push' | 'replace' | 'none' */) {
    if (i == null || i < 0) return;
    const url = `#${route}/${items[i].id}`;
    if (mode === 'push') { history.pushState({ xd: items[i].id }, '', url); pushed = true; }
    else if (mode === 'replace') history.replaceState(history.state, '', url);
    index = i;
    render(i);
    dlg.scrollTop = 0;
    clearTimeout(hideTimer);
    if (!dlg.open) {
      savedY = scrollY;
      document.documentElement.classList.add('xd-lock');
      dlg.showModal();
      requestAnimationFrame(() => dlg.classList.add('is-in'));
    }
    dlg.querySelector('.xd__back').focus({ preventScroll: true });
  }

  function hide() {
    if (!dlg.open) return;
    dlg.classList.remove('is-in');
    dlg.querySelectorAll('video').forEach(v => v.pause());
    hideTimer = setTimeout(() => {
      dlg.close();
      dlg.replaceChildren();
      document.documentElement.classList.remove('xd-lock');
      scrollTo(0, savedY);
      index = -1;
    }, reduce ? 0 : 320);
  }

  function close() {
    if (pushed) {
      pushed = false;
      history.back(); // popstate hides it…
      // …or this does, if the browser ignored back()
      setTimeout(() => {
        if (dlg.open && !pushed && dlg.classList.contains('is-in')) { history.replaceState(null, '', `#${section}`); hide(); }
      }, 400);
    }
    else { history.replaceState(null, '', `#${section}`); hide(); }
  }

  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); }); // Esc

  addEventListener('popstate', () => {
    const m = location.hash.match(ROUTE);
    if (m && byId.has(m[1])) { show(byId.get(m[1]), 'none'); pushed = true; }
    else { pushed = false; hide(); }
  });

  // links anywhere on the page, e.g. the screen-reader list of cards
  document.addEventListener('click', e => {
    const a = e.target.closest(`a[href^="#${route}/"]`);
    if (!a || dlg.contains(a)) return;
    const m = a.getAttribute('href').match(ROUTE);
    if (!m || !byId.has(m[1])) return;
    e.preventDefault();
    show(byId.get(m[1]), 'push');
  });

  // opened straight from a shared link
  const m = location.hash.match(ROUTE);
  if (m && byId.has(m[1])) show(byId.get(m[1]), 'none');

  return { open: i => show(i, 'push') };
}
