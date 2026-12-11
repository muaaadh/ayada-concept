/* Ayada Maldives concept - Dheemi Studio. No network calls, no storage. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var MOTION = root.classList.contains('motion');
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var vh = function () { return window.innerHeight; };

  /* ---------- progress of a pinned block (0..1) ---------- */
  function pinProgress(el) {
    var r = el.getBoundingClientRect();
    var range = el.offsetHeight - vh();
    return range > 0 ? clamp(-r.top / range, 0, 1) : 0;
  }
  function scrollToProgress(el, p) {
    var top = el.getBoundingClientRect().top + window.pageYOffset;
    var range = el.offsetHeight - vh();
    window.scrollTo({ top: top + range * p + 2, behavior: MOTION ? 'smooth' : 'auto' });
  }

  /* ---------- masthead ---------- */
  var mast = $('.masthead');
  function onMast() { mast.classList.toggle('scrolled', window.pageYOffset > 40); }

  /* ---------- menu ---------- */
  var menu = $('#menu'), menuBtn = $('.menu-btn');
  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    doc.body.classList.toggle('locked', open);
    if (open) { var f = $('a, button', menu); if (f) f.focus(); } else { menuBtn.focus(); }
  }
  menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
  menu.addEventListener('click', function (e) {
    var a = e.target.closest('a, button');
    if (!a) return;
    if (a.classList.contains('menu-search')) { setMenu(false); openSearch(); return; }
    setMenu(false);
    if (a.dataset.venue) { e.preventDefault(); goVenue(+a.dataset.venue); }
  });

  /* ---------- word split ---------- */
  $$('.split').forEach(function (el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = doc.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(doc.createTextNode(part)); return; }
            var w = doc.createElement('span'); w.className = 'w';
            var s = doc.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
            w.appendChild(s); frag.appendChild(w);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) { walk(n); }
      });
    })(el);
  });

  /* ---------- reveals ---------- */
  var revealEls = $$('.reveal, .split, .mask-reveal');
  if (MOTION && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else { revealEls.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- parallax ---------- */
  var parallax = $$('[data-parallax]');
  function onParallax() {
    if (!MOTION) return;
    parallax.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh() + 200) return;
      var c = r.top + r.height / 2 - vh() / 2;
      el.style.transform = 'translate3d(0,' + (c * -parseFloat(el.dataset.parallax)).toFixed(1) + 'px,0)';
    });
  }

  /* ---------- villas: pinned horizontal scroll + filter ---------- */
  var hPin = $('.h-pin'), track = $('.h-track'), hBar = $('.h-progress span');
  var villas = $$('.villa');
  var hDist = 0;
  function sizeVillas() {
    if (!MOTION) { hPin.style.height = ''; return; }
    hDist = Math.max(0, track.scrollWidth - window.innerWidth);
    hPin.style.height = (vh() + hDist) + 'px';
    onVillas();
  }
  function onVillas() {
    if (!MOTION) return;
    var p = pinProgress(hPin);
    track.style.transform = 'translate3d(' + (-p * hDist).toFixed(1) + 'px,0,0)';
    if (hBar) hBar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
  }
  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.dataset.filter, n = 0;
      $$('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
      villas.forEach(function (v) {
        var show = f === 'all' || v.dataset.tags.split(' ').indexOf(f) > -1;
        v.hidden = !show; if (show) n++;
      });
      $('#villa-count').textContent = n + (n === 1 ? ' villa shown' : ' villas shown');
      sizeVillas();
      if (MOTION) {
        var top = hPin.getBoundingClientRect().top + window.pageYOffset;
        if (window.pageYOffset > top) window.scrollTo({ top: top, behavior: 'smooth' });
      } else { $('.h-viewport').scrollLeft = 0; }
    });
  });
  // keep keyboard focus visible inside the pinned track
  track.addEventListener('focusin', function (e) {
    if (!MOTION) return;
    var card = e.target.closest('.villa'); if (!card || hDist <= 0) return;
    $('.h-stage').scrollLeft = 0; $('.h-viewport').scrollLeft = 0;
    var target = clamp(card.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft), 0, hDist);
    var top = hPin.getBoundingClientRect().top + window.pageYOffset;
    window.scrollTo({ top: top + target, behavior: 'auto' });
  });
  function goVilla(id) {
    var el = doc.getElementById(id); if (!el) return;
    if (el.hidden) $('.chip[data-filter="all"]').click();
    if (MOTION) {
      var target = clamp(el.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft), 0, hDist);
      var top = hPin.getBoundingClientRect().top + window.pageYOffset;
      window.scrollTo({ top: top + target, behavior: 'smooth' });
    } else { el.scrollIntoView({ block: 'nearest', inline: 'start' }); }
    var b = $('button', el); if (b) setTimeout(function () { b.focus({ preventScroll: true }); }, MOTION ? 700 : 0);
  }

  /* ---------- dining: sun arc ---------- */
  var arcPin = $('.arc-pin'), arcStage = $('.arc-stage'), venues = $$('.venue');
  var stopsWrap = $('.arc-stops'), sun = $('.arc-sun'), arcFill = $('.arc-fill'), clock = $('.arc-clock');
  var curVenue = -1;
  var SKY = [[0, [26, 32, 36]], [0.08, [52, 40, 30]], [0.3, [20, 52, 56]], [0.55, [44, 46, 40]], [0.68, [68, 36, 28]], [0.78, [72, 30, 30]], [0.88, [28, 28, 46]], [1, [12, 16, 22]]];
  function sky(t) {
    for (var i = 1; i < SKY.length; i++) {
      if (t <= SKY[i][0]) {
        var a = SKY[i - 1], b = SKY[i], k = (t - a[0]) / (b[0] - a[0]);
        return 'rgb(' + [0, 1, 2].map(function (j) { return Math.round(a[1][j] + (b[1][j] - a[1][j]) * k); }).join(',') + ')';
      }
    }
    return 'rgb(12,16,22)';
  }
  function arcPoint(t) { // t 0..1 -> position on the 400x240 dial box (%)
    var th = Math.PI * (1 - t);
    return { x: (200 + 180 * Math.cos(th)), y: (200 - 180 * Math.sin(th)) };
  }
  var stopBtns = venues.map(function (v, i) {
    var t = parseFloat(v.dataset.time), pt = arcPoint(t);
    var b = doc.createElement('button');
    b.type = 'button'; b.className = 'arc-stop'; b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', 'false'); b.setAttribute('aria-controls', v.id);
    b.style.left = (pt.x / 400 * 100) + '%'; b.style.top = (pt.y / 240 * 100) + '%';
    var name = $('h3', v).textContent;
    b.innerHTML = '<span>' + name + '</span>';
    b.setAttribute('aria-label', name + ', ' + $('.venue-when', v).textContent);
    b.addEventListener('click', function () { goVenue(i); });
    stopsWrap.appendChild(b);
    return b;
  });
  stopsWrap.addEventListener('keydown', function (e) {
    var i = stopBtns.indexOf(doc.activeElement); if (i < 0) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); goVenue(Math.min(i + 1, venues.length - 1)); stopBtns[Math.min(i + 1, venues.length - 1)].focus(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); goVenue(Math.max(i - 1, 0)); stopBtns[Math.max(i - 1, 0)].focus(); }
  });
  function setVenue(i) {
    if (i === curVenue) return;
    curVenue = i;
    venues.forEach(function (v, j) { v.classList.toggle('is-on', j === i); v.setAttribute('aria-hidden', String(MOTION && j !== i)); });
    stopBtns.forEach(function (b, j) { b.setAttribute('aria-selected', String(j === i)); b.tabIndex = j === i ? 0 : -1; });
    clock.innerHTML = venues[i].dataset.clock;
  }
  function onArc() {
    if (!MOTION) return;
    var p = pinProgress(arcPin);
    var n = venues.length, i = clamp(Math.floor(p * n), 0, n - 1);
    setVenue(i);
    var pt = arcPoint(p);
    sun.setAttribute('cx', pt.x.toFixed(1)); sun.setAttribute('cy', pt.y.toFixed(1));
    sun.classList.toggle('moon', p > 0.8);
    arcFill.style.strokeDashoffset = (566 * (1 - p)).toFixed(1);
    arcStage.style.setProperty('--sky', sky(p));
  }
  function sizeArc() { if (MOTION) arcPin.style.height = (venues.length * 0.62 * vh() + vh()) + 'px'; else arcPin.style.height = ''; }
  function goVenue(i) {
    if (MOTION) { scrollToProgress(arcPin, (i + 0.5) / venues.length); }
    else { venues[i].scrollIntoView({ block: 'start' }); }
  }
  if (!MOTION) { stopBtns.forEach(function (b) { b.tabIndex = -1; }); }

  /* ---------- surf: swell ---------- */
  var swellPin = $('.swell-pin'), waves = $$('.w'), seasonBox = $('.season'), seasonLis = $$('.season-scale li');
  var SEASONS = [
    { m: 'Mid-November &ndash; mid-February', s: 'Chest-high', n: 'Slower swells, calmer winds. Beginners to intermediate.', a: 0.32 },
    { m: 'February &ndash; mid-June', s: 'Clean head-high', n: 'Swell and wind build, occasional bigger days. Higher intermediate to advanced.', a: 0.68 },
    { m: 'Mid-June &ndash; late August', s: 'Large swells', n: 'Peak monsoon. Strong winds, stormy days. Challenging.', a: 1 },
    { m: 'September &ndash; mid-November', s: 'Clean head-high', n: 'Winds settle, waves clean up. Higher intermediate to advanced.', a: 0.68 }
  ];
  var curSeason = -1, amp = SEASONS[0].a, ampTarget = amp, phase = 0, surfVisible = false;
  function setSeason(i) {
    if (i === curSeason) return;
    curSeason = i; ampTarget = SEASONS[i].a;
    $('.season-months', seasonBox).innerHTML = SEASONS[i].m;
    $('.season-size', seasonBox).textContent = SEASONS[i].s;
    $('.season-note', seasonBox).textContent = SEASONS[i].n;
    seasonLis.forEach(function (li, j) { li.classList.toggle('on', j === i); $('button', li).setAttribute('aria-pressed', String(j === i)); });
    if (!MOTION) { amp = ampTarget; drawWaves(); }
  }
  function drawWaves() {
    var W = 1440, cfg = [[205, 1, 0.0042, 0], [222, 0.75, 0.0058, 1.7], [238, 0.5, 0.0075, 3.1]];
    waves.forEach(function (path, k) {
      var c = path.classList.contains('w1') ? cfg[0] : path.classList.contains('w2') ? cfg[1] : cfg[2];
      var A = 92 * amp * c[1], d = '';
      for (var x = 0; x <= W; x += 24) {
        var y = c[0] - A * (Math.sin(x * c[2] + phase * (1 + k * 0.2) + c[3]) * 0.75 + Math.sin(x * c[2] * 2.3 + phase * 1.6) * 0.25);
        d += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1);
      }
      path.setAttribute('d', d);
    });
  }
  function onSwell() {
    if (!MOTION) return;
    var p = pinProgress(swellPin);
    setSeason(clamp(Math.floor(p * 4), 0, 3));
  }
  function sizeSwell() { swellPin.style.height = MOTION ? (vh() * 4) + 'px' : ''; }
  seasonLis.forEach(function (li, i) {
    $('button', li).addEventListener('click', function () {
      if (MOTION) scrollToProgress(swellPin, (i + 0.5) / 4); else setSeason(i);
    });
  });
  var last = 0;
  function loop(ts) {
    if (!surfVisible) return;
    var dt = last ? Math.min(ts - last, 50) : 16; last = ts;
    phase += dt * 0.0011;
    amp += (ampTarget - amp) * 0.05;
    drawWaves();
    requestAnimationFrame(loop);
  }
  if (MOTION && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      surfVisible = en[0].isIntersecting;
      if (surfVisible) { last = 0; requestAnimationFrame(loop); }
    }).observe($('.swell-stage'));
  }
  setSeason(0); drawWaves();

  /* ---------- activities ---------- */
  var actImgs = $$('.act-visual img'), actBlank = $('.act-blank'), actItems = $$('.act-list li');
  function showAct(li) {
    var k = +li.dataset.img;
    actItems.forEach(function (x) { x.classList.toggle('on', x === li); });
    actImgs.forEach(function (im, j) { im.classList.toggle('on', j === k); });
    actBlank.classList.toggle('on', k < 0);
  }
  actItems.forEach(function (li) {
    var b = $('button', li);
    b.addEventListener('click', function () {
      var open = !li.classList.contains('open');
      li.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open)); showAct(li);
    });
    li.addEventListener('mouseenter', function () { showAct(li); });
    b.addEventListener('focus', function () { showAct(li); });
  });
  if (actItems[0]) showAct(actItems[0]);
  function openAct(id) {
    var li = doc.getElementById(id); if (!li) return;
    if (!li.classList.contains('open')) $('button', li).click();
    li.scrollIntoView({ block: 'center' }); $('button', li).focus({ preventScroll: true });
  }

  /* ---------- spa: eight-point star reveal ---------- */
  var spaPin = $('.spa-pin'), spaPhoto = $('.spa-photo');
  function onSpa() {
    if (!MOTION) return;
    var p = pinProgress(spaPin);
    var w = spaPhoto.offsetWidth, h = spaPhoto.offsetHeight, cx = w / 2, cy = h / 2;
    var half = Math.sqrt(cx * cx + cy * cy);
    var e = p < 0.85 ? p / 0.85 : 1;
    e = e * e * (3 - 2 * e);
    var R = Math.min(w, h) * 0.2 + (half / 0.74 * 1.08 - Math.min(w, h) * 0.2) * e;
    if (e >= 1) { spaPhoto.style.clipPath = 'none'; return; }
    var pts = [], rot = p * Math.PI / 4;
    for (var i = 0; i < 16; i++) {
      var r = i % 2 ? R * 0.74 : R, a = rot + i * Math.PI / 8 - Math.PI / 2;
      pts.push((cx + r * Math.cos(a)).toFixed(1) + 'px ' + (cy + r * Math.sin(a)).toFixed(1) + 'px');
    }
    spaPhoto.style.clipPath = 'polygon(' + pts.join(',') + ')';
  }

  /* ---------- gallery drift ---------- */
  var strip = $('[data-drift]');
  function onDrift() {
    if (!MOTION || !strip) return;
    var r = strip.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh()) return;
    var max = Math.max(0, strip.scrollWidth - window.innerWidth);
    var p = clamp((vh() - r.top) / (vh() + r.height), 0, 1);
    strip.style.transform = 'translate3d(' + (-p * max).toFixed(1) + 'px,0,0)';
  }

  /* ---------- map ---------- */
  var pins = $$('.pin'), mapName = $('.map-name'), mapDesc = $('.map-desc'), mapGo = $('.map-go');
  pins.forEach(function (pin) {
    pin.setAttribute('aria-label', pin.dataset.name);
    pin.setAttribute('aria-pressed', 'false');
    pin.addEventListener('click', function () {
      pins.forEach(function (p) { p.setAttribute('aria-pressed', String(p === pin)); });
      mapName.textContent = pin.dataset.name; mapDesc.textContent = pin.dataset.desc;
      mapGo.hidden = false; mapGo.setAttribute('href', pin.dataset.href);
    });
  });

  /* ---------- internal link routing for pinned content ---------- */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a || a.closest('#menu') && a.dataset.venue) return;
    var id = a.getAttribute('href').slice(1);
    if (route(id)) { e.preventDefault(); if (!menu.hidden) setMenu(false); }
  });
  function route(id) {
    var el = doc.getElementById(id); if (!el) return false;
    if (el.classList.contains('villa')) { goVilla(id); return true; }
    if (el.classList.contains('venue')) { goVenue(venues.indexOf(el)); return true; }
    if (el.closest('.act-list')) { openAct(id); return true; }
    return false;
  }

  /* ---------- search ---------- */
  var sPanel = $('#search-panel'), sInput = $('#q'), sList = $('#search-results'), sCount = $('#search-count'), sBtn = $('.search-btn');
  var index = $$('[data-index]').map(function (el) {
    var firstP = el.querySelector('p:not(.eyebrow):not(.villa-num), dd');
    return {
      id: el.id, title: el.dataset.index,
      snippet: firstP ? firstP.textContent.trim().slice(0, 110) : '',
      hay: (el.dataset.index + ' ' + (el.dataset.keys || '') + ' ' + el.textContent).toLowerCase().replace(/\s+/g, ' ')
    };
  });
  var sOpener = null;
  function openSearch() {
    sOpener = doc.activeElement;
    sPanel.hidden = false; doc.body.classList.add('locked'); sBtn.setAttribute('aria-expanded', 'true');
    sInput.focus(); runSearch();
  }
  function closeSearch() {
    sPanel.hidden = true; doc.body.classList.remove('locked'); sBtn.setAttribute('aria-expanded', 'false');
    if (sOpener && sOpener.focus) sOpener.focus();
  }
  function runSearch() {
    var q = sInput.value.trim().toLowerCase();
    sList.innerHTML = '';
    if (!q) { sCount.textContent = ''; return; }
    var terms = q.split(/\s+/);
    var hits = index.filter(function (it) { return terms.every(function (t) { return it.hay.indexOf(t) > -1; }); })
      .sort(function (a, b) { return (b.title.toLowerCase().indexOf(terms[0]) > -1) - (a.title.toLowerCase().indexOf(terms[0]) > -1); })
      .slice(0, 12);
    sCount.textContent = hits.length ? hits.length + (hits.length === 1 ? ' result' : ' results') : 'Nothing found. Try villa, hammam or surf.';
    hits.forEach(function (h) {
      var li = doc.createElement('li'), a = doc.createElement('a');
      a.href = '#' + h.id;
      var s1 = doc.createElement('strong'); s1.textContent = h.title;
      var s2 = doc.createElement('span'); s2.textContent = h.snippet;
      a.appendChild(s1); a.appendChild(s2); li.appendChild(a); sList.appendChild(li);
      a.addEventListener('click', function (e) {
        e.preventDefault(); sOpener = null; closeSearch();
        if (!route(h.id)) { var el = doc.getElementById(h.id); el.scrollIntoView({ behavior: MOTION ? 'smooth' : 'auto' }); }
      });
    });
  }
  sBtn.addEventListener('click', openSearch);
  $('.search-close').addEventListener('click', closeSearch);
  sInput.addEventListener('input', runSearch);
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!sPanel.hidden) closeSearch(); else if (!menu.hidden) setMenu(false);
    }
    if (e.key === '/' && sPanel.hidden && !/input|textarea|select/i.test(doc.activeElement.tagName) && !bk.open) { e.preventDefault(); openSearch(); }
    if (e.key === 'Tab' && !sPanel.hidden) { trap(e, sPanel); }
    if (e.key === 'Tab' && !menu.hidden) { trap(e, menu, menuBtn); }
  });
  function trap(e, box, extra) {
    var f = $$('a[href], button:not([disabled]), input', box).filter(function (x) { return x.offsetParent !== null; });
    if (extra) f.unshift(extra);
    if (!f.length) return;
    var first = f[0], lastEl = f[f.length - 1];
    if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && doc.activeElement === lastEl) { e.preventDefault(); first.focus(); }
  }

  /* ---------- demo forms ---------- */
  function validate(form) {
    var ok = true;
    $$('[required]', form).forEach(function (f) {
      var bad = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
      f.setAttribute('aria-invalid', String(bad)); if (bad && ok) { f.focus(); ok = false; }
    });
    return ok;
  }
  $$('.demo-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = $('.form-msg', form);
      if (!validate(form)) { msg.textContent = 'Please complete the highlighted fields.'; return; }
      msg.textContent = 'Thank you. This is a demo, so nothing was sent.';
    });
  });
  $$('[data-open]').forEach(function (b) {
    b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', b.dataset.open);
    b.addEventListener('click', function () {
      var f = doc.getElementById(b.dataset.open); f.hidden = !f.hidden;
      b.setAttribute('aria-expanded', String(!f.hidden)); if (!f.hidden) $('input', f).focus();
    });
  });

  /* ---------- booking (demo) ---------- */
  var bk = $('#booking'), form = $('.bk-form', bk), panels = $$('.bk-panel', bk), stepLis = $$('.bk-steps li', bk);
  var nextBtn = $('.bk-next', bk), backBtn = $('.bk-back', bk), errBox = $('.bk-error', bk), totalBox = $('.bk-total', bk);
  var voyPath = $('.voy-done', bk), boat = $('.voy-boat', bk), voySvg = $('.voyage svg', bk);
  var S = { step: 0, start: null, end: null, villa: null, adults: 2, children: 0, offer: null, monthOffset: 0 };
  var bkOpener = null;
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function fmt(d) { return d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear(); }
  function iso(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function nights() { return S.start && S.end ? Math.round((S.end - S.start) / 864e5) : 0; }
  function money(n) { return 'USD ' + n.toLocaleString('en-US'); }

  // villas list
  var bkVillas = $('.bk-villas', bk);
  villas.forEach(function (v) {
    var name = v.dataset.name, img = $('img', v).getAttribute('src').replace('format=1000w', 'format=300w');
    var lab = doc.createElement('label'); lab.className = 'bk-villa';
    lab.innerHTML = '<input type="radio" name="villa"><img alt="" width="74" height="56" loading="lazy"><span><strong></strong><small></small></span>';
    var input = $('input', lab); input.value = name;
    $('img', lab).src = img;
    $('strong', lab).textContent = name;
    $('small', lab).textContent = $('.villa-copy p', v).textContent + ' · Sample rate ' + money(+v.dataset.rate) + '/night';
    input.addEventListener('change', function () { S.villa = name; markVilla(); updateTotal(); });
    bkVillas.appendChild(lab);
  });
  function markVilla() { $$('.bk-villa', bk).forEach(function (l) { var i = $('input', l); i.checked = i.value === S.villa; l.classList.toggle('sel', i.checked); }); }
  function rateOf(name) { var v = villas.filter(function (x) { return x.dataset.name === name; })[0]; return v ? +v.dataset.rate : 0; }
  function updateTotal() {
    var n = nights();
    if (S.villa && n) totalBox.textContent = 'Sample rate: ' + money(rateOf(S.villa) * n) + ' for ' + n + (n === 1 ? ' night' : ' nights');
    else if (n) totalBox.textContent = n + (n === 1 ? ' night' : ' nights');
    else totalBox.textContent = '';
  }

  // calendar
  var cal = $('.cal', bk), sel = $('.bk-sel', bk);
  function renderCal() {
    cal.innerHTML = '';
    for (var m = 0; m < 2; m++) {
      var first = new Date(today.getFullYear(), today.getMonth() + S.monthOffset + m, 1);
      var box = doc.createElement('div'); box.className = 'cal-month';
      var h = doc.createElement('h3'); h.textContent = MONTHS[first.getMonth()] + ' ' + first.getFullYear(); box.appendChild(h);
      var g = doc.createElement('div'); g.className = 'cal-grid';
      ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].forEach(function (d) { var s = doc.createElement('span'); s.className = 'cal-dow'; s.setAttribute('aria-hidden', 'true'); s.textContent = d; g.appendChild(s); });
      var lead = (first.getDay() + 6) % 7;
      for (var k = 0; k < lead; k++) g.appendChild(doc.createElement('span'));
      var days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
      for (var d = 1; d <= days; d++) {
        var date = new Date(first.getFullYear(), first.getMonth(), d);
        var b = doc.createElement('button'); b.type = 'button'; b.className = 'cal-day'; b.textContent = d;
        b.dataset.date = iso(date); b.setAttribute('aria-label', fmt(date));
        if (date < today) b.disabled = true;
        var t = +date;
        if (S.start && t === +S.start) { b.classList.add('is-start'); b.setAttribute('aria-pressed', 'true'); }
        if (S.end && t === +S.end) { b.classList.add('is-end'); b.setAttribute('aria-pressed', 'true'); }
        if (S.start && S.end && t > +S.start && t < +S.end) b.classList.add('in-range');
        (function (date) { b.addEventListener('click', function () { pickDate(date); }); })(date);
        g.appendChild(b);
      }
      box.appendChild(g); cal.appendChild(box);
    }
    var nav = doc.createElement('div'); nav.className = 'cal-nav';
    nav.innerHTML = '<button type="button" class="link-line" data-m="-1">Earlier months</button> <button type="button" class="link-line" data-m="1">Later months</button>';
    $$('button', nav).forEach(function (b) {
      if (+b.dataset.m < 0 && S.monthOffset === 0) b.disabled = true;
      b.addEventListener('click', function () { S.monthOffset = clamp(S.monthOffset + +b.dataset.m, 0, 18); renderCal(); });
    });
    cal.appendChild(nav);
  }
  function pickDate(date) {
    if (!S.start || S.end || date <= S.start) { S.start = date; S.end = null; }
    else { S.end = date; if (nights() > 30) { S.end = new Date(+S.start + 30 * 864e5); } }
    sel.textContent = S.end ? fmt(S.start) + ' to ' + fmt(S.end) + ' · ' + nights() + ' nights' : 'Arrive ' + fmt(S.start) + '. Now choose departure.';
    var key = iso(date);
    renderCal(); updateTotal();
    var again = $('.cal-day[data-date="' + key + '"]', cal); if (again) again.focus();
  }
  cal.addEventListener('keydown', function (e) {
    var b = e.target; if (!b.classList || !b.classList.contains('cal-day')) return;
    var mv = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!mv) return;
    e.preventDefault();
    var p = b.dataset.date.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2] + mv);
    var t = $('.cal-day[data-date="' + iso(d) + '"]', cal); if (t && !t.disabled) t.focus();
  });

  // steppers
  $$('[data-step-for]', bk).forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.stepFor, lim = k === 'adults' ? [1, 6] : [0, 6];
      S[k] = clamp(S[k] + +b.dataset.d, lim[0], lim[1]);
      doc.getElementById(k).textContent = S[k];
    });
  });

  function moveBoat() {
    var f = S.step / 4;
    voyPath.style.strokeDashoffset = (100 * (1 - f)).toFixed(1);
    var L = voyPath.getTotalLength(), pt = voyPath.getPointAtLength(L * f);
    var sx = voySvg.clientWidth / 1000, sy = voySvg.clientHeight / 60;
    boat.style.left = (pt.x * sx) + 'px'; boat.style.top = (pt.y * sy) + 'px';
  }
  function showStep(i) {
    S.step = i; errBox.textContent = '';
    panels.forEach(function (p, j) { p.hidden = j !== i; });
    stepLis.forEach(function (li, j) { li.classList.toggle('cur', j === i); if (j === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    backBtn.hidden = i === 0 || i === 4;
    nextBtn.textContent = i === 3 ? 'Confirm (demo)' : i === 4 ? 'Close' : 'Continue';
    if (i === 4) buildSummary();
    var offerP = $('.bk-offer', bk);
    offerP.hidden = !S.offer; if (S.offer) offerP.textContent = 'Offer noted: ' + S.offer + '. Terms confirmed by reservations.';
    moveBoat();
    var leg = $('legend', panels[i]); if (leg) { leg.tabIndex = -1; leg.focus({ preventScroll: false }); }
  }
  function check(i) {
    if (i === 0 && !(S.start && S.end)) return 'Choose an arrival and a departure date.';
    if (i === 1 && !S.villa) return 'Choose a villa or suite.';
    if (i === 3) {
      var bad = $$('[required]', panels[3]).filter(function (f) {
        var b = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
        f.setAttribute('aria-invalid', String(b)); return b;
      });
      if (bad.length) { bad[0].focus(); return 'Please add your name and a valid email.'; }
    }
    return '';
  }
  function buildSummary() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', ref = 'DEMO-';
    for (var i = 0; i < 4; i++) ref += chars[Math.floor(Math.random() * chars.length)];
    var plan = ($('input[name="plan"]:checked', bk) || {}).value;
    var extras = $$('input[name="extra"]:checked', bk).map(function (x) { return x.value; });
    var n = nights();
    var rows = [
      ['Guest', $('#g-first').value.trim() + ' ' + $('#g-last').value.trim()],
      ['Dates', fmt(S.start) + ' to ' + fmt(S.end) + ' (' + n + ' nights)'],
      ['Villa', S.villa],
      ['Guests', S.adults + ' adults' + (S.children ? ', ' + S.children + ' children' : '')],
      ['Plan', plan],
      ['Extras', extras.length ? extras.join(', ') : 'None'],
      ['Sample rate', money(rateOf(S.villa) * n) + ' (not a real price)']
    ];
    if (S.offer) rows.splice(6, 0, ['Offer', S.offer]);
    var box = $('.bk-summary', bk); box.innerHTML = '';
    var r = doc.createElement('p'); r.className = 'ref'; r.textContent = 'Demo reference ' + ref; box.appendChild(r);
    var dl = doc.createElement('dl');
    rows.forEach(function (row) { var dt = doc.createElement('dt'), dd = doc.createElement('dd'); dt.textContent = row[0]; dd.textContent = row[1]; dl.appendChild(dt); dl.appendChild(dd); });
    box.appendChild(dl);
    var note = doc.createElement('p'); note.className = 'muted small'; note.textContent = 'Demo flow. Nothing is sent, stored or charged.'; box.appendChild(note);
  }
  nextBtn.addEventListener('click', function () {
    if (S.step === 4) { bk.close(); return; }
    var e = check(S.step); if (e) { errBox.textContent = e; return; }
    showStep(S.step + 1);
  });
  backBtn.addEventListener('click', function () { showStep(Math.max(0, S.step - 1)); });
  form.addEventListener('submit', function (e) { e.preventDefault(); nextBtn.click(); });
  $('.bk-close', bk).addEventListener('click', function () { bk.close(); });
  bk.addEventListener('close', function () { doc.body.classList.remove('locked'); if (bkOpener && bkOpener.focus) bkOpener.focus(); });

  function openBooking(villa, offer) {
    bkOpener = doc.activeElement;
    if (villa) { S.villa = villa; markVilla(); }
    if (offer) S.offer = offer;
    if (S.step === 4) { S.step = 0; }
    renderCal(); updateTotal();
    if (typeof bk.showModal === 'function') bk.showModal(); else bk.setAttribute('open', '');
    doc.body.classList.add('locked');
    showStep(villa && S.start && S.end ? 2 : 0);
  }
  doc.addEventListener('click', function (e) {
    var b = e.target.closest('[data-book], [data-offer]'); if (!b) return;
    openBooking(b.dataset.book || null, b.dataset.offer || null);
  });

  /* ---------- scroll + resize ---------- */
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false; onMast(); onParallax(); onVillas(); onArc(); onSwell(); onSpa(); onDrift();
    });
  }
  function onResize() { sizeVillas(); sizeArc(); sizeSwell(); onScroll(); if (bk.open) moveBoat(); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('load', onResize);
  setVenue(0); onResize();
  if (location.hash) { setTimeout(function () { route(location.hash.slice(1)); }, 300); }
})();
