/* ==========================================================================
   Grown Up Systems — blog.js
   Powers live search, category filter counts, article rendering, reading
   progress bar, WhatsApp share, copy-link, and related guides.
   ========================================================================== */

(function () {
  'use strict';

  const BLOG_DATA_URL = 'data/blogs.json';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  async function fetchPosts() {
    const res = await fetch(BLOG_DATA_URL);
    if (!res.ok) throw new Error('Failed to load blog posts.');
    return res.json();
  }

  function renderBlogGrid(posts, container) {
    if (!posts.length) {
      container.innerHTML = '<p class="blog-empty">No guides match your filter. Try clearing the search or selecting “All”.</p>';
      return;
    }

    container.innerHTML = posts
      .map((post) => {
        const imgHtml = post.image
          ? `<div class="dept-card-media"><img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}" loading="lazy"></div>`
          : '';
        return `
          <article class="dept-card blog-card">
            ${imgHtml}
            <div class="blog-card-meta">
              <span class="blog-category">${escapeHtml(post.category)}</span>
              <span class="blog-date">${escapeHtml(formatDate(post.date))}${post.readTime ? ` · ${escapeHtml(post.readTime)}` : ''}</span>
            </div>
            <h3><a href="blog-post.html?slug=${encodeURIComponent(post.slug)}">${escapeHtml(post.title)}</a></h3>
            <p class="text-muted">${escapeHtml(post.excerpt)}</p>
            <div class="dept-card-footer">
              <a href="blog-post.html?slug=${encodeURIComponent(post.slug)}" class="btn btn-outline btn-sm">
                Read Guide <i class="fas fa-arrow-right"></i>
              </a>
            </div>
          </article>
        `;
      })
      .join('');
  }

  async function initBlogIndex() {
    const grid = document.getElementById('blog-grid');
    if (!grid) return;

    const filterContainer = document.getElementById('blog-filters');
    const searchInput = document.getElementById('blog-search-input');

    try {
      const posts = await fetchPosts();
      let activeCategory = 'all';
      let query = '';

      // Populate dynamic category filter chips with accurate counts
      if (filterContainer) {
        const counts = new Map();
        posts.forEach((p) => counts.set(p.category, (counts.get(p.category) || 0) + 1));

        const chips = [
          `<button type="button" class="filter-btn active" data-category="all">All <span class="filter-count">${posts.length}</span></button>`,
          ...Array.from(counts.entries()).map(([cat, count]) =>
            `<button type="button" class="filter-btn" data-category="${escapeHtml(cat)}">${escapeHtml(cat)} <span class="filter-count">${count}</span></button>`
          )
        ];
        filterContainer.innerHTML = chips.join('');

        filterContainer.querySelectorAll('.filter-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeCategory = btn.dataset.category;
            filterContainer.querySelectorAll('.filter-btn').forEach((b) => b.classList.toggle('active', b === btn));
            applyFilters();
          });
        });
      }

      if (searchInput) {
        searchInput.addEventListener('input', () => {
          query = searchInput.value.trim().toLowerCase();
          applyFilters();
        });
      }

      function applyFilters() {
        const filtered = posts.filter((p) => {
          const matchesCat = activeCategory === 'all' || p.category === activeCategory;
          if (!matchesCat) return false;
          if (!query) return true;
          const haystack = `${p.title} ${p.excerpt} ${p.category}`.toLowerCase();
          return haystack.includes(query);
        });
        renderBlogGrid(filtered, grid);
      }

      applyFilters();
    } catch {
      grid.innerHTML = '<p class="blog-empty">Unable to load guides right now. Please refresh or message us on WhatsApp.</p>';
    }
  }

  function initReadingProgress() {
    const bar = document.getElementById('reading-progress');
    if (!bar) return;

    function update() {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? Math.min(100, (window.scrollY / scrollable) * 100) : 0;
      bar.style.width = `${pct}%`;
    }

    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  async function initBlogPost() {
    const container = document.getElementById('blog-post-content');
    if (!container) return;

    initReadingProgress();

    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug');

    if (!slug) {
      container.innerHTML = '<h1>Guide Not Found</h1><p>Please return to the <a href="blog.html">Guides page</a> to browse available articles.</p>';
      return;
    }

    try {
      const posts = await fetchPosts();
      const post = posts.find((p) => p.slug === slug);

      if (!post) {
        container.innerHTML = '<h1>Guide Not Found</h1><p>We could not find that article. Browse all guides on our <a href="blog.html">Guides page</a>.</p>';
        return;
      }

      document.title = `${post.title} | Grown Up Systems`;
      const descMeta = document.querySelector('meta[name="description"]');
      if (descMeta && post.excerpt) descMeta.setAttribute('content', post.excerpt);

      const imgHtml = post.image
        ? `<img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}" class="post-cover-img">`
        : '';

      const bodyHtml = Array.isArray(post.content)
        ? post.content.map((block) => {
            if (block.type === 'h2') return `<h2>${escapeHtml(block.text)}</h2>`;
            if (block.type === 'ul') {
              const items = (block.items || []).map((i) => `<li>${escapeHtml(i)}</li>`).join('');
              return `<ul>${items}</ul>`;
            }
            return `<p>${escapeHtml(block.text)}</p>`;
          }).join('')
        : `<p>${escapeHtml(post.excerpt)}</p>`;

      const shareUrl = window.location.href;
      const waShare = `https://wa.me/?text=${encodeURIComponent(`${post.title} — ${shareUrl}`)}`;

      container.innerHTML = `
        <header class="post-header">
          <div class="blog-card-meta">
            <span class="blog-category">${escapeHtml(post.category)}</span>
            <span class="blog-date">${escapeHtml(formatDate(post.date))}${post.readTime ? ` · ${escapeHtml(post.readTime)}` : ''}</span>
          </div>
          <h1>${escapeHtml(post.title)}</h1>
          <p class="post-excerpt">${escapeHtml(post.excerpt)}</p>
        </header>
        ${imgHtml}
        <div class="post-body">
          ${bodyHtml}
        </div>
        <div class="post-share-bar">
          <strong>Found this helpful?</strong>
          <div class="hero-actions">
            <a href="${waShare}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm">
              <i class="fab fa-whatsapp"></i> Share on WhatsApp
            </a>
            <button type="button" class="btn btn-outline btn-sm" id="copy-post-link">
              <i class="fas fa-link"></i> Copy Link
            </button>
          </div>
        </div>
      `;

      const copyBtn = document.getElementById('copy-post-link');
      if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(shareUrl);
            if (window.GrownUpToast) window.GrownUpToast('Article link copied!');
          } catch {
            if (window.GrownUpToast) window.GrownUpToast('Copy the URL from your browser address bar.');
          }
        });
      }

      // Render related guides
      const relatedContainer = document.getElementById('related-posts-grid');
      if (relatedContainer) {
        const others = posts
          .filter((p) => p.slug !== post.slug)
          .sort((a, b) => (a.category === post.category ? -1 : 1) - (b.category === post.category ? -1 : 1))
          .slice(0, 2);

        renderBlogGrid(others, relatedContainer);
      }
    } catch {
      container.innerHTML = '<p class="blog-empty">Unable to load this guide right now. Please try again shortly.</p>';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initBlogIndex();
    initBlogPost();
  });
})();
