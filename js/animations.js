/* ==========================================================================
   Grown Up Systems — animations.js
   Progressive-enhancement scroll reveals and smooth metric counter animations.
   ========================================================================== */

(function () {
  'use strict';

  const prefersReduced = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function animateCounter(el) {
    if (el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';

    const target = Number(el.dataset.countTo);
    if (!Number.isFinite(target)) return;

    const prefix = el.dataset.countPrefix || '';
    const suffix = el.dataset.countSuffix || '';
    const startVal = Number(el.dataset.countFrom || 0);
    const duration = 950;
    const startTime = performance.now();

    function tick(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + (target - startVal) * eased);
      el.textContent = `${prefix}${current}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    }

    if (prefersReduced) {
      el.textContent = `${prefix}${target}${suffix}`;
    } else {
      requestAnimationFrame(tick);
    }
  }

  function init() {
    const reveals = document.querySelectorAll('.reveal');
    const counters = document.querySelectorAll('[data-count-to]');

    if (!prefersReduced && 'IntersectionObserver' in window) {
      document.documentElement.classList.add('js-reveal-ready');

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            if (entry.target.hasAttribute('data-count-to')) {
              animateCounter(entry.target);
            }
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
      );

      reveals.forEach((el) => observer.observe(el));
      counters.forEach((el) => observer.observe(el));

      // Safety fallback: ensure nothing stays hidden after 1.5s
      setTimeout(() => {
        reveals.forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight + 120) {
            el.classList.add('is-visible');
          }
        });
      }, 1500);
    } else {
      reveals.forEach((el) => el.classList.add('is-visible'));
      counters.forEach(animateCounter);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
