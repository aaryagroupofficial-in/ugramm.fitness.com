/* =====================================================================
   UGRAMM FITNESS — scene.js
   Fixed full-screen WebGL background (Three.js):
   • the Ugramm logo as a depth-layered 3D object that floats, sways,
     reacts to the mouse / scroll and travels from section to section
   • orbiting energy rings, ember particles and a 3D barbell
   Each <section data-scene="lx,ly,ry,lscale,lopacity,bx,by,bscale"> tells
   the scene where to put the logo (x/y = -1..1 of the screen, ry = radians,
   scale = fraction of screen width) and the barbell, while that section
   is on screen. Edit those numbers in index.html to re-choreograph.
   ===================================================================== */
(function () {
  'use strict';
  var root = document.documentElement;
  var canvas = document.getElementById('bg');
  function fail() { root.classList.add('no-webgl'); window.dispatchEvent(new Event('scene-ready')); }
  if (!canvas || !window.THREE) { fail(); return; }
  var T = window.THREE;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = window.innerWidth, H = window.innerHeight;
  var mobile = W < 768;

  var renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas: canvas, antialias: !mobile, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { fail(); return; }
  if (!renderer.getContext()) { fail(); return; }
  renderer.setClearColor(0x000000, 0);
  var dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(W, H, false);

  var scene = new T.Scene();
  var camera = new T.PerspectiveCamera(45, W / H, 0.1, 100);
  camera.position.set(0, 0, 9);

  /* ---------- lights (for the barbell) ---------- */
  scene.add(new T.AmbientLight(0xffffff, 0.9));
  var key = new T.DirectionalLight(0xffffff, 2.6); key.position.set(3, 4, 6); scene.add(key);
  var rim = new T.PointLight(0xff2a2a, 90, 0, 2); rim.position.set(-5, -2, 4); scene.add(rim);
  var rim2 = new T.PointLight(0xff7a45, 40, 0, 2); rim2.position.set(5, 3, 3); scene.add(rim2);

  /* ---------- LOGO (depth layered) ---------- */
  var logoG = new T.Group(); scene.add(logoG);
  var layers = [];
  var logoAspect = 1.486;
  var LAYERS = mobile ? 5 : 8;

  var loader = new T.TextureLoader();
  var tex = loader.load('assets/img/logo-bg.png', function (t) {
    logoAspect = t.image.width / t.image.height;
    layers.forEach(function (m) { m.scale.y = 1 / logoAspect; });
    ringHolder.position.y = 0.1 / logoAspect * 1.0;
    window.__sceneReady = true;
    window.dispatchEvent(new Event('scene-ready'));
  }, undefined, function () { fail(); });
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  var plane = new T.PlaneGeometry(1, 1);
  for (var i = 0; i < LAYERS; i++) {
    var front = i === 0;
    var mat = new T.MeshBasicMaterial({
      map: tex, transparent: true, depthWrite: false,
      color: front ? 0xffffff : 0xff2323,
      opacity: front ? 1 : 0.5 * (1 - i / LAYERS),
      blending: front ? T.NormalBlending : T.AdditiveBlending
    });
    var m = new T.Mesh(plane, mat);
    m.position.z = -i * 0.045;
    m.scale.y = 1 / logoAspect;
    m.renderOrder = LAYERS - i;
    logoG.add(m); layers.push(m);
  }

  /* orbiting energy rings */
  var ringHolder = new T.Group(); logoG.add(ringHolder);
  function ring(r, tube, col, op) {
    var mesh = new T.Mesh(new T.TorusGeometry(r, tube, 8, 160),
      new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false }));
    ringHolder.add(mesh); return mesh;
  }
  var r1 = ring(0.3, 0.004, 0xff3030, 0.5);
  var r2 = ring(0.4, 0.003, 0xff8a4a, 0.3);
  var r3 = ring(0.5, 0.0025, 0xffffff, 0.12);
  ringHolder.position.set(0, 0.1 / logoAspect, -0.1);

  /* ---------- BARBELL ---------- */
  var barG = new T.Group(); scene.add(barG);
  (function buildBar() {
    var steel = new T.MeshStandardMaterial({ color: 0xc3c9d3, metalness: 0.85, roughness: 0.28 });
    var dark = new T.MeshStandardMaterial({ color: 0x1a1a20, metalness: 0.55, roughness: 0.42 });
    var red = new T.MeshStandardMaterial({ color: 0xff2328, metalness: 0.35, roughness: 0.4, emissive: 0x4a0003 });
    var bar = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 8.4, 24), steel); bar.rotation.z = Math.PI / 2; barG.add(bar);
    var knurl = new T.Mesh(new T.CylinderGeometry(0.082, 0.082, 1.8, 24), dark); knurl.rotation.z = Math.PI / 2; barG.add(knurl);
    var specs = [[1.3, 0.22, dark], [1.18, 0.17, steel], [1.0, 0.17, dark], [0.8, 0.14, dark], [0.6, 0.12, red]];
    [-1, 1].forEach(function (s) {
      var x = 1.15;
      var col = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.14, 24), steel); col.rotation.z = Math.PI / 2; col.position.x = s * 0.98; barG.add(col);
      specs.forEach(function (p, k) {
        var r = p[0], th = p[1];
        var plate = new T.Mesh(new T.CylinderGeometry(r, r, th, 56), p[2]); plate.rotation.z = Math.PI / 2; plate.position.x = s * (x + th / 2); barG.add(plate);
        var edge = new T.Mesh(new T.TorusGeometry(r - 0.02, 0.014, 8, 72), red); edge.rotation.y = Math.PI / 2; edge.position.x = s * (x + th); barG.add(edge);
        x += th + 0.015;
      });
      var cap = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.16, 24), steel); cap.rotation.z = Math.PI / 2; cap.position.x = s * (x + 0.08); barG.add(cap);
    });
  })();
  barG.rotation.z = 0.32;

  /* ---------- EMBERS ---------- */
  var COUNT = mobile ? 70 : 170;
  var pos = new Float32Array(COUNT * 3), spd = new Float32Array(COUNT), ph = new Float32Array(COUNT);
  var visW = 13, visH = 7.4;
  function seedParticle(i, anywhere) {
    pos[i * 3] = (Math.random() - 0.5) * visW * 1.3;
    pos[i * 3 + 1] = anywhere ? (Math.random() - 0.5) * visH * 1.4 : -visH * 0.75;
    pos[i * 3 + 2] = -4 + Math.random() * 7;
    spd[i] = 0.12 + Math.random() * 0.4; ph[i] = Math.random() * 6.28;
  }
  for (var p = 0; p < COUNT; p++) seedParticle(p, true);
  var pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3));
  var sc = document.createElement('canvas'); sc.width = sc.height = 64;
  var sx = sc.getContext('2d'), gr = sx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,120,90,.9)'); gr.addColorStop(1, 'rgba(255,30,30,0)');
  sx.fillStyle = gr; sx.fillRect(0, 0, 64, 64);
  var points = new T.Points(pg, new T.PointsMaterial({ size: 0.11, map: new T.CanvasTexture(sc), color: 0xff4a3a, transparent: true, opacity: 0.85, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: true }));
  points.frustumCulled = false; scene.add(points);

  /* ---------- scroll choreography ---------- */
  var secs = [];
  function parse(el) { return el.getAttribute('data-scene').split(',').map(parseFloat); }
  function measure() {
    var sy = window.pageYOffset;
    secs = [].slice.call(document.querySelectorAll('[data-scene]')).map(function (el) {
      var r = el.getBoundingClientRect();
      return { c: r.top + sy + r.height / 2, v: parse(el) };
    });
  }
  var cur = null;
  function target(py) {
    if (!secs.length) return [0, 0, 0, 0.6, 1, 0, 0, 0];
    if (py <= secs[0].c) return secs[0].v;
    var last = secs.length - 1;
    if (py >= secs[last].c) return secs[last].v;
    var i = 0; while (i < last && secs[i + 1].c <= py) i++;
    var a = secs[i], b = secs[i + 1];
    var t = (py - a.c) / (b.c - a.c); t = t * t * (3 - 2 * t);
    var out = [];
    for (var k = 0; k < 8; k++) out.push(a.v[k] + (b.v[k] - a.v[k]) * t);
    return out;
  }

  /* ---------- input ---------- */
  var mx = 0, my = 0, tmx = 0, tmy = 0, lastY = window.pageYOffset, vel = 0, kick = 0;
  window.addEventListener('pointermove', function (e) {
    tmx = (e.clientX / window.innerWidth - 0.5) * 2; tmy = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });
  window.addEventListener('deviceorientation', function (e) {
    if (e.gamma == null) return; tmx = Math.max(-1, Math.min(1, e.gamma / 30)); tmy = Math.max(-1, Math.min(1, (e.beta - 40) / 30));
  }, { passive: true });

  function resize() {
    var nw = window.innerWidth, nh = window.innerHeight;
    if (nw === W && Math.abs(nh - H) < 160) return; // ignore mobile URL-bar jitter
    W = nw; H = nh; mobile = W < 768;
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    visH = 2 * camera.position.z * Math.tan(camera.fov * Math.PI / 360); visW = visH * camera.aspect;
    measure();
  }
  window.addEventListener('resize', resize);
  window.addEventListener('load', function () { setTimeout(measure, 300); });
  if (window.ResizeObserver) new ResizeObserver(function () { measure(); }).observe(document.body);
  visH = 2 * camera.position.z * Math.tan(camera.fov * Math.PI / 360); visW = visH * camera.aspect;
  measure();

  window.UgrammScene = { kick: function () { kick = 1; }, remeasure: measure };

  /* ---------- loop ---------- */
  var clock = new T.Clock(), t = 0, frames = 0, acc = 0, degraded = false;
  function frame() {
    requestAnimationFrame(frame);
    var dt = Math.min(clock.getDelta(), 0.1);
    if (!reduce) t += dt;

    // adaptive quality: drop pixel-ratio / particles if the device struggles
    if (!degraded && ++frames > 20 && frames <= 110) {
      acc += dt;
      if (frames === 110 && acc / 90 > 0.034) { degraded = true; renderer.setPixelRatio(1); renderer.setSize(W, H, false); pg.setDrawRange(0, Math.floor(COUNT * 0.4)); }
    }

    var sy = window.pageYOffset;
    vel += ((sy - lastY) - vel) * 0.12; lastY = sy;
    kick *= Math.pow(0.02, dt);

    var tg = target(sy + H * 0.5);
    if (!cur) cur = tg.slice();
    var k = 1 - Math.exp(-dt * 4.2);
    for (var i = 0; i < 8; i++) cur[i] += (tg[i] - cur[i]) * k;
    mx += (tmx - mx) * (1 - Math.exp(-dt * 3)); my += (tmy - my) * (1 - Math.exp(-dt * 3));

    var portrait = camera.aspect < 0.95;
    var lx = cur[0], ly = cur[1], lry = cur[2], ls = cur[3], lo = cur[4];
    var bx = cur[5], by = cur[6], bs = cur[7];
    if (portrait) { lx *= 0.12; ly = ly * 0.5 + (cur[7] > 0.5 ? 0.42 : 0.02); ls = Math.min(ls * 1.75, 1.02); lo *= 0.4; bx *= 0.45; by = by * 0.9 - 0.1; }

    // ----- logo -----
    var wW = ls * visW;
    logoG.scale.set(wW, wW, wW);
    logoG.position.x = lx * visW / 2 + mx * 0.25;
    logoG.position.y = ly * visH / 2 - my * 0.15 + Math.sin(t * 0.9) * 0.14 * (wW / 7);
    logoG.position.z = kick * 0.8;
    logoG.rotation.y = lry + Math.sin(t * 0.55) * 0.34 + mx * 0.34 + vel * 0.0035;
    logoG.rotation.x = Math.sin(t * 0.42) * 0.05 - my * 0.14;
    logoG.rotation.z = Math.sin(t * 0.3) * 0.018;
    var kk = 1 + kick * 0.06; logoG.scale.multiplyScalar(kk);
    for (var j = 0; j < layers.length; j++) {
      layers[j].material.opacity = (j === 0 ? 1 : 0.5 * (1 - j / LAYERS) * (0.7 + 0.3 * Math.sin(t * 1.4 + j))) * lo;
      layers[j].position.z = -j * (0.045 + Math.abs(Math.sin(t * 0.5)) * 0.03 + kick * 0.05);
    }
    r1.rotation.set(1.15 + Math.sin(t * 0.6) * 0.25, t * 0.5, 0);
    r2.rotation.set(1.35, -t * 0.34, t * 0.2);
    r3.rotation.set(0.9 + Math.cos(t * 0.4) * 0.3, t * 0.2, -t * 0.15);
    r1.material.opacity = 0.5 * lo; r2.material.opacity = 0.3 * lo; r3.material.opacity = 0.12 * lo;

    // ----- barbell -----
    var bsc = bs * visW * 0.3 / 9.5 * (portrait ? 1.9 : 1);
    barG.visible = bsc > 0.002;
    if (barG.visible) {
      barG.scale.setScalar(bsc);
      barG.position.set(bx * visW / 2 + mx * 0.4, by * visH / 2 + Math.sin(t * 0.8 + 1) * 0.15, 0.5);
      barG.rotation.y = t * 0.55 + vel * 0.01;
      barG.rotation.x = Math.sin(t * 0.5) * 0.22 + 0.12;
    }
    rim.position.x = -5 + mx * 3; rim.position.y = -2 - my * 2;

    // ----- embers -----
    var up = (1 + Math.min(Math.abs(vel) * 0.08, 3));
    if (!reduce) {
      for (var q = 0; q < COUNT; q++) {
        pos[q * 3 + 1] += spd[q] * dt * up * (vel < 0 ? -1 : 1);
        pos[q * 3] += Math.sin(t * 0.6 + ph[q]) * dt * 0.12;
        if (pos[q * 3 + 1] > visH * 0.72) { seedParticle(q, false); }
        else if (pos[q * 3 + 1] < -visH * 0.8) { seedParticle(q, false); pos[q * 3 + 1] = visH * 0.7; }
      }
      pg.attributes.position.needsUpdate = true;
    }
    points.material.opacity = 0.55 + 0.3 * Math.sin(t * 0.8);

    renderer.render(scene, camera);
  }
  frame();
})();
