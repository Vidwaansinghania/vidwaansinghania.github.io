/* The bull and the bear as small 3D models: each is a set of rounded volumes blended into one
   surface, which is then covered in particles. Loaded before shapes-biz.js. */
window.BEASTS = (function () {
  'use strict';

  /* a tapered limb from a to b; k is how softly it blends into what is already there */
  function C(a, b, r1, r2, k, flat) {
    var abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2];
    var q = { a: a, ab: [abx, aby, abz], l2: abx * abx + aby * aby + abz * abz || 1e-6, r1: r1, r2: r2, k: k === undefined ? .07 : k, flat: flat || 1 };
    q.c = [a[0] + abx / 2, a[1] + aby / 2, a[2] + abz / 2];
    q.R = Math.sqrt(q.l2) / 2 + Math.max(r1, r2) * Math.max(1, 1 / q.flat);
    return q;
  }
  function S(c, r, k, flat) { return C(c, c, r, r, k, flat); }
  /* a bent run of limbs: [x,y,z,radius] joints */
  function chain(out, joints, k) {
    for (var i = 0; i + 1 < joints.length; i++) {
      var a = joints[i], b = joints[i + 1];
      out.push(C([a[0], a[1], a[2]], [b[0], b[1], b[2]], a[3], b[3], i === 0 ? k : Math.min(k, .035)));
    }
  }
  function mirrorZ(fn) { fn(1); fn(-1); }

  function bull() {
    var P = [];
    /* barrel, hindquarters, the heavy shoulder and brisket */
    P.push(C([-.34, .95, 0], [.22, .96, 0], .335, .40, .12));
    P.push(C([-.84, 1.02, 0], [-.42, .97, 0], .27, .315, .14));
    P.push(C([.18, 1.17, 0], [.52, 1.10, 0], .345, .27, .13));
    P.push(C([.40, .86, 0], [.64, .80, 0], .30, .215, .11));
    P.push(C([-.20, .77, 0], [.22, .73, 0], .245, .285, .12));
    /* thick neck dropping to a lowered head */
    P.push(C([.55, 1.08, 0], [.96, .86, 0], .285, .175, .10));
    P.push(C([.60, .74, 0], [.98, .60, 0], .135, .050, .08, .6));
    P.push(C([.99, .87, 0], [1.21, .64, 0], .188, .128, .055));
    P.push(C([1.21, .64, 0], [1.36, .50, 0], .118, .096, .035));
    P.push(C([1.01, .72, 0], [1.24, .50, 0], .108, .062, .035));
    mirrorZ(function (z) {
      P.push(S([1.11, .875, .112 * z], .068, .028));                 /* brow */
      P.push(S([1.375, .495, .062 * z], .048, .018));                /* nostril */
      P.push(S([1.00, .76, .105 * z], .105, .045));                  /* jaw muscle */
      chain(P, [[.96, .98, .13 * z, .050], [.87, 1.02, .27 * z, .045], [.79, 1.00, .36 * z, .008]], .02);          /* ear */
      chain(P, [[1.07, 1.00, .12 * z, .086], [1.15, 1.04, .32 * z, .068], [1.31, 1.10, .45 * z, .051],
                [1.47, 1.25, .45 * z, .032], [1.51, 1.44, .39 * z, .008]], .018);                                  /* horn */
      P.push(S([.34, 1.02, .22 * z], .215, .13));                    /* shoulder muscle */
      P.push(S([-.70, .94, .19 * z], .235, .13));                    /* thigh muscle */
      P.push(S([-.16, .93, .15 * z], .27, .14));                     /* ribs */
      P.push(S([-.86, 1.19, .13 * z], .095, .06));                   /* hip bone */
    });
    /* front legs: the near one folded mid-stride, the far one planted */
    chain(P, [[.40, .94, .24, .195], [.54, .63, .27, .132], [.88, .49, .28, .092], [.78, .24, .28, .062], [.86, .16, .28, .070]], .065);
    P.push(C([.84, .185, .28], [.93, .095, .28], .068, .090, .018));
    chain(P, [[.32, .90, -.24, .190], [.34, .60, -.27, .126], [.42, .35, -.27, .088], [.39, .13, -.27, .061], [.43, .085, -.27, .069]], .065);
    P.push(C([.43, .09, -.27], [.47, .035, -.27], .070, .092, .018));
    /* hind legs with a true hock: near one driving back */
    chain(P, [[-.72, 1.00, .22, .228], [-.56, .66, .27, .164], [-1.03, .43, .28, .098], [-1.18, .14, .28, .061], [-1.13, .09, .28, .070]], .08);
    P.push(C([-1.13, .095, .28], [-1.08, .035, .28], .070, .092, .018));
    chain(P, [[-.66, .96, -.22, .218], [-.36, .63, -.27, .156], [-.68, .40, -.27, .094], [-.56, .13, -.27, .061], [-.52, .09, -.27, .069]], .08);
    P.push(C([-.52, .095, -.27], [-.48, .035, -.27], .070, .092, .018));
    /* tail whipped up over the back */
    chain(P, [[-1.06, 1.14, 0, .062], [-1.33, 1.18, .02, .036], [-1.52, 1.38, .03, .027], [-1.50, 1.62, .03, .022], [-1.32, 1.74, .03, .019]], .03);
    P.push(C([-1.34, 1.73, .03], [-1.17, 1.76, .03], .072, .030, .02));
    P.push(C([-1.30, 1.75, .03], [-1.19, 1.65, .03], .050, .012, .02));
    return {
      parts: P,
      eyes: [[1.185, .815, .150], [1.185, .815, -.150]],
      hollows: [[1.43, .515, .068, .026], [1.43, .515, -.068, .026]],
      /* creases drawn as darker lines: [from, to, width] */
      lines: [[[1.245, .565, .13], [1.36, .455, .09], .017], [[.52, 1.30, .27], [.56, .84, .30], .016], [[-.50, 1.18, .30], [-.42, .78, .30], .016]]
    };
  }

  /* pose taken from a reference Vidwaan sent: hunched and leaning in on its hind legs,
     shoulder hump high, head thrust forward, both paws out. Built facing right, mirrored in the scene. */
  function bear() {
    var P = [];
    /* rump, a long arched back rising to the grizzly's shoulder hump, belly and chest */
    P.push(S([-.38, .98, 0], .385, .14));
    P.push(C([-.32, .98, 0], [-.08, 1.30, 0], .395, .425, .15));
    P.push(C([-.08, 1.30, 0], [.28, 1.60, 0], .425, .370, .15));
    P.push(S([.16, 1.82, 0], .300, .15));
    P.push(C([.06, 1.00, 0], [.28, 1.22, 0], .255, .270, .12));
    P.push(S([.44, 1.40, 0], .265, .12));
    /* thick neck carrying the head low and forward */
    P.push(C([.36, 1.70, 0], [.74, 1.80, 0], .330, .232, .11));
    /* broad skull, short heavy muzzle, jaw parted */
    P.push(C([.76, 1.845, 0], [.93, 1.805, 0], .225, .188, .055));
    P.push(C([.97, 1.745, 0], [1.19, 1.668, 0], .126, .092, .042));
    P.push(S([1.232, 1.690, 0], .056, .012));
    chain(P, [[.84, 1.665, 0, .118], [1.00, 1.565, 0, .072], [1.135, 1.530, 0, .047]], .028);
    mirrorZ(function (z) {
      P.push(S([.925, 1.905, .092 * z], .066, .05));                   /* brow */
      P.push(S([.815, 1.700, .126 * z], .134, .07));                   /* jowl */
      chain(P, [[z > 0 ? .700 : .830, 2.000, .130 * z, .075], [z > 0 ? .668 : .812, 2.105, .165 * z, .074]], .02);  /* round ears, standing proud of the skull */
      chain(P, [[1.140, 1.625, .052 * z, .017], [1.142, 1.570, .052 * z, .003]], .005);   /* upper fang */
      chain(P, [[1.095, 1.548, .040 * z, .014], [1.100, 1.598, .040 * z, .003]], .005);   /* lower fang */
    });
    /* near arm: elbow dropped, paw low and forward, claws hooked under */
    chain(P, [[.24, 1.55, .26, .235], [.54, 1.06, .45, .142], [.76, .92, .46, .100], [.86, .87, .45, .090]], .085);
    P.push(C([.86, .875, .45], [.975, .805, .45], .118, .096, .04));
    [-.090, -.030, .030, .090].forEach(function (o) {
      chain(P, [[.990, .790 - Math.abs(o) * .25, .45 + o, .031], [1.062, .728, .45 + o, .018], [1.048, .628, .45 + o, .002]], .008);
    });
    /* far arm: reaching higher and further, so both paws read */
    chain(P, [[.36, 1.52, -.26, .210], [.78, 1.22, -.40, .126], [1.02, 1.17, -.39, .095], [1.10, 1.155, -.38, .086]], .08);
    P.push(C([1.10, 1.158, -.38], [1.225, 1.095, -.38], .108, .088, .038));
    [-.07, 0, .07].forEach(function (o) {
      chain(P, [[1.245, 1.078, -.38 + o, .030], [1.318, 1.015, -.38 + o, .017], [1.298, .918, -.38 + o, .002]], .008);
    });
    /* two hind legs set well apart: the near one stepping forward, the far one back */
    chain(P, [[.05, 1.00, .24, .258], [.42, .56, .34, .156], [.20, .26, .35, .106], [.15, .13, .35, .094]], .09);
    P.push(C([.13, .098, .35], [.47, .076, .36], .095, .077, .035));
    chain(P, [[-.46, .94, -.22, .265], [-.40, .52, -.31, .160], [-.73, .27, -.31, .108], [-.78, .13, -.31, .096]], .09);
    P.push(C([-.80, .098, -.31], [-.47, .076, -.31], .096, .078, .035));
    [[.47, .36], [-.47, -.31]].forEach(function (f) {
      [-.055, 0, .055].forEach(function (o) { chain(P, [[f[0] + .050, .070, f[1] + o, .027], [f[0] + .130, .028, f[1] + o, .003]], .012); });
    });
    P.push(S([-.755, 1.00, 0], .095, .06));                              /* tail */
    return {
      parts: P,
      eyes: [[.975, 1.842, .148], [.975, 1.842, -.148]],
      hollows: [[.676, 2.102, .225, .028], [.818, 2.102, -.225, .028]],
      /* creases that mark out the jaw, shoulder, upper arm and haunch */
      lines: [[[.93, 1.662, .115], [1.19, 1.600, .062], .019], [[.50, 1.80, .24], [.22, 1.34, .41], .021],
              [[.22, 1.20, .37], [.52, .98, .40], .019], [[-.56, 1.24, .27], [-.14, .80, .40], .021],
              [[-.14, .80, .40], [.20, .72, .40], .017]]
    };
  }

  function field(parts, x, y, z) {
    var d = 10;
    for (var i = 0; i < parts.length; i++) {
      var q = parts[i];
      var cx = x - q.c[0], cy = y - q.c[1], cz = z - q.c[2];
      var reach = d + q.k + q.R;
      if (reach < 0 || cx * cx + cy * cy + cz * cz > reach * reach) continue;
      var px = x - q.a[0], py = y - q.a[1], pz = z - q.a[2];
      var h = (px * q.ab[0] + py * q.ab[1] + pz * q.ab[2]) / q.l2; h = h < 0 ? 0 : h > 1 ? 1 : h;
      var ex = px - q.ab[0] * h, ey = py - q.ab[1] * h, ez = (pz - q.ab[2] * h) / q.flat;
      var s = Math.sqrt(ex * ex + ey * ey + ez * ez) - (q.r1 + (q.r2 - q.r1) * h);
      if (q.flat < 1) s *= q.flat;
      var m = .5 + .5 * (d - s) / q.k; m = m < 0 ? 0 : m > 1 ? 1 : m;
      d = d + (s - d) * m - q.k * m * (1 - m);
    }
    return d;
  }
  function grad(parts, p, e) {
    var d = field(parts, p[0], p[1], p[2]);
    var gx = field(parts, p[0] + e, p[1], p[2]) - d, gy = field(parts, p[0], p[1] + e, p[2]) - d, gz = field(parts, p[0], p[1], p[2] + e) - d;
    var l = Math.hypot(gx, gy, gz) || 1;
    return { d: d, n: [gx / l, gy / l, gz / l] };
  }
  function segDist(p, a, b) {
    var abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2];
    var h = Math.max(0, Math.min(1, ((p[0] - a[0]) * abx + (p[1] - a[1]) * aby + (p[2] - a[2]) * abz) / (abx * abx + aby * aby + abz * abz)));
    return Math.hypot(p[0] - a[0] - abx * h, p[1] - a[1] - aby * h, p[2] - a[2] - abz * h);
  }

  /* cover a model in `count` particles. `yaw` is the angle it will be seen at, used to
     put extra particles along the outline so the silhouette stays crisp. */
  function sample(model, count, rnd, yaw) {
    var parts = model.parts, areas = [], total = 0;
    parts.forEach(function (q) {
      var r = (q.r1 + q.r2) / 2, a = (Math.sqrt(q.l2) * r * 6.283 + 12.566 * r * r) * (r < .06 ? 2.5 : r < .13 ? 1.7 : 1);   /* small features get extra */
      total += a; areas.push(total);
    });
    var view = [-Math.sin(yaw), 0, Math.cos(yaw)];
    var out = [], tries = 0;
    var eyeCount = Math.round(count * .006);
    model.eyes.forEach(function (e) {
      var p = e.slice(), g;
      for (var k = 0; k < 6; k++) { g = grad(parts, p, .004); p = [p[0] - g.n[0] * g.d, p[1] - g.n[1] * g.d, p[2] - g.n[2] * g.d]; }
      for (var i = 0; i < eyeCount / 2; i++) {
        var a = rnd() * 6.283, r = Math.sqrt(rnd()) * .019;
        out.push({ p: [p[0] + Math.cos(a) * r * 1.35 + g.n[0] * .012, p[1] + Math.sin(a) * r * .75 + g.n[1] * .012, p[2] + g.n[2] * .012], n: [.25, .9, .38] });
      }
    });
    while (out.length < count && tries < count * 14) {
      tries++;
      var u = rnd() * total, lo = 0, hi = parts.length - 1;
      while (lo < hi) { var mid = (lo + hi) >> 1; if (areas[mid] < u) lo = mid + 1; else hi = mid; }
      var q = parts[lo], t = rnd(), dz = rnd() * 2 - 1, an = rnd() * 6.283, s = Math.sqrt(1 - dz * dz), r = q.r1 + (q.r2 - q.r1) * t;
      var p = [q.a[0] + q.ab[0] * t + Math.cos(an) * s * r, q.a[1] + q.ab[1] * t + Math.sin(an) * s * r, q.a[2] + q.ab[2] * t + dz * r * q.flat];
      var g;
      for (var k = 0; k < 4; k++) { g = grad(parts, p, .004); p = [p[0] - g.n[0] * g.d, p[1] - g.n[1] * g.d, p[2] - g.n[2] * g.d]; if (Math.abs(g.d) < .0025) break; }
      if (Math.abs(field(parts, p[0], p[1], p[2])) > .006) continue;
      g = grad(parts, p, .004);
      var n = g.n, facing = n[0] * view[0] + n[1] * view[1] + n[2] * view[2], edge = Math.abs(facing) < .34;
      /* the far side shows through, so keep it sparse; keep every outline point */
      if (!edge && facing < 0 && rnd() < .86) continue;
      /* creases and the gaps between limbs get fewer particles, which reads as shadow */
      var open = (field(parts, p[0] + n[0] * .075, p[1] + n[1] * .075, p[2] + n[2] * .075) / .075 + field(parts, p[0] + n[0] * .17, p[1] + n[1] * .17, p[2] + n[2] * .17) / .17) / 2;
      open = Math.max(0, Math.min(1, open));
      if (!edge && rnd() > .16 + .84 * open * open) continue;
      var cut = false, i2;
      for (i2 = 0; i2 < model.lines.length; i2++) { var L = model.lines[i2], mz = [p[0], p[1], Math.abs(p[2])]; if (segDist(mz, L[0], L[1]) < L[2] && rnd() < .93) { cut = true; break; } }
      for (i2 = 0; !cut && i2 < model.hollows.length; i2++) { var h = model.hollows[i2]; if (Math.hypot(p[0] - h[0], p[1] - h[1], p[2] - h[2]) < h[3] + .02 && rnd() < .9) cut = true; }
      if (cut) continue;
      /* a ring around each eye stays dark so the eye reads */
      if (model.eyes.some(function (e) { var d2 = Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]); return d2 < .062 && d2 > .022 && rnd() < .85; })) continue;
      /* shade by form: light from above and a little in front, darker underneath */
      var shade = Math.max(0, n[0] * .22 + n[1] * .80 + n[2] * .48);
      if (!edge && rnd() > .30 + .70 * shade) continue;
      var j = .004;
      out.push({ p: [p[0] + (rnd() - .5) * j, p[1] + (rnd() - .5) * j, p[2] + (rnd() - .5) * j], n: n });
    }
    while (out.length < count) out.push(out[Math.floor(rnd() * out.length)]);
    return out;
  }

  return { bull: bull, bear: bear, sample: sample };
})();
