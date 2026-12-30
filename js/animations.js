/* ==========================================================================
   Grown Up Systems — animations.js
   Directional scroll reveals, Indian-locale animated counters, scroll progress
   bar, and subtle desktop 3D tilt micro-interactions.
   ========================================================================== */

(function () {
  'use strict';

  const prefersReduced = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canHoverFine = window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function formatNumber(val, useLocale) {
    if (useLocale === 'in') {
      return Number(val).toLocaleString('en-IN');
    }
    return String(val);
  }

  function animateCounter(el) {
    if (el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';

    const target = Number(el.dataset.countTo);
    if (!Number.isFinite(target)) return;

    const prefix = el.dataset.countPrefix || '';
    const suffix = el.dataset.countSuffix || '';
    const startVal = Number(el.dataset.countFrom || 0);
    const useLocale = el.dataset.countFormat || '';
    const duration = 1100;
    const startTime = performance.now();

    function tick(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + (target - startVal) * eased);
      el.textContent = `${prefix}${formatNumber(current, useLocale)}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    }

    if (prefersReduced) {
      el.textContent = `${prefix}${formatNumber(target, useLocale)}${suffix}`;
    } else {
      requestAnimationFrame(tick);
    }
  }

  function initScrollProgress() {
    const hasReadingBar = Boolean(document.getElementById('reading-progress'));
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;
    if (hasReadingBar) {
      bar.style.display = 'none';
      return;
    }

    if (bar.dataset.bound === 'true') return;
    bar.dataset.bound = 'true';

    let ticking = false;
    function updateBar() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      bar.style.width = `${pct.toFixed(1)}%`;
      ticking = false;
    }

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateBar);
      }
    }, { passive: true });
    updateBar();
  }

  function initTiltCards() {
    if (prefersReduced || !canHoverFine) return;
    const selector = '.logo-showcase-card, .subsidy-card, .dept-card';
    document.querySelectorAll(selector).forEach((card) => {
      if (card.dataset.tiltBound === 'true') return;
      card.dataset.tiltBound = 'true';
      card.classList.add('tilt-card');

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;
        const rotateX = (-relY * 5).toFixed(2);
        const rotateY = (relX * 5).toFixed(2);
        card.style.transform = `perspective(900px) translateY(-5px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  function init() {
    const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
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
        { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
      );

      reveals.forEach((el) => observer.observe(el));
      counters.forEach((el) => observer.observe(el));

      // Safety fallback so nothing stays hidden
      setTimeout(() => {
        reveals.forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight + 160) {
            el.classList.add('is-visible');
          }
        });
        counters.forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight + 120) {
            animateCounter(el);
          }
        });
      }, 1400);
    } else {
      reveals.forEach((el) => el.classList.add('is-visible'));
      counters.forEach(animateCounter);
    }

    initScrollProgress();
    initTiltCards();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  document.addEventListener('partialsLoaded', initScrollProgress);
})();
