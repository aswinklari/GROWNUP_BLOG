/* ==========================================================================
   Grown Up Systems — includes.js
   Injects shared header.html and footer.html partials and registers favicon.
   Dispatches 'partialsLoaded' once finished so main.js can bind UI events.
   ========================================================================== */

(function () {
  'use strict';

  function setupFavicon() {
    if (document.querySelector('link[rel="icon"]')) return;
    const link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/png';
    link.href = 'images/logo/favicon.png';
    document.head.appendChild(link);
  }

  async function loadPartial(url, targetElement, label) {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} while loading ${url}`);
      }
      targetElement.innerHTML = await response.text();
    } catch (err) {
      console.error(`includes.js: Could not load ${label} (${url}).`, err);
    }
  }

  async function loadPartials() {
    setupFavicon();

    const headerPlaceholder = document.getElementById('header-placeholder');
    const footerPlaceholder = document.getElementById('footer-placeholder');
    const tasks = [];

    if (headerPlaceholder) {
      tasks.push(loadPartial('partials/header.html', headerPlaceholder, 'header'));
    }
    if (footerPlaceholder) {
      tasks.push(loadPartial('partials/footer.html', footerPlaceholder, 'footer'));
    }

    await Promise.allSettled(tasks);
    document.dispatchEvent(new CustomEvent('partialsLoaded'));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadPartials);
  } else {
    loadPartials();
  }
})();
