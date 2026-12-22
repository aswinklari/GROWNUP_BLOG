/**
 * Grown Up Systems — Main Site Script
 * Lightweight navigation, active-link, and UI helpers (no e-commerce code)
 */

(function () {
  'use strict';

  function highlightActiveNavLink() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach((link) => {
      const href = link.getAttribute('href');
      if (href === path || (path === '' && href === 'index.html')) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      } else {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
      }
    });
  }

  function initMobileNav() {
    const toggle = document.getElementById('nav-toggle');
    const nav = document.getElementById('main-nav');
    if (!toggle || !nav || toggle.dataset.bound === 'true') return;

    toggle.dataset.bound = 'true';

    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      document.body.classList.toggle('nav-open', isOpen);
    });

    // Close menu when a link is tapped on mobile
    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('nav-open');
      });
    });
  }

  function initStickyHeader() {
    const header = document.getElementById('site-header');
    if (!header || header.dataset.bound === 'true') return;

    header.dataset.bound = 'true';
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 24);
    }, { passive: true });
  }

  function setFooterYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = new Date().getFullYear();
    }
  }

  function initUI() {
    highlightActiveNavLink();
    initMobileNav();
    initStickyHeader();
    setFooterYear();
  }

  // Run immediately if DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUI);
  } else {
    initUI();
  }

  // Re-run after partials (header/footer) are dynamically injected by includes.js
  document.addEventListener('partialsLoaded', initUI);

  // Fallback observer in case includes.js does not dispatch 'partialsLoaded'
  const observer = new MutationObserver(() => {
    if (document.getElementById('nav-toggle') || document.getElementById('current-year')) {
      initUI();
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
})();
