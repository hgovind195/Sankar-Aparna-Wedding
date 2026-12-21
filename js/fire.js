/* Real-time Canvas 2D Sacred Agni Fire Simulation
 * Renders a living, flickering flame with additive screen blending,
 * incandescent core, saffron tongues, rising sparks, and soft Homa smoke.
 * Locked proportionally to the Homa Kundam inside wedding_couple_fire.png.
 */
(function () {
  var prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function FireEffect(canvas, opts) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.opts = opts || {};
    this.flames = [];
    this.sparks = [];
    this.smoke = [];
    this.time = Math.random() * 100;
    this.running = false;
    this.rafId = null;

    this.resize();
    this.seed();
  }

  FireEffect.prototype.resize = function () {
    var rect = this.canvas.getBoundingClientRect();
    var w = Math.max(80, Math.round(rect.width || 120));
    var h = Math.max(100, Math.round(rect.height || 160));
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.width = w;
    this.height = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  FireEffect.prototype.spawnFlame = function (randomProgress) {
    var w = this.width;
    var h = this.height;
    var spread = w * (this.opts.spread || 0.24);
    var isCore = Math.random() < 0.34;
    var life = (isCore ? 0.45 : 0.65) + Math.random() * 0.45;
    var age = randomProgress ? Math.random() * life : 0;

    return {
      x: w * 0.5 + (Math.random() - 0.5) * 2 * (isCore ? spread * 0.55 : spread),
      y: h * (this.opts.baseY || 0.88) + (Math.random() - 0.5) * 4,
      vx: (Math.random() - 0.5) * 14,
      vy: -(h * (isCore ? 0.58 : 0.78) + Math.random() * h * 0.35),
      radius: w * (isCore ? 0.14 : 0.17) * (0.78 + Math.random() * 0.48),
      life: life,
      age: age,
      isCore: isCore,
      phase: Math.random() * Math.PI * 2
    };
  };

  FireEffect.prototype.spawnSpark = function (randomProgress) {
    var w = this.width;
    var h = this.height;
    var life = 1.1 + Math.random() * 1.4;
    return {
      x: w * 0.5 + (Math.random() - 0.5) * w * 0.34,
      y: h * (this.opts.baseY || 0.84) - Math.random() * h * 0.28,
      vx: (Math.random() - 0.5) * 28,
      vy: -(h * 0.42 + Math.random() * h * 0.5),
      size: 1.2 + Math.random() * 2.1,
      life: life,
      age: randomProgress ? Math.random() * life : 0,
      phase: Math.random() * Math.PI * 2
    };
  };

  FireEffect.prototype.spawnSmoke = function (randomProgress) {
    var w = this.width;
    var h = this.height;
    var life = 1.8 + Math.random() * 1.4;
    return {
      x: w * 0.5 + (Math.random() - 0.5) * w * 0.22,
      y: h * 0.42 + Math.random() * h * 0.14,
      vx: (Math.random() - 0.5) * 12,
      vy: -(h * 0.18 + Math.random() * h * 0.14),
      radius: w * (0.1 + Math.random() * 0.08),
      life: life,
      age: randomProgress ? Math.random() * life : 0,
      phase: Math.random() * Math.PI * 2
    };
  };

  FireEffect.prototype.seed = function () {
    var flameCount = this.opts.flameCount || 46;
    var sparkCount = this.opts.sparkCount || 18;
    var smokeCount = this.opts.smokeCount || 8;
    var i;

    for (i = 0; i < flameCount; i++) this.flames.push(this.spawnFlame(true));
    for (i = 0; i < sparkCount; i++) this.sparks.push(this.spawnSpark(true));
    for (i = 0; i < smokeCount; i++) this.smoke.push(this.spawnSmoke(true));
  };

  FireEffect.prototype.drawFrame = function (dt) {
    var ctx = this.ctx;
    var w = this.width;
    var h = this.height;
    var baseY = h * (this.opts.baseY || 0.88);
    var t = (this.time += dt);

    ctx.clearRect(0, 0, w, h);

    // 1. Subtle warm rising Homa smoke (normal alpha blend)
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    for (var s = 0; s < this.smoke.length; s++) {
      var sm = this.smoke[s];
      sm.age += dt;
      if (sm.age >= sm.life) {
        this.smoke[s] = this.spawnSmoke(false);
        sm = this.smoke[s];
      }
      var sp = sm.age / sm.life;
      sm.x += (sm.vx + Math.sin(t * 2.1 + sm.phase) * 10) * dt;
      sm.y += sm.vy * dt;
      var sRad = sm.radius * (0.9 + sp * 1.4);
      var sAlpha = Math.sin(sp * Math.PI) * 0.08;
      var sGrad = ctx.createRadialGradient(sm.x, sm.y, 0, sm.x, sm.y, sRad);
      sGrad.addColorStop(0, 'rgba(255, 224, 178, ' + sAlpha.toFixed(3) + ')');
      sGrad.addColorStop(1, 'rgba(255, 210, 150, 0)');
      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.arc(sm.x, sm.y, sRad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 2. Pulsing base hearth glow (additive screen/lighter blend)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var flicker = 0.82 + Math.sin(t * 13.7) * 0.08 + Math.sin(t * 23.1) * 0.06;
    var haloGrad = ctx.createRadialGradient(w * 0.5, baseY - h * 0.16, 2, w * 0.5, baseY - h * 0.12, w * 0.52);
    haloGrad.addColorStop(0, 'rgba(255, 204, 96, ' + (0.42 * flicker).toFixed(3) + ')');
    haloGrad.addColorStop(0.55, 'rgba(255, 118, 24, ' + (0.18 * flicker).toFixed(3) + ')');
    haloGrad.addColorStop(1, 'rgba(255, 70, 0, 0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, baseY - h * 0.14, w * 0.52, h * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3. Living flickering tongues of sacred fire
    var wind = Math.sin(t * 3.4) * 10 + Math.sin(t * 7.1) * 5;
    for (var i = 0; i < this.flames.length; i++) {
      var f = this.flames[i];
      f.age += dt;
      if (f.age >= f.life) {
        this.flames[i] = this.spawnFlame(false);
        f = this.flames[i];
      }

      var p = f.age / f.life;
      var centerPull = (w * 0.5 - f.x) * (1.8 + p * 2.8);
      var swirl = Math.sin(t * 9.5 + f.phase + p * 5) * (14 * p);
      f.x += (f.vx + centerPull + swirl + wind * p) * dt;
      f.y += f.vy * (0.72 + 0.55 * (1 - p * 0.35)) * dt;

      var rad = f.radius * (1 - p * 0.72);
      if (rad <= 0.8) continue;

      var r, g, b, alpha;
      if (f.isCore) {
        // White-hot core -> lemon yellow -> warm gold
        r = 255;
        g = Math.round(252 - p * 75);
        b = Math.round(205 - p * 185);
        alpha = (1 - p) * 0.52;
      } else if (p < 0.38) {
        // Golden yellow -> rich saffron orange
        var k1 = p / 0.38;
        r = 255;
        g = Math.round(220 - k1 * 90);
        b = Math.round(80 - k1 * 68);
        alpha = 0.42;
      } else {
        // Saffron -> deep flame orange-red -> transparent
        var k2 = (p - 0.38) / 0.62;
        r = Math.round(255 - k2 * 35);
        g = Math.round(130 - k2 * 105);
        b = Math.round(12 - k2 * 12);
        alpha = (1 - k2) * 0.36;
      }

      // Elongate each flame puff vertically for authentic licking tongues
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.scale(0.86, 1.48);
      var fg = ctx.createRadialGradient(0, 0, 0, 0, 0, rad);
      fg.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',' + alpha.toFixed(3) + ')');
      fg.addColorStop(0.55, 'rgba(' + r + ',' + Math.max(0, g - 35) + ',' + Math.max(0, b - 12) + ',' + (alpha * 0.48).toFixed(3) + ')');
      fg.addColorStop(1, 'rgba(200, 40, 0, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. Twisting incandescent ember sparks rising off the flames
    for (var j = 0; j < this.sparks.length; j++) {
      var spk = this.sparks[j];
      spk.age += dt;
      if (spk.age >= spk.life) {
        this.sparks[j] = this.spawnSpark(false);
        spk = this.sparks[j];
      }

      var kp = spk.age / spk.life;
      spk.x += (spk.vx + Math.sin(t * 7 + spk.phase) * 20 + wind * 0.6) * dt;
      spk.y += spk.vy * dt;

      var sOp = Math.sin(kp * Math.PI) * 0.92;
      var sSz = spk.size * (1 - kp * 0.45);
      var sg = ctx.createRadialGradient(spk.x, spk.y, 0, spk.x, spk.y, sSz * 2.4);
      sg.addColorStop(0, 'rgba(255, 250, 210, ' + sOp.toFixed(3) + ')');
      sg.addColorStop(0.45, 'rgba(255, 168, 45, ' + (sOp * 0.72).toFixed(3) + ')');
      sg.addColorStop(1, 'rgba(255, 90, 0, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(spk.x, spk.y, sSz * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  FireEffect.prototype.start = function () {
    if (this.running) return;
    this.running = true;
    var self = this;
    var last = performance.now();

    function loop(now) {
      if (!self.running) return;
      var dt = Math.min(0.05, Math.max(0.008, (now - last) / 1000));
      last = now;
      self.drawFrame(dt);
      self.rafId = window.requestAnimationFrame(loop);
    }

    this.rafId = window.requestAnimationFrame(loop);
  };

  FireEffect.prototype.stop = function () {
    this.running = false;
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  };

  function initAllFires() {
    var canvases = document.querySelectorAll('canvas[data-live-fire]');
    if (!canvases.length) return;

    canvases.forEach(function (canvas) {
      var mode = canvas.getAttribute('data-live-fire') || 'agni';
      var opts =
        mode === 'lamp'
          ? { spread: 0.16, baseY: 0.86, flameCount: 24, sparkCount: 6, smokeCount: 4 }
          : { spread: 0.25, baseY: 0.88, flameCount: 52, sparkCount: 22, smokeCount: 8 };

      var fire = new FireEffect(canvas, opts);

      if (prefersReduced) {
        fire.drawFrame(0.016);
        return;
      }

      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              fire.resize();
              fire.start();
            } else {
              fire.stop();
            }
          });
        }, { threshold: 0.01 });
        io.observe(canvas);
      } else {
        fire.start();
      }

      var resizeTimer = null;
      window.addEventListener('resize', function () {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
          fire.resize();
        }, 120);
      }, { passive: true });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAllFires);
  } else {
    initAllFires();
  }
})();
