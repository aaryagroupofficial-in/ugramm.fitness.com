/* =====================================================================
   UGRAMM FITNESS — main.js
   UI motion & interactions (no dependencies)
   ===================================================================== */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var WA = '919743805056';
  function kick() { if (window.UgrammScene) window.UgrammScene.kick(); }
  function wa(text) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); }

  /* ---------- split headings into animated words ---------- */
  $$('.split').forEach(function (el) {
    var label = el.textContent.replace(/\s+/g, ' ').trim(), idx = 0;
    (function walk(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = d.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (tok) {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(d.createTextNode(' ')); return; }
            var w = d.createElement('span'), i = d.createElement('span');
            w.className = 'w'; w.setAttribute('aria-hidden', 'true'); i.className = 'wi';
            i.style.setProperty('--d', idx++); i.textContent = tok; w.appendChild(i); frag.appendChild(w);
          });
          n.replaceChild(frag, c);
        } else if (c.nodeType === 1) walk(c);
      });
    })(el);
    el.setAttribute('aria-label', label);
  });

  /* plan cards also get the 3D reveal */
  $$('.plan').forEach(function (p, i) { p.setAttribute('data-reveal', ''); p.style.setProperty('--i', i % 5); });

  /* ---------- marquee: duplicate for seamless loop ---------- */
  $$('.mq-track').forEach(function (t) { t.innerHTML += t.innerHTML; });

  /* ---------- preloader ---------- */
  var pre = $('#preloader'), hidden = false;
  function reveal() {
    if (hidden) return; hidden = true;
    if (pre) { pre.classList.add('done'); setTimeout(function () { pre.remove(); }, 1300); }
    root.classList.add('ready');
    startObservers();
  }
  var minWait = new Promise(function (r) { setTimeout(r, 1000); });
  var sceneWait = new Promise(function (r) {
    if (window.__sceneReady || root.classList.contains('no-webgl')) r();
    else { window.addEventListener('scene-ready', r, { once: true }); setTimeout(r, 3500); }
  });
  var fontWait = d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve();
  Promise.all([minWait, sceneWait, fontWait]).then(reveal);
  setTimeout(reveal, 5000);

  /* ---------- observers (reveal, counters, nav highlight) ---------- */
  function startObservers() {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('[data-reveal],.split').forEach(function (el) { io.observe(el); });

    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach(function (el) { co.observe(el); });

    var links = $$('#menu a[href^="#"]:not(.btn)');
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) { links.forEach(function (l) { l.classList.remove('active'); }); map[e.target.id].classList.add('active'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = d.getElementById(id); if (s) so.observe(s); });
  }
  function count(el) {
    var to = parseFloat(el.getAttribute('data-count')), dur = 1700, t0 = performance.now();
    if (reduce) { el.textContent = to.toLocaleString('en-IN'); return; }
    (function tick(now) {
      var p = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(2, -10 * p);
      el.textContent = Math.round(to * e).toLocaleString('en-IN');
      if (p < 1) requestAnimationFrame(tick); else el.textContent = to.toLocaleString('en-IN');
    })(t0);
  }

  /* ---------- nav / scroll progress / cursor glow ---------- */
  var nav = $('#nav'), burger = $('#burger'), bar = $('.progress i'), glow = $('.cursor-glow');
  var lastY = 0, ticking = false;
  function onScroll() {
    var y = window.pageYOffset, max = root.scrollHeight - innerHeight;
    nav.classList.toggle('scrolled', y > 40);
    if (!nav.classList.contains('open')) nav.classList.toggle('hide', y > lastY && y > 400);
    lastY = y;
    bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  function closeMenu() { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); d.body.style.overflow = ''; }
  burger.addEventListener('click', function () {
    var o = !nav.classList.contains('open');
    nav.classList.toggle('open', o); nav.classList.remove('hide');
    burger.setAttribute('aria-expanded', o); d.body.style.overflow = o ? 'hidden' : '';
  });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', closeMenu); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  if (fine) {
    var gx = 0, gy = 0, cx = 0, cy = 0;
    addEventListener('pointermove', function (e) { gx = e.clientX; gy = e.clientY; glow.classList.add('on'); }, { passive: true });
    (function loop() { cx += (gx - cx) * 0.12; cy += (gy - cy) * 0.12; glow.style.transform = 'translate(' + cx + 'px,' + cy + 'px)'; requestAnimationFrame(loop); })();
  }

  /* ---------- 3D tilt + magnetic buttons ---------- */
  if (fine && !reduce) {
    $$('[data-tilt]').forEach(function (el) {
      var big = el.classList.contains('gauge-card') || el.classList.contains('about-collage') || el.tagName === 'FIGURE';
      var MAX = big ? 6 : 9;
      el.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--ry', ((x - 0.5) * 2 * MAX).toFixed(2) + 'deg');
        el.style.setProperty('--rx', ((0.5 - y) * 2 * MAX).toFixed(2) + 'deg');
        el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        el.classList.add('tilting');
      });
      el.addEventListener('pointerleave', function () {
        el.classList.remove('tilting'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
      });
    });
    $$('[data-magnetic]').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + 'px');
        b.style.setProperty('--by', ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', function () { b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px'); });
    });
    var hero = $('.hero'), hc = $('.hero-copy');
    if (hero && hc) hero.addEventListener('pointermove', function (e) {
      hc.style.transform = 'perspective(1200px) rotateY(' + ((e.clientX / innerWidth - 0.5) * 3).toFixed(2) + 'deg) rotateX(' + ((e.clientY / innerHeight - 0.5) * -2.2).toFixed(2) + 'deg)';
    });
  }

  /* ---------- trainers: flip on tap (touch) ---------- */
  var touchOnly = matchMedia('(hover:none)').matches;
  $$('.trainer').forEach(function (t) {
    function toggle() {
      var on = !t.classList.contains('flipped');
      $$('.trainer.flipped').forEach(function (o) { o.classList.remove('flipped'); });
      t.classList.toggle('flipped', on);
    }
    t.addEventListener('click', function (e) { if (e.target.closest('a')) return; if (touchOnly) toggle(); });
    t.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  });

  /* ---------- 3D photo ring ---------- */
  var ring = $('#ring'), stage = $('.ring-stage');
  if (ring && stage) {
    var items = $$('.ri', ring), n = items.length, step = 360 / n, capEl = $('#ringCap');
    var rot = 0, target = null, dragging = false, sx = 0, sr = 0, moved = 0, auto = true, inView = true, pauseT;
    stage.tabIndex = 0; stage.setAttribute('aria-roledescription', 'carousel');
    function paint() {
      ring.style.setProperty('--rot', rot.toFixed(2) + 'deg');
      var idx = ((Math.round(-rot / step) % n) + n) % n;
      if (capEl.dataset.i != idx) { capEl.dataset.i = idx; capEl.textContent = items[idx].getAttribute('data-cap'); }
    }
    function pause() { auto = false; clearTimeout(pauseT); pauseT = setTimeout(function () { auto = true; }, 4500); }
    function go(dir) { pause(); var base = target != null ? target : Math.round(rot / step) * step; target = base + dir * step; }
    new IntersectionObserver(function (es) { inView = es[0].isIntersecting; }, { threshold: 0.05 }).observe(stage);
    stage.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.ring-ui')) return;
      dragging = true; moved = 0; sx = e.clientX; sr = rot; target = null; stage.classList.add('drag'); pause();
      try { stage.setPointerCapture(e.pointerId); } catch (x) {}
    });
    stage.addEventListener('pointermove', function (e) {
      if (!dragging) return; var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); rot = sr + dx * 0.22; paint();
    });
    function endDrag(e) {
      if (!dragging) return; dragging = false; stage.classList.remove('drag');
      if (moved < 6) {
        var hit = d.elementFromPoint(e.clientX, e.clientY), fig = hit && hit.closest ? hit.closest('.ri') : null;
        if (fig) openBox(fig); return;
      }
      target = Math.round(rot / step) * step;
    }
    stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);
    $('#ringPrev').addEventListener('click', function () { go(1); });
    $('#ringNext').addEventListener('click', function () { go(-1); });
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') go(1); else if (e.key === 'ArrowRight') go(-1);
      else if (e.key === 'Enter') { var idx = ((Math.round(-rot / step) % n) + n) % n; openBox(items[idx]); }
    });
    (function loop() {
      if (inView && !dragging) {
        if (target != null) { rot += (target - rot) * 0.1; if (Math.abs(target - rot) < 0.05) { rot = target; target = null; } paint(); }
        else if (auto && !reduce) { rot -= 0.1; paint(); }
      }
      requestAnimationFrame(loop);
    })();
    paint();

    var box = $('#lightbox'), bImg = $('#lbImg'), bCap = $('#lbCap');
    function openBox(fig) {
      if (!box || !box.showModal) return;
      var im = $('img', fig); bImg.src = fig.getAttribute('data-full') || im.src; bImg.alt = im.alt; bCap.textContent = fig.getAttribute('data-cap'); box.showModal();
    }
    $('#lbClose').addEventListener('click', function () { box.close(); });
    box && box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
  }

  /* ---------- plans toggle ---------- */
  var tS = $('#tabSingle'), tC = $('#tabCouple'), pS = $('#plansSingle'), pC = $('#plansCouple'), thumb = $('.toggle .thumb');
  function thumbTo(btn) { thumb.style.width = btn.offsetWidth + 'px'; thumb.style.transform = 'translateX(' + (btn.offsetLeft - 6) + 'px)'; }
  function setTab(couple, silent) {
    tS.classList.toggle('on', !couple); tC.classList.toggle('on', couple);
    tS.setAttribute('aria-selected', !couple); tC.setAttribute('aria-selected', couple);
    pS.hidden = couple; pC.hidden = !couple;
    var g = couple ? pC : pS; g.classList.remove('swap'); void g.offsetWidth; g.classList.add('swap');
    $$('.plan', g).forEach(function (p) { p.classList.add('in'); });
    thumbTo(couple ? tC : tS); if (!silent) kick();
  }
  if (tS && tC) {
    tS.addEventListener('click', function () { setTab(false); });
    tC.addEventListener('click', function () { setTab(true); });
    thumbTo(tS); addEventListener('resize', function () { thumbTo(tC.classList.contains('on') ? tC : tS); });
    d.fonts && d.fonts.ready.then(function () { thumbTo(tC.classList.contains('on') ? tC : tS); });
  }
  $$('[data-join]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault(); kick();
      var plan = a.closest('.plan').getAttribute('data-plan');
      toast('Opening WhatsApp…'); window.open(wa('Hi Ugramm Fitness! I want to join the ' + plan + ' plan. Please share the next steps.'), '_blank', 'noopener');
    });
  });

  /* ---------- enquiry forms -> WhatsApp ---------- */
  $$('[data-wa-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (!f.reportValidity()) return;
      var v = function (n) { var el = f.elements[n]; return el ? el.value.trim() : ''; };
      var msg = 'Hi Ugramm Fitness! I\'m ' + v('name') + ' (' + v('phone') + '). I\'m interested in: ' + v('goal') + '.' + (v('msg') ? ' ' + v('msg') : '') + ' Please contact me.';
      kick(); toast('Opening WhatsApp…'); window.open(wa(msg), '_blank', 'noopener'); f.reset();
    });
  });
  var tt;
  function toast(t) {
    var el = $('.toast') || (function () { var x = d.createElement('div'); x.className = 'toast'; x.setAttribute('role', 'status'); d.body.appendChild(x); return x; })();
    el.textContent = t; el.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  /* ---------- BMI ---------- */
  var bf = $('#bmiForm');
  if (bf) bf.addEventListener('submit', function (e) {
    e.preventDefault();
    var h = parseFloat($('#bmiH').value) / 100, w = parseFloat($('#bmiW').value);
    if (!(h > 0.9 && w > 20)) { toast('Please enter a valid height and weight'); return; }
    var bmi = w / (h * h), cat, col;
    if (bmi < 18.5) { cat = 'Underweight — let’s build healthy mass'; col = '#4aa3ff'; }
    else if (bmi < 25) { cat = 'Healthy range — let’s level up your strength'; col = '#22c55e'; }
    else if (bmi < 30) { cat = 'Overweight — a great time to start'; col = '#facc15'; }
    else { cat = 'Obese range — we’ll guide you step by step'; col = '#ff3b3b'; }
    var ang = Math.max(0, Math.min(1, (bmi - 15) / 25)) * 180 - 90;
    $('#needle').style.transform = 'rotate(' + ang + 'deg)';
    var val = $('#bmiVal'), t0 = performance.now();
    (function tick(now) { var p = Math.min((now - t0) / 1200, 1); val.textContent = (bmi * (1 - Math.pow(1 - p, 3))).toFixed(1); if (p < 1) requestAnimationFrame(tick); })(t0);
    val.style.color = col; $('#bmiCat').textContent = cat;
    var cta = $('#bmiCta'); cta.textContent = 'Get my plan on WhatsApp'; cta.target = '_blank'; cta.rel = 'noopener';
    cta.href = wa('Hi Ugramm Fitness! My BMI is ' + bmi.toFixed(1) + ' (' + Math.round(h * 100) + ' cm, ' + w + ' kg). I\'d like a fitness plan.');
    kick();
  });

  /* ---------- FAQ: one open at a time (fallback for older browsers) ---------- */
  var fq = $$('#faqList details');
  fq.forEach(function (x) { x.addEventListener('toggle', function () { if (x.open) fq.forEach(function (o) { if (o !== x) o.open = false; }); }); });

  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
