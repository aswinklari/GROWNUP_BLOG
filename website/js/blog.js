/**
 * Grown Up Systems — Blog Loader
 * Powers category filtering on blog.html and article rendering on blog-post.html
 */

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
      container.innerHTML = '<p class="blog-empty">No guides found in this category yet.</p>';
      return;
    }

    container.innerHTML = posts
      .map((post) => {
        const imgHtml = post.image
          ? `<img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}" class="blog-card-img" loading="lazy" onerror="this.style.display='none'">`
          : '';
        return `
          <article class="dept-card blog-card">
            ${imgHtml}
            <div class="blog-card-meta">
              <span class="blog-category">${escapeHtml(post.category)}</span>
              <span class="blog-date">${escapeHtml(formatDate(post.date))}</span>
            </div>
            <h3><a href="blog-post.html?slug=${encodeURIComponent(post.slug)}">${escapeHtml(post.title)}</a></h3>
            <p>${escapeHtml(post.excerpt)}</p>
            <a href="blog-post.html?slug=${encodeURIComponent(post.slug)}" class="btn btn-outline btn-sm">
              Read Guide <i class="fas fa-arrow-right"></i>
            </a>
          </article>
        `;
      })
      .join('');
  }

  async function initBlogIndex() {
    const grid = document.getElementById('blog-grid');
    if (!grid) return;

    try {
      const posts = await fetchPosts();
      renderBlogGrid(posts, grid);

      const filterContainer = document.getElementById('blog-filters');
      if (filterContainer) {
        filterContainer.querySelectorAll('.filter-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            filterContainer.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            const category = btn.dataset.category;
            const filtered =
              category === 'all'
                ? posts
                : posts.filter((p) => p.category === category);
            renderBlogGrid(filtered, grid);
          });
        });
      }
    } catch (err) {
      grid.innerHTML = '<p class="blog-empty">Unable to load guides right now. Please try again shortly.</p>';
    }
  }

  async function initBlogPost() {
    const container = document.getElementById('blog-post-content');
    if (!container) return;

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
        container.innerHTML = '<h1>Guide Not Found</h1><p>We could not find that article. Browse all guides on our <a href="blog.html">Blog page</a>.</p>';
        return;
      }

      document.title = `${post.title} | Grown Up Systems`;

      const imgHtml = post.image
        ? `<img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}" class="post-cover-img" onerror="this.style.display='none'">`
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

      container.innerHTML = `
        <header class="post-header">
          <div class="blog-card-meta">
            <span class="blog-category">${escapeHtml(post.category)}</span>
            <span class="blog-date">${escapeHtml(formatDate(post.date))}</span>
          </div>
          <h1>${escapeHtml(post.title)}</h1>
          <p class="hero-lead">${escapeHtml(post.excerpt)}</p>
        </header>
        ${imgHtml}
        <div class="post-body">
          ${bodyHtml}
        </div>
      `;
    } catch (err) {
      container.innerHTML = '<p class="blog-empty">Unable to load this guide right now. Please try again shortly.</p>';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initBlogIndex();
    initBlogPost();
  });
})();
