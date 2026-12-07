/* A company's logo, rebuilt as a particle sculpture standing on the water, for the report the shelf rests on.
   Loads after shapes.js and before scene.js: it wraps addShapes so it can add shapes to the scene later. */
(function () {
  'use strict';
  var S = null, MOTION = null, T = null;
  var addShapes = window.addShapes;
  window.addShapes = function (shapes, motion, tools) { addShapes(shapes, motion, tools); S = shapes; MOTION = motion; T = tools; };

  /* the same clean-ups the live site's logo cloud uses */
  var TWEAKS = { 'parker-hannifin': { dropDark: true }, 'novo-nordisk': { keepTop: .74 } };
  var FILES = { 'crispr-therapeutics': 'svg', 'iren': 'svg' };
  var cache = {}, order = [];

  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function pixels(im, fix) {
    var nw = im.naturalWidth || 600, nh = im.naturalHeight || 200;
    var W = 640, H = Math.max(8, Math.round(W * nh / nw));
    if (H > 480) { H = 480; W = Math.round(H * nw / nh); }
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var c = cv.getContext('2d', { willReadFrequently: true }); c.drawImage(im, 0, 0, W, H);
    var d = c.getImageData(0, 0, W, H).data, i;
    /* a flat background colour in all four corners is not part of the mark */
    var corners = [0, (W - 1) * 4, (H - 1) * W * 4, (H * W - 1) * 4];
    if (corners.every(function (k) { return d[k + 3] > 220; })) {
      for (i = 0; i < d.length; i += 4) if (Math.abs(d[i] - d[0]) + Math.abs(d[i + 1] - d[1]) + Math.abs(d[i + 2] - d[2]) < 70) d[i + 3] = 0;
    }
    fix = fix || {};
    if (fix.dropDark) for (i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 380) d[i + 3] = 0;
    if (fix.keepTop) for (i = Math.floor(H * fix.keepTop) * W * 4; i < d.length; i += 4) d[i + 3] = 0;
    var pts = [], x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      if (d[(y * W + x) * 4 + 3] > 110) { pts.push(x, y); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    return pts.length ? { pts: pts, x0: x0, x1: x1, y0: y0, y1: y1 } : null;
  }

  function build(company, px) {
    var N = T.N, r = rng(company.length * 977 + 13);
    var bw = px.x1 - px.x0 + 1, bh = px.y1 - px.y0 + 1, aspect = bw / bh;
    var small = innerWidth < 600, maxW = small ? 3.6 : 4.4, maxH = small ? 1.5 : 1.75;
    var k = Math.min(maxW / bw, maxH / bh);                      /* world units per pixel */
    var hw = bw * k, hh = bh * k, base = 2.42, cx = (px.x0 + px.x1) / 2;
    var P = new Float32Array(N * 3), Q = new Float32Array(N * 3), n = px.pts.length / 2;
    var ground = Math.round(N * .07);
    for (var i = 0; i < N; i++) {
      var p, q;
      if (i < ground) {
        /* a thin line of light on the water under the mark */
        p = [(r() * 2 - 1) * (hw * .6 + .3), 2.0 + (r() - .5) * .02, (r() - .5) * .7]; q = [0, 1, 0];
      } else {
        var j = Math.floor(r() * n) * 2;
        var x = (px.pts[j] + r() - .5 - cx) * k, y = base + (px.y1 - (px.pts[j + 1] + r() - .5)) * k;
        /* a little depth, so the mark has a body and catches the light as it turns */
        var z = (r() - .5) * .14 * Math.min(1, hh);
        p = [x, y, z]; q = T.norm((r() - .5) * .5, .25 + (r() - .5) * .3, 1);
      }
      P.set(p, i * 3); Q.set(q, i * 3);
    }
    return { p: P, n: Q, aspect: aspect };
  }

  function load(company) {
    if (!S) return Promise.reject(new Error('scene not ready'));
    var name = 'logo:' + company;
    if (cache[name]) { touch(name); return cache[name]; }
    cache[name] = new Promise(function (resolve, reject) {
      var im = new Image();
      im.onload = function () {
        var px = pixels(im, TWEAKS[company]);
        if (!px) { reject(new Error('empty logo')); return; }
        S[name] = build(company, px); MOTION[name] = { sway: .14 };
        touch(name); resolve(name);
      };
      im.onerror = function () { delete cache[name]; reject(new Error('no logo')); };
      im.src = 'assets/logos/' + company + '.' + (FILES[company] || 'png');
    });
    return cache[name];
  }
  /* keep the six most recent; each one is a couple of megabytes */
  function touch(name) {
    order = order.filter(function (n) { return n !== name; }); order.push(name);
    while (order.length > 6) { var old = order.shift(); delete cache[old]; if (S) { delete S[old]; } }
  }
  window.Logos = { load: load };
})();
