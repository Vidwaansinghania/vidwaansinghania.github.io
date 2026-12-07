/* Small motion kit for the concepts, after the apple-design skill:
   springs set by damping ratio and response, retargeted from the live value and velocity so they can be
   interrupted; momentum projection; rubber-banding; and a sheet that opens from the element tapped. */
(function () {
  'use strict';
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');

  /* damping 1 = no overshoot (the default); about .8 only after a flick or throw */
  function Spring(o) {
    this.x = o.value || 0; this.v = 0; this.target = this.x;
    this.damping = o.damping == null ? 1 : o.damping; this.response = o.response || .4;
    this.onUpdate = o.onUpdate || function () {}; this.onRest = o.onRest || null;
    this.raf = 0; this.last = 0;
  }
  Spring.prototype.to = function (target, opts) {
    opts = opts || {};
    if (opts.velocity != null) this.v = opts.velocity;          /* hand the finger's speed to the spring */
    if (opts.damping != null) this.damping = opts.damping;
    if (opts.response != null) this.response = opts.response;
    this.target = target;
    if (reduced.matches) { this.set(target); return this; }
    if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.step.bind(this)); }
    return this;
  };
  Spring.prototype.set = function (x) {                          /* jump with no motion, for 1:1 tracking */
    var was = this.raf;
    cancelAnimationFrame(this.raf); this.raf = 0; this.x = this.target = x; this.v = 0; this.onUpdate(x);
    /* with reduced motion every move is a jump, so the end-of-move work has to run here */
    if (this.onRest && (reduced.matches || was)) this.onRest();
  };
  Spring.prototype.stop = function () { cancelAnimationFrame(this.raf); this.raf = 0; this.v = 0; };
  Spring.prototype.step = function (now) {
    var dt = Math.min(.064, (now - this.last) / 1000); this.last = now;
    var k = Math.pow(2 * Math.PI / this.response, 2), c = 4 * Math.PI * this.damping / this.response;
    var n = Math.max(1, Math.ceil(dt / .004)), h = dt / n;
    for (var i = 0; i < n; i++) { var a = -k * (this.x - this.target) - c * this.v; this.v += a * h; this.x += this.v * h; }
    this.onUpdate(this.x);
    if (Math.abs(this.v) < .01 && Math.abs(this.x - this.target) < .01) {
      this.x = this.target; this.v = 0; this.raf = 0; this.onUpdate(this.x); if (this.onRest) this.onRest(); return;
    }
    this.raf = requestAnimationFrame(this.step.bind(this));
  };

  /* where a flick would come to rest, the way scrolling decelerates (Apple's projection) */
  function project(velocity, rate) { rate = rate || .998; return (velocity / 1000) * rate / (1 - rate); }
  /* the further past the edge, the less it follows */
  function rubberband(over, dim, c) { c = c || .55; return (over * dim * c) / (dim + c * Math.abs(over)); }

  /* velocity from the last ~100 ms of pointer samples */
  function Tracker() { this.s = []; }
  Tracker.prototype.add = function (x, t) { this.s.push([x, t]); while (this.s.length > 2 && t - this.s[0][1] > 100) this.s.shift(); };
  Tracker.prototype.velocity = function () {
    if (this.s.length < 2) return 0;
    var a = this.s[0], b = this.s[this.s.length - 1], dt = (b[1] - a[1]) / 1000;
    return dt > 0 ? (b[0] - a[0]) / dt : 0;
  };

  /* a sheet that grows out of the element that opened it and goes back into it */
  function Sheet(sheet, scrim) {
    var self = this, origin = null;
    this.el = sheet; this.scrim = scrim; this.open = false;
    var s = new Spring({ value: 0, damping: 1, response: .38, onUpdate: paint, onRest: function () { if (!self.open) sheet.classList.remove('is-on'); } });
    function paint(p) {
      var r = sheet._final, o = origin;
      if (!r || !o) return;
      var sx = o.width / r.width, sy = o.height / r.height;
      var k = Math.max(0, Math.min(1.05, p));
      var x = o.left + (r.left - o.left) * k, y = o.top + (r.top - o.top) * k;
      var scx = sx + (1 - sx) * k, scy = sy + (1 - sy) * k;
      sheet.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scx + ',' + scy + ')';
      sheet.style.opacity = Math.min(1, p * 2.2);
      sheet.style.borderRadius = (22 / Math.max(scx, .2)) + 'px';
    }
    function measure() {
      sheet.style.transform = 'none'; sheet.style.left = '0'; sheet.style.top = '0';
      var w = sheet.offsetWidth, h = sheet.offsetHeight;
      sheet._final = { left: (innerWidth - w) / 2, top: Math.max(20, (innerHeight - h) / 2), width: w, height: h };
    }
    this.show = function (from) {
      origin = from.getBoundingClientRect(); self.open = true; self.from = from;
      sheet.classList.add('is-on'); measure(); scrim.classList.add('is-on');
      if (reduced.matches) { sheet.style.transition = 'opacity .2s'; sheet.style.transform = 'translate(' + sheet._final.left + 'px,' + sheet._final.top + 'px)'; sheet.style.opacity = 1; return; }
      if (s.x === 0) paint(0);
      s.to(1);
      setTimeout(function () { var c = sheet.querySelector('.sheet__close'); if (c) c.focus({ preventScroll: true }); }, 30);
    };
    this.hide = function () {
      if (!self.open) return;
      self.open = false; scrim.classList.remove('is-on');
      if (self.onHide) self.onHide();
      if (self.from) { origin = self.from.getBoundingClientRect(); self.from.focus({ preventScroll: true }); }
      if (reduced.matches) { sheet.style.opacity = 0; setTimeout(function () { sheet.classList.remove('is-on'); }, 200); return; }
      s.to(0);                                      /* from wherever it is now, back to where it came from */
    };
    /* the content changed size while open: settle at the new centre without replaying the opening */
    this.refit = function () {
      if (!self.open) return;
      measure();
      if (reduced.matches || s.x > .98) { sheet.style.transform = 'translate(' + sheet._final.left + 'px,' + sheet._final.top + 'px)'; sheet.style.borderRadius = '22px'; }
    };
    scrim.addEventListener('click', this.hide);
    addEventListener('keydown', function (e) { if (e.key === 'Escape') self.hide(); });
    sheet.addEventListener('click', function (e) { if (e.target.closest('.sheet__close')) self.hide(); });
  }

  window.Motion = { Spring: Spring, project: project, rubberband: rubberband, Tracker: Tracker, Sheet: Sheet, reduced: reduced };
})();
