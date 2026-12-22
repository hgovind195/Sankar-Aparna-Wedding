/* Sankar & Aparna — Full-Site Animation Controller
 * - Ambient drifting jasmine/rose petals & golden sparkle motes
 * - Scroll-progress golden hairline
 * - Universal staggered scroll-reveal choreography (IntersectionObserver)
 * - Rising fire embers on the ceremonial couple stage
 * - Interactive tap/click petal & gold sparkle bursts
 * - Soft cross-fade page transitions
 * - Celebration burst helper exposed on window.WeddingAnim
 */
(function () {
  var prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function isMobile() {
    return window.innerWidth < 640;
  }

  /* 1. Scroll Progress Golden Hairline */
  function initScrollProgress() {
    var wrap = document.createElement('div');
    wrap.className = 'scroll-progress';
    wrap.setAttribute('aria-hidden', 'true');
    var bar = document.createElement('div');
    bar.className = 'scroll-progress__bar';
    wrap.appendChild(bar);
    document.body.appendChild(wrap);

    var ticking = false;
    function update() {
      var doc = document.documentElement;
      var maxScroll = doc.scrollHeight - window.innerHeight;
      var ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    update();
  }

  /* 2. Ambient Floating Petals & Golden Sparkles */
  function initPetals() {
    var layer = document.createElement('div');
    layer.className = 'petal-layer';
    layer.setAttribute('aria-hidden', 'true');

    var count = isMobile() ? 16 : 26;
    var types = ['petal--jasmine', 'petal--rose', 'petal--gold', 'petal--jasmine'];

    for (var i = 0; i < count; i++) {
      var p = document.createElement('span');
      var type = types[i % types.length];
      p.className = 'petal ' + type;

      var x = (Math.random() * 98).toFixed(1);
      var size = type === 'petal--gold' ? (5 + Math.random() * 6).toFixed(1) : (8 + Math.random() * 8).toFixed(1);
      var dur = (11 + Math.random() * 12).toFixed(1);
      var delay = (-Math.random() * 18).toFixed(1);
      var drift = ((Math.random() * 2 - 1) * (isMobile() ? 28 : 54)).toFixed(0);
      var opacity = (0.45 + Math.random() * 0.4).toFixed(2);

      p.style.setProperty('--petal-x', x + 'vw');
      p.style.setProperty('--petal-size', size + 'px');
      p.style.setProperty('--petal-duration', dur + 's');
      p.style.setProperty('--petal-delay', delay + 's');
      p.style.setProperty('--petal-drift', drift + 'px');
      p.style.setProperty('--petal-opacity', opacity);

      layer.appendChild(p);
    }

    document.body.appendChild(layer);
  }

  /* 3. Rising Warm Embers on the Fire Couple Stage (only when live fire canvas exists) */
  function initFireEmbers() {
    if (!document.querySelector('[data-live-fire]')) return;
    var stage = document.querySelector('.animation-stage__inner');
    if (!stage) return;

    var layer = document.createElement('div');
    layer.className = 'ember-layer';
    layer.setAttribute('aria-hidden', 'true');

    var count = isMobile() ? 10 : 16;
    for (var i = 0; i < count; i++) {
      var e = document.createElement('span');
      e.className = 'ember';
      e.style.setProperty('--ember-x', (36 + Math.random() * 28).toFixed(1) + '%');
      e.style.setProperty('--ember-size', (3.5 + Math.random() * 4).toFixed(1) + 'px');
      e.style.setProperty('--ember-dur', (2.1 + Math.random() * 2.2).toFixed(2) + 's');
      e.style.setProperty('--ember-delay', (-Math.random() * 3.5).toFixed(2) + 's');
      e.style.setProperty('--ember-dx', ((Math.random() * 2 - 1) * 32).toFixed(0) + 'px');
      layer.appendChild(e);
    }

    stage.appendChild(layer);
  }

  /* 4. Interactive Tap / Click Petal & Gold Sparkle Burst */
  function spawnBurst(x, y, amount, spread) {
    if (prefersReduced) return;
    var count = amount || 12;
    var distMax = spread || 78;
    var palette = [
      { bg: '#fff5e1', dot: false },
      { bg: '#f1b6b8', dot: false },
      { bg: '#e6b85c', dot: true },
      { bg: '#cfecb0', dot: false },
      { bg: '#ffdcc7', dot: true }
    ];

    for (var i = 0; i < count; i++) {
      var el = document.createElement('span');
      var pick = palette[i % palette.length];
      el.className = 'burst-particle' + (pick.dot ? ' burst-particle--dot' : '');

      var angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      var dist = distMax * (0.45 + Math.random() * 0.75);
      var bx = Math.cos(angle) * dist;
      var by = Math.sin(angle) * dist - 14;
      var size = pick.dot ? 5 + Math.random() * 5 : 7 + Math.random() * 6;

      el.style.left = x + 'px';
      el.style.top = y + 'px';
      el.style.width = size.toFixed(1) + 'px';
      el.style.height = size.toFixed(1) + 'px';
      el.style.background = pick.bg;
      el.style.setProperty('--bx', bx.toFixed(0) + 'px');
      el.style.setProperty('--by', by.toFixed(0) + 'px');
      el.style.setProperty('--brot', ((Math.random() * 2 - 1) * 320).toFixed(0) + 'deg');
      el.style.setProperty('--burst-dur', (650 + Math.random() * 380).toFixed(0) + 'ms');

      document.body.appendChild(el);
      (function (node) {
        setTimeout(function () {
          if (node.parentNode) node.parentNode.removeChild(node);
        }, 1100);
      })(el);
    }
  }

  function celebrate() {
    var cx = window.innerWidth / 2;
    var cy = window.innerHeight * 0.36;
    spawnBurst(cx, cy, 22, 160);
    setTimeout(function () { spawnBurst(cx - 70, cy + 40, 14, 120); }, 180);
    setTimeout(function () { spawnBurst(cx + 70, cy + 40, 14, 120); }, 320);
  }

  function initTapBursts() {
    document.addEventListener('pointerdown', function (event) {
      var target = event.target;
      if (target && target.closest('.btn, .btn-icon, .site-nav__link, .countdown-tile, .qr-frame, .check-option')) {
        spawnBurst(event.clientX, event.clientY, 10, 68);
      }
    }, { passive: true });
  }

  /* 5. Universal Scroll-Reveal Registration */
  function assignReveal(selector, variant, staggerMs, groupParent) {
    var nodes = document.querySelectorAll(selector);
    var groupCounters = new WeakMap();

    nodes.forEach(function (el, idx) {
      if (el.classList.contains('reveal')) return;
      el.classList.add('reveal', variant);

      var order = idx;
      if (groupParent) {
        var parent = el.closest(groupParent) || document.body;
        order = groupCounters.get(parent) || 0;
        groupCounters.set(parent, order + 1);
      }
      if (staggerMs > 0) {
        el.style.setProperty('--reveal-delay', Math.min(order * staggerMs, 650) + 'ms');
      }
    });
  }

  function initScrollReveals() {
    // Landing page
    assignReveal('.landing-monogram', 'reveal-scale', 0);
    assignReveal('.container-landing h1', 'reveal-up', 140);
    assignReveal('.landing-date-line', 'reveal-up', 240);
    assignReveal('.landing-actions', 'reveal-up', 320);

    // Script names get warm gold ink shimmer
    document.querySelectorAll('h1.text-script-lg, h2.text-script-lg').forEach(function (el) {
      el.classList.add('script-shimmer');
    });

    // Invitation intro
    assignReveal('.intro-monogram-img', 'reveal-zoom', 0);
    assignReveal('.scroll-cue', 'reveal-up', 240);

    // Sheets & major cards
    assignReveal('.top-bar', 'reveal-down', 0);
    assignReveal('.invitation-sheet, header.sheet, section.sheet:not(#rsvp-success), footer.sheet', 'reveal-up', 60);

    // Invitation inner hierarchy
    assignReveal('.ganesha-emblem', 'reveal-scale', 0);
    assignReveal('.invitation-sheet header > p', 'reveal-up', 110, '.invitation-sheet header');
    assignReveal('.couple-divider__line', 'reveal-line', 120);
    assignReveal('.invitation-sheet .stack-lg > .stack-xs:first-child', 'reveal-left', 100);
    assignReveal('.invitation-sheet .stack-lg > .stack-xs:last-child', 'reveal-right', 160);
    assignReveal('.date-banner', 'reveal-scale', 120);
    assignReveal('.countdown-tile', 'reveal-scale', 95, '.countdown-grid');
    assignReveal('.cta-row', 'reveal-up', 140);

    // Couple fire stage & venue cards
    assignReveal('.animation-stage', 'reveal-zoom', 0);
    assignReveal('#marriage-venue', 'reveal-left', 0);
    assignReveal('#reception-venue', 'reveal-right', 130);
    assignReveal('.qr-frame', 'reveal-scale', 160, '.venues-grid');

    // Footer inner lines
    assignReveal('.footer-divider', 'reveal-line', 100);
    assignReveal('.closing-footer > p, .closing-footer > .stack-xs', 'reveal-up', 110, '.closing-footer');

    // Schedule timeline
    assignReveal('.section-header-bar', 'reveal-up', 0);
    assignReveal('.timeline__item', 'reveal-right', 120, '.timeline');
    assignReveal('.reception-card', 'reveal-up', 80);

    // RSVP & Wishes form fields
    assignReveal('#rsvp-form .field', 'reveal-up', 70, '#rsvp-form');
    assignReveal('#rsvp-form .check-option', 'reveal-left', 85, '.fieldset');
    assignReveal('#rsvp-form .form-footer', 'reveal-up', 140);
    assignReveal('#wish-form .field, #wish-form .fieldset', 'reveal-up', 75, '#wish-form');
    assignReveal('#wish-form .form-footer', 'reveal-up', 140);
    assignReveal('.wishes-wall__header', 'reveal-up', 0);

    var revealEls = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -24px 0px'
    });

    revealEls.forEach(function (el) {
      // Immediately reveal anything already visible above the fold
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        requestAnimationFrame(function () {
          el.classList.add('is-visible');
        });
      } else {
        observer.observe(el);
      }
    });
  }

  /* 6. Gentle Scroll-Fade Page Transitions */
  function initPageTransitions() {
    document.addEventListener('click', function (event) {
      var link = event.target.closest('a[href]');
      if (!link) return;
      if (link.target === '_blank' || link.hasAttribute('download')) return;
      var href = link.getAttribute('href') || '';
      if (!href || href.charAt(0) === '#' || /^https?:/i.test(href) || /^mailto:/i.test(href)) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      document.body.classList.add('page-leaving');
      setTimeout(function () {
        window.location.href = href;
      }, 210);
    });
  }

  window.WeddingAnim = {
    burst: spawnBurst,
    celebrate: celebrate
  };

  function boot() {
    if (prefersReduced) return;
    initScrollProgress();
    initPetals();
    initFireEmbers();
    initScrollReveals();
    initTapBursts();
    initPageTransitions();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
