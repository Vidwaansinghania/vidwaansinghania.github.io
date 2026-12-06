/* The ten-agent slide: a courtroom told as one flow. Evidence runs into a coin, the bull and bear fight over its
   rating, it crosses to the judge, and the gavel decides it. Everything is laid out in (x, height above the floor,
   depth) and moved on the CPU each frame. scene.js calls window.Court. */
(function () {
  'use strict';

  var START = [0, 1.4, 3.1, 4.8], END = 7.0;
  var STRIKE = 1.40;                                    /* seconds into the last step */
  var BRIGHT = [0, .9, .44], MID = [0, .3, .95], DIM = [0, -.5, .87];
  var FLOOR = 2.0, GONE = [400, -60, 0];
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* where things stand */
  var VAL = [-.55, 2.02], DECIDE = [1.46, 2.40], COIN_R = .54, DECIDE_R = .63;
  var BLOCK = [4.03, 1.69], PIVOT_G = [3.50, 1.875];
  var BULL_AT = -1.86, BEAR_AT = .80;
  var SEATS = [[-3.98, 0], [-3.06, 0], [-3.98, 1.06], [-3.06, 1.06]];
  var JOIN = [VAL[0] - .56, VAL[1]], COIN_EDGE = [DECIDE[0] - DECIDE_R - .01, DECIDE[1]];

  function mulberry(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var R = mulberry(2026);
  function jit(a) { return (R() - .5) * a; }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function smooth(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function onSphere() { var u = R() * 2 - 1, t = R() * 6.28318, s = Math.sqrt(1 - u * u); return [s * Math.cos(t), u, s * Math.sin(t)]; }

  /* ---------- drawing tools: each returns [position, normal] ---------- */
  function seg(a, b, th, n) { var t = R(); return [[a[0] + (b[0] - a[0]) * t + jit(th), a[1] + (b[1] - a[1]) * t + jit(th), (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * t + jit(th)], n || BRIGHT]; }
  /* a point along a chain of corners, spread evenly by length */
  function path(pts, th, n, z) {
    var L = [], sum = 0, i;
    for (i = 1; i < pts.length; i++) { var l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(l); sum += l; }
    var q = R() * sum;
    for (i = 0; i < L.length - 1 && q > L[i]; i++) q -= L[i];
    return seg([pts[i][0], pts[i][1], z || 0], [pts[i + 1][0], pts[i + 1][1], z || 0], th, n);
  }
  function rect(cx, cy, hw, hh, z, th, n) { return path([[cx - hw, cy - hh], [cx + hw, cy - hh], [cx + hw, cy + hh], [cx - hw, cy + hh], [cx - hw, cy - hh]], th, n, z); }
  function box(cx, cy, cz, hx, hy, hz, edge) {
    var h = [hx, hy, hz], p = [0, 0, 0], k;
    if (R() < edge) {
      var q = R() * (hx + hy + hz), ax = q < hx ? 0 : q < hx + hy ? 1 : 2;
      for (k = 0; k < 3; k++) p[k] = k === ax ? (R() * 2 - 1) * h[k] : (R() < .5 ? -1 : 1) * h[k];
      return [[cx + p[0] + jit(.008), cy + p[1] + jit(.008), cz + p[2]], BRIGHT];
    }
    for (k = 0; k < 3; k++) p[k] = (R() * 2 - 1) * h[k];
    if (R() < .6) { p[1] = hy; return [[cx + p[0], cy + p[1], cz + p[2]], MID]; }
    p[2] = hz; return [[cx + p[0], cy + p[1], cz + p[2]], DIM];
  }
  function ball(cx, cy, cz, r) { var d = onSphere(); if (d[2] < -.2 && R() < .8) d[2] = -d[2]; return [[cx + d[0] * r, cy + d[1] * r * 1.12, cz + d[2] * r], [d[0], d[1] + .25, d[2]]]; }
  /* head and shoulders: only a hint of a person */
  function bust(cx, base, cz, s) {
    var u = R();
    if (u < .44) return ball(cx, base + 2.72 * s, cz, .74 * s);
    var pts = [[cx - 1.75 * s, base], [cx - 1.62 * s, base + .85 * s], [cx - 1.05 * s, base + 1.30 * s], [cx - .28 * s, base + 1.40 * s], [cx - .26 * s, base + 1.75 * s], [cx - .28 * s, base + 1.40 * s], [cx + .28 * s, base + 1.40 * s], [cx + .26 * s, base + 1.75 * s], [cx + .28 * s, base + 1.40 * s], [cx + 1.05 * s, base + 1.30 * s], [cx + 1.62 * s, base + .85 * s], [cx + 1.75 * s, base]];
    if (u < .86) return path(pts, .012, BRIGHT, cz);
    return [[cx + jit(2.6 * s), base + R() * 1.2 * s, cz], DIM];
  }

  function seat(i) {
    var x = SEATS[i][0], y = SEATS[i][1], u = R();
    if (u < .30) return bust(x, y + .36, -.16, .115);
    if (u < .56) return box(x, y + .34, .06, .31, .026, .17, .8);
    if (u < .68) { var s = R() < .5 ? -.27 : .27; return seg([x + s, y, .1], [x + s, y + .32, .1], .012); }
    if (u < .84) return R() < .55 ? rect(x + .02, y + .43, .09, .06, .16, .006, BRIGHT) : seg([x - .04, y + .41 + Math.floor(R() * 3) * .026, .165], [x + .08, y + .41 + Math.floor(R() * 3) * .026, .165], .004);
    return seg([x - .40, y, .1], [x + .40, y, .1], .014, MID);
  }
  function valDesk() {
    var x = VAL[0], u = R();
    if (u < .34) return bust(x, .70, -.34, .150);
    if (u < .72) return box(x, .64, .05, .48, .035, .22, .8);
    if (u < .84) { var s = R() < .5 ? -.42 : .42; return seg([x + s, 0, .1], [x + s, .61, .1], .014); }
    return rect(x, .36, .42, .25, .12, .008, MID);
  }
  function plinth(x, hw) {
    var u = R();
    if (u < .62) return box(x, .25, 0, hw, .25, .24, .8);
    return rect(x, .25, hw - .11, .13, .25, .007, MID);
  }
  function bench() {
    var u = R(), s;
    if (u < .32) return box(3.0, 1.11, 0, .94, .37, .34, .82);
    if (u < .62) return box(3.0, 1.535, 0, 1.06, .045, .42, .86);
    /* a panel each side; the scales hang in the middle */
    if (u < .90) { var i = R() < .5 ? 0 : 2; return R() < .62 ? rect(2.41 + i * .59, 1.11, .22, .25, .35, .007, BRIGHT) : rect(2.41 + i * .59, 1.11, .15, .18, .35, .006, MID); }
    s = R() < .5 ? 2.07 : 3.93;
    return seg([s, 0, .3], [s, .74, .3], .016);
  }
  function chair() {
    var u = R(), inset = u < .70 ? 0 : .08, pts = [[2.40 + inset, 1.58]], i;
    if (u > .91) { var s = R() < .5 ? 2.40 : 3.60; return ball(s, 2.62, -.40, .062); }
    pts.push([2.40 + inset, 2.58]);
    for (i = 0; i <= 14; i++) { var a = Math.PI - i / 14 * Math.PI; pts.push([3.0 + Math.cos(a) * (.60 - inset), 2.58 + Math.sin(a) * (.38 - inset)]); }
    pts.push([3.60 - inset, 1.58]);
    return path(pts, .010, MID, -.40);
  }
  /* the judge, without the free arm. The gavel hand is on the right */
  function judge() {
    var u = R();
    if (u < .29) return ball(3.0, 2.46, .02, .158);
    if (u < .56) return path([[2.52, 1.59], [2.57, 1.93], [2.68, 2.11], [2.89, 2.19], [3.0, 2.06], [3.11, 2.19], [3.32, 2.11], [3.43, 1.93], [3.48, 1.59]], .012, BRIGHT, .02);
    if (u < .68) { var s = R() < .5; return seg(s ? [2.89, 2.19, .06] : [3.11, 2.19, .06], s ? [2.80, 1.60, .06] : [3.20, 1.60, .06], .010); }
    if (u < .81) { var side = R() < .5 ? -1 : 1, t = R(); return [[3.0 + side * (.014 + R() * (.030 + t * .040)), 2.13 - t * .27, .10], BRIGHT]; }
    if (u < .90) return path([[3.32, 2.02], [3.43, 1.82], [3.50, 1.85]], .05, BRIGHT, .12);
    return [[3.0 + jit(.74), 1.60 + R() * .44, -.02], MID];
  }
  /* the scales of justice, as the crest on the front of the bench */
  function scales() {
    var u = R(), s = R() < .5 ? -1 : 1, o;
    if (u < .22) o = seg([0, .02, 0], [0, .60, 0], .018);
    else if (u < .30) o = seg([-.13, .02, 0], [.13, .02, 0], .022);
    else if (u < .50) o = seg([-.24, .54, 0], [.24, .54, 0], .016);
    else if (u < .56) o = ball(0, .64, 0, .035);
    else if (u < .76) o = seg([s * .24, .54, 0], [s * .24 + (R() < .5 ? -.10 : .10), .28, 0], .007);
    else { var a = Math.PI + R() * Math.PI; o = [[s * .24 + Math.cos(a) * .11, .28 + Math.sin(a) * (R() < .5 ? .062 : .008), jit(.02)], BRIGHT]; }
    return [[3.0 + o[0][0] * .78, .80 + o[0][1] * .88, .38 + o[0][2] * .3], o[1]];
  }
  function block() { var a = R() * 6.2832; return [[BLOCK[0] + Math.cos(a) * .17, 1.632 + (R() < .5 ? .038 : -.038) + jit(.008), .16 + Math.sin(a) * .12], BRIGHT]; }
  function clerk() {
    var x = R() < .5 ? 2.54 : 3.46, u = R();
    if (u < .46) return bust(x, .33, .66, .092);
    if (u < .74) return box(x, .30, .84, .28, .022, .13, .82);
    if (u < .86) { var s = R() < .5 ? -.24 : .24; return seg([x + s, 0, .86], [x + s, .28, .86], .011); }
    return rect(x + .05, .39, .075, .045, .94, .005, BRIGHT);
  }
  function floorLine() {
    if (R() < .62) return [[(R() * 2 - 1) * 4.45, jit(.018), jit(1.0)], MID];
    return seg([1.66, .015, .5], [4.34, .015, .5], .016);
  }
  /* the gavel, in its own space around the hand: x runs back along the handle */
  function gavel() {
    if (R() < .30) return [[-R() * .46, jit(.046), jit(.046)], BRIGHT];
    var a = R() * 6.2832, y = (R() * 2 - 1) * .185, end = R() < .42;
    if (end) y = (R() < .5 ? -1 : 1) * (R() < .5 ? .185 : .115);
    return [[-.53 + Math.cos(a) * .108, y, Math.sin(a) * .108], [Math.cos(a) * .4, .8, Math.sin(a) * .4 + .4]];
  }

  /* ---------- the coin: a ring with the rating inside, in units of its own radius ---------- */
  var GLYPHS = {
    B: [[[0, 0], [0, 1], [.65, 1], [.92, .87], [.92, .65], [.65, .52], [0, .52]], [[.65, .52], [1, .39], [1, .13], [.72, 0], [0, 0]]],
    U: [[[0, 1], [0, .22], [.24, 0], [.76, 0], [1, .22], [1, 1]]],
    Y: [[[0, 1], [.5, .5], [1, 1]], [[.5, .5], [.5, 0]]],
    S: [[[1, .83], [.76, 1], [.24, 1], [0, .83], [0, .67], [.24, .53], [.76, .47], [1, .33], [1, .17], [.76, 0], [.24, 0], [0, .17]]],
    E: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, .52], [.78, .52]]],
    L: [[[0, 1], [0, 0], [.96, 0]]],
    H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, .52], [1, .52]]],
    O: [[[.28, 0], [0, .23], [0, .77], [.28, 1], [.72, 1], [1, .77], [1, .23], [.72, 0], [.28, 0]]],
    D: [[[0, 0], [0, 1], [.60, 1], [1, .72], [1, .28], [.60, 0], [0, 0]]],
    '?': [[[.06, .74], [.28, 1], [.74, 1], [.96, .78], [.90, .62], [.50, .44], [.50, .28]], [[.50, .0], [.50, .08]]]
  };
  var WORDS = ['?', 'BUY', 'SELL', 'HOLD'], STROKES = {};
  WORDS.forEach(function (word) {
    var n = word.length, w = n === 1 ? .46 : n === 3 ? .34 : .28, gap = n === 3 ? .12 : .10, h = n === 1 ? .84 : n === 3 ? .56 : .52;
    var total = n * w + (n - 1) * gap, list = [], sum = 0;
    word.split('').forEach(function (ch, i) {
      var x0 = -total / 2 + i * (w + gap);
      GLYPHS[ch].forEach(function (line) {
        for (var k = 1; k < line.length; k++) {
          var a = [x0 + line[k - 1][0] * w, (line[k - 1][1] - .5) * h], b = [x0 + line[k][0] * w, (line[k][1] - .5) * h];
          var len = Math.max(.03, Math.hypot(b[0] - a[0], b[1] - a[1]));
          list.push([a, b, len]); sum += len;
        }
      });
    });
    STROKES[word] = { list: list, sum: sum };
  });
  function onWord(word) {
    var S = STROKES[word], q = R() * S.sum, i = 0;
    while (i < S.list.length - 1 && q > S.list[i][2]) { q -= S.list[i][2]; i++; }
    var s = S.list[i], t = R();
    return [s[0][0] + (s[1][0] - s[0][0]) * t + jit(.05), s[0][1] + (s[1][1] - s[0][1]) * t + jit(.05)];
  }
  function coinPoint() {
    var u = R(), a = R() * 6.2832, o = { ring: false, n: BRIGHT, at: {} };
    if (u < .30) { o.ring = true; var r = 1 + jit(.05); o.at.ring = [Math.cos(a) * r, Math.sin(a) * r]; }
    else if (u < .36) { o.ring = true; o.n = MID; o.at.ring = [Math.cos(a) * .86, Math.sin(a) * .86]; }
    else WORDS.forEach(function (w) { o.at[w] = onWord(w); });
    return o;
  }

  /* every change of face, as [time, face]. The bull turns it to BUY, the bear to SELL, and only the gavel settles it */
  var BULL_HITS = [.10, .58, 1.06], BEAR_HITS = [.34, .82, 1.30], FLY = .30, FLIPS = [];
  [0, 1, 2].forEach(function (i) { FLIPS.push([START[2] + BULL_HITS[i] + FLY, 'BUY']); FLIPS.push([START[2] + BEAR_HITS[i] + FLY, 'SELL']); });
  [.20, .46, .72, .96, 1.18].forEach(function (u, i) { FLIPS.push([START[3] + u, i % 2 ? 'SELL' : 'BUY']); });
  FLIPS.push([START[3] + STRIKE, 'HOLD']);

  function bez(a, c, b, t) { var m = 1 - t; return [m * m * a[0] + 2 * m * t * c[0] + t * t * b[0], m * m * a[1] + 2 * m * t * c[1] + t * t * b[1]]; }
  /* the coin's way from the valuation desk to the judge */
  function coinWay(u) { return bez(VAL, [.40, 2.80], DECIDE, smooth(u / .95)); }
  function coinAt(T, clock) {
    var face = '?', turn = 1, i;
    for (i = 0; i < FLIPS.length; i++) {
      var d = T - FLIPS[i][0], half = FLIPS[i][1] === 'HOLD' ? .13 : .085;
      if (d >= 0) face = FLIPS[i][1];
      if (Math.abs(d) < half) turn = Math.max(.07, Math.abs(Math.sin(d / half * 1.5708)));
    }
    var x = VAL[0], y = VAL[1], r = COIN_R, u = T - START[3];
    if (u > 0) { var p = coinWay(u); x = p[0]; y = p[1]; r = mix(COIN_R, DECIDE_R, smooth(u / .95)); }
    if (u > STRIKE) r *= 1 + .22 * Math.exp(-(u - STRIKE) * 7);
    return { face: face, turn: turn, x: x, y: y + .022 * Math.sin(clock * 1.6), r: r };
  }

  /* ---------- who gets which particle ---------- */
  var N, P;
  function setUp(count) {
    N = count;
    var share = [['seat0', .028], ['seat1', .028], ['seat2', .028], ['seat3', .028], ['desk', .042], ['bullStand', .026], ['bull', .084], ['bearStand', .025], ['bear', .088],
      ['bench', .115], ['chair', .05], ['judge', .07], ['arm', .017], ['scales', .024], ['block', .01], ['clerk', .048], ['floor', .02], ['val', .098], ['gavel', .04], ['flow', .134]];
    var list = [], i, k;
    share.forEach(function (s) { for (k = 0; k < Math.floor(s[1] * N); k++) list.push(s[0]); });
    while (list.length < N) list.push('floor');
    /* shuffled, because the glow pass only draws the first fifth */
    for (i = N - 1; i > 0; i--) { k = Math.floor(R() * (i + 1)); var tmp = list[i]; list[i] = list[k]; list[k] = tmp; }

    var nBull = list.filter(function (g) { return g === 'bull'; }).length, nBear = list.filter(function (g) { return g === 'bear'; }).length;
    var bullYaw = -.30, bearYaw = .20;
    var bull = window.BEASTS.sample(window.BEASTS.bull(), nBull, mulberry(7), bullYaw);
    var bear = window.BEASTS.sample(window.BEASTS.bear(), nBear, mulberry(8), -bearYaw);
    var spin = function (v, a) { var c = Math.cos(a), s = Math.sin(a); return [c * v[0] + s * v[2], v[1], -s * v[0] + c * v[2]]; };
    var iu = 0, ib = 0;
    var blank = function () { return [GONE, MID]; };
    var make = {
      desk: valDesk, bench: bench, chair: chair, judge: judge, scales: scales, block: block, clerk: clerk, floor: floorLine, gavel: gavel, val: blank, arm: blank, flow: blank,
      bullStand: function () { return plinth(BULL_AT, .58); }, bearStand: function () { return plinth(BEAR_AT, .46); },
      seat0: function () { return seat(0); }, seat1: function () { return seat(1); }, seat2: function () { return seat(2); }, seat3: function () { return seat(3); },
      bull: function () { var q = bull[iu++], p = spin(q.p, bullYaw), n = spin(q.n, bullYaw), s = .53; return [[BULL_AT + p[0] * s, .50 + p[1] * s, p[2] * s], n]; },
      bear: function () { var q = bear[ib++], p = spin([-q.p[0], q.p[1], q.p[2]], bearYaw), n = spin([-q.n[0], q.n[1], q.n[2]], bearYaw), s = .59; return [[BEAR_AT + p[0] * s, .50 + p[1] * s, p[2] * s], n]; }
    };
    var rank = 0;
    P = list.map(function (g) {
      var o = make[g](), a = onSphere();
      var q = { g: g, p: o[0], n: o[1], r: R(), r2: R(), r3: R(), s: a, d: onSphere(), k: g === 'flow' ? rank++ : 0 };
      var len = Math.sqrt(q.n[0] * q.n[0] + q.n[1] * q.n[1] + q.n[2] * q.n[2]) || 1;
      q.n = [q.n[0] / len, q.n[1] / len, q.n[2] / len];
      if (g === 'val') q.coin = coinPoint();
      return q;
    });
  }

  /* ---------- the timeline ---------- */
  var play = { t0: null, frozen: null };
  function timeline(now) {
    if (play.frozen !== null) return play.frozen;
    /* anyone who has turned animation off sees the decision, already made */
    if (reduced) return END + .5;
    /* hold at the start until the intro is out of the way. Slow frames never restart it */
    if (play.t0 === null || document.body.classList.contains('is-gated')) play.t0 = now;
    return now - play.t0;
  }
  function stage(T) { return T >= END ? 4 : T >= START[3] ? 3 : T >= START[2] ? 2 : T >= START[1] ? 1 : 0; }

  /* how brightly each part is lit: [forming, evidence, attack, decision, held] */
  var LIGHT = {
    seat: [.62, 1, .55, .42, .62], desk: [.55, .95, .90, .50, .62], bullStand: [.5, .45, .85, .42, .55], bull: [.58, .48, 1, .46, .66],
    bench: [.55, .45, .45, 1, 1], chair: [.45, .34, .34, .55, .62], judge: [.6, .45, .45, 1, 1], scales: [.55, .45, .45, 1, 1],
    block: [.5, .4, .4, 1, 1], clerk: [.4, .32, .32, .40, .80], floor: [.5, .5, .5, .5, .55], val: [1, 1, 1, 1, 1], gavel: [.55, .45, .45, 1, 1]
  };
  LIGHT.bearStand = LIGHT.bullStand; LIGHT.bear = LIGHT.bull; LIGHT.arm = LIGHT.judge; LIGHT.seat0 = LIGHT.seat1 = LIGHT.seat2 = LIGHT.seat3 = LIGHT.seat;
  function gains(T) {
    var i = stage(T), k = i === 0 ? 1 : smooth((T - (i === 4 ? END : START[i])) / .4), out = {};
    Object.keys(LIGHT).forEach(function (g) { out[g] = mix(LIGHT[g][Math.max(0, i - 1)], LIGHT[g][i], k); });
    /* the clerks only wake once the judge has decided */
    if (i === 3) out.clerk = .32 + .48 * smooth((T - START[3] - STRIKE - .15) / .4);
    return out;
  }

  function sinceHit(list, u, lead) { var best = 9; for (var i = 0; i < list.length; i++) { var d = u - list[i] - lead; if (d >= 0 && d < best) best = d; } return best; }
  function gavelAngle(T) {
    var u = T - START[3], up = STRIKE - .48, top = STRIKE - .12;
    if (u > STRIKE && u < STRIKE + .22) return -.16 * Math.sin((u - STRIKE) / .22 * Math.PI);
    if (u < up || u > STRIKE) return 0;
    if (u < top) return -1.30 * smooth((u - up) / (top - up));
    return -1.30 * (1 - Math.pow((u - top) / (STRIKE - top), 2));
  }

  /* the one stream. s runs 0 to 1: four strands from the agents join, then carry on to the judge's coin */
  function river(q, s, loose) {
    var p, w;
    if (s < .5) {
      var i = q.k % 4, t = s / .5, from = [SEATS[i][0] + .12, SEATS[i][1] + .58];
      p = bez(from, [-2.35 - i * .12, 2.15 + i * .26], JOIN, t);
      w = .018 + .045 * Math.sin(Math.PI * t);
    } else {
      var v = (s - .5) / .5;
      p = bez(JOIN, [-.10, 3.02], COIN_EDGE, v);
      w = .022 + .050 * Math.sin(Math.PI * v);
    }
    w *= loose;
    return [p[0] + q.s[0] * w * q.r2, p[1] + q.s[1] * w * q.r2, q.s[2] * w * 1.5];
  }
  function riverHead(T) {
    var i = stage(T);
    if (i === 0) return 0;
    if (i === 1) return .5 * clamp((T - START[1]) / .85);
    if (i === 2) return .5;
    if (i === 3) return .5 + .5 * smooth((T - START[3]) / .95);
    return 1;
  }

  /* a flow particle: [x, y, z, brightness] at time T, or null when it isn't in the air */
  function flow(q, T, now, coin) {
    var u, t, p, w, i = stage(T);
    if (i === 0) return null;
    if (q.k % 5 < 3) {                                    /* three in five make up the stream, which never breaks */
      var s = (q.r + now * .40) % 1;
      if (s > riverHead(T) || (i === 4 && q.r3 > .55)) return null;
      p = river(q, s, 1);
      return [p[0], p[1], p[2], i === 4 ? .50 : q.r3 < .4 ? .95 : .62];
    }
    if (i === 1) {                                        /* the evidence arriving in bulk */
      u = (T - START[1] - q.r * .95) / .68;
      if (u < 0 || u > 1) return null;
      p = river(q, (smooth(u) * .5 + u * .5) * .5, 2.1);
      return [p[0], p[1], p[2], 1];
    }
    if (i === 2) {                                        /* the bull and bear firing into the stream's coin */
      var bullSide = q.k % 5 === 3, hits = bullSide ? BULL_HITS : BEAR_HITS;
      u = T - START[2] - hits[Math.floor(q.k / 5) % 3] - q.r * .20;
      if (u < 0) return null;
      var a = bullSide ? [-1.17, 1.13] : [.36, 1.57];
      var c = bullSide ? [-1.36, 1.72] : [1.02, 2.02];
      var hit = bullSide ? [VAL[0] - .38 + q.d[0] * .06, VAL[1] - .38 + q.d[1] * .06] : [VAL[0] + .54 + q.d[0] * .05, VAL[1] - .02 + q.d[1] * .14];
      if (u <= FLY) { t = u / FLY; p = bez(a, c, hit, t); w = .035 + .06 * t; return [p[0] + q.s[0] * w * q.r2, p[1] + q.s[1] * w * q.r2, q.s[2] * w, 1]; }
      var age = u - FLY;
      if (age > .24 || q.r2 > .75) return null;
      var v = .8 + q.r3 * 1.7;
      return [hit[0] + (bullSide ? -1 : 1) * Math.abs(q.s[0]) * v * age, hit[1] + q.s[1] * v * age - 1.5 * age * age, q.s[2] * v * age, .8];
    }
    if (i === 4) return null;
    u = T - START[3];
    if (u < STRIKE) {                                     /* a tail pouring after the coin as it crosses */
      var back = u - .03 - q.r * .34;
      if (back < 0 || back > .95) return null;
      p = coinWay(back); w = .05 + .5 * (u - back);
      return [p[0] + q.s[0] * w * q.r2, p[1] + q.s[1] * w * q.r2, q.s[2] * w, .85];
    }
    var g = u - STRIKE;
    if (q.r3 < .45) {                                     /* the ruling rings out from the coin */
      if (g > .30 + q.r2 * .35) return null;
      var an = q.r * 6.2832, rr = coin.r * (1.06 + 1.5 * (1 - Math.exp(-g * 4.2))) + jit(.01);
      return [coin.x + Math.cos(an) * rr, coin.y + Math.sin(an) * rr * .92, q.s[2] * .05, 1 - g];
    }
    if (g > .22 + q.r2 * .40) return null;                /* and the gavel throws sparks off the block */
    var ang = q.r * Math.PI, sp = q.r2 < .35 ? 3.0 + q.r3 * .18 : .5 + q.r2 * 2.1;
    return [BLOCK[0] + Math.cos(ang) * sp * g, BLOCK[1] - .02 + Math.sin(ang) * sp * g * (q.r2 < .35 ? .55 : 1) - (q.r2 < .35 ? 0 : 1.3 * g * g), q.s[2] * sp * g * .5, 1];
  }

  /* ---------- fit to the window ---------- */
  var fit = { x: 1, y: 1, phone: false };
  function measure() {
    var w = innerWidth, h = innerHeight, scale = Math.min(h, w * 1.55);
    var half = w / 2 / scale * 11 / 1.35;
    fit.phone = w < 600;
    fit.x = Math.min(1.10, half / 4.52);
    fit.y = fit.phone ? Math.max(fit.x * 1.28, .72) : Math.min(1.06, Math.max(fit.x, .80));
    if (!fit.phone) {
      /* on short, wide windows the judge label has to stay under the header */
      var room = (h / 2 + .012 * scale - 106) / scale * 11 / 1.35;
      fit.y = Math.min(fit.y, room / 3.10);
      fit.x = Math.min(fit.x, fit.y * 1.12);
    }
  }
  /* a narrow screen can't hold the whole room legibly, so the view zooms in and follows the action: [time, centre, zoom] */
  var TRACK = [[0, 0, 1], [1.4, 0, 1], [1.95, -2.15, 1.65], [2.8, -1.80, 1.65], [3.35, -.55, 1.65], [4.85, -.55, 1.65], [5.80, 2.40, 1.65], [99, 2.40, 1.65]];
  /* heights grow less than widths when zoomed, so the coin stays under the header */
  function tall(zoom) { return 1 + (zoom - 1) * .55; }
  function view(T) {
    if (!fit.phone) return [0, 1];
    for (var i = 1; i < TRACK.length; i++) if (T <= TRACK[i][0]) {
      var a = TRACK[i - 1], b = TRACK[i], k = smooth((T - a[0]) / (b[0] - a[0]));
      return [mix(a[1], b[1], k), mix(a[2], b[2], k)];
    }
    return [2.40, 1.65];
  }

  function frame(now, shape) {
    var T = timeline(now), clock = reduced ? 0 : now || 0, G = gains(T), P3 = shape.p, N3 = shape.n;
    var cam = view(T), sx = fit.x * cam[1], sy = fit.y * tall(cam[1]);
    var atk = stage(T) === 2 ? T - START[2] : -1;
    var bullPush = 0, bearPush = 0, shakeX = 0, shakeY = 0;
    if (atk >= 0) {
      var a = sinceHit(BULL_HITS, atk, 0), b = sinceHit(BEAR_HITS, atk, 0);
      bullPush = a < .30 ? .085 * Math.sin(a / .30 * Math.PI) : 0;
      bearPush = b < .30 ? .085 * Math.sin(b / .30 * Math.PI) : 0;
      var h1 = sinceHit(BULL_HITS, atk, FLY), h2 = sinceHit(BEAR_HITS, atk, FLY);
      shakeX = (h1 < 9 ? .070 * Math.exp(-h1 * 13) : 0) - (h2 < 9 ? .070 * Math.exp(-h2 * 13) : 0);
      shakeY = Math.exp(-Math.min(h1, h2) * 13) * .028 * Math.sin(clock * 60);
    }
    var ga = gavelAngle(T), cg = Math.cos(ga), sg = Math.sin(ga);
    var coin = coinAt(T, clock);
    /* the judge's free hand lifts to take the coin just before the ruling */
    var lift = smooth((T - START[3] - .62) / .55);
    var shoulder = [2.68, 2.04], elbow = [mix(2.55, 2.38, lift), mix(1.76, 1.80, lift)], hand = [mix(2.42, 2.04, lift), mix(1.68, 1.99, lift)];
    for (var i = 0; i < N; i++) {
      var q = P[i], p = q.p, n = q.n, gain = G[q.g] === undefined ? 1 : G[q.g], x, y, z, hide = false;
      if (q.g === 'flow') {
        var f = flow(q, T, clock, coin);
        if (f) { x = f[0]; y = f[1]; z = f[2]; n = BRIGHT; gain = f[3]; } else hide = true;
      } else {
        if (q.g === 'val') {
          /* the coin only exists once the evidence has reached it */
          var born = START[1] + .45 + q.r * 1.0, k = (T - born) / .22;
          if (k < 0) hide = true;
          else {
            var at = q.coin.ring ? q.coin.at.ring : q.coin.at[coin.face];
            k = smooth(k);
            x = coin.x + at[0] * coin.r * coin.turn + q.d[0] * .24 * (1 - k) + shakeX;
            y = coin.y + at[1] * coin.r + q.d[1] * .24 * (1 - k) + shakeY;
            z = .22 + (q.r2 - .5) * .035;
            n = q.coin.n;
          }
        } else if (q.g === 'arm') {
          var t = q.r, from = t < .5 ? shoulder : elbow, to = t < .5 ? elbow : hand, v = t < .5 ? t * 2 : t * 2 - 1;
          var thick = t > .92 ? .105 : .058;
          x = mix(from[0], to[0], v) + q.s[0] * thick * q.r2; y = mix(from[1], to[1], v) + q.s[1] * thick * q.r2; z = .14 + q.s[2] * .03; n = BRIGHT;
        } else {
          x = p[0]; y = p[1]; z = p[2];
          if (q.g === 'gavel') { x = PIVOT_G[0] - (p[0] * cg - p[1] * sg); y = PIVOT_G[1] + p[0] * sg + p[1] * cg; z = p[2] + .18; }
          else if (q.g === 'bull') x += bullPush;
          else if (q.g === 'bear') x -= bearPush;
        }
        if (!hide && T < START[1]) {                      /* the room gathers out of dust */
          var m = smooth((T - q.r * .50) / .85);
          x += q.s[0] * 1.5 * (1 - m); y = Math.max(.02, y + q.s[1] * 1.1 * (1 - m)); z += q.s[2] * 1.2 * (1 - m);
        }
      }
      if (hide) { P3[i * 3] = GONE[0]; P3[i * 3 + 1] = GONE[1]; P3[i * 3 + 2] = GONE[2]; continue; }
      var nx = DIM[0] + (n[0] - DIM[0]) * gain, ny = DIM[1] + (n[1] - DIM[1]) * gain, nz = DIM[2] + (n[2] - DIM[2]) * gain;
      var l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      P3[i * 3] = (x - cam[0]) * sx; P3[i * 3 + 1] = FLOOR + y * sy; P3[i * 3 + 2] = z * sx;
      N3[i * 3] = nx / l; N3[i * 3 + 1] = ny / l; N3[i * 3 + 2] = nz / l;
    }
    ui(T, G, cam);
  }

  /* ---------- the role labels ---------- */
  var LABELS = [
    ['Evidence', -3.52, -.20, 'seat'], ['Bull', BULL_AT, -.20, 'bull'], ['Valuation', VAL[0], -.20, 'desk'],
    ['Bear', BEAR_AT, -.20, 'bear'], ['Risk + writer', 3.0, -.20, 'clerk'], ['Judge', 3.0, 3.10, 'judge']
  ];
  var els = null, shown = true;
  function buildLabels() {
    var root = document.createElement('div'); root.className = shown ? 'court' : 'court off';
    root.setAttribute('aria-hidden', 'true');
    var tags = LABELS.map(function (l) { var s = document.createElement('span'); s.textContent = l[0]; root.appendChild(s); return s; });
    document.body.appendChild(root);
    els = { root: root, tags: tags };
  }
  function ui(T, G, cam) {
    if (!els) buildLabels();
    var w = innerWidth, h = innerHeight, scale = Math.min(h, w * 1.55), shift = w / h < .8 ? .06 * h / scale : -.012;
    var ruled = T - START[3] >= STRIKE;
    LABELS.forEach(function (l, i) {
      var X = (l[1] - cam[0]) * fit.x * cam[1], Y = FLOOR + l[2] * fit.y * tall(cam[1]);
      var px = w / 2 + X / 11 * 1.35 * scale, py = h / 2 - ((Y - 2.0) / 11 * 1.35 + shift) * scale;
      var s = els.tags[i];
      if (i === 5) {                                      /* once the gavel falls, the label says whose call it was */
        var text = ruled ? 'The judge decides' : 'Judge';
        if (s.textContent !== text) { s.textContent = text; s.classList.toggle('ruled', ruled); }
      }
      s.style.left = Math.round(px) + 'px'; s.style.top = Math.round(py) + 'px';
      var on = T < START[1] ? smooth((T - .8) / .5) * .55 : .3 + .7 * clamp((G[l[3]] - .4) / .55);
      if (px < 34 || px > w - 34) on = 0;
      s.style.opacity = on.toFixed(2);
    });
  }

  var held = null;
  window.Court = {
    /* writes the finished scene into the ten-agent particle buffer */
    init: function (shape) {
      held = shape; measure(); setUp(shape.p.length / 3);
      play.frozen = END + .5; frame(0, shape); play.frozen = null; play.t0 = null;
    },
    tick: function (now, shape) { frame(now, shape); },
    /* the sequence starts again each time the visitor comes back to the slide */
    show: function (on) {
      shown = on;
      if (on) play.t0 = null;
      if (els) els.root.classList.toggle('off', !on);
    },
    /* for testing: hold the timeline at a chosen moment, or null to run again */
    seek: function (T) { play.frozen = T; play.t0 = null; }
  };
  addEventListener('resize', measure);
})();
