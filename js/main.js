import { createRibbon } from './ribbon.js';
import { WORK, PROJECTS, MACHINES } from './content.js';
import { initExperienceDetails } from './experience-detail.js';

const details = initExperienceDetails(document.getElementById('xd'), WORK);
const projectDetails = initExperienceDetails(document.getElementById('pd'), PROJECTS, {
  route: 'project', section: 'projects', kind: 'Project', others: 'Other projects',
});

const ribbons = [
  ['experience', WORK, { labels: true, onOpen: (item, i) => details.open(i), link: it => `#experience/${it.id}` }],
  ['projects', PROJECTS, { labels: true, onOpen: (item, i) => projectDetails.open(i), link: it => `#project/${it.id}` }],
  ['machines', MACHINES, { labels: true }],
];

for (const [id, items, opts] of ribbons) {
  const track = document.getElementById(id);
  // screen-reader list of what the canvas shows
  const list = track.querySelector('[data-r="list"]');
  list.replaceChildren(...items.map(it => {
    const li = document.createElement('li');
    const href = opts && opts.link ? opts.link(it) : it.href;
    if (href) {
      const a = document.createElement('a');
      a.href = href; a.textContent = it.title;
      li.append(a);
    } else li.textContent = it.title;
    return li;
  }));
  try {
    createRibbon(track, items, opts);
  } catch (err) {
    console.error(`Ribbon "${id}" failed to start`, err);
  }
}

/* In-page links: smooth unless the visitor prefers reduced motion.
   (CSS scroll-behavior is left off because it fights ScrollTrigger's refresh.) */
const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const el = document.getElementById(a.getAttribute('href').slice(1)); // also skips #experience/… and #project/… links
  if (!el) return;
  e.preventDefault();
  el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  history.replaceState(null, '', a.getAttribute('href'));
});
