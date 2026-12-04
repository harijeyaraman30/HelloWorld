/* script.js — Payaanam Life Story Website */
'use strict';

/* ============================================================
   1. PROGRESS BAR
   ============================================================ */
(function setupProgressBar() {
  const bar = document.createElement('div');
  bar.className = 'progress-bar';
  document.body.prepend(bar);

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = ((scrollTop / docHeight) * 100).toFixed(2) + '%';
  }, { passive: true });
})();

/* ============================================================
   2. STICKY NAV  — show after hero
   ============================================================ */
(function setupNav() {
  const nav  = document.getElementById('topnav');
  const hero = document.querySelector('.hero');

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) {
        nav.classList.add('visible');
      } else {
        nav.classList.remove('visible');
      }
    },
    { threshold: 0.1 }
  );
  if (hero) observer.observe(hero);
})();

/* ============================================================
   3. ACTIVE NAV LINK (IntersectionObserver per section)
   ============================================================ */
(function setupActiveLinks() {
  const sections = document.querySelectorAll('section[id], article[id]');
  const navLinks = document.querySelectorAll('.topnav__links a');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link => {
            link.classList.toggle(
              'active',
              link.getAttribute('href') === '#' + entry.target.id
            );
          });
        }
      });
    },
    { rootMargin: '-40% 0px -40% 0px', threshold: 0 }
  );
  sections.forEach(s => observer.observe(s));
})();

/* ============================================================
   4. SMOOTH SLOW SCROLL  — custom easing, ~1200ms duration
   ============================================================ */
(function setupSmoothScroll() {
  const DURATION = 1200; // ms — slow & elegant

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function smoothScrollTo(targetY) {
    const startY   = window.scrollY;
    const distance = targetY - startY;
    const startTime = performance.now();

    function step(currentTime) {
      const elapsed  = currentTime - startTime;
      const progress = Math.min(elapsed / DURATION, 1);
      const eased    = easeInOutCubic(progress);
      window.scrollTo(0, startY + distance * eased);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a.scroll-link');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || !href.startsWith('#')) return;

    e.preventDefault();
    const target = document.querySelector(href);
    if (!target) return;

    const navHeight = document.getElementById('topnav').offsetHeight || 56;
    // For #top / hero we just go to 0
    const targetY = href === '#top'
      ? 0
      : target.getBoundingClientRect().top + window.scrollY - navHeight - 20;

    smoothScrollTo(targetY);
  });
})();

/* ============================================================
   5. SCROLL REVEAL  (IntersectionObserver)
   ============================================================ */
(function setupReveal() {
  const elements = document.querySelectorAll('.reveal, .reveal-child');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
  );

  elements.forEach(el => observer.observe(el));
})();

/* ============================================================
   6. LANGUAGE TOGGLE  (Tamil ↔ English)
   ============================================================ */
(function setupLanguageToggle() {
  const body        = document.body;
  const btnHero     = document.getElementById('langToggle');
  const labelHero   = document.getElementById('langLabel');
  const btnNav      = document.getElementById('langToggleNav');
  const labelNav    = document.getElementById('langLabelNav');

  let isEnglish = false;

  /* Gather every element that has both data-ta and data-en */
  function getTranslatableElements() {
    return document.querySelectorAll('[data-ta][data-en]');
  }

  /* Apply language */
  function applyLanguage(toEn) {
    const elements = getTranslatableElements();

    elements.forEach(el => {
      const newText = toEn ? el.dataset.en : el.dataset.ta;
      if (!newText) return;

      /* Smooth fade out → update → fade in */
      el.style.transition = 'opacity 0.4s ease';
      el.style.opacity    = '0';

      setTimeout(() => {
        // Handle innerHTML for elements with <br/> tags (like poem)
        if (el.classList.contains('poem-block')) {
          // poem-block uses br tags; rebuild from translated text
          el.innerHTML = newText.replace(/\n/g, '<br/>');
        } else {
          el.textContent = newText;
        }
        el.style.opacity = '1';
      }, 220);
    });

    /* Toggle font */
    body.classList.toggle('lang-en', toEn);

    /* Update button labels */
    if (toEn) {
      if (labelHero) labelHero.textContent = 'தமிழில் படி';
      if (labelNav)  labelNav.textContent  = 'தமி';
      if (btnHero)   btnHero.setAttribute('aria-label', 'Switch to Tamil');
      if (btnNav)    btnNav.setAttribute('aria-label', 'Switch to Tamil');
    } else {
      if (labelHero) labelHero.textContent = 'Switch to English';
      if (labelNav)  labelNav.textContent  = 'EN';
      if (btnHero)   btnHero.setAttribute('aria-label', 'Switch to English');
      if (btnNav)    btnNav.setAttribute('aria-label', 'Switch to English');
    }
  }

  function toggle() {
    isEnglish = !isEnglish;
    applyLanguage(isEnglish);
  }

  if (btnHero) btnHero.addEventListener('click', toggle);
  if (btnNav)  btnNav.addEventListener('click', toggle);
})();

/* ============================================================
   7. POEM BLOCK — preserve line breaks on language switch
   ============================================================ */
(function preparePoemBlocks() {
  // poem-blocks start in Tamil; set data-ta = current innerHTML
  document.querySelectorAll('.poem-block').forEach(el => {
    // Store the raw HTML as the Tamil version
    el.dataset.taHtml = el.innerHTML;
  });
})();
