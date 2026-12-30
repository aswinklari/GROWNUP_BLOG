/* ==========================================================================
   Grown Up Systems — main.js
   Navigation, live IST store status, hero showcase switcher, dynamic home
   sections (latest guides, gallery preview, reviews), and Solar/Inverter
   quick sizing helper (zero e-commerce / zero invented prices).
   ========================================================================== */

(function () {
  'use strict';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /* ---------- Toast notification helper ---------- */
  window.GrownUpToast = function (message) {
    let toast = document.getElementById('site-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'site-toast';
      toast.className = 'site-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(window.__guToastTimer);
    window.__guToastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2600);
  };

  /* ---------- Active navigation highlighting ---------- */
  function highlightActiveNavLink() {
    let page = window.location.pathname.split('/').pop() || 'index.html';
    if (page === 'blog-post.html') page = 'blog.html';

    document.querySelectorAll('.nav-link').forEach((link) => {
      const href = link.getAttribute('href');
      const isMatch = href === page;
      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  /* ---------- Mobile navigation drawer ---------- */
  function initMobileNav() {
    const toggle = document.getElementById('nav-toggle');
    const nav = document.getElementById('main-nav');
    if (!toggle || !nav || toggle.dataset.bound === 'true') return;
    toggle.dataset.bound = 'true';

    function closeMenu() {
      nav.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('nav-open');
    }

    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      document.body.classList.toggle('nav-open', isOpen);
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)) {
        closeMenu();
      }
    });
  }

  /* ---------- Sticky header shadow ---------- */
  function initStickyHeader() {
    const header = document.getElementById('site-header');
    if (!header || header.dataset.bound === 'true') return;
    header.dataset.bound = 'true';

    const update = () => header.classList.toggle('scrolled', window.scrollY > 20);
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* ---------- Footer copyright year ---------- */
  function setFooterYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = new Date().getFullYear();
    }
  }

  /* ---------- Live IST Store Open / Closed Status ---------- */
  function updateStoreStatus() {
    const badges = document.querySelectorAll('[data-store-status]');
    if (!badges.length) return;

    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(now);

      const weekday = parts.find((p) => p.type === 'weekday')?.value || '';
      const hour = parseInt(parts.find((p) => p.type === 'hour')?.value || '0', 10);
      const minute = parseInt(parts.find((p) => p.type === 'minute')?.value || '0', 10);
      const totalMins = hour * 60 + minute;

      const isSunday = weekday === 'Sun';
      const isOpen = !isSunday && totalMins >= 9 * 60 && totalMins < 19 * 60;

      let label;
      if (isOpen) {
        label = 'Open Now · Closes 7:00 PM IST';
      } else if (isSunday) {
        label = 'Closed Today (Sunday) · Opens Mon 9:00 AM';
      } else if (totalMins < 9 * 60) {
        label = 'Closed · Opens Today at 9:00 AM IST';
      } else if (weekday === 'Sat') {
        label = 'Closed · Opens Monday 9:00 AM IST';
      } else {
        label = 'Closed · Opens Tomorrow 9:00 AM IST';
      }

      badges.forEach((el) => {
        el.classList.toggle('is-open', isOpen);
        el.classList.toggle('is-closed', !isOpen);
        el.innerHTML = `<i class="fas fa-circle" style="font-size:0.48rem;"></i> ${label}`;
      });
    } catch {
      // Leave static hours text intact if Intl timeZone is unavailable
    }
  }

  /* ---------- Interactive Hero Showcase Switcher (index.html) ---------- */
  function initHeroShowcase() {
    const frameImg = document.getElementById('hero-slide-img');
    const titleEl = document.getElementById('hero-slide-title');
    const subEl = document.getElementById('hero-slide-sub');
    const thumbs = document.querySelectorAll('.hero-thumb');
    if (!frameImg || !thumbs.length) return;

    let currentIdx = 0;
    let timer = null;

    function activate(idx) {
      const btn = thumbs[idx];
      if (!btn) return;
      currentIdx = idx;

      thumbs.forEach((t, i) => {
        t.classList.toggle('is-active', i === idx);
        t.setAttribute('aria-pressed', String(i === idx));
      });

      frameImg.classList.add('is-switching');
      setTimeout(() => {
        frameImg.classList.remove('img-fallback');
        delete frameImg.dataset.fallbackApplied;
        frameImg.src = btn.dataset.img;
        frameImg.alt = btn.dataset.alt || btn.dataset.title || '';
        if (titleEl) titleEl.textContent = btn.dataset.title || '';
        if (subEl) subEl.textContent = btn.dataset.sub || '';
        frameImg.classList.remove('is-switching');
      }, 170);
    }

    function startAuto() {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      stopAuto();
      timer = setInterval(() => {
        activate((currentIdx + 1) % thumbs.length);
      }, 5500);
    }

    function stopAuto() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    thumbs.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        activate(idx);
        startAuto();
      });
    });

    const showcase = frameImg.closest('.hero-showcase');
    if (showcase) {
      showcase.addEventListener('mouseenter', stopAuto);
      showcase.addEventListener('mouseleave', startAuto);
    }

    startAuto();
  }

  /* ---------- Home Dynamic Latest Guides ---------- */
  async function loadHomeGuides() {
    const container = document.getElementById('home-guides-grid');
    if (!container) return;

    try {
      const res = await fetch('data/blogs.json');
      if (!res.ok) throw new Error('Failed to load blogs');
      const posts = (await res.json()).slice(0, 3);

      container.innerHTML = posts.map((post) => `
        <article class="dept-card blog-card reveal is-visible">
          <div class="dept-card-media">
            <img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}" loading="lazy">
          </div>
          <div class="blog-card-meta">
            <span class="blog-category">${escapeHtml(post.category)}</span>
            <span class="blog-date">${escapeHtml(post.readTime || 'Guide')}</span>
          </div>
          <h3><a href="blog-post.html?slug=${encodeURIComponent(post.slug)}">${escapeHtml(post.title)}</a></h3>
          <p class="text-muted">${escapeHtml(post.excerpt)}</p>
          <div class="dept-card-footer">
            <a href="blog-post.html?slug=${encodeURIComponent(post.slug)}" class="btn btn-ghost btn-sm">
              Read Guide <i class="fas fa-arrow-right"></i>
            </a>
          </div>
        </article>
      `).join('');
    } catch {
      container.innerHTML = '<p class="blog-empty">Guides are temporarily unavailable. Visit our <a href="blog.html">Guides page</a>.</p>';
    }
  }

  /* ---------- Auto-Sliding Left Showcase Marquee (index.html & energy.html) ---------- */
  async function loadHomeMarquee() {
    const tracks = document.querySelectorAll('[data-gallery-marquee]');
    if (!tracks.length) return;

    try {
      const res = await fetch('data/gallery.json');
      if (!res.ok) throw new Error('Failed to load gallery');
      const allItems = await res.json();

      tracks.forEach((track) => {
        const filterCat = (track.dataset.marqueeCategory || '').trim().toLowerCase();
        const items = filterCat
          ? allItems.filter((item) => {
              const cat = String(item.category || '').toLowerCase();
              return filterCat.split(',').some((c) => c.trim() === cat);
            })
          : allItems;

        const chosen = items.length >= 4 ? items : allItems;
        // Duplicate the list once so translate3d(-50%) loops seamlessly with zero jump
        const markup = [...chosen, ...chosen].map((item, idx) => {
          const isClone = idx >= chosen.length;
          const loadMode = idx < 6 ? 'eager' : 'lazy';
          return `
            <a href="${escapeHtml(item.link || 'gallery.html')}"
               class="marquee-card"
               ${isClone ? 'aria-hidden="true" tabindex="-1"' : `aria-label="View ${escapeHtml(item.title)}"`}>
              <img src="${escapeHtml(item.image)}" alt="${isClone ? '' : escapeHtml(item.title)}" loading="${loadMode}">
              <div class="marquee-card-overlay">
                <span class="marquee-card-cat">${escapeHtml(item.category)}</span>
                <span class="marquee-card-title">${escapeHtml(item.title)}</span>
              </div>
            </a>
          `;
        }).join('');

        track.innerHTML = markup;
      });

      document.querySelectorAll('[data-marquee-toggle]').forEach((btn) => {
        if (btn.dataset.bound === 'true') return;
        btn.dataset.bound = 'true';
        const targetId = btn.dataset.marqueeToggle;
        const track = document.getElementById(targetId);
        if (!track) return;

        btn.addEventListener('click', () => {
          const paused = track.classList.toggle('is-paused');
          btn.setAttribute('aria-pressed', String(paused));
          btn.innerHTML = paused
            ? '<i class="fas fa-play"></i> Resume Slide'
            : '<i class="fas fa-pause"></i> Pause Slide';
        });
      });
    } catch {
      tracks.forEach((track) => {
        track.innerHTML = '';
      });
    }
  }

  /* ---------- Interactive Accordion Feature Showcase (image_2.png style) ---------- */
  function initFeatureAccordion() {
    const root = document.getElementById('feature-accordion');
    if (!root) return;

    const items = Array.from(root.querySelectorAll('.accordion-item'));
    const imgEl = document.getElementById('accordion-visual-img');
    const floatTitle = document.getElementById('accordion-float-title');
    const floatSub = document.getElementById('accordion-float-sub');
    const floatPill = document.getElementById('accordion-float-pill');
    const floatLink = document.getElementById('accordion-float-link');
    if (!items.length || !imgEl) return;

    const prefersReduced = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let activeIdx = 0;
    let timer = null;

    function activate(idx, restartTimer) {
      activeIdx = idx;
      items.forEach((item, i) => {
        const isCurrent = i === idx;
        item.classList.toggle('is-active', isCurrent);
        const trigger = item.querySelector('.accordion-trigger');
        if (trigger) trigger.setAttribute('aria-expanded', String(isCurrent));
      });

      const active = items[idx];
      if (!active) return;

      // Restart CSS progress animation smoothly
      const bar = active.querySelector('.accordion-progress-bar');
      if (bar) {
        bar.style.animation = 'none';
        void bar.offsetWidth;
        bar.style.animation = '';
      }

      const newSrc = active.dataset.img;
      if (newSrc && imgEl.getAttribute('src') !== newSrc) {
        imgEl.classList.remove('is-entering', 'img-fallback');
        delete imgEl.dataset.fallbackApplied;
        void imgEl.offsetWidth;
        imgEl.src = newSrc;
        imgEl.alt = active.dataset.alt || active.dataset.title || '';
        imgEl.classList.add('is-entering');
      }
      if (floatTitle) floatTitle.textContent = active.dataset.title || '';
      if (floatSub) floatSub.textContent = active.dataset.sub || '';
      if (floatPill) floatPill.textContent = active.dataset.pill || '';
      if (floatLink && active.dataset.link) {
        floatLink.href = active.dataset.link;
      }

      if (restartTimer) startAuto();
    }

    function stopAuto() {
      if (timer) clearInterval(timer);
      timer = null;
      root.classList.add('is-paused');
    }

    function startAuto() {
      if (prefersReduced) return;
      if (timer) clearInterval(timer);
      root.classList.remove('is-paused');
      timer = setInterval(() => {
        activate((activeIdx + 1) % items.length, false);
      }, 6000);
    }

    items.forEach((item, idx) => {
      const trigger = item.querySelector('.accordion-trigger');
      if (trigger) {
        trigger.addEventListener('click', () => activate(idx, true));
      }
    });

    root.addEventListener('mouseenter', stopAuto);
    root.addEventListener('mouseleave', startAuto);

    activate(0, true);
  }

  /* ---------- Home Dynamic Gallery Preview ---------- */
  async function loadHomeGallery() {
    const container = document.getElementById('home-gallery-preview');
    if (!container) return;

    try {
      const res = await fetch('data/gallery.json');
      if (!res.ok) throw new Error('Failed to load gallery');
      const items = (await res.json()).slice(0, 4);

      container.innerHTML = items.map((item) => `
        <article class="gallery-card">
          <a href="gallery.html" class="gallery-card__button" aria-label="View ${escapeHtml(item.title)} in Gallery">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy">
            <div class="gallery-card__overlay">
              <span class="gallery-card__category">${escapeHtml(item.category)}</span>
              <h3 class="gallery-card__title">${escapeHtml(item.title)}</h3>
              <span class="gallery-card__view">Explore Gallery →</span>
            </div>
          </a>
        </article>
      `).join('');
    } catch {
      container.innerHTML = '';
    }
  }

  /* ---------- Dynamic Testimonials Loader (home / about / testimonials.html) ---------- */
  async function loadTestimonials() {
    const containers = document.querySelectorAll('[data-testimonials-grid]');
    if (!containers.length) return;

    try {
      const res = await fetch('data/testimonials.json');
      if (!res.ok) throw new Error('Failed to load testimonials');
      const reviews = await res.json();

      const html = reviews.map((rev) => {
        const rating = Math.max(1, Math.min(5, Number(rev.rating) || 5));
        const stars = '<i class="fas fa-star"></i>'.repeat(rating);
        const initials = (rev.name || 'G').trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
        return `
          <article class="review-card">
            <div class="stars-row" aria-label="${rating} out of 5 stars">${stars}</div>
            <p class="review-quote">“${escapeHtml(rev.text)}”</p>
            <div class="review-author">
              <div class="review-avatar" aria-hidden="true">${escapeHtml(initials)}</div>
              <div>
                <strong>${escapeHtml(rev.name)}</strong>
                <span>Verified Google Review</span>
              </div>
            </div>
          </article>
        `;
      }).join('');

      containers.forEach((c) => { c.innerHTML = html; });
    } catch {
      containers.forEach((c) => {
        c.innerHTML = '<p class="placeholder-note">Read customer reviews directly on <a href="https://maps.app.goo.gl/MQYWuduFR8rWYaom9" target="_blank" rel="noopener">Google Maps</a>.</p>';
      });
    }
  }

  /* ---------- Interactive Solar & Inverter Sizing Helper (energy.html) ---------- */
  function initEnergyCalculator() {
    const root = document.getElementById('energy-calculator');
    if (!root) return;

    let property = 'Home';
    let bill = 3500;
    let powerCuts = 'Sometimes';
    const selectedLoads = new Set(['lights-fans', 'wifi-tv']);

    const loadWatts = {
      'lights-fans': { label: 'Lights & Ceiling Fans', w: 350 },
      'wifi-tv': { label: 'Wi-Fi, TV & Chargers', w: 180 },
      'fridge': { label: 'Refrigerator', w: 220 },
      'billing-pc': { label: 'Billing Machine / PC', w: 250 },
      'pump-mixie': { label: 'Mixer / Water Pump', w: 900 },
      'ac': { label: '1.5T AC (daytime solar)', w: 1500 }
    };

    const billInput = document.getElementById('calc-bill');
    const billValue = document.getElementById('calc-bill-value');
    const recTitle = document.getElementById('calc-rec-title');
    const recSolar = document.getElementById('calc-rec-solar');
    const recInverter = document.getElementById('calc-rec-inverter');
    const recNote = document.getElementById('calc-rec-note');
    const recSubsidy = document.getElementById('calc-rec-subsidy');
    const recSubsidyLabel = document.getElementById('calc-rec-subsidy-label');
    const waLink = document.getElementById('calc-wa-link');

    function updateRecommendation() {
      let totalW = 0;
      const loadNames = [];
      selectedLoads.forEach((k) => {
        if (loadWatts[k]) {
          totalW += loadWatts[k].w;
          loadNames.push(loadWatts[k].label);
        }
      });

      const billLabel = bill >= 12000 ? '₹12,000+ / mo' : `₹${bill.toLocaleString('en-IN')} / mo`;
      if (billValue) billValue.textContent = billLabel;

      let kw = 2;
      if (bill <= 1400) kw = 1;
      else if (bill <= 2400) kw = 2;
      else if (bill <= 3800) kw = 3;
      else if (bill <= 6500) kw = 5;
      else if (bill <= 9500) kw = 7.5;
      else kw = 10;

      if (property === 'Dealer / Bulk') {
        if (recTitle) recTitle.textContent = 'Dealer Supply & Bulk Stock';
        if (recSolar) recSolar.textContent = 'Panels + Inverters';
        if (recInverter) recInverter.textContent = 'ACDB / DCDB / Pipes';
        if (recSubsidyLabel) recSubsidyLabel.textContent = 'PM Surya Ghar DCR Stock';
        if (recSubsidy) recSubsidy.textContent = 'Available';
        if (recNote) recNote.textContent = 'Get wholesale stock availability on Luminous solar systems, inverters, batteries, and complete mounting fittings with dispatch across Kerala.';
        const msg = `Hello Grown Up Energy, I am a dealer/installer enquiring about bulk Luminous solar panels, inverters, batteries, and installation fittings.`;
        if (waLink) {
          waLink.href = `https://wa.me/919605567200?text=${encodeURIComponent(msg)}`;
          waLink.innerHTML = '<i class="fab fa-whatsapp"></i> Message Dealer Desk';
        }
        return;
      }

      let systemType = 'On-Grid Solar System';
      if (powerCuts === 'Frequent') {
        systemType = 'Hybrid Solar System';
      } else if (bill <= 1800 && powerCuts === 'Sometimes') {
        systemType = 'Inverter + Tubular Battery';
      }

      const va = Math.max(900, Math.ceil((totalW * 1.4) / 250) * 250);
      const vaText = systemType === 'On-Grid Solar System'
        ? 'Net Metered'
        : (va >= 2000 ? `${(va / 1000).toFixed(1)} kVA+` : `${va} VA`);

      let subsidyText = 'Residential Only';
      let subsidyLabel = 'PM Surya Ghar Subsidy';
      if (property === 'Home') {
        if (systemType === 'Inverter + Tubular Battery') {
          subsidyLabel = 'Add Solar Later (PM Surya Ghar)';
          subsidyText = '₹30k–₹78k';
        } else {
          subsidyLabel = 'Indicative PM Surya Ghar Subsidy';
          if (kw === 1) subsidyText = '₹30,000';
          else if (kw === 2) subsidyText = '₹60,000';
          else subsidyText = '₹78,000 (Max)';
        }
      } else {
        subsidyLabel = 'PM Surya Ghar Scheme';
        subsidyText = 'Domestic Homes Only';
      }

      if (recTitle) recTitle.textContent = systemType;
      if (recSolar) recSolar.textContent = systemType === 'Inverter + Tubular Battery' ? 'Optional Later' : (kw === 1 ? '1 kW – 2 kW' : `${kw} kW – ${kw + 1} kW`);
      if (recInverter) recInverter.textContent = vaText;
      if (recSubsidyLabel) recSubsidyLabel.textContent = subsidyLabel;
      if (recSubsidy) recSubsidy.textContent = subsidyText;
      if (recNote) {
        recNote.textContent = systemType === 'On-Grid Solar System'
          ? 'Best for cutting monthly KSEB bills where grid power is steady. Includes panels, inverter, ACDB/DCDB, GI/GP pipes & net meter — eligible for PM Surya Ghar DBT subsidy for homes.'
          : systemType === 'Hybrid Solar System'
            ? 'Generates daytime solar savings and keeps backup power running through evening or monsoon outages. Ask us about DCR compliance & subsidy eligibility.'
            : 'Simple, reliable Luminous backup for essential loads. Ready to upgrade with solar panels anytime.';
      }

      const summaryMsg = [
        `Hello Grown Up Energy, I used the sizing helper on your website.`,
        `Property: ${property}`,
        `Approx. monthly bill: ${billLabel}`,
        `Power cuts: ${powerCuts}`,
        `Essential loads: ${loadNames.join(', ') || 'Basic essentials'}`,
        `Suggested direction: ${systemType} (${systemType === 'Inverter + Tubular Battery' ? vaText : `${kw} kW`}).`,
        property === 'Home' ? `PM Surya Ghar subsidy note: ${subsidyText}.` : '',
        `Please share the best genuine Luminous / MNRE-registered option for my site.`
      ].filter(Boolean).join('\n');

      if (waLink) {
        waLink.href = `https://wa.me/919846302700?text=${encodeURIComponent(summaryMsg)}`;
        waLink.innerHTML = '<i class="fab fa-whatsapp"></i> Send This to WhatsApp';
      }
    }

    root.querySelectorAll('[data-calc-property]').forEach((btn) => {
      btn.addEventListener('click', () => {
        property = btn.dataset.calcProperty;
        root.querySelectorAll('[data-calc-property]').forEach((b) => b.classList.toggle('is-selected', b === btn));
        updateRecommendation();
      });
    });

    root.querySelectorAll('[data-calc-cut]').forEach((btn) => {
      btn.addEventListener('click', () => {
        powerCuts = btn.dataset.calcCut;
        root.querySelectorAll('[data-calc-cut]').forEach((b) => b.classList.toggle('is-selected', b === btn));
        updateRecommendation();
      });
    });

    root.querySelectorAll('[data-calc-load]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.calcLoad;
        if (selectedLoads.has(key)) {
          selectedLoads.delete(key);
          btn.classList.remove('is-selected');
        } else {
          selectedLoads.add(key);
          btn.classList.add('is-selected');
        }
        updateRecommendation();
      });
    });

    if (billInput) {
      billInput.addEventListener('input', () => {
        bill = Number(billInput.value) || 3500;
        updateRecommendation();
      });
    }

    updateRecommendation();
  }

  /* ---------- Achievements Tabs & Installed Sites Loader (achievements.html) ---------- */
  function initAchievementsTabs() {
    const root = document.getElementById('achievements-tabs');
    if (!root) return;

    const buttons = Array.from(root.querySelectorAll('[data-achieve-tab]'));
    const panels = Array.from(root.querySelectorAll('.achieve-tab-panel'));
    if (!buttons.length || !panels.length) return;

    function activate(tabKey, updateHash) {
      buttons.forEach((btn) => {
        const isActive = btn.dataset.achieveTab === tabKey;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
        btn.tabIndex = isActive ? 0 : -1;
      });
      panels.forEach((panel) => {
        const isActive = panel.id === `tab-${tabKey}`;
        panel.classList.toggle('is-active', isActive);
        // Re-trigger horizontal funnel bar grow animation when revisiting Overview
        if (isActive) {
          panel.querySelectorAll('.funnel-bar').forEach((bar) => {
            bar.style.animation = 'none';
            void bar.offsetWidth;
            bar.style.animation = '';
          });
        }
      });

      if (updateHash && history.replaceState) {
        history.replaceState(null, '', `#${tabKey}`);
      }
    }

    buttons.forEach((btn, idx) => {
      btn.addEventListener('click', () => activate(btn.dataset.achieveTab, true));
      btn.addEventListener('keydown', (e) => {
        let nextIdx = idx;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % buttons.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + buttons.length) % buttons.length;
        else return;
        e.preventDefault();
        buttons[nextIdx].focus();
        activate(buttons[nextIdx].dataset.achieveTab, true);
      });
    });

    const hashKey = (window.location.hash || '').replace('#', '').trim();
    const validHash = buttons.some((btn) => btn.dataset.achieveTab === hashKey);
    activate(validHash ? hashKey : buttons[0].dataset.achieveTab, false);
  }

  async function loadAchieveSolarGallery() {
    const container = document.getElementById('achieve-solar-gallery');
    if (!container) return;

    try {
      const res = await fetch('data/gallery.json');
      if (!res.ok) throw new Error('Failed to load gallery');
      const items = (await res.json()).filter((item) => {
        const cat = String(item.category || '').toLowerCase();
        return cat === 'solar' || cat === 'power' || cat === 'warehouse';
      });

      container.innerHTML = items.map((item) => `
        <article class="gallery-card">
          <a href="gallery.html" class="gallery-card__button" aria-label="View ${escapeHtml(item.title)} in Gallery">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy">
            <div class="gallery-card__overlay">
              <span class="gallery-card__category">${escapeHtml(item.category)}</span>
              <h3 class="gallery-card__title">${escapeHtml(item.title)}</h3>
              <span class="gallery-card__view">Explore Gallery →</span>
            </div>
          </a>
        </article>
      `).join('');
    } catch {
      container.innerHTML = '<p class="placeholder-note">Photos are available in our <a href="gallery.html">Gallery page</a>.</p>';
    }
  }

  /* ---------- Kerala Solar Guide TOC Scroll-Spy & Survey Form ---------- */
  function initGuideTocAndSurvey() {
    const tocLinks = Array.from(document.querySelectorAll('#guide-toc-list .toc-link'));
    if (tocLinks.length && 'IntersectionObserver' in window) {
      const targetMap = new Map();
      tocLinks.forEach((link) => {
        const id = (link.getAttribute('href') || '').replace('#', '');
        const target = id ? document.getElementById(id) : null;
        if (target) targetMap.set(target, link);
      });

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const activeLink = targetMap.get(entry.target);
            if (!activeLink) return;
            tocLinks.forEach((l) => l.classList.toggle('is-active', l === activeLink));
          });
        },
        { rootMargin: '-18% 0px -65% 0px', threshold: 0.01 }
      );

      targetMap.forEach((_, target) => observer.observe(target));
    }

    const form = document.getElementById('guide-survey-form');
    if (form && form.dataset.bound !== 'true') {
      form.dataset.bound = 'true';
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = (document.getElementById('survey-name')?.value || '').trim();
        const phone = (document.getElementById('survey-phone')?.value || '').trim();
        const location = (document.getElementById('survey-location')?.value || '').trim();
        const bill = document.getElementById('survey-bill')?.value || '';

        const isDealer = bill.toLowerCase().includes('dealer');
        const targetNum = isDealer ? '919605567200' : '919846302700';
        const msg = [
          `Hello Grown Up Systems, I would like a free solar site survey / quote.`,
          name ? `Name: ${name}` : null,
          phone ? `Phone: ${phone}` : null,
          location ? `Location: ${location}` : null,
          bill ? `Monthly Bill / Type: ${bill}` : null
        ].filter(Boolean).join('\n');

        window.open(`https://wa.me/${targetNum}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
        if (window.GrownUpToast) {
          window.GrownUpToast('Opening WhatsApp with your solar survey request…');
        }
      });
    }
  }

  function initHeaderFooterUI() {
    highlightActiveNavLink();
    initMobileNav();
    initStickyHeader();
    setFooterYear();
    updateStoreStatus();
  }

  function initPageFeatures() {
    initHeaderFooterUI();
    initHeroShowcase();
    loadHomeMarquee();
    initFeatureAccordion();
    initAchievementsTabs();
    loadAchieveSolarGallery();
    initGuideTocAndSurvey();
    loadHomeGuides();
    loadHomeGallery();
    loadTestimonials();
    initEnergyCalculator();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPageFeatures);
  } else {
    initPageFeatures();
  }

  document.addEventListener('partialsLoaded', initHeaderFooterUI);
})();
