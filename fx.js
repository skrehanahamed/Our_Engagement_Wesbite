(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var isCoarse = window.matchMedia('(pointer: coarse)').matches;

  /* Split names into letters for the staggered reveal */
  Array.prototype.forEach.call(document.querySelectorAll('.hero .name > span'), function (sp) {
    var txt = sp.textContent; sp.textContent = ''; sp.setAttribute('aria-label', txt);
    // Split by grapheme so Bengali vowel signs / conjuncts stay attached to their base letter
    // (Bengali is animated as a whole word: splitting it can detach combining signs)
    var chars = !/[ঀ-৿]/.test(txt) && window.Intl && Intl.Segmenter
      ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(txt), function (s) { return s.segment; })
      : [txt];
    chars.forEach(function (c, i) {
      var s = document.createElement('span'); s.className = 'ch'; s.style.setProperty('--i', i); s.textContent = c; s.setAttribute('aria-hidden', 'true'); sp.appendChild(s);
    });
  });

  /* Scroll progress + hero parallax (rAF-throttled, no layout thrashing) */
  var bar = document.getElementById('progress');
  var orn = document.querySelector('.hero-inner');
  var maxScroll = 0, scrollTicking = false;
  function updateMaxScroll() {
    maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);
  }
  updateMaxScroll();
  addEventListener('resize', updateMaxScroll, { passive: true });
  function applyScroll() {
    scrollTicking = false;
    var y = scrollY;
    bar.style.transform = 'scaleX(' + (maxScroll > 0 ? y / maxScroll : 0) + ')';
    if (!reduce && !isCoarse && innerWidth > 768 && y < innerHeight) {
      orn.style.transform = 'translateY(' + (y * 0.25) + 'px)';
      orn.style.opacity = 1 - y / (innerHeight * 0.9);
    }
  }
  function onScroll() {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(applyScroll);
    }
  }
  addEventListener('scroll', onScroll, { passive: true }); applyScroll();

  /* Flip animation on changing countdown digits */
  ['cd-d', 'cd-h', 'cd-m', 'cd-s'].forEach(function (id) {
    var el = document.getElementById(id), last = el.textContent;
    new MutationObserver(function () {
      if (el.textContent !== last) { last = el.textContent; el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip'); }
    }).observe(el, { childList: true, characterData: true, subtree: true });
  });

  /* 3D tilt on cards */
  if (!reduce && matchMedia('(hover:hover)').matches) {
    Array.prototype.forEach.call(document.querySelectorAll('.card'), function (c) {
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.classList.add('tilting');
        c.style.transform = 'perspective(700px) rotateY(' + x * 14 + 'deg) rotateX(' + -y * 14 + 'deg) translateY(-6px)';
      });
      c.addEventListener('mouseleave', function () { c.classList.remove('tilting'); c.style.transform = ''; });
    });
  }

  /* Particle layer: gold sparkles + drifting petals */
  if (!reduce) {
    var cv = document.getElementById('fx'), ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1;
    var isMobileFx = function () { return innerWidth < 700 || isCoarse; };
    function size() {
      W = innerWidth; H = innerHeight;
      dpr = isMobileFx() ? 1 : Math.min(devicePixelRatio || 1, 2);
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size(); addEventListener('resize', size, { passive: true });
    var N = isMobileFx() ? 14 : 55, ps = [];
    function mk(top) {
      var petal = Math.random() < .35;
      return { x: Math.random() * W, y: top ? -20 : Math.random() * H, r: petal ? 5 + Math.random() * 5 : 1 + Math.random() * 2.2,
        vy: .25 + Math.random() * .7, vx: (Math.random() - .5) * .4, a: Math.random() * 6.28, va: (Math.random() - .5) * .03,
        ph: Math.random() * 6.28, petal: petal, tw: Math.random() * 6.28 };
    }
    for (var i = 0; i < N; i++) ps.push(mk(false));
    var mx = -999, my = -999;
    if (!isCoarse) {
      addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
    }
    var t = 0, rafId = 0;
    function frame() {
      rafId = 0;
      if (document.hidden || document.body.classList.contains('locked')) return;
      t += .016; ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < ps.length; i++) {
        var p = ps[i];
        p.y += p.vy; p.x += p.vx + Math.sin(t + p.ph) * .35; p.a += p.va;
        if (!isCoarse) {
          var dx = p.x - mx, dy = p.y - my, d = dx * dx + dy * dy;
          if (d < 7000) { p.x += dx * .02; p.y += dy * .02; }
        }
        if (p.y > H + 20 || p.x < -30 || p.x > W + 30) ps[i] = mk(true);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
        if (p.petal) {
          ctx.globalAlpha = .55; ctx.fillStyle = i % 2 ? '#f3c9c4' : '#e8d3a2';
          ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * .55, 0, 0, 6.28); ctx.fill();
        } else {
          var tw = .4 + .6 * Math.abs(Math.sin(t * 2 + p.tw));
          ctx.globalAlpha = tw * .25; ctx.fillStyle = '#e8c36a';
          ctx.beginPath(); ctx.arc(0, 0, p.r * 2.4, 0, 6.28); ctx.fill();
          ctx.globalAlpha = tw; ctx.fillStyle = '#ffe6a0';
          ctx.beginPath(); ctx.moveTo(0, -p.r * 2); ctx.lineTo(p.r * .5, 0); ctx.lineTo(0, p.r * 2); ctx.lineTo(-p.r * .5, 0); ctx.closePath(); ctx.fill();
          ctx.rotate(1.57); ctx.beginPath(); ctx.moveTo(0, -p.r * 2); ctx.lineTo(p.r * .5, 0); ctx.lineTo(0, p.r * 2); ctx.lineTo(-p.r * .5, 0); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }
      rafId = requestAnimationFrame(frame);
    }
    function startFx() { if (!rafId && !document.hidden && !document.body.classList.contains('locked')) rafId = requestAnimationFrame(frame); }
    document.addEventListener('visibilitychange', startFx);
    new MutationObserver(startFx).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    startFx();
  }
})();

/* Hanging flower garlands: jasmine (white), marigold (gold) and rose (red) strands along the top */
(function () {
  var host = document.getElementById('garlands'); if (!host) return;
  var NS = 'http://www.w3.org/2000/svg';
  function strand(w, y0, sag, count, seed) {
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 ' + w + ' 230'); svg.setAttribute('preserveAspectRatio', 'none');
    var d = 'M0 ' + y0 + ' Q ' + (w / 2) + ' ' + (y0 + sag * 2) + ' ' + w + ' ' + y0;
    var p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#2c6b4f'); p.setAttribute('stroke-width', '2'); svg.appendChild(p);
    var colors = [['#ffffff', '#ffe08a'], ['#ffb62e', '#c2410c'], ['#d6203a', '#ffd27a'], ['#ffffff', '#ffe08a']];
    for (var i = 0; i <= count; i++) {
      var t = i / count, x = (1 - t) * (1 - t) * 0 + 2 * (1 - t) * t * (w / 2) + t * t * w;
      var y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
      var c = colors[(i + seed) % colors.length], g = document.createElementNS(NS, 'g'); g.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
      for (var k = 0; k < 6; k++) { var pe = document.createElementNS(NS, 'ellipse'); pe.setAttribute('cx', 0); pe.setAttribute('cy', -7); pe.setAttribute('rx', 3.6); pe.setAttribute('ry', 7); pe.setAttribute('fill', c[0]); pe.setAttribute('stroke', 'rgba(0,0,0,.12)'); pe.setAttribute('stroke-width', '.5'); pe.setAttribute('transform', 'rotate(' + k * 60 + ')'); g.appendChild(pe); }
      var ce = document.createElementNS(NS, 'circle'); ce.setAttribute('r', 3.4); ce.setAttribute('fill', c[1]); g.appendChild(ce);
      svg.appendChild(g);
      // hanging tassels of petals every few flowers
      if (i % 3 === 1) { var L = 30 + ((i * 37 + seed * 11) % 60);
        var ln = document.createElementNS(NS, 'line'); ln.setAttribute('x1', x); ln.setAttribute('y1', y); ln.setAttribute('x2', x); ln.setAttribute('y2', y + L); ln.setAttribute('stroke', '#c9a45c'); ln.setAttribute('stroke-width', '1'); svg.appendChild(ln);
        for (var j = 1; j <= L / 12; j++) { var b = document.createElementNS(NS, 'circle'); b.setAttribute('cx', x); b.setAttribute('cy', y + j * 12); b.setAttribute('r', j % 2 ? 4 : 3); b.setAttribute('fill', colors[(j + i) % colors.length][0]); svg.appendChild(b); } }
    }
    return svg;
  }
  var w = 1000, mobile = innerWidth < 700;
  host.appendChild(strand(w, 6, 34, mobile ? 14 : 26, 0));
  host.appendChild(strand(w, 2, 60, mobile ? 12 : 22, 2));
})();
