/* ==========================================================================
   Grown Up Systems — image-fallback.js
   Replaces any broken <img> with a clean inline SVG placeholder.
   ========================================================================== */

(function () {
  'use strict';

  const PLACEHOLDER_SVG =
    'data:image/svg+xml;charset=UTF-8,' +
    encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
        <rect width="400" height="300" fill="#F8FAFC"/>
        <rect x="1" y="1" width="398" height="298" fill="none" stroke="#E2E8F0" stroke-width="2"/>
        <circle cx="200" cy="126" r="28" fill="none" stroke="#94A3B8" stroke-width="5"/>
        <path d="M148 205 L182 168 L212 192 L244 156 L278 205 Z" fill="#CBD5E1"/>
        <text x="200" y="246" font-family="Arial, sans-serif" font-size="14" fill="#64748B" text-anchor="middle">
          Grown Up Systems
        </text>
      </svg>
    `);

  document.addEventListener(
    'error',
    (event) => {
      const target = event.target;
      if (!target || target.tagName !== 'IMG') return;
      if (target.dataset.fallbackApplied === 'true') return;

      target.dataset.fallbackApplied = 'true';
      target.src = PLACEHOLDER_SVG;
      target.alt = target.alt || 'Grown Up Systems';
      target.classList.add('img-fallback');
    },
    true
  );
})();
