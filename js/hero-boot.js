/* Runs synchronously right after the hero markup, before three.js has downloaded:
   draws the 96-dot loader ring and starts streaming the 3D model so the counter
   shows the real download from the first frame. hero.js picks up window.__hero. */
(function () {
  var hero = document.getElementById('home');
  var loader = hero.querySelector('.hero__loader');
  var ring = hero.querySelector('.hero__ring');
  var counter = hero.querySelector('.hero__count');
  var label = hero.querySelector('.hero__label');
  var NS = 'http://www.w3.org/2000/svg';
  var COUNT = 96, RADIUS = 92;
  var dots = [];

  for (var i = 0; i < COUNT; i++) {
    var a = (i / COUNT) * Math.PI * 2 - Math.PI / 2;
    var c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', Math.round(RADIUS * Math.cos(a) * 100) / 100);
    c.setAttribute('cy', Math.round(RADIUS * Math.sin(a) * 100) / 100);
    c.setAttribute('r', '1.6');
    ring.appendChild(c);
    dots.push(c);
  }

  function setProgress(p) {
    p = Math.max(0, Math.min(1, p));
    var pct = Math.round(p * 100);
    counter.textContent = String(pct).padStart(3, '0');
    loader.setAttribute('aria-valuenow', pct);
    for (var i = 0; i < COUNT; i++) {
      if (i / COUNT < p) dots[i].setAttribute('data-on', '');
      else dots[i].removeAttribute('data-on');
    }
  }

  function fail() {
    counter.textContent = 'Could not load';
    label.textContent = 'Refresh to try again';
  }

  async function fetchModel(url, onProgress) {
    var res = await fetch(url);
    if (!res.ok || !res.body) throw new Error('Model request failed: ' + res.status);
    var total = +res.headers.get('Content-Length') || 0;
    var reader = res.body.getReader();
    var chunks = [], received = 0;
    for (;;) {
      var step = await reader.read();
      if (step.done) break;
      chunks.push(step.value);
      received += step.value.length;
      onProgress(total ? received / total : Math.min(0.95, received / 1.5e6));
    }
    var buf = new Uint8Array(received), off = 0;
    for (var k = 0; k < chunks.length; k++) { buf.set(chunks[k], off); off += chunks[k].length; }
    return buf.buffer;
  }

  // Source: data-video (avatar video, scrubbed by the cursor) wins over data-model (3D bust).
  // On localhost only, ?video=URL overrides it for testing without editing the HTML.
  var video = hero.dataset.video || '';
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
    video = new URLSearchParams(location.search).get('video') || video;
  }
  var isVideo = !!video;
  // a video still has to be decoded into frames after the download: give that the last 20%
  var share = isVideo ? 0.8 : 1;

  setProgress(0);
  var model = fetchModel(isVideo ? video : hero.dataset.model, function (p) { setProgress(p * share); });
  model.catch(function () {}); // hero.js reports the failure
  window.__hero = { setProgress: setProgress, fail: fail, model: model, video: isVideo ? video : '' };
})();
