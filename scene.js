/* Black water at night, and the particle sculptures. Plain WebGL, no libraries. */
window.Scene = (function () {
  'use strict';
  var bg = document.getElementById('bg'), fx = document.getElementById('fx');
  var opts = { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance',
    /* ?shot keeps the last frame so a headless browser can capture it for the share image */
    preserveDrawingBuffer: /[?&]shot\b/.test(location.search) };
  var bgl = bg.getContext('webgl', { antialias: false, preserveDrawingBuffer: true });
  var gl = fx.getContext('webgl', opts);
  if (!bgl || !gl) { document.body.classList.add('no-gl'); return null; }

  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = Math.min(innerWidth, innerHeight) < 600;
  var N = small ? 22000 : 52000;
  var CAM_Y = 2.0, CAM_Z = 11.0, FOCAL = 1.35;
  var CENTER_Y = 3.15;
  /* the camera swings around a point this far in front of it */
  var PIVOT = 14.0, OVER = 1.2, TRAIL = 20;

  function program(g, vs, fs) {
    var p = g.createProgram();
    [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]].forEach(function (s) {
      var sh = g.createShader(s[0]);
      g.shaderSource(sh, s[1]); g.compileShader(sh);
      if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(sh));
      g.attachShader(p, sh);
    });
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p));
    return p;
  }

  /* ---------- the sky: black water, with a line of light on the horizon ---------- */
  var SKY_VS = 'attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }';
  var SKY_FS = [
    'precision highp float;',
    'uniform vec2 uRes, uCam; uniform float uScale, uShift, uT;',
    'float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }',
    'float noise(vec2 x){ vec2 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }',
    'vec3 stars(vec2 p, float amt){ vec3 c=vec3(0.); for(int i=0;i<2;i++){ float s= i==0?190.:90.; vec2 g=p*s+float(i)*17.; vec2 id=floor(g); float h=hash(id);',
    '  if(h>1.-amt){ vec2 o=vec2(hash(id+3.1),hash(id+7.7))-.5; float d=length(fract(g)-.5-o*.6); float tw=.7+.3*sin(uT*1.4+h*90.);',
    '  c+=mix(vec3(.75,.83,1.),vec3(1.,.9,.78),hash(id+11.))*smoothstep(i==0?.16:.12,0.,d)*tw*(i==0?.55:1.); } } return c; }',
    /* p.y is height above the horizon */
    'vec3 sky(vec2 p){',
    ' vec3 col=vec3(.004,.005,.008);',
    ' col+=vec3(.105,.082,.052)*exp(-p.y*17.)*exp(-p.x*p.x*3.2);',
    ' col+=vec3(.012,.016,.026)*exp(-p.y*4.);',
    ' col+=stars(p,.010)*.55*smoothstep(.03,.2,p.y);',
    ' return col; }',
    'void main(){',
    ' vec2 uv=(gl_FragCoord.xy-.5*uRes)/uScale; uv.y-=uShift; uv+=uCam*.045; vec3 col;',
    ' if(uv.y>=0.){ col=sky(uv); }',
    ' else {',
    /* still water with long, perspective-squashed ripples */
    '  float d=-uv.y; float z=1./(d+.012); vec2 g=vec2(uv.x*z*1.3, z*2.4);',
    '  float a=noise(g*vec2(1.,2.2)+vec2(uT*.22,uT*.12))-.5; float b=noise(g*vec2(2.7,5.)-vec2(uT*.18,0.))-.5;',
    '  float amp=.004+.055*d;',
    '  vec2 m=vec2(uv.x+(a*.6+b*.4)*amp, d+(a+b*.5)*amp*1.5);',
    '  col=sky(vec2(m.x,max(m.y,0.)))*mix(.80,.20,smoothstep(0.,.42,d));',
    ' }',
    ' col+=sky(vec2(uv.x,.004))*exp(-abs(uv.y)*190.)*.16;',
    /* the horizon line, brightest behind the sculpture */
    ' col+=vec3(.95,.80,.55)*exp(-abs(uv.y)*430.)*exp(-uv.x*uv.x*7.)*.75;',
    ' vec2 v=gl_FragCoord.xy/uRes-.5; col*=1.-.55*dot(v,v);',
    ' col+=(hash(gl_FragCoord.xy+fract(uT))-.5)*.018;',
    ' gl_FragColor=vec4(col,1.); }'
  ].join('\n');

  /* ---------- particles ---------- */
  var PT_VS = [
    'precision highp float;',
    'attribute vec3 aA, aNA, aB, aNB; attribute vec4 aS;',
    'uniform float uMix, uTime, uYawA, uYawB, uScale, uShift, uMirror, uLift, uPx, uMotion, uAlpha; uniform vec2 uRes;',
    'uniform vec2 uCam; uniform vec4 uTrail[20]; uniform float uAge[20];',
    'varying float vI; varying float vTint; varying vec3 vW;',
    'vec3 rot(vec3 v,float a){ float c=cos(a),s=sin(a); return vec3(c*v.x+s*v.z, v.y, -s*v.x+c*v.z); }',
    'vec2 project(vec3 p){ vec3 q=p-vec3(uCam.x, uCam.y+' + CAM_Y.toFixed(2) + ',' + CAM_Z.toFixed(2) + '); return q.xy/max(-q.z,.1)*' + FOCAL.toFixed(3) + '+uCam*' + (FOCAL / PIVOT).toFixed(5) + '+vec2(0.,uShift); }',
    'void main(){',
    ' float m=clamp(uMix*1.65-aS.x*.65,0.,1.); m=m*m*(3.-2.*m);',
    ' vec3 a=rot(aA,uYawA), b=rot(aB,uYawB);',
    ' vec3 p=mix(a,b,m); vec3 n=normalize(mix(rot(aNA,uYawA),rot(aNB,uYawB),m)+1e-4);',
    ' float sw=sin(3.14159*m)*uMotion;',
    ' p+=sw*.75*vec3(sin(p.y*2.3+aS.y*6.28+uTime), sin(p.z*2.1+aS.z*6.28)*.7, cos(p.x*2.4+aS.w*6.28+uTime));',
    ' p+=uMotion*.018*vec3(sin(uTime*1.3+aS.y*40.), cos(uTime*1.1+aS.z*40.), sin(uTime*.9+aS.w*40.));',
    ' p.y+=uLift+uMotion*sin(uTime*.7)*.05;',
    ' float alpha=1.;',
    ' if(aS.w<.07 && uMotion>0.){ float f=fract(uTime*(.16+.2*aS.y)+aS.z); p.y=mix(p.y,0.,f*f); alpha=(1.-f)*.8; }',
    ' if(aS.w>.965){ p=vec3((aS.x-.5)*5.2, fract(aS.y-uTime*.012*uMotion*(.4+aS.z))*8.6, (aS.z-.5)*5.); n=vec3(0.,1.,0.); alpha=.28; }',
    /* the cursor drags particles along its path, then they drift back */
    ' vec2 at=project(p); vec2 push=vec2(0.);',
    ' for(int i=0;i<20;i++){ float age=uAge[i]; if(age>1.8) continue;',
    '  vec2 d=at-uTrail[i].xy; float w=exp(-dot(d,d)/.0085);',
    '  float env=(age/.24)*exp(1.-age/.24);',
    '  push+=uTrail[i].zw*w*env; }',
    ' push*=.028*(.3+1.5*aS.y*aS.y);',
    ' push/=1.+length(push)/.3;',
    ' float force=length(push);',
    ' push+=force*.55*vec2(sin(aS.z*43.+uTime*3.+p.y*3.), cos(aS.w*37.+uTime*2.6+p.x*3.));',
    ' float toWorld=max(' + CAM_Z.toFixed(2) + '-p.z,.1)/' + FOCAL.toFixed(3) + ';',
    ' p.xy+=push*toWorld; p.z+=(aS.z-.5)*force*toWorld*1.8;',
    ' vec3 L=normalize(vec3(.25,.9,.38));',
    ' float lit=.16+.84*max(dot(n,L),0.);',
    ' vec3 V=normalize(vec3(uCam.x, uCam.y+' + CAM_Y.toFixed(2) + ',' + CAM_Z.toFixed(2) + ')-p);',
    ' float rim=pow(1.-abs(dot(n,V)),2.);',
    ' float spark=step(.987,fract(aS.y*7.31+aS.z*3.7))*(.5+.5*sin(uTime*2.6+aS.x*80.));',
    ' vI=(lit*.9+rim*.42+spark*2.2)*alpha*uAlpha*(1.+min(force*4.,.7));',
    ' vTint=aS.z;',
    ' if(uMirror>.5){ p.y=-p.y; p.x+=sin(p.z*9.+p.y*7.+uTime*1.4)*.025; }',
    ' vW=p;',
    ' float z=max(' + CAM_Z.toFixed(2) + '-p.z,.1);',
    ' gl_Position=vec4(project(p)*uScale/(.5*uRes),0.,1.);',
    ' gl_PointSize=max(1., uPx*(11./z)*(.7+.9*step(.93,aS.y)));',
    '}'
  ].join('\n');

  var PT_FS = [
    'precision highp float;',
    'uniform float uMirror, uGain; uniform vec2 uCam;',
    'varying float vI; varying float vTint; varying vec3 vW;',
    'void main(){',
    ' vec2 c=gl_PointCoord-.5; float d=dot(c,c); if(d>.25) discard;',
    ' float k=smoothstep(.25,.04,d);',
    // the sculpture's reflection in the water
    ' if(uMirror>.5){ vec3 ro=vec3(uCam.x, uCam.y+' + CAM_Y.toFixed(2) + ',' + CAM_Z.toFixed(2) + '); if(vW.y>0.) discard; float t=ro.y/(ro.y-vW.y); vec3 h=mix(ro,vW,t); k*=.34; }',
    /* champagne gold low down, cream through the middle, white at the top */
    ' float g=clamp((abs(vW.y)-1.4)/3.4 + .17*sin(vW.x*1.4+vW.z) + (vTint-.5)*.22, 0., 1.);',
    ' vec3 col= g<.5 ? mix(vec3(.851,.722,.478), vec3(1.,.953,.863), g*2.) : mix(vec3(1.,.953,.863), vec3(1.), g*2.-1.);',
    ' float a=k*vI*uGain;',
    ' gl_FragColor=vec4(col*a, a*.85);',
    '}'
  ].join('\n');

  /* ---------- shapes ---------- */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function norm(x, y, z) { var l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; }
  function build(fn, seed) {
    var P = new Float32Array(N * 3), Q = new Float32Array(N * 3), r = rng(seed);
    for (var i = 0; i < N; i++) {
      var o = fn(r, i / N);
      P.set(o[0], i * 3); Q.set(o[1], i * 3);
    }
    return { p: P, n: Q };
  }
  function onSphere(r) { var u = r() * 2 - 1, t = r() * 6.28318, s = Math.sqrt(1 - u * u); return [s * Math.cos(t), u, s * Math.sin(t)]; }
  function ball(r, c, R, thick) {
    var d = onSphere(r), k = R * (1 - thick * r() * r());
    return [[c[0] + d[0] * k, c[1] + d[1] * k, c[2] + d[2] * k], d];
  }
  /* a random point on a box surface, biased towards the edges */
  function boxPoint(r, hx, hy, hz, edgeShare) {
    var h = [hx, hy, hz], p = [0, 0, 0], n = [0, 0, 0], k;
    if (r() < edgeShare) {
      var lens = [hx, hy, hz], pick = r() * (hx + hy + hz), ax = pick < lens[0] ? 0 : pick < lens[0] + lens[1] ? 1 : 2;
      for (k = 0; k < 3; k++) { p[k] = k === ax ? (r() * 2 - 1) * h[k] : (r() < .5 ? -1 : 1) * h[k]; n[k] = k === ax ? 0 : Math.sign(p[k]); }
    } else {
      var areas = [hy * hz, hx * hz, hx * hy], q = r() * (areas[0] + areas[1] + areas[2]);
      var f = q < areas[0] ? 0 : q < areas[0] + areas[1] ? 1 : 2, s = r() < .5 ? -1 : 1;
      for (k = 0; k < 3; k++) p[k] = (r() * 2 - 1) * h[k];
      p[f] = s * h[f]; n[f] = s;
    }
    return [p, norm(n[0], n[1], n[2])];
  }
  function turn(v, a) { var c = Math.cos(a), s = Math.sin(a); return [c * v[0] + s * v[2], v[1], -s * v[0] + c * v[2]]; }

  var SHAPES = {
    /* about: a range of mountains */
    range: build(function (r) {
      function h(x, z) {
        var m = 2.5 * Math.exp(-Math.pow((x - .9) / 1.25, 2)) + 1.55 * Math.exp(-Math.pow((x + 1.9) / 1.1, 2)) + .9 * Math.exp(-Math.pow((x - 3.7) / .9, 2));
        var ridge = Math.abs(Math.sin(x * 2.7 + z * 1.9)) * .22 + Math.abs(Math.sin(x * 6.1 - z * 3.3)) * .1 + Math.sin(x * 13 + z * 7) * .028;
        return Math.max(0, (m + ridge * Math.min(1, m)) * Math.exp(-z * z * .55));
      }
      var row = Math.floor(r() * 54), z = -2 + row / 53 * 4, x = (r() * 2 - 1) * 5.2, y = h(x, z), e = .03;
      return [[x, y + 1.35 + (r() - .5) * .022, z], norm(h(x - e, z) - h(x + e, z), 2 * e, h(x, z - e) - h(x, z + e))];
    }, 53)
  };
  /* sway: how far each shape turns either side of front-on. shapes.js adds the four project shapes */
  var MOTION = { range: { sway: .06 } };
  window.addShapes(SHAPES, MOTION, { build: build, boxPoint: boxPoint, turn: turn, norm: norm, onSphere: onSphere, N: N, CENTER_Y: CENTER_Y });
  window.Court.init(SHAPES.agents);

  /* ---------- state ---------- */
  var skyProg = program(bgl, SKY_VS, SKY_FS);
  var ptProg = program(gl, PT_VS, PT_FS);
  var skyLoc = { a: bgl.getAttribLocation(skyProg, 'a') };
  ['uRes', 'uCam', 'uScale', 'uShift', 'uT'].forEach(function (n) { skyLoc[n] = bgl.getUniformLocation(skyProg, n); });
  var bgK = 1;
  var quad = bgl.createBuffer();
  bgl.bindBuffer(bgl.ARRAY_BUFFER, quad);
  bgl.bufferData(bgl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), bgl.STATIC_DRAW);

  var loc = {};
  ['aA', 'aNA', 'aB', 'aNB', 'aS'].forEach(function (n) { loc[n] = gl.getAttribLocation(ptProg, n); });
  var uni = {};
  ['uMix', 'uTime', 'uYawA', 'uYawB', 'uScale', 'uShift', 'uMirror', 'uLift', 'uPx', 'uMotion', 'uAlpha', 'uRes', 'uCam', 'uGain', 'uTrail[0]', 'uAge[0]'].forEach(function (n) { uni[n] = gl.getUniformLocation(ptProg, n); });
  function buf(data) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); return b; }
  var seeds = new Float32Array(N * 4), sr = rng(99);
  for (var s = 0; s < N * 4; s++) seeds[s] = sr();

  var cur = { p: new Float32Array(SHAPES.agents.p), n: new Float32Array(SHAPES.agents.n) };
  var B = { aA: buf(cur.p), aNA: buf(cur.n), aB: buf(SHAPES.agents.p), aNB: buf(SHAPES.agents.n), aS: buf(seeds) };
  var from = 'agents', to = 'agents', mixT = 1, yawA = 0, yawB = 0, born = 0, mixStart = 0;
  var ptr = [0, 0], ptrT = [0, 0], dim = 1, dimT = 1, lastDraw = 0;
  var trail = new Float32Array(TRAIL * 4), trailBorn = new Float64Array(TRAIL).fill(-99), ages = new Float32Array(TRAIL), head = 0, mark = null;  var view = { w: 0, h: 0, scale: 1, shift: 0, dpr: 1 };

  function yawFor(name, t) {
    var m = MOTION[name];
    if (reduced) return 0;
    return m.spin ? t * m.spin : Math.sin(t * .23) * m.sway;
  }

  function layout() {
    var w = innerWidth, h = innerHeight;
    var dpr = Math.min(devicePixelRatio || 1, 1.75);
    view.dpr = dpr;
    view.w = Math.round(w * dpr); view.h = Math.round(h * dpr);
    fx.width = view.w; fx.height = view.h;
    /* narrow screens scale by width so the sculpture still fits */
    view.scale = Math.min(view.h, view.w * 1.55);
    var portrait = w / h < .8;
    view.shift = portrait ? .06 * view.h / view.scale : -.012;
    /* the sky is soft, so it renders a little below screen resolution */
    bgK = Math.min(1, Math.sqrt(1300000 / (view.w * view.h)));
    bg.width = Math.round(view.w * bgK); bg.height = Math.round(view.h * bgK);
  }

  function drawSky(cx, cy, t) {
    bgl.viewport(0, 0, bg.width, bg.height);
    bgl.useProgram(skyProg);
    bgl.bindBuffer(bgl.ARRAY_BUFFER, quad);
    bgl.enableVertexAttribArray(skyLoc.a);
    bgl.vertexAttribPointer(skyLoc.a, 2, bgl.FLOAT, false, 0, 0);
    bgl.uniform2f(skyLoc.uRes, bg.width, bg.height);
    bgl.uniform2f(skyLoc.uCam, cx, cy);
    bgl.uniform1f(skyLoc.uScale, view.scale * bgK);
    bgl.uniform1f(skyLoc.uShift, view.shift);
    bgl.uniform1f(skyLoc.uT, t);
    bgl.drawArrays(bgl.TRIANGLES, 0, 3);
  }

  function upload(name, data) { gl.bindBuffer(gl.ARRAY_BUFFER, B[name]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data); }

  /* freeze wherever the particles are now, so a quick second click doesn't jump */
  function snapshot(t) {
    var A = SHAPES[from], Z = SHAPES[to], outP = new Float32Array(N * 3), outN = new Float32Array(N * 3);
    var ca = Math.cos(yawA), sa = Math.sin(yawA), cb = Math.cos(yawB), sb = Math.sin(yawB);
    for (var i = 0; i < N; i++) {
      var m = Math.min(1, Math.max(0, mixT * 1.65 - seeds[i * 4] * .65)); m = m * m * (3 - 2 * m);
      var j = i * 3;
      [[cur.p, Z.p, outP], [cur.n, Z.n, outN]].forEach(function (set) {
        var a = set[0], b = set[1], o = set[2];
        var ax = ca * a[j] + sa * a[j + 2], az = -sa * a[j] + ca * a[j + 2];
        var bx = cb * b[j] + sb * b[j + 2], bz = -sb * b[j] + cb * b[j + 2];
        o[j] = ax + (bx - ax) * m; o[j + 1] = a[j + 1] + (b[j + 1] - a[j + 1]) * m; o[j + 2] = az + (bz - az) * m;
      });
    }
    return { p: outP, n: outN };
  }

  function morph(name) {
    if (name === to) return;
    var now = performance.now() / 1000;
    cur = snapshot(now);
    from = to; to = name; yawA = 0;
    window.Court.show(name === 'agents');
    upload('aA', cur.p); upload('aNA', cur.n);
    upload('aB', SHAPES[name].p); upload('aNB', SHAPES[name].n);
    mixT = reduced ? 1 : 0; mixStart = now; born = now;
    if (reduced) draw(now * 1000);
  }

  function draw(ms) {
    var t = ms / 1000;
    if (mixT < 1) mixT = Math.min(1, (t - mixStart) / 2.1);
    var ease = 1 - Math.exp(-Math.min(.1, Math.max(0, t - lastDraw)) * 3.2); lastDraw = t;
    ptr[0] += (ptrT[0] - ptr[0]) * ease; ptr[1] += (ptrT[1] - ptr[1]) * ease;
    /* the camera steps opposite to the cursor */
    var cx = reduced ? 0 : -ptr[0] * .48, cy = reduced ? 0 : -ptr[1] * .19;
    drawSky(cx, cy, reduced ? 0 : t);
    for (var k = 0; k < TRAIL; k++) ages[k] = Math.min(99, t - trailBorn[k]);
    dim += (dimT - dim) * (reduced ? 1 : .06);
    var m = MOTION[to];
    yawB = reduced ? 0 : (m.spin ? (t - born) * m.spin + .35 : Math.sin((t - born) * .23) * m.sway);

    /* the courtroom moves, so its particles are rewritten every frame it is on screen */
    if (to === 'agents') { window.Court.tick(t, SHAPES.agents); upload('aB', SHAPES.agents.p); upload('aNB', SHAPES.agents.n); }

    gl.viewport(0, 0, view.w, view.h);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(ptProg);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    [['aA', 3], ['aNA', 3], ['aB', 3], ['aNB', 3], ['aS', 4]].forEach(function (a) {
      gl.bindBuffer(gl.ARRAY_BUFFER, B[a[0]]);
      gl.enableVertexAttribArray(loc[a[0]]);
      gl.vertexAttribPointer(loc[a[0]], a[1], gl.FLOAT, false, 0, 0);
    });
    gl.uniform1f(uni.uMix, mixT); gl.uniform1f(uni.uTime, reduced ? 0 : t);
    gl.uniform1f(uni.uYawA, yawA); gl.uniform1f(uni.uYawB, yawB);
    gl.uniform1f(uni.uScale, view.scale); gl.uniform1f(uni.uShift, view.shift);
    gl.uniform2f(uni.uRes, view.w, view.h); gl.uniform2f(uni.uCam, cx, cy);
    gl.uniform4fv(uni['uTrail[0]'], trail); gl.uniform1fv(uni['uAge[0]'], ages);
    gl.uniform1f(uni.uLift, 0); gl.uniform1f(uni.uMotion, reduced ? 0 : 1);
    gl.uniform1f(uni.uAlpha, dim);
    var px = view.scale / 820;
    gl.uniform1f(uni.uPx, px * 2.0); gl.uniform1f(uni.uGain, small ? .85 : .68);
    gl.uniform1f(uni.uMirror, 1); gl.drawArrays(gl.POINTS, 0, N);
    gl.uniform1f(uni.uMirror, 0); gl.drawArrays(gl.POINTS, 0, N);
    /* a second, wide and faint pass for the glow */
    gl.uniform1f(uni.uPx, px * 11.0); gl.uniform1f(uni.uGain, .007);
    gl.drawArrays(gl.POINTS, 0, Math.floor(N / 5));
  }

  var running = false;
  function loop(ms) { if (!running) return; draw(ms); requestAnimationFrame(loop); }
  function start() { if (reduced) { draw(0); return; } if (running) return; running = true; requestAnimationFrame(loop); }

  var timer;
  addEventListener('resize', function () { clearTimeout(timer); timer = setTimeout(function () { layout(); draw(performance.now()); }, 180); });
  /* pointer position and speed in the shader's screen units */
  function stir(clientX, clientY, t) {
    var x = (clientX - innerWidth / 2) * view.dpr / view.scale;
    var y = (innerHeight / 2 - clientY) * view.dpr / view.scale;
    if (!mark || t - mark.t > .2) { mark = { x: x, y: y, t: t }; return; }
    var dx = x - mark.x, dy = y - mark.y;
    if (Math.hypot(dx, dy) < .022) return;
    var dt = Math.max(.016, t - mark.t), vx = dx / dt, vy = dy / dt;
    var cap = Math.min(1, 2.6 / Math.hypot(vx, vy));
    trail.set([x, y, vx * cap, vy * cap], head * 4);
    trailBorn[head] = t;
    head = (head + 1) % TRAIL;
    mark = { x: x, y: y, t: t };
  }
  addEventListener('pointermove', function (e) {
    ptrT[0] = e.clientX / innerWidth - .5; ptrT[1] = .5 - e.clientY / innerHeight;
    if (!reduced) stir(e.clientX, e.clientY, performance.now() / 1000);
  }, { passive: true });
  addEventListener('pointerdown', function () { mark = null; }, { passive: true });
  document.addEventListener('visibilitychange', function () { if (document.hidden) running = false; else start(); });
  fx.addEventListener('webglcontextlost', function () { running = false; document.body.classList.add('no-gl'); });

  layout();
  start();

  return {
    morph: morph,
    dim: function (v) { dimT = v; if (reduced) draw(performance.now()); },
    /* for testing in a hidden tab, where animation frames don't fire */
    frame: function (ms) { draw(ms === undefined ? performance.now() : ms); },
    settle: function () { mixT = 1; dim = dimT; draw(performance.now()); },
    yaw: yawFor
  };
})();
