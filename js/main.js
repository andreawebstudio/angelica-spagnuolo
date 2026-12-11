(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Anno corrente nel copyright ---------- */
  var anno = document.getElementById('anno');
  if (anno) anno.textContent = String(new Date().getFullYear());

  /* ---------- Header: bordo allo scroll ---------- */
  var header = document.querySelector('.site-header');

  /* ---------- Menu mobile (solo sotto i 1024px) ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('menu-principale');
  var toggleLabel = toggle.querySelector('.visually-hidden');
  var mqMobile = window.matchMedia('(max-width: 1023.98px)');

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    toggleLabel.textContent = open ? 'Chiudi il menu' : 'Apri il menu';
  }

  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a') && mqMobile.matches) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !e.target.closest('.site-header')) setMenu(false);
  });
  mqMobile.addEventListener('change', function () { setMenu(false); });

  /* ---------- Voce di menu attiva ---------- */
  var links = Array.prototype.slice.call(nav.querySelectorAll('ul a'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);

  if ('IntersectionObserver' in window) {
    var activeObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        links.forEach(function (a) {
          if (a.getAttribute('href') === id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { activeObs.observe(s); });
  }

  /* ---------- FAQ accordion (tutte chiuse all'apertura) ---------- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var btn = item.querySelector('.faq-q button');
    var panel = item.querySelector('.faq-a');
    var inner = panel.querySelector('.faq-a-inner');
    panel.setAttribute('aria-hidden', 'true');
    inner.setAttribute('inert', '');

    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      item.classList.toggle('is-open', open);
      panel.setAttribute('aria-hidden', String(!open));
      if (open) inner.removeAttribute('inert'); else inner.setAttribute('inert', '');
    });
  });

  /* ---------- Fade-in delicato ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObs.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { revealObs.observe(el); });
  }

  /* ---------- Come funziona: linea che si riempie e tappe che si attivano ---------- */
  var journey = document.querySelector('.journey');
  var steps = journey ? Array.prototype.slice.call(journey.querySelectorAll('.jstep')) : [];

  function updateJourney() {
    if (!journey) return;
    if (reduce) {
      journey.style.setProperty('--progress', 1);
      steps.forEach(function (s) { s.classList.add('is-active'); });
      return;
    }
    var rect = journey.getBoundingClientRect();
    var vh = window.innerHeight;
    // la linea parte quando il percorso entra per il 15% e termina al 55% della viewport
    var start = vh * 0.85, end = vh * 0.45;
    var p = (start - rect.top) / (start - end + rect.height * 0.6);
    p = Math.max(0, Math.min(1, p));
    journey.style.setProperty('--progress', p.toFixed(3));
    var n = steps.length;
    steps.forEach(function (s, i) {
      var threshold = n > 1 ? i / (n - 1) : 0;
      if (p >= threshold - 0.001 && p > 0) s.classList.add('is-active');
    });
  }

  var ticking = false;
  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(function () { updateJourney(); ticking = false; });
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Form: bozza non operativa ----------
     Nessun invio simulato e nessun falso messaggio di conferma. */
  var form = document.getElementById('form-contatti');
  if (form) form.addEventListener('submit', function (e) { e.preventDefault(); });
})();
