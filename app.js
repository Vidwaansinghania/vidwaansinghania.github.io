/* The shelf site: forty reports on a shelf you can throw, the company's logo rising out of the water behind
   the one you stop on, and the projects and About below. Plain JavaScript, no libraries. */
(function () {
  'use strict';
  var LIVE = 'https://vidwaansinghania.github.io/';
  var $ = function (id) { return document.getElementById(id); };
  var M = window.Motion, Scene = window.Scene, reduced = M.reduced.matches;
  var canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  function h(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); });
    [].concat(kids || []).forEach(function (c) { if (c != null) n.append(c); });
    return n;
  }
  function abs(href) { return /^https?:/.test(href) ? href : LIVE + href; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* Copy from the live site. Swap a project here to change the list. */
  var PROJECTS = [
    {
      slug: 'multi-agent', shape: 'agents', title: 'Ten-agent research',
      line: 'I wrote equity research alone, then built ten AI agents to run the same process and check it.',
      headline: 'Ten agents argue over one valuation before anything gets a rating.',
      text: [
        'From June to October 2026 I wrote equity research on my own, then built a version of the same process run by ten Claude agents. Four gather evidence, one values the company, a bull and a bear attack that value with numbers, a judge makes the call, a risk agent checks it against my portfolio and a writer produces the report.',
        'I ran both on seven companies and they agreed on five. The agents were more useful as auditors than as a second opinion: they caught a beta taken from the wrong company and a currency cost that made one of my buy instructions lose money. A run cost $71 to $88 in API fees.'
      ],
      table: [['Microsoft', 'Hold', 'Hold'], ['Coca-Cola', 'Hold', 'Hold'], ['Visa', 'Hold', 'Hold'], ['Moog', 'Hold', 'Hold'], ['Caterpillar', 'Hold', 'Hold'], ['Alphabet', 'Hold, $340', 'Sell, $268.81'], ['NVIDIA', 'Buy, $199', 'Hold, $158.66']],
      links: [['Read the white paper', 'papers/multi-agent-whitepaper.pdf'], ['Code', 'https://github.com/Vidwaansinghania/Multi-Agent-Equity-Research']]
    },
    {
      slug: 'i-to-e', shape: 'stages', title: 'I to E',
      line: "A five-stage method for taking an organization's operating model from diagnosis to a working design.",
      headline: 'From diagnosis to a working operating model in five stages.',
      text: ['I to E is my method for redesigning how an organization runs. It has five stages and is built from four published frameworks.'],
      links: [['Read the explainer', 'I-to-E-Framework/'], ['Code', 'https://github.com/Vidwaansinghania/I-to-E-Framework']]
    },
    {
      slug: 'ai-skills', shape: 'skills', title: 'Fourteen AI skills',
      line: 'Open-source skills that each give an AI model one job.',
      headline: 'Fourteen small tools, and each does one job.',
      text: ['Each skill gives an AI model a single task. They include a four-role investment committee, a variance commentary checker, an internship search and study tools. All are open source on GitHub.'],
      links: [['See them on GitHub', 'https://github.com/Vidwaansinghania?tab=repositories']]
    }
  ];

  /* =========================================================================================
     The shelf: 1:1 drag that keeps the grab point, momentum projected to a resting cover,
     rubber-banded ends, and springs that can be caught mid-flight.
     ========================================================================================= */
  var shelf = $('shelf'), track = $('track');
  /* A to Z by company, with a company's agent-run report next to my own */
  var sorted = REPORTS.slice().sort(function (a, b) { return a.company < b.company ? -1 : a.company > b.company ? 1 : a.method === 'mine' ? -1 : 1; });
  var all = sorted.map(function (r, n) {
    var el = h('div', { class: 'cover', role: 'option', id: 'cover-' + r.slug, 'aria-selected': 'false',
      'aria-label': r.name + ', ' + cap(r.rating) + ', ' + r.target + ' target' + (r.method === 'agents' ? ', run by the agents' : '') },
      [h('img', { alt: '', width: 582, height: 753, draggable: 'false' })]);
    if (r.method === 'agents') el.append(h('span', { class: 'cover__badge', text: 'Run by the agents' }));
    el.style.display = 'none';                                  /* render() shows the ones near the middle */
    track.append(el);
    return { r: r, el: el, n: n };
  });
  var items = all.slice(), gap = 0, W = 0, current = -1;
  var tiltX = new M.Spring({ value: 0, response: .32, onUpdate: function () { render(pos.x); } });
  var tiltY = new M.Spring({ value: 0, response: .32, onUpdate: function () { render(pos.x); } });
  var pos = new M.Spring({ value: 0, damping: 1, response: .45, onUpdate: render });

  function measure() { W = shelf.offsetHeight * 582 / 753; gap = W * (innerWidth < 600 ? .5 : .62); }
  function render(x) {
    all.forEach(function (it) { if (it.shown) { it.el.style.display = 'none'; it.shown = false; } });
    items.forEach(function (it, i) {
      var d = i - x, ad = Math.abs(d);
      if (ad > 8.5) return;
      var s = it.el.style;
      if (!it.shown) {
        s.display = ''; it.shown = true;
        /* the image loads the first time its cover comes near the middle; the browser's own lazy loading
           misses covers placed with 3D transforms */
        if (!it.loaded) { it.loaded = true; it.el.firstChild.src = it.r.img; }
      }
      var tx = d * gap + Math.sign(d) * Math.min(ad, 1) * W * .32;
      var rot = -Math.max(-1, Math.min(1, d)) * 38, z = -Math.min(ad, 1) * 170 - ad * 14;
      var c = Math.max(0, 1 - ad * 2);                          /* how much of the pointer tilt this cover takes */
      s.left = (-W / 2) + 'px'; s.width = W + 'px';
      s.transform = 'translateX(' + tx.toFixed(1) + 'px) translateZ(' + z.toFixed(1) + 'px) rotateY(' + (rot + tiltY.x * c).toFixed(2) + 'deg) rotateX(' + (tiltX.x * c).toFixed(2) + 'deg)';
      s.zIndex = 100 - Math.round(ad * 2);
      s.opacity = ad > 6 ? Math.max(0, 1 - (ad - 6) / 2.5).toFixed(2) : 1;
      s.setProperty('--shine', Math.max(.0, 1 - ad).toFixed(2));
      if (c > 0) { s.setProperty('--gx', (35 + tiltY.x * 4).toFixed(1) + '%'); s.setProperty('--gy', (10 - tiltX.x * 6).toFixed(1) + '%'); }
      s.filter = ad < .5 ? 'none' : 'brightness(' + Math.max(.42, 1 - ad * .13).toFixed(2) + ')';
      it.el.classList.toggle('is-near', ad < 3.2);
      it.el.classList.toggle('is-centre', ad < .5);
    });
    var c2 = Math.max(0, Math.min(items.length - 1, Math.round(x)));
    if (c2 !== current && items[c2]) setCurrent(c2);
  }

  function setCurrent(i) {
    if (items[current]) items[current].el.setAttribute('aria-selected', 'false');
    current = i;
    var it = items[i], r = it.r;
    it.el.setAttribute('aria-selected', 'true');
    shelf.setAttribute('aria-activedescendant', it.el.id);
    $('capName').textContent = r.name;
    $('capTag').textContent = cap(r.rating) + ', ' + r.target;
    $('capTag').className = 'tag tag--' + r.rating;
    $('capMeta').textContent = r.id + ' · ' + r.pages + ' pages' + (r.date ? ' · ' + r.date : '');
    [].forEach.call($('scrub').children, function (t, n) { t.classList.toggle('is-on', n === it.n); });
    $('scrub').setAttribute('aria-valuenow', it.n + 1);
    $('scrub').setAttribute('aria-valuetext', r.name);
    scheduleLogo();
  }

  measure();
  var startAt = Math.max(0, all.findIndex(function (it) { return it.r.slug === 'nvidia-method-1'; }));

  /* ---- dragging ---- */
  var drag = null, tracker = null, moved = false;
  shelf.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    pos.stop();                                                 /* catch it mid-flight: it stops where it is */
    drag = { x0: e.clientX, y0: e.clientY, p0: pos.x, id: e.pointerId, axis: null };
    moved = false; tracker = new M.Tracker(); tracker.add(e.clientX, e.timeStamp);
  });
  addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.axis) {
      if (Math.hypot(dx, dy) < 10) return;                      /* about 10px before deciding what the gesture is */
      drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (drag.axis === 'y') { drag = null; return; }           /* a vertical swipe keeps scrolling the page */
      shelf.setPointerCapture(e.pointerId); shelf.classList.add('is-dragging'); moved = true;
      tiltX.to(0); tiltY.to(0);
    }
    tracker.add(e.clientX, e.timeStamp);
    var p = drag.p0 - dx / gap, max = items.length - 1;
    if (p < 0) p = -M.rubberband(-p * gap, shelf.offsetWidth) / gap;
    if (p > max) p = max + M.rubberband((p - max) * gap, shelf.offsetWidth) / gap;
    pos.set(p);
  });
  function release(e) {
    if (!drag || e.pointerId !== drag.id) return;
    shelf.classList.remove('is-dragging');
    if (!drag.axis) { drag = null; return; }
    var v = -tracker.velocity() / gap;                          /* covers per second */
    var landing = pos.x + M.project(v * 1000, .996) / 1000;
    var target = Math.max(0, Math.min(items.length - 1, Math.round(landing)));
    /* a flick earns a little bounce; a slow drag settles without one */
    pos.to(target, { velocity: v, damping: Math.abs(v) > 4 ? .82 : 1, response: .42 });
    drag = null;
  }
  addEventListener('pointerup', release); addEventListener('pointercancel', release);

  /* ---- the centre cover leans toward the pointer, on X and Y springs of their own ---- */
  if (canHover) {
    shelf.addEventListener('pointermove', function (e) {
      if (drag && drag.axis) return;
      var it = items[current]; if (!it) return;
      var b = it.el.getBoundingClientRect();
      if (e.clientX < b.left - 40 || e.clientX > b.right + 40 || e.clientY < b.top - 40 || e.clientY > b.bottom + 40) { tiltX.to(0); tiltY.to(0); return; }
      var px = (e.clientX - b.left) / b.width - .5, py = (e.clientY - b.top) / b.height - .5;
      tiltY.to(Math.max(-.6, Math.min(.6, px)) * 16); tiltX.to(-Math.max(-.6, Math.min(.6, py)) * 10);
    });
    shelf.addEventListener('pointerleave', function () { tiltX.to(0); tiltY.to(0); });
  }

  /* ---- taps, keys and trackpads ---- */
  shelf.addEventListener('click', function (e) {
    if (moved) return;
    var el = e.target.closest('.cover'); if (!el) return;
    var i = items.findIndex(function (it) { return it.el === el; });
    if (i === current) openReport(items[i], true); else pos.to(i, { damping: 1, response: .45 });
  });
  shelf.addEventListener('keydown', function (e) {
    var step = { ArrowRight: 1, ArrowLeft: -1, PageDown: 5, PageUp: -5 }[e.key];
    if (step) { e.preventDefault(); pos.to(Math.max(0, Math.min(items.length - 1, Math.round(pos.target) + step))); }
    if (e.key === 'Home') { e.preventDefault(); pos.to(0); }
    if (e.key === 'End') { e.preventDefault(); pos.to(items.length - 1); }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (items[current]) openReport(items[current], true); }
  });
  var wheelSnap;
  shelf.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;     /* vertical wheel still scrolls the page */
    e.preventDefault(); pos.stop();
    pos.set(Math.max(-.3, Math.min(items.length - .7, pos.x + e.deltaX / gap)));
    clearTimeout(wheelSnap);
    wheelSnap = setTimeout(function () { pos.to(Math.max(0, Math.min(items.length - 1, Math.round(pos.x)))); }, 90);
  }, { passive: false });
  addEventListener('resize', function () { measure(); render(pos.x); });

  /* ---- filters ---- */
  var filterNow = 'all';
  function applyFilter(f, keepSlug) {
    filterNow = f;
    document.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.f === f ? 'true' : 'false'); });
    var keep = keepSlug || (items[current] && items[current].r.slug);
    items = all.filter(function (it) { return f === 'all' || (f === 'agents' ? it.r.method === 'agents' : it.r.rating === f); });
    all.forEach(function (it) { $('scrub').children[it.n].classList.toggle('is-out', items.indexOf(it) < 0); });
    var j = items.findIndex(function (it) { return it.r.slug === keep; });
    current = -1;
    pos.set(j > -1 ? j : Math.min(1, items.length - 1));
  }
  document.querySelectorAll('.chip').forEach(function (c) { c.addEventListener('click', function () { applyFilter(c.dataset.f); }); });

  /* ---- the scrubber: one tick per report; tap or drag along it ---- */
  var scrub = $('scrub');
  scrub.setAttribute('aria-valuemax', all.length);
  all.forEach(function (it) { scrub.append(h('i', { class: it.r.rating, title: it.r.name })); });
  function scrubTo(clientX, quick) {
    var ticks = scrub.children, best = null, bd = 1e9;
    for (var k = 0; k < ticks.length; k++) {
      if (ticks[k].classList.contains('is-out')) continue;
      var b = ticks[k].getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - clientX);
      if (d < bd) { bd = d; best = k; }
    }
    if (best == null) return;
    var i = items.indexOf(all[best]);
    if (i > -1) pos.to(i, { damping: 1, response: quick ? .22 : .45 });
  }
  var scrubbing = false;
  scrub.addEventListener('pointerdown', function (e) { scrubbing = true; scrub.setPointerCapture(e.pointerId); scrubTo(e.clientX, true); });
  scrub.addEventListener('pointermove', function (e) { if (scrubbing) scrubTo(e.clientX, true); });
  ['pointerup', 'pointercancel'].forEach(function (t) { scrub.addEventListener(t, function () { scrubbing = false; }); });

  /* ---- find: jumps to the first company or ticker that matches; Enter opens it ---- */
  var find = $('find');
  function norm(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  find.addEventListener('input', function () {
    var q = norm(find.value);
    $('findNone').hidden = true;
    if (!q) return;
    var score = function (r) {
      var name = norm(r.name), tick = norm(r.id.split(':').pop() || '');
      if (tick === q) return 0;
      if (name.indexOf(q) === 0) return 1;
      if ((' ' + name).indexOf(' ' + q) > -1) return 2;
      if (name.indexOf(q) > -1 || tick.indexOf(q) === 0) return 3;
      return 9;
    };
    var best = all.slice().sort(function (a, b) { return score(a.r) - score(b.r); })[0];
    if (!best || score(best.r) === 9) { $('findNone').hidden = false; return; }
    if (items.indexOf(best) < 0) applyFilter('all', best.r.slug);
    pos.to(items.indexOf(best), { damping: 1, response: .5 });
  });
  find.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && items[current] && find.value) { e.preventDefault(); find.blur(); openReport(items[current], true); }
    if (e.key === 'Escape') { find.value = ''; $('findNone').hidden = true; find.blur(); e.stopPropagation(); }
  });
  addEventListener('keydown', function (e) {
    var typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
    if (e.key === '/' && !typing && !sheet.open) { e.preventDefault(); find.focus(); find.select(); }
  });

  /* =========================================================================================
     The report sheet grows out of the cover; next and previous step along the shelf behind it.
     ========================================================================================= */
  var sheet = new M.Sheet($('sheet'), $('scrim')), sheetIt = null, pushed = false, fromPop = false;
  function repBody(it) {
    var r = it.r, i = items.indexOf(it);
    var how = r.method === 'agents'
      ? 'Run by my ten-agent pipeline. Four agents gather evidence, one values the company, a bull and a bear attack that value with numbers, a judge makes the call and a writer produces the report.'
      : 'Written by me, with a DCF, three scenarios and a probability-weighted twelve-month target. My position sizes are taken out.';
    var act = h('div', { class: 'rep__act' });
    if (canHover && innerWidth >= 900) act.append(h('button', { class: 'btn', type: 'button', 'data-read': '', text: 'Read it here' }));
    act.append(h('a', { class: canHover && innerWidth >= 900 ? 'btn btn--ghost' : 'btn', href: abs(r.pdf), target: '_blank', rel: 'noopener', text: 'Open the PDF ↗' }));
    return h('div', { class: 'rep' }, [
      h('img', { class: 'rep__cover', src: r.img, alt: r.name + ' report cover', width: 582, height: 753 }),
      h('div', { class: 'rep__body' }, [
        h('span', { class: 'tag tag--' + r.rating, text: cap(r.rating) + ', ' + r.target + ' target' }),
        h('h2', { class: 'h2', id: 'repTitle', text: r.name }),
        h('p', { class: 'rep__meta', text: r.id + ' · ' + r.pages + ' pages' + (r.date ? ' · prepared ' + r.date : '') }),
        h('p', { class: 'rep__how', text: how }),
        act,
        h('div', { class: 'rep__nav' }, [
          h('span', { text: (i + 1) + ' of ' + items.length + (filterNow === 'all' ? '' : ' shown') }),
          h('button', { class: 'round', type: 'button', 'data-step': '-1', 'aria-label': 'Previous report', text: '‹' }),
          h('button', { class: 'round', type: 'button', 'data-step': '1', 'aria-label': 'Next report', text: '›' })
        ])
      ])
    ]);
  }
  function openReport(it, push) {
    sheetIt = it;
    var el = $('sheet');
    el.textContent = '';
    el.setAttribute('aria-labelledby', 'repTitle');
    el.append(h('button', { class: 'round sheet__close', type: 'button', 'aria-label': 'Close' }, '✕'), repBody(it));
    sheet.show(it.el);
    var hash = '#/r/' + it.r.slug;
    if (push && location.hash !== hash) { history.pushState({ r: it.r.slug }, '', hash); pushed = true; }
    else if (!push) pushed = false;
  }
  function stepReport(d) {
    if (!sheetIt) return;
    var i = items.indexOf(sheetIt) + d;
    if (i < 0 || i >= items.length) return;
    var it = items[i], rep = $('sheet').querySelector('.rep');
    sheetIt = it; sheet.from = it.el;
    pos.to(i, { damping: 1, response: .45 });                  /* the shelf behind follows along */
    history.replaceState(history.state, '', '#/r/' + it.r.slug);
    var swap = function () { rep.replaceWith(repBody(it)); sheet.refit(); };
    if (reduced) { swap(); return; }
    rep.classList.add('is-swapping');
    setTimeout(swap, 150);
  }
  $('sheet').addEventListener('click', function (e) {
    var b = e.target.closest('[data-step]'); if (b) stepReport(+b.dataset.step);
    if (e.target.closest('[data-read]')) openReader(sheetIt.r);
  });
  sheet.onHide = function () {
    var wasReport = !!sheetIt; sheetIt = null;
    if (!wasReport || fromPop) return;
    if (pushed) { pushed = false; fromPop = true; history.back(); setTimeout(function () { fromPop = false; }, 60); }
    else if (/^#\/r\//.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  };
  addEventListener('popstate', function () {
    var m = location.hash.match(/^#\/r\/([\w-]+)/);
    if (fromPop) return;
    fromPop = true;
    if (m) { var it = all.find(function (x) { return x.r.slug === m[1]; }); if (it) showFromLink(it); }
    else { closeReader(); sheet.hide(); }
    fromPop = false; pushed = false;
  });
  function showFromLink(it) {
    if (items.indexOf(it) < 0) applyFilter('all', it.r.slug);
    pos.set(items.indexOf(it)); render(pos.x);
    openReport(it, false);
  }
  addEventListener('keydown', function (e) {
    if (!sheet.open || readerOpen || !sheetIt) return;
    if (e.key === 'ArrowRight') stepReport(1);
    if (e.key === 'ArrowLeft') stepReport(-1);
  });

  /* ---- the reader: slides up from the bottom and goes back down the same way ---- */
  var reader = $('reader'), readerOpen = false;
  var ry = new M.Spring({ value: 1, damping: 1, response: .42, onUpdate: function (v) {
    reader.style.transform = 'translateY(' + (v * (innerHeight + 40)).toFixed(1) + 'px)';
  }, onRest: function () { if (!readerOpen) reader.classList.remove('is-on'); } });
  function openReader(r) {
    readerOpen = true;
    $('readerTitle').textContent = r.name;
    $('readerOut').href = abs(r.pdf);
    var src = abs(r.pdf) + '#view=FitH';
    if ($('readerFrame').getAttribute('src') !== src) $('readerFrame').setAttribute('src', src);
    reader.classList.add('is-on');
    ry.to(0);
    $('readerClose').focus({ preventScroll: true });
  }
  function closeReader() {
    if (!readerOpen) return;
    readerOpen = false; ry.to(1);
    var b = $('sheet').querySelector('[data-read]'); if (b) b.focus({ preventScroll: true });
  }
  $('readerClose').addEventListener('click', closeReader);
  /* Escape closes the reader first, then the sheet */
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && readerOpen) { e.stopImmediatePropagation(); closeReader(); } }, true);
  ry.set(1);

  $('capOpen').addEventListener('click', function (e) { e.preventDefault(); if (items[current]) openReport(items[current], true); });

  /* =========================================================================================
     The scene: the logo of the report the shelf rests on rises out of the water; the sculpture
     moves aside for the text on wide screens; the projects and About bring their own shapes.
     ========================================================================================= */
  var stage = $('stage'), section = 'research', logoTimer = 0, shapeNow = null, intro = true;
  function morph(name) { if (Scene && name !== shapeNow) { shapeNow = name; Scene.morph(name); } }
  function scheduleLogo() {
    clearTimeout(logoTimer);
    if (!Scene || !window.Logos) return;
    var r = items[current] && items[current].r; if (!r || !r.logo) return;
    /* wait until the shelf has come to rest, so a flick through ten covers doesn't start ten logos */
    logoTimer = setTimeout(function () {
      if (Math.abs(pos.x - pos.target) > .05 || (drag && drag.axis)) { scheduleLogo(); return; }
      Logos.load(r.logo).then(function (name) {
        var now = items[current] && items[current].r;
        if (now === r && section === 'research') morph(name);
        $('credit').hidden = false;
      }).catch(function () {});
    }, intro ? 1300 : 380);
    intro = false;
  }

  var sx = new M.Spring({ value: 0, damping: 1, response: .7, onUpdate: place });
  var ss = new M.Spring({ value: 1, damping: 1, response: .7, onUpdate: place });
  function place() {
    stage.style.transform = 'translateX(' + sx.x.toFixed(1) + 'px) scale(' + ss.x.toFixed(4) + ')';
    var court = document.querySelector('body > .court');
    if (court) stage.append(court);                            /* court.js adds its labels to the page; they move with the scene */
  }

  var rows = $('rows'), rowEls = [];
  PROJECTS.forEach(function (p) {
    var kids = [h('h3', { class: 'h3', text: p.title }), h('p', { class: 'row__line', text: p.line })];
    if (p.table) kids.push(h('div', { class: 'pairs' }, [
      h('span', {}, ['Agreed with me on ', h('b', { text: '5 of 7' })]),
      h('span', {}, ['Split on ', h('b', { text: 'Alphabet' }), ' and ', h('b', { text: 'NVIDIA' })])
    ]));
    kids.push(h('span', { class: 'round', 'aria-hidden': 'true', text: '↗' }));
    var row = h('button', { class: 'row', type: 'button', 'data-shape': p.shape, 'aria-haspopup': 'dialog' }, kids);
    row.addEventListener('click', function () { openProject(p, row); });
    rows.append(row); rowEls.push(row);
  });
  function openProject(p, from) {
    sheetIt = null;
    var box = h('div', { class: 'psheet' }, [
      h('button', { class: 'round sheet__close', type: 'button', 'aria-label': 'Close' }, '✕'),
      h('p', { class: 'psheet__kicker', text: p.title }), h('h2', { class: 'h2', id: 'projTitle', text: p.headline })
    ]);
    var body = h('div', { class: 'psheet__body' });
    p.text.forEach(function (t) { body.append(h('p', { text: t })); });
    if (p.table) {
      var t = h('table', {}, [h('caption', { text: 'Same seven stocks, two methods. Ratings as first issued.' }),
        h('tr', {}, [h('th', { text: 'Company' }), h('th', { text: 'Mine' }), h('th', { text: 'Agents' })])]);
      /* a row is a split when the two ratings differ */
      p.table.forEach(function (r) { t.append(h('tr', r[1].split(',')[0] !== r[2].split(',')[0] ? { class: 'split' } : {}, r.map(function (c) { return h('td', { text: c }); }))); });
      body.append(t);
    }
    var act = h('p', { class: 'psheet__act' });
    p.links.forEach(function (l, i) { act.append(h('a', { class: i ? 'btn btn--ghost' : 'btn', href: abs(l[1]), target: '_blank', rel: 'noopener', text: l[0] + ' ↗' })); });
    body.append(act); box.append(body);
    $('sheet').textContent = ''; $('sheet').setAttribute('aria-labelledby', 'projTitle'); $('sheet').append(box);
    sheet.show(from);
  }

  var navs = document.querySelectorAll('[data-nav]');
  function onScroll() {
    var vh = innerHeight, mid = vh * .5, wide = innerWidth >= 1000;
    var pTop = $('projects').getBoundingClientRect().top, aTop = $('about').getBoundingClientRect().top;
    var now = aTop < vh * .55 ? 'about' : pTop < vh * .6 ? 'projects' : 'research';
    var changed = now !== section;
    if (changed) { section = now; navs.forEach(function (a) { if (a.dataset.nav === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }
    if (section === 'about') morph('range');
    else if (section === 'projects') {
      var shape = 'agents';
      rowEls.forEach(function (r) { var b = r.getBoundingClientRect(); var here = b.top < mid + 60 && b.bottom > mid - 60; r.classList.toggle('is-here', here); if (here) shape = r.dataset.shape; });
      morph(shape);
    } else if (changed) scheduleLogo();                        /* back on the shelf: its logo returns once it is ready */
    if (Scene) Scene.dim(section === 'about' ? .32 : section === 'projects' ? (wide ? 1 : .55) : (wide ? .95 : .5));
    var x = 0, s = 1;
    if (wide && section === 'research') x = innerWidth * .2;
    if (wide && section === 'projects') { x = innerWidth * .24; s = .84; }
    sx.to(x); ss.to(s);
  }
  var ticking = false;
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; onScroll(); }); } }, { passive: true });
  addEventListener('resize', onScroll);

  /* ---- start ---- */
  if (Scene) { morph('reports'); Scene.settle(); }
  pos.set(startAt);
  if (innerWidth >= 1000) { sx.set(innerWidth * .2); }
  onScroll();
  var link = location.hash.match(/^#\/r\/([\w-]+)/);
  if (link) { var it0 = all.find(function (x) { return x.r.slug === link[1]; }); if (it0) setTimeout(function () { showFromLink(it0); }, 60); }

  /* links shared from the previous version of the site used #/about, #/work and #/work/<project> */
  function oldRoute() {
    var m = location.hash.match(/^#\/(about|work)(?:\/([\w-]+))?/);
    if (!m) return false;
    var target = m[1] === 'about' ? 'about' : m[2] && m[2] !== 'equity-research' ? 'projects' : 'research';
    history.replaceState(null, '', '#' + target);
    $(target).scrollIntoView({ behavior: 'auto' });
    var p = m[2] && PROJECTS.find(function (x) { return x.slug === m[2]; });
    if (p) setTimeout(function () { openProject(p, rowEls[PROJECTS.indexOf(p)]); }, 120);
    return true;
  }
  oldRoute();
  addEventListener('hashchange', oldRoute);
})();
