(function () {
  'use strict';
  var LIVE = 'https://vidwaansinghania.github.io/';
  var $ = function (id) { return document.getElementById(id); };
  var Scene = window.Scene;

  /* Swap a project here to change the carousel. shape names are defined in scene.js */
  var PROJECTS = [
    {
      slug: 'multi-agent', shape: 'agents', title: 'Ten-agent research',
      line: 'I wrote equity research alone, then built ten AI agents to run the same process and check it.',
      tags: ['AI + finance', '2026'],
      headline: 'Ten agents argue over one valuation before anything gets a rating.',
      shot: { cls: 3, caption: 'Sample reports and the white paper', items: [
        ['assets/page-nvda-chart.jpg', 'NVIDIA report, earnings page', 'papers/sample-method-1-nvda.pdf'],
        ['assets/page-msft.jpg', 'Microsoft report, rating page', 'papers/sample-multi-agent-msft.pdf'],
        ['assets/page-whitepaper.jpg', 'Multi Agent Whitepaper, first page', 'papers/multi-agent-whitepaper.pdf']
      ] },
      text: [
        'From June to October 2026 I wrote equity research on my own, then built a version of the same process run by ten Claude agents. Four gather evidence, one values the company, a bull and a bear attack that value with numbers, a judge makes the call, a risk agent checks it against my portfolio and a writer produces the report.',
        'I ran both on six companies and they agreed on five. The agents were more useful as auditors than as a second opinion: they caught a beta taken from the wrong company and a currency cost that made one of my buy instructions lose money. A run cost $71 to $88 in API fees.'
      ],
      table: {
        caption: 'Same six stocks, two methods. Ratings as first issued.',
        head: ['Company', 'Mine', 'Agents'],
        rows: [['Microsoft', 'Hold', 'Hold'], ['Coca-Cola', 'Hold', 'Hold'], ['Visa', 'Hold', 'Hold'], ['Moog', 'Hold', 'Hold'], ['Caterpillar', 'Hold', 'Hold'], ['Alphabet', 'Hold, $340', 'Sell, $268.81']],
        split: 5
      },
      facts: [['Role', 'Design and build'], ['Tools', 'Claude Code, Python'], ['Year', '2026']],
      links: [['Read the white paper', LIVE + 'papers/multi-agent-whitepaper.pdf'], ['Code', 'https://github.com/Vidwaansinghania/Multi-Agent-Equity-Research']]
    },
    {
      slug: 'equity-research', shape: 'reports', title: 'Equity research',
      line: 'Forty reports on thirty-three companies, each with a DCF, three scenarios and a twelve-month target.',
      tags: ['Research', '2026'],
      headline: 'Forty reports, and each one commits to a price.',
      shot: { cls: 6, caption: 'Six of the forty covers', items: [
        ['assets/er/nvidia-method-1.jpg', 'NVIDIA report cover', 'papers/equity-research/nvidia-method-1.pdf'],
        ['assets/er/alphabet-method-1.jpg', 'Alphabet report cover', 'papers/equity-research/alphabet-method-1.pdf'],
        ['assets/er/visa-multi-agent.jpg', 'Visa multi-agent report cover', 'papers/equity-research/visa-multi-agent.pdf'],
        ['assets/er/tesla-method-1.jpg', 'Tesla report cover', 'papers/equity-research/tesla-method-1.pdf'],
        ['assets/er/novo-nordisk-method-1.jpg', 'Novo Nordisk report cover', 'papers/equity-research/novo-nordisk-method-1.pdf'],
        ['assets/er/caterpillar-method-1.jpg', 'Caterpillar report cover', 'papers/equity-research/caterpillar-method-1.pdf']
      ] },
      text: [
        'Since June 2026 I have covered thirty-three companies. Thirty-three of the reports are mine alone and seven were run by the agent pipeline. Each has a DCF, three scenarios and a probability-weighted twelve-month target. My position sizes are taken out.',
        'One example of what the work turns up: on Microsoft, reported free cash flow of $67.0B fell to $26.8B once unpaid capex and leased data centres were counted.'
      ],
      facts: [['Role', 'Analyst'], ['Output', 'Report and Excel model'], ['Year', '2026']],
      links: [['All forty reports', LIVE + 'equity-research.html'], ['Starter kit', 'https://github.com/Vidwaansinghania/EquityResearchSetup']]
    },
    {
      slug: 'i-to-e', shape: 'stages', title: 'I to E',
      line: "A five-stage method for taking an organization's operating model from diagnosis to a working design.",
      tags: ['Consulting', '2026'],
      headline: 'From diagnosis to a working operating model in five stages.',
      text: ["I to E is my method for redesigning how an organization runs. It has five stages and is built from four published frameworks."],
      facts: [['Role', 'Author'], ['Field', 'Operating model design'], ['Year', '2026']],
      links: [['Read the explainer', LIVE + 'I-to-E-Framework/'], ['Code', 'https://github.com/Vidwaansinghania/I-to-E-Framework']]
    },
    {
      slug: 'ai-skills', shape: 'skills', title: 'Fourteen AI skills',
      line: 'Open-source skills that each give an AI model one job.',
      tags: ['Open source', '2026'],
      headline: 'Fourteen small tools, and each does one job.',
      text: ['Each skill gives an AI model a single task. They include a four-role investment committee, a variance commentary checker, an internship search and study tools. All are open source on GitHub.'],
      facts: [['Role', 'Author'], ['Count', 'Fourteen'], ['Year', '2026']],
      links: [['See them on GitHub', 'https://github.com/Vidwaansinghania?tab=repositories']]
    }
  ];

  var index = 0, swapTimer;
  var stage = $('stage'), sheet = $('sheet'), about = $('about');
  var landing = $('landing'), space = $('landingSpace'), showing = false, firstRoute = true, wasLanding = false;
  /* the landing page opens with the About hero and the Who row; the showcase follows */
  landing.querySelector('.landing__inner').append(about.querySelector('.hero').cloneNode(true), about.querySelector('.row--who').cloneNode(true));
  var text = stage.querySelector('.stage__text'), progress = $('progress');

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    [].concat(kids || []).forEach(function (c) { n.append(c); });
    return n;
  }
  function ext(href, label, cls) { return el('a', { href: href, target: '_blank', rel: 'noopener', class: cls || '' }, label); }

  PROJECTS.forEach(function (p, i) {
    var b = el('button', { type: 'button', 'aria-label': 'Show ' + p.title });
    b.addEventListener('click', function () { show(i); });
    progress.append(b);
  });

  function fill(p) {
    $('title').textContent = p.title;
    $('line').textContent = p.line;
    $('tag1').textContent = p.tags[0];
    $('tag2').textContent = p.tags[1];
    $('view').href = '#/work/' + p.slug;
  }

  function show(i, instant) {
    index = (i + PROJECTS.length) % PROJECTS.length;
    var p = PROJECTS[index];
    [].forEach.call(progress.children, function (b, n) { if (n === index) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    $('view').href = '#/work/' + p.slug;
    if (Scene && !holdsRange()) Scene.morph(p.shape);
    clearTimeout(swapTimer);
    if (instant) { fill(p); text.classList.remove('is-out'); return; }
    text.classList.add('is-out');
    swapTimer = setTimeout(function () { fill(p); text.classList.remove('is-out'); }, 170);
  }

  function renderProject(i) {
    var p = PROJECTS[i], next = PROJECTS[(i + 1) % PROJECTS.length];
    var box = $('sheetInner');
    box.className = 'sheet__inner project';
    box.textContent = '';
    box.append(el('a', { class: 'back', href: '#/work' }, [el('i', { 'aria-hidden': 'true' }, '‹'), 'Back to work']));
    box.append(el('h2', {}, p.headline));
    if (p.shot) {
      var frame = el('div', { class: 'shot__frame shot__frame--' + p.shot.cls });
      p.shot.items.forEach(function (s) {
        var a = ext(LIVE + s[2], '');
        a.append(el('img', { src: s[0], alt: s[1] + ' (opens the PDF)' }));
        frame.append(a);
      });
      box.append(el('figure', { class: 'shot' }, [frame, el('figcaption', {}, p.shot.caption)]));
    }
    var copy = el('div');
    p.text.forEach(function (t) { copy.append(el('p', {}, t)); });
    var actions = el('div', { class: 'actions' });
    p.links.forEach(function (l) { actions.append(ext(l[1], l[0] + ' ↗', 'box')); });
    copy.append(actions);
    var dl = el('dl', { class: 'facts' });
    p.facts.forEach(function (f) { dl.append(el('dt', {}, f[0]), el('dd', {}, f[1])); });
    box.append(el('div', { class: 'body' }, [copy, dl]));
    if (p.table) {
      var tb = el('tbody');
      p.table.rows.forEach(function (r, n) {
        tb.append(el('tr', n === p.table.split ? { class: 'split' } : {}, [el('th', { scope: 'row' }, r[0]), el('td', {}, r[1]), el('td', {}, r[2])]));
      });
      var hr = el('tr', {}, p.table.head.map(function (h) { return el('th', { scope: 'col' }, h); }));
      box.append(el('table', {}, [el('caption', {}, p.table.caption), el('thead', {}, hr), tb]));
    }
    box.append(el('a', { class: 'next', href: '#/work/' + next.slug }, [el('span', {}, 'Next project'), el('b', {}, next.title)]));
  }

  /* a sheet leaves the way it arrived: it eases back down before it is hidden */
  function setShown(el, on) {
    clearTimeout(el._leave);
    if (on) { el.classList.remove('is-leaving'); el.hidden = false; return; }
    if (el.hidden) return;
    el.classList.add('is-leaving');
    el._leave = setTimeout(function () { el.hidden = true; el.classList.remove('is-leaving'); }, 240);
  }

  /* the scene shows the mountains behind the intro and the current project once the showcase is reached */
  function holdsRange() { return !stage.hidden && !showing; }
  function syncScene() {
    if (!Scene || stage.hidden) return;
    if (showing) { Scene.morph(PROJECTS[index].shape); Scene.dim(1); } else { Scene.morph('range'); Scene.dim(.9); }
  }
  function setShowcase(v) {
    if (v === showing) return;
    showing = v;
    document.body.classList.toggle('in-showcase', v);
    syncScene();
  }
  function checkShowcase() { setShowcase(!landing.hidden && space.getBoundingClientRect().top < innerHeight * .55); }
  landing.addEventListener('scroll', checkShowcase, { passive: true });
  /* wheel turns over the carousel's own controls still scroll the page beneath them */
  stage.addEventListener('wheel', function (e) { if (!landing.hidden) landing.scrollTop += e.deltaY; }, { passive: true });
  function toLanding(target, smooth) {
    landing.scrollTo({ top: target === 'work' ? space.offsetTop : 0, behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' });
  }

  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    var m = h.match(/^work\/([\w-]+)/);
    var found = -1;
    if (m) PROJECTS.forEach(function (p, i) { if (p.slug === m[1]) found = i; });
    var isAbout = h === 'about', onLanding = !isAbout && found < 0;

    stage.hidden = !onLanding;
    landing.hidden = !onLanding;
    document.body.classList.toggle('is-sheet', !onLanding);
    document.body.classList.toggle('on-landing', onLanding);
    if (!onLanding) { showing = false; document.body.classList.remove('in-showcase'); }
    setShown(sheet, found > -1);
    setShown(about, isAbout);
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      if (a.dataset.nav === (isAbout ? 'about' : 'work')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });

    if (found > -1) {
      show(found, true);
      renderProject(found);
      sheet.scrollTop = 0; sheet.focus({ preventScroll: true });
      document.title = PROJECTS[found].title + ' - Vidwaan Singhania';
      if (Scene) Scene.dim(.22);
    } else if (isAbout) {
      about.scrollTop = 0; about.focus({ preventScroll: true });
      document.title = 'About - Vidwaan Singhania';
      if (Scene) { Scene.morph('range'); Scene.dim(.9); }
    } else {
      document.title = 'Vidwaan Singhania';
      toLanding(h === 'work' ? 'work' : 'top', wasLanding);
      checkShowcase();
      show(index, true);
      syncScene();
    }
    wasLanding = onLanding;
    if (firstRoute) { firstRoute = false; if (Scene) Scene.settle(); }
  }

  /* the menu's own links scroll the landing page when you are already on it */
  document.querySelectorAll('.top a[href="#/"], .top a[href="#/work"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (landing.hidden) return;
      e.preventDefault();
      var t = a.getAttribute('href');
      toLanding(t === '#/work' ? 'work' : 'top', true);
      try { history.replaceState(null, '', t); } catch (x) {}
    });
  });
  $('prev').addEventListener('click', function () { show(index - 1); });
  $('next').addEventListener('click', function () { show(index + 1); });
  addEventListener('hashchange', route);
  addEventListener('keydown', function (e) {
    if (document.body.classList.contains('is-gated')) return;
    if (e.key === 'Escape' && stage.hidden) location.hash = '#/work';
    if (stage.hidden || !showing) return;
    if (e.key === 'ArrowRight') show(index + 1);
    if (e.key === 'ArrowLeft') show(index - 1);
  });
  var swipe = null;
  addEventListener('pointerdown', function (e) { swipe = e.pointerType === 'touch' && !stage.hidden && showing ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; });
  addEventListener('pointercancel', function () { swipe = null; });
  addEventListener('pointerup', function (e) {
    if (!swipe) return;
    var dx = e.clientX - swipe.x, dy = e.clientY - swipe.y, dt = Math.max(16, performance.now() - swipe.t);
    swipe = null;
    /* a vertical scroll with a little drift is not a swipe, and neither is a tap */
    if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    /* where the flick was heading: its speed carried forward the way scrolling coasts */
    var heading = dx + (dx / dt) * 1000 * .499;
    if (Math.abs(dx) > 60 || Math.abs(heading) > 180) show(index + (dx < 0 ? 1 : -1));
  });

  /* ---------- the intro gate ---------- */
  var gate = $('gate'), hold = $('hold'), bar = $('holdbar'), pct = $('pct');
  var value = 0, holding = false, raf = 0, last = 0, done = false;
  function enter() {
    if (done) return;
    done = true; holding = false; cancelAnimationFrame(raf);
    try { sessionStorage.setItem('entered', '1'); } catch (e) {}
    gate.classList.add('is-done');
    document.body.classList.remove('is-gated');
  }
  function paint() { bar.style.transform = 'scaleX(' + value + ')'; pct.textContent = Math.round(value * 100); }
  function tick(now) {
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    value = Math.max(0, Math.min(1, value + (holding ? dt / 1.1 : -dt / .6)));
    paint();
    if (value >= 1) { enter(); return; }
    if (holding || value > 0) raf = requestAnimationFrame(tick); else raf = 0;
  }
  function press(v) {
    if (done) return;
    holding = v;
    if (v && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  hold.addEventListener('pointerdown', function (e) { e.preventDefault(); press(true); });
  ['pointerup', 'pointercancel'].forEach(function (t) { addEventListener(t, function () { press(false); }); });
  addEventListener('keydown', function (e) {
    if (done) return;
    if (e.code === 'Space' || (e.key === 'Enter' && document.activeElement === hold)) { e.preventDefault(); if (!e.repeat) press(true); }
  });
  addEventListener('keyup', function (e) { if (e.code === 'Space' || e.key === 'Enter') press(false); });
  hold.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  $('skip').addEventListener('click', enter);

  var seen = false;
  try { seen = sessionStorage.getItem('entered') === '1'; } catch (e) {}
  /* deep links and return visits go straight in */
  if (seen || location.hash.length > 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) enter();
  else hold.focus({ preventScroll: true });

  route();
  if (Scene && window.startCloud) window.startCloud();
})();
