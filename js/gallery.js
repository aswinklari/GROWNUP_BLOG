/* ==========================================================================
   Grown Up Systems — gallery.js
   Dynamic category filters with counts, lightbox navigation, image counter,
   keyboard controls, and mobile touch swipe support.
   ========================================================================== */

(function () {
  'use strict';

  const GALLERY_DATA_FILE = 'data/gallery.json';
  let visibleItems = [];
  let currentIndex = 0;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  async function initGallery() {
    const grid = document.getElementById('galleryGrid');
    const filtersEl = document.getElementById('galleryFilters');
    if (!grid) return;

    try {
      const response = await fetch(GALLERY_DATA_FILE);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const gallery = await response.json();

      if (!Array.isArray(gallery) || !gallery.length) {
        grid.innerHTML = '<p class="placeholder-note">No gallery photos available yet.</p>';
        return;
      }

      // Dynamic filter pills with counts
      if (filtersEl) {
        const counts = new Map();
        gallery.forEach((item) => counts.set(item.category, (counts.get(item.category) || 0) + 1));

        filtersEl.innerHTML = [
          `<button type="button" class="filter-btn is-active" data-filter="all">All <span class="filter-count">${gallery.length}</span></button>`,
          ...Array.from(counts.entries()).map(([cat, count]) =>
            `<button type="button" class="filter-btn" data-filter="${escapeHtml(cat)}">${escapeHtml(cat)} <span class="filter-count">${count}</span></button>`
          )
        ].join('');
      }

      function render(filter = 'all') {
        visibleItems = filter === 'all'
          ? gallery
          : gallery.filter((item) => item.category === filter);

        grid.innerHTML = visibleItems.map((item, idx) => `
          <article class="gallery-card">
            <button type="button" class="gallery-card__button" data-idx="${idx}" aria-label="View ${escapeHtml(item.title)}">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy">
              <div class="gallery-card__overlay">
                <span class="gallery-card__category">${escapeHtml(item.category)}</span>
                <h2 class="gallery-card__title">${escapeHtml(item.title)}</h2>
                <span class="gallery-card__view">View full photo →</span>
              </div>
            </button>
          </article>
        `).join('');

        grid.querySelectorAll('.gallery-card__button').forEach((btn) => {
          btn.addEventListener('click', () => openLightbox(Number(btn.dataset.idx)));
        });
      }

      if (filtersEl) {
        filtersEl.querySelectorAll('.filter-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            filtersEl.querySelectorAll('.filter-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
            render(btn.dataset.filter);
          });
        });
      }

      setupLightbox();
      render('all');
    } catch (err) {
      console.error('gallery.js:', err);
      grid.innerHTML = '<p class="placeholder-note">Unable to load gallery photos right now.</p>';
    }
  }

  function setupLightbox() {
    const lightbox = document.getElementById('galleryLightbox');
    const closeBtn = document.getElementById('galleryLightboxClose');
    const prevBtn = document.getElementById('galleryLightboxPrev');
    const nextBtn = document.getElementById('galleryLightboxNext');
    if (!lightbox || lightbox.dataset.bound === 'true') return;
    lightbox.dataset.bound = 'true';

    closeBtn?.addEventListener('click', closeLightbox);
    prevBtn?.addEventListener('click', () => step(-1));
    nextBtn?.addEventListener('click', () => step(1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });

    // Touch swipe support
    let touchStartX = 0;
    lightbox.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0]?.screenX || 0;
    }, { passive: true });
    lightbox.addEventListener('touchend', (e) => {
      const dx = (e.changedTouches[0]?.screenX || 0) - touchStartX;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  function updateLightbox() {
    const img = document.getElementById('galleryLightboxImage');
    const caption = document.getElementById('galleryLightboxCaption');
    const counter = document.getElementById('galleryLightboxCounter');
    const deptLink = document.getElementById('galleryLightboxLink');
    const item = visibleItems[currentIndex];
    if (!item || !img) return;

    img.src = item.image;
    img.alt = item.title;
    if (caption) {
      caption.textContent = item.caption ? `${item.title} — ${item.caption}` : item.title;
    }
    if (counter) {
      counter.textContent = `${currentIndex + 1} / ${visibleItems.length}`;
    }
    if (deptLink) {
      deptLink.href = item.link || 'energy.html';
      deptLink.hidden = !item.link;
    }
  }

  function openLightbox(idx) {
    const lightbox = document.getElementById('galleryLightbox');
    if (!lightbox || !visibleItems.length) return;
    currentIndex = idx;
    updateLightbox();
    lightbox.hidden = false;
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('gallery-lightbox-open');
  }

  function closeLightbox() {
    const lightbox = document.getElementById('galleryLightbox');
    const img = document.getElementById('galleryLightboxImage');
    if (!lightbox) return;
    lightbox.hidden = true;
    lightbox.setAttribute('aria-hidden', 'true');
    if (img) img.src = '';
    document.body.classList.remove('gallery-lightbox-open');
  }

  function step(delta) {
    if (!visibleItems.length) return;
    currentIndex = (currentIndex + delta + visibleItems.length) % visibleItems.length;
    updateLightbox();
  }

  document.addEventListener('DOMContentLoaded', initGallery);
})();
