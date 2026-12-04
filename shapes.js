/* The four project sculptures, and the company logos that weave round the bull and bear. */
(function () {
  'use strict';
  var LIVE = 'https://vidwaansinghania.github.io/papers/equity-research/';

  /* ---------- the sculptures ---------- */
  window.addShapes = function (SHAPES, MOTION, T) {
    var N = T.N, CY = T.CENTER_Y;
    var fit = Math.max(.70, Math.min(1, (innerWidth / innerHeight) / 1.55));
    if (innerWidth < 600) fit = .62;

    (function () {
      var r = mulberry(7), nBull = Math.round(N * .50), nBear = Math.round(N * .47);
      /* each animal is turned a little toward the viewer so it reads in the round */
      var bullYaw = -.30, bearYaw = .20;
      var bull = window.BEASTS.sample(window.BEASTS.bull(), nBull, r, bullYaw);
      var bear = window.BEASTS.sample(window.BEASTS.bear(), nBear, r, -bearYaw);
      var ground = 2.0, sBull = .90 * fit, sBear = 1.02 * fit;
      SHAPES.reports = T.build(function (rr, f) {
        var i = Math.min(N - 1, Math.round(f * N)), q, p, n;
        if (i < nBull) {
          q = bull[i]; p = T.turn(q.p, bullYaw); n = T.turn(q.n, bullYaw);
          return [[p[0] * sBull - 1.46 * fit, ground + p[1] * sBull, p[2] * sBull], T.norm(n[0], n[1], n[2])];
        }
        if (i < nBull + nBear) {
          /* the bear is built facing right, then mirrored to face the bull */
          q = bear[i - nBull]; p = T.turn([-q.p[0], q.p[1], q.p[2]], bearYaw); n = T.turn([-q.n[0], q.n[1], q.n[2]], bearYaw);
          return [[p[0] * sBear + 1.70 * fit, ground + p[1] * sBear, p[2] * sBear], T.norm(n[0], n[1], n[2])];
        }
        var x = (rr() * 2 - 1) * 2.9 * fit;
        return [[x, ground - .03 + (rr() - .5) * .025, (rr() - .5) * .9], [0, 1, 0]];
      }, 7);
      MOTION.reports = { sway: .16 };
    })();

    /* ten agents: the courtroom. court.js writes this buffer and moves it every frame */
    SHAPES.agents = T.build(function () { return [[0, 0, 0], [0, 1, 0]]; }, 61);
    MOTION.agents = { sway: .035 };

    /* I to E: five steps, rough at the first and exact by the fifth, with the line climbing over them */
    SHAPES.stages = T.build(function (r) {
      var u = r();
      if (u < .80) {
        var i = Math.floor(Math.pow(r(), .8) * 5), h = .42 + i * .43, loose = Math.pow(1 - i / 4, 1.7);
        var o = T.boxPoint(r, .35, h / 2, .35, .74), k = loose * .30 * Math.pow(r(), .5), g = T.onSphere(r);
        return [[(i - 2) * .86 + o[0][0] + g[0] * k, 1.55 + h / 2 + o[0][1] + g[1] * k, o[0][2] + g[2] * k], T.norm(o[1][0] + g[0] * loose, o[1][1] + .2, o[1][2] + .3)];
      }
      var x, y, t = r();
      if (u < .94) { x = -2.1 + t * 4.2; y = 2.42 + t * 1.9 + Math.sin(t * 12.566) * .08; }
      else { var side = r() < .5; x = 2.1 - t * (side ? .46 : .12); y = 4.32 - t * (side ? .02 : .44); }
      var a = r() * 6.2832, th = .035 * Math.sqrt(r());
      return [[x + Math.cos(a) * th, y + Math.sin(a) * th, .08 + (r() - .5) * .05], T.norm(Math.cos(a) * .3, 1, .5)];
    }, 67);
    MOTION.stages = { sway: .42 };

    /* skills: a briefcase, with fourteen tools lifting out of it */
    SHAPES.skills = T.build(function (r) {
      var u = r(), o, p, n;
      if (u < .34) { o = T.boxPoint(r, 1.18, .56, .30, .66); p = [o[0][0], o[0][1] + 1.98, o[0][2]]; n = o[1]; }
      else if (u < .40) {                             /* handle */
        var a = r() * 3.1416, th = .045;
        p = [Math.cos(a) * .42 + (r() - .5) * th, 2.54 + Math.sin(a) * .25 + (r() - .5) * th, (r() - .5) * th]; n = [Math.cos(a), Math.sin(a), .4];
      } else if (u < .45) {                           /* seam and two latches */
        if (r() < .5) { p = [(r() * 2 - 1) * 1.18, 2.22 + (r() - .5) * .018, .315]; }
        else { o = T.boxPoint(r, .09, .075, .03, .8); p = [o[0][0] + (r() < .5 ? -.62 : .62), o[0][1] + 2.22, o[0][2] + .33]; }
        n = [0, .4, 1];
      } else {
        var i = Math.floor(r() * 14), back = i >= 7, j = i % 7;
        var cx = (j - 3) * (back ? .70 : .60), cy = (back ? 4.34 : 3.50) - Math.pow((j - 3) / 3, 2) * (back ? .46 : .30);
        o = T.boxPoint(r, .21, .26, .018, .80);
        var q = o[0], tiltZ = -(j - 3) * .085, c = Math.cos(tiltZ), s = Math.sin(tiltZ);
        if (r() < .20) { var row = Math.floor(r() * 3); q = [-.12 + r() * (row === 2 ? .13 : .24), .09 - row * .09, .025]; }
        p = [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c, q[2] + (back ? -.18 : .08)]; n = [o[1][0] * .5, o[1][1] * .5 + .45, .75];
      }
      return [p, T.norm(n[0], n[1], n[2])];
    }, 71);
    MOTION.skills = { sway: .30 };
  };

  function mulberry(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- the company cloud ---------- */
  /* [name, size 1-3, report file]. A logo at assets/logos/<file>.svg would replace the name. */
  var COVERED = [
    ['NVIDIA',3,'nvidia'],['Apple',3,'apple'],['Microsoft',3,'microsoft'],['Alphabet',3,'alphabet'],['Meta',2,'meta-platforms'],['Tesla',3,'tesla'],
    ['Visa',3,'visa'],['Coca-Cola',2,'coca-cola'],['Costco',2,'costco'],['IBM',2,'ibm'],['ServiceNow',2,'servicenow'],['Anthropic',2,'anthropic'],
    ['Caterpillar',2,'caterpillar'],['Rockwell',1,'rockwell-automation'],['Parker Hannifin',1,'parker-hannifin'],['Moog',1,'moog'],['ATS',1,'ats-corporation'],
    ['Nokia',2,'nokia'],['Garmin',2,'garmin'],['Take-Two',2,'take-two-interactive'],['Rocket Lab',2,'rocket-lab'],['IREN',1,'iren'],['Credo',1,'credo-technology'],
    ['Novo Nordisk',2,'novo-nordisk'],['BioMarin',1,'biomarin'],['CRISPR',1,'crispr-therapeutics'],['Waste Management',1,'waste-management'],['Webull',1,'webull'],
    ['ROCKWOOL',1,'rockwool'],['5N Plus',1,'5n-plus'],['Aluula',1,'aluula'],['Blue Moon Metals',1,'blue-moon-metals'],['Mogotes Metals',1,'mogotes-metals']
  ];

  /* file names of logos saved in assets/logos/, keyed by report file, e.g. { nvidia: 'nvidia.svg' }.
     A logo is turned into particles exactly as a name is: its opaque pixels are sampled.
     So each file needs a transparent background. Empty until the downloads are approved. */
  var LOGOS = { '5n-plus': '5n-plus.png', 'alphabet': 'alphabet.png', 'aluula': 'aluula.png', 'anthropic': 'anthropic.png', 'apple': 'apple.png', 'ats-corporation': 'ats-corporation.png', 'biomarin': 'biomarin.png', 'blue-moon-metals': 'blue-moon-metals.png', 'caterpillar': 'caterpillar.png', 'coca-cola': 'coca-cola.png', 'costco': 'costco.png', 'credo-technology': 'credo-technology.png', 'crispr-therapeutics': 'crispr-therapeutics.svg', 'garmin': 'garmin.png', 'ibm': 'ibm.png', 'iren': 'iren.svg', 'meta-platforms': 'meta-platforms.png', 'microsoft': 'microsoft.png', 'mogotes-metals': 'mogotes-metals.png', 'moog': 'moog.png', 'nokia': 'nokia.png', 'novo-nordisk': 'novo-nordisk.png', 'nvidia': 'nvidia.png', 'parker-hannifin': 'parker-hannifin.png', 'rocket-lab': 'rocket-lab.png', 'rockwell-automation': 'rockwell-automation.png', 'rockwool': 'rockwool.png', 'servicenow': 'servicenow.png', 'take-two-interactive': 'take-two-interactive.png', 'tesla': 'tesla.png', 'visa': 'visa.png', 'waste-management': 'waste-management.png', 'webull': 'webull.png' };

  var NAME_VS = [
    'precision highp float;',
    'attribute vec2 aP; attribute vec3 aS; attribute vec4 aC;',
    'varying vec4 vC;',
    'uniform vec2 uRes, uC; uniform float uSize, uT, uDot, uIn, uHot, uA; uniform vec4 uTrail[16]; uniform float uAge[16];',
    'varying float vA;',
    'void main(){',
    ' vec2 p=uC+aP*uSize;',
    ' p+=vec2(sin(uT*1.7+aS.x*40.), cos(uT*1.4+aS.y*40.))*(.42+step(.95,aS.z)*3.2);',
    /* names gather out of dust when the slide arrives */
    ' float m=clamp(uIn*1.6-aS.x*.6,0.,1.); m=m*m*(3.-2.*m);',
    ' p+=(1.-m)*vec2(aS.y-.5, aS.z-.5)*150.;',
    ' vec2 push=vec2(0.);',
    ' for(int i=0;i<16;i++){ float age=uAge[i]; if(age>1.8) continue; vec2 d=p-uTrail[i].xy; float w=exp(-dot(d,d)/2600.); float env=(age/.24)*exp(1.-age/.24); push+=uTrail[i].zw*w*env; }',
    ' push*=.020*(.25+1.6*aS.y*aS.y)*(1.-uHot); push/=1.+length(push)/70.;',
    ' p+=push+length(push)*.5*vec2(sin(aS.z*43.+uT*3.), cos(aS.x*37.+uT*2.6));',
    ' float spark=step(.985,fract(aS.y*7.3+aS.z*3.1))*(.5+.5*sin(uT*2.6+aS.x*80.));',
    ' vA=uA*m*(.62+.38*aS.z+spark*1.6)*(step(.95,aS.z)>0.?.45:1.);',
    ' gl_Position=vec4(p.x/uRes.x*2.-1., 1.-p.y/uRes.y*2., 0., 1.);',
    ' vC=aC;',
    ' gl_PointSize=uDot*(.78+.55*aS.y)*(1.+spark*.5);',
    '}'
  ].join('\n');
  var NAME_FS = [
    'precision highp float;',
    'uniform vec3 uCol; uniform float uHalo, uHot, uInk;',
    'varying vec4 vC;',
    'varying float vA;',
    'void main(){ vec2 c=gl_PointCoord-.5; float d=dot(c,c); if(d>.25) discard; float k=smoothstep(.25,.05,d);',
    ' if(uHalo>.5){ float h=k*.085*min(vA,1.); gl_FragColor=vec4(0.,0.,0.,h); return; }',
    ' vec3 col=mix(uCol, vC.rgb*mix(1.,.62,uInk), vC.a*(1.-uHot*.55));',
    ' float a=clamp(k*vA*1.15,0.,1.); gl_FragColor=vec4(col*a, a); }'
  ].join('\n');

  /* turn a logo into particles. Any flat background is dropped, the mark is trimmed,
     and each particle keeps the brand colour, lifted where it would vanish on a dark sky. */
  function logoDots(im, area, rnd, fix) {
    var nw = im.naturalWidth || 600, nh = im.naturalHeight || 200;
    var W = 720, H = Math.max(8, Math.round(W * nh / nw));
    if (H > 520) { H = 520; W = Math.round(H * nw / nh); }
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var c = cv.getContext('2d', { willReadFrequently: true }); c.drawImage(im, 0, 0, W, H);
    var d = c.getImageData(0, 0, W, H).data, i, x, y;
    var corners = [0, (W - 1) * 4, (H - 1) * W * 4, (H * W - 1) * 4];
    if (corners.every(function (k) { return d[k + 3] > 220; })) {
      var bg = [d[0], d[1], d[2]];
      for (i = 0; i < d.length; i += 4) if (Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) < 70) d[i + 3] = 0;
    }
    fix = fix || {};
    if (fix.dropDark) for (i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 380) d[i + 3] = 0;     /* white lettering on a dark block */
    if (fix.keepTop) for (i = Math.floor(H * fix.keepTop) * W * 4; i < d.length; i += 4) d[i + 3] = 0;         /* drop a tagline too small to read */
    var x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 110) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 <= x0 || y1 <= y0) return null;
    var bw = x1 - x0 + 1, bh = y1 - y0 + 1, aspect = bw / bh;
    var shownW = Math.sqrt(area * aspect), shownH = shownW / aspect;
    var shrink = Math.min(1, 190 / shownW, 70 / shownH); shownW *= shrink; shownH *= shrink;
    var step = bh / shownH * 1.12, out = [];
    for (y = y0; y <= y1; y += step) for (x = x0; x <= x1; x += step) {
      var jx = Math.round(Math.max(x0, Math.min(x1, x + (rnd() - .5) * step * .6))), jy = Math.round(Math.max(y0, Math.min(y1, y + (rnd() - .5) * step * .6)));
      i = (jy * W + jx) * 4;
      if (d[i + 3] <= 110) continue;
      var r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
      var hi = Math.max(r, g, b), lo = Math.min(r, g, b), lum = .2126 * r + .7152 * g + .0722 * b;
      var own = 1;
      if (hi - lo < .16 || (hi < .34)) own = 0;                 /* blacks, greys and whites take the page's text colour */
      else if (lum < .48) { var lift = (.48 - lum) / (1 - lum); r += (1 - r) * lift; g += (1 - g) * lift; b += (1 - b) * lift; }
      out.push((jx - x0 - bw / 2) / bh, (jy - y0 - bh / 2) / bh, rnd(), rnd(), rnd(), r, g, b, own);
    }
    return { data: new Float32Array(out), w: shownW, h: shownH };
  }
  function layer(canvas) {
    var g = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    var p = g.createProgram();
    [[g.VERTEX_SHADER, NAME_VS], [g.FRAGMENT_SHADER, NAME_FS]].forEach(function (s) {
      var sh = g.createShader(s[0]); g.shaderSource(sh, s[1]); g.compileShader(sh);
      if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(sh));
      g.attachShader(p, sh);
    });
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error('logo particles: ' + g.getProgramInfoLog(p));
    g.useProgram(p);
    var U = {}; ['uRes', 'uC', 'uSize', 'uT', 'uDot', 'uIn', 'uHot', 'uInk', 'uA', 'uCol', 'uHalo', 'uTrail[0]', 'uAge[0]'].forEach(function (n) { U[n] = g.getUniformLocation(p, n); });
    return { g: g, U: U, aP: g.getAttribLocation(p, 'aP'), aS: g.getAttribLocation(p, 'aS'), aC: g.getAttribLocation(p, 'aC'), canvas: canvas, bufs: [] };
  }

  function colour(value, fallback) {
    var m = /^#([0-9a-f]{6})$/i.exec((value || '').trim());
    return m ? [0, 2, 4].map(function (i) { return parseInt(m[1].slice(i, i + 2), 16) / 255; }) : fallback;
  }

  var TWEAKS = { 'parker-hannifin': { dropDark: true }, 'novo-nordisk': { keepTop: .74 } };

  window.startCloud = function () {
    var title = document.getElementById('title'), stage = document.getElementById('stage'), fx = document.getElementById('fx');
    var backCv = document.createElement('canvas'), frontCv = document.createElement('canvas'), front = document.createElement('div');
    backCv.className = frontCv.className = 'cloudfx'; front.className = 'cloud';
    front.setAttribute('aria-label', 'Companies researched. Each opens its report.');
    var st = document.createElement('style');
    st.textContent = '.cloudfx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}' +
      '.cloud{position:fixed;inset:0;pointer-events:none;visibility:hidden;overflow:hidden}.cloud.is-on{visibility:visible}' +
      /* the links are invisible hit areas; the particles are what you see */
      '.cloud a{position:absolute;left:0;top:0;display:block;pointer-events:auto}' +
      '.cloud__note{position:absolute;right:var(--pad);bottom:calc(var(--pad) + 112px);max-width:40ch;text-align:right;font-size:.625rem;letter-spacing:.04em;color:var(--paper)}' +
      '.cloud__hint{display:block;margin-bottom:4px;white-space:nowrap;color:var(--sky-accent);font-size:.6875rem;font-weight:600;letter-spacing:.08em;text-transform:uppercase}' +
      '.cloud__credit{display:block;opacity:.6}' +
      '@media (max-width:760px) and (min-width:601px){.cloud__note{bottom:calc(var(--pad) + 124px)}}' +
      '@media (max-width:600px){.cloud__note{left:0;right:0;bottom:calc(var(--pad) + 270px);max-width:none;text-align:center;padding:0 var(--pad)}}';
    document.head.appendChild(st);
    /* the back layer sits under the sculpture's canvas, the front layer over it */
    fx.parentNode.insertBefore(backCv, fx);
    stage.parentNode.insertBefore(frontCv, stage);
    stage.parentNode.insertBefore(front, stage);
    /* a hint that the logos are links; it names the report while one is hovered or focused */
    var note = document.createElement('p'), hint = document.createElement('span'), credit = document.createElement('span');
    var hintText = (matchMedia('(hover: none)').matches ? 'Tap' : 'Click') + ' any logo to open its report \u2192';
    note.className = 'cloud__note'; hint.className = 'cloud__hint'; credit.className = 'cloud__credit';
    hint.textContent = hintText; credit.textContent = 'Companies I have researched. No affiliation or endorsement.';
    note.appendChild(hint); note.appendChild(credit);
    front.appendChild(note);
    var layers = [layer(backCv), layer(frontCv)];

    /* big and small names alternate along the three threads */
    var order = [0, 13, 6, 25, 9, 14, 3, 27, 17, 15, 7, 28, 11, 16, 20, 29, 22, 1, 24, 5, 21, 2, 32, 8, 30, 4, 31, 10, 23, 12, 18, 19, 26];
    var SIZE = [0, 17, 21.5, 28];
    var held = -1;
    var links = order.map(function (i, n) {
      var c = COVERED[i], a = document.createElement('a');
      a.href = LIVE + c[2] + '-method-1.pdf'; a.target = '_blank'; a.rel = 'noopener'; a.title = 'Open the ' + c[0] + ' report';
      a.setAttribute('aria-label', c[0] + ' report'); front.appendChild(a);
      var set = function (v) { return function () { held = v; hint.textContent = v >= 0 ? 'Open the ' + links[v].name + ' report \u2192' : hintText; }; };
      a.addEventListener('pointerenter', set(n)); a.addEventListener('pointerleave', set(-1));
      a.addEventListener('focus', set(n)); a.addEventListener('blur', set(-1));
      return { a: a, name: c[0], key: c[2], size: c[1], thread: n % 4, slot: Math.floor(n / 4), of: n % 4 === 0 ? 9 : 8, fade: 1, hot: 0, count: 0, bw: 90, bh: 30 };
    });

    function upload(L, data) {
      L.count = data.length / 9;
      layers.forEach(function (Y) {
        var b = Y.g.createBuffer(); Y.g.bindBuffer(Y.g.ARRAY_BUFFER, b); Y.g.bufferData(Y.g.ARRAY_BUFFER, data, Y.g.STATIC_DRAW);
        Y.bufs[links.indexOf(L)] = b;
      });
    }
    var AREA = [0, 2700, 3800, 5500];
    function build() {
      var base = Math.max(.74, Math.min(1.15, Math.min(innerHeight, innerWidth * 1.55) / 860));
      links.forEach(function (L, n) {
        var im = new Image();
        im.onload = function () {
          var made = logoDots(im, AREA[L.size] * base * base * (innerWidth < 600 ? .52 : 1), mulberry(100 + n), TWEAKS[L.key]);
          if (!made) { console.warn('logo has no visible pixels: ' + L.key); return; }
          L.bw = made.w; L.bh = made.h; upload(L, made.data);
          L.a.style.width = made.w.toFixed(0) + 'px'; L.a.style.height = made.h.toFixed(0) + 'px';
        };
        im.onerror = function () { console.warn('logo failed to load: ' + L.key); };
        im.src = 'assets/logos/' + LOGOS[L.key];
      });
    }
    var ptr = [0, 0], goal = [0, 0], travel = 0, last = 0, speed = 1, born = 0;
    var trail = new Float32Array(64), stamps = new Float64Array(16).fill(-99), ages = new Float32Array(16), head = 0, mark = null;
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    addEventListener('pointermove', function (e) {
      goal = [e.clientX / innerWidth - .5, .5 - e.clientY / innerHeight];
      var t = performance.now() / 1000;
      if (!mark || t - mark.t > .2) { mark = { x: e.clientX, y: e.clientY, t: t }; return; }
      var dx = e.clientX - mark.x, dy = e.clientY - mark.y;
      if (Math.hypot(dx, dy) < 16) return;
      var dt = Math.max(.016, t - mark.t), vx = dx / dt, vy = dy / dt, cap = Math.min(1, 2200 / Math.hypot(vx, vy));
      trail.set([e.clientX, e.clientY, vx * cap, vy * cap], head * 4); stamps[head] = t; head = (head + 1) % 16;
      mark = { x: e.clientX, y: e.clientY, t: t };
    }, { passive: true });

    /* each thread is a figure eight: round one animal, across the middle, round the other */
    var THREADS = [
      { y: 2.20, wave: .10, off: 0.00, dir: 1,  z: 1.05 },
      { y: 2.98, wave: .24, off: .27,  dir: -1, z: 1.25 },
      { y: 3.82, wave: .24, off: .52,  dir: 1,  z: 1.20 },
      { y: 4.60, wave: .10, off: .78,  dir: -1, z: .95 }
    ];
    function frame(ms) {
      var t = (ms || 0) / 1000, dt = Math.min(.1, Math.max(0, t - last)); last = t;
      speed += ((held < 0 ? 1 : 0) - speed) * Math.min(1, dt * 6);
      if (!calm) travel += dt * .014 * speed;
      var ease = 1 - Math.exp(-dt * 3.2);
      ptr[0] += (goal[0] - ptr[0]) * ease; ptr[1] += (goal[1] - ptr[1]) * ease;
      var w = innerWidth, h = innerHeight, scale = Math.min(h, w * 1.55), dpr = Math.min(devicePixelRatio || 1, 1.75);
      var shift = (w / h < .8) ? .06 * h / scale : -.012;
      var fit = Math.max(.70, Math.min(1, (w / h) / 1.55)); if (w < 600) fit = .62;
      var cx = calm ? 0 : -ptr[0] * .48, cy = calm ? 0 : -ptr[1] * .19;
      var drawn = [];
      links.forEach(function (L, n) {
        if (w < 600 && L.size < 2) { L.a.style.display = 'none'; return; }
        L.a.style.display = '';
        var T = THREADS[L.thread];
        var th = ((L.slot / L.of + T.off / L.of + travel * T.dir) % 1 + 1) % 1 * 6.28318;
        var x = 4.05 * fit * Math.sin(th), z = T.z * Math.sin(2 * th);
        var y = T.y + T.wave * Math.sin(3 * th + L.thread * 2.1) + .10 * Math.cos(th);
        /* a phone has no room beside the animals, so the threads run above them */
        if (w < 600) y = 4.22 + L.thread * .31 + .06 * Math.sin(3 * th);
        var d = 11 - z;
        var u = (x - cx) / d * 1.35 + cx * 1.35 / 14, v = (y - (2 + cy)) / d * 1.35 + cy * 1.35 / 14 + shift;
        var sx = w / 2 + u * scale, sy = h / 2 - v * scale, near = (z / T.z + 1) / 2;
        var k = .70 + .38 * near, half = L.bw * k / 2;
        sx = Math.max(half + 8, Math.min(w - half - 8, sx));   /* never off the screen */
        L.now = { n: n, near: near, front: z >= 0, x: sx, y: sy, k: k, o: (z >= 0 ? .80 + .30 * near : .30 + .50 * near) * (z >= 0 ? clearOf(x, y, fit) : 1), hw: half + 5, hh: L.bh * k / 2 + 3 };        drawn.push(L);
      });
      /* where two names collide, the one further back dissolves out of the way */
      drawn.sort(function (p, q) { return q.now.near - p.now.near; });
      drawn.forEach(function (L, i) {
        var a = L.now, hit = 0;
        for (var j = 0; j < i; j++) {
          var b = drawn[j].now;
          var ox = (a.hw + b.hw - Math.abs(a.x - b.x)) / 14, oy = (a.hh + b.hh - Math.abs(a.y - b.y)) / 6;
          if (ox > 0 && oy > 0) hit = Math.max(hit, Math.min(1, ox, oy));
        }
        L.fade += ((1 - .9 * hit) - L.fade) * Math.min(1, dt * 7 + (dt === 0 ? 1 : 0));
        L.hot += ((held === a.n ? 1 : 0) - L.hot) * Math.min(1, dt * 10);
        var s = L.a.style;
        s.transform = 'translate3d(' + a.x.toFixed(1) + 'px,' + a.y.toFixed(1) + 'px,0) translate(-50%,-50%) scale(' + a.k.toFixed(3) + ')';
        s.pointerEvents = (a.front && L.fade > .35) ? 'auto' : 'none';
      });
      for (var k = 0; k < 16; k++) ages[k] = Math.min(99, t - stamps[k]);
      var root = getComputedStyle(document.documentElement);
      var paper = colour(root.getPropertyValue('--paper'), [.95, .95, .95]), accent = colour(root.getPropertyValue('--sky-accent'), [1, .8, .5]);
      var ink = paper[0] + paper[1] + paper[2] < 1.2;
      var arrive = calm ? 1 : Math.max(0, Math.min(1, (t - born - .7) / 1.7));
      layers.forEach(function (Y, li) {
        var g = Y.g, cw = Math.round(w * dpr), ch = Math.round(h * dpr);
        if (Y.canvas.width !== cw || Y.canvas.height !== ch) { Y.canvas.width = cw; Y.canvas.height = ch; }
        g.viewport(0, 0, cw, ch); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
        g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
        g.uniform2f(Y.U.uRes, w, h); g.uniform1f(Y.U.uT, calm ? 0 : t); g.uniform1f(Y.U.uIn, arrive);
        g.uniform4fv(Y.U['uTrail[0]'], trail); g.uniform1fv(Y.U['uAge[0]'], ages);
        drawn.forEach(function (L) {
          var a = L.now, hot = L.hot;
          if (!L.count || (a.front ? 1 : 0) !== li) return;
          g.bindBuffer(g.ARRAY_BUFFER, Y.bufs[links.indexOf(L)]);
          g.enableVertexAttribArray(Y.aP); g.vertexAttribPointer(Y.aP, 2, g.FLOAT, false, 36, 0);
          g.enableVertexAttribArray(Y.aS); g.vertexAttribPointer(Y.aS, 3, g.FLOAT, false, 36, 8);
          g.enableVertexAttribArray(Y.aC); g.vertexAttribPointer(Y.aC, 4, g.FLOAT, false, 36, 20);
          g.uniform2f(Y.U.uC, a.x, a.y); g.uniform1f(Y.U.uSize, L.bh * a.k * (1 + hot * .12)); g.uniform1f(Y.U.uHot, hot); g.uniform1f(Y.U.uInk, ink ? 1 : 0);
          g.uniform1f(Y.U.uA, Math.min(1.3, a.o * L.fade + hot));
          g.uniform3f(Y.U.uCol, paper[0] + (accent[0] - paper[0]) * hot, paper[1] + (accent[1] - paper[1]) * hot, paper[2] + (accent[2] - paper[2]) * hot);
          var dot = dpr * 1.65 * (.80 + .24 * a.near);
          if (!ink) { g.uniform1f(Y.U.uHalo, 1); g.uniform1f(Y.U.uDot, dot * 4.2); g.drawArrays(g.POINTS, 0, L.count); }
          g.uniform1f(Y.U.uHalo, 0); g.uniform1f(Y.U.uDot, dot); g.drawArrays(g.POINTS, 0, L.count);
        });
      });
    }

    /* a logo passing in front of an animal turns see-through, so the sculpture stays readable */
    function clearOf(x, y, fit) {
      var over = 0;
      [[-1.25, 2.75, 1.15, .80], [1.40, 3.05, 1.00, 1.15]].forEach(function (e) {
        var d = Math.hypot((x - e[0] * fit) / (e[2] * fit), (y - e[1]) / e[3]);
        over = Math.max(over, Math.min(1, Math.max(0, (1.25 - d) / .45)));
      });
      return 1 - .62 * over;
    }

    var running = false, on = false;
    function loop(ms) { if (!running) return; frame(ms); requestAnimationFrame(loop); }
    function sync() {
      var want = !stage.hidden && document.body.classList.contains('in-showcase') && title.textContent === 'Equity research';
      if (want === on) return;
      on = want;
      front.classList.toggle('is-on', on);
      backCv.style.visibility = frontCv.style.visibility = on ? '' : 'hidden';
      if (on) { born = performance.now() / 1000; if (!running) { running = true; requestAnimationFrame(loop); } }
      else running = false;
    }
    backCv.style.visibility = frontCv.style.visibility = 'hidden';
    var timer;
    addEventListener('resize', function () { clearTimeout(timer); timer = setTimeout(build, 220); });
    new MutationObserver(sync).observe(title, { childList: true, characterData: true, subtree: true });
    new MutationObserver(sync).observe(stage, { attributes: true, attributeFilter: ['hidden'] });
    new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    build(); sync();
  };
})();
