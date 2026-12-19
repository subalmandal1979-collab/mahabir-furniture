/* ==========================================================================
   Mahabir Furniture — Accessible Header, Mobile Drawer & Instant Search
   ========================================================================== */

import { getLiveShowroomConfig, formatPrice } from '../config.js';
import { getProducts } from '../services/catalogService.js';
import { getSiteSettings } from '../services/siteSettingsService.js';
import { subscribeStore } from '../state/store.js';
import { ICONS } from './icons.js';
import { escapeHtml, sanitizeImageUrl } from './modal.js';
import { applyDomTranslations, getLang, t, toggleLang } from '../utils/i18n.js';

const NAV_LINKS = [
  { key: 'nav_shop_all', label: 'Shop All', href: 'shop.html', match: 'shop.html' },
  { key: 'nav_categories', label: 'Categories', href: 'category.html', match: 'category.html' },
  { key: 'nav_about', label: 'About Us', href: 'about.html', match: 'about.html' },
  { key: 'nav_showroom', label: 'Showroom', href: 'contact.html', match: 'contact.html' },
];

export function initNavbar({ transparent = false } = {}) {
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';
  const mount = document.getElementById('site-header-mount');
  if (!mount) return;
  const liveCfg = getLiveShowroomConfig();

  mount.innerHTML = `
    <a href="#main-content" class="skip-link">Skip to main content</a>
    <header class="site-header ${transparent ? 'site-header--transparent' : 'site-header--solid'}" id="site-header">
      <div class="container header-inner">
        <nav class="header-nav" aria-label="Primary navigation">
          ${NAV_LINKS.map((link) => `
            <a href="${link.href}" class="header-nav__link" data-i18n="${link.key}" ${currentFile === link.match ? 'aria-current="page"' : ''}>
              ${escapeHtml(t(link.key, link.label))}
            </a>
          `).join('')}
        </nav>

        <button type="button" class="mobile-menu-toggle" id="mobile-menu-open" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-drawer">
          ${ICONS.menu}
          <span data-i18n="nav_menu">${escapeHtml(t('nav_menu', 'Menu'))}</span>
        </button>

        <a href="index.html" class="header-brand" aria-label="${escapeHtml(liveCfg.brandName)} Home">
          <img class="header-brand__logo" id="nav-brand-logo" src="${escapeHtml(sanitizeImageUrl(liveCfg.logoUrl, 'assets/images/logo-mahabir.jpg'))}" alt="${escapeHtml(liveCfg.brandName)} logo">
          <span class="header-brand__text">
            <span class="header-brand__name" id="nav-brand-title">${escapeHtml(liveCfg.brandHeaderTitle || 'Mahabir')}</span>
            <span class="header-brand__sub" id="nav-brand-sub">${escapeHtml(liveCfg.brandHeaderSub || 'Steel Furniture Supplier')}</span>
          </span>
        </a>

        <div class="header-actions">
          <button type="button" class="lang-toggle-btn" id="lang-toggle-btn" aria-label="Switch language between English and Bengali">
            ${getLang() === 'bn' ? 'EN' : 'বাংলা'}
          </button>
          <button type="button" class="header-action-btn" id="search-open-btn" aria-label="Search catalog">
            ${ICONS.search}
            <span class="header-action-label" data-i18n="nav_search">${escapeHtml(t('nav_search', 'Search'))}</span>
          </button>
          <a href="wishlist.html" class="header-action-btn" aria-label="Wishlist">
            ${ICONS.heart}
            <span class="header-badge" data-wishlist-badge data-count="0"></span>
          </a>
          <a href="cart.html" class="header-action-btn" aria-label="Shopping cart">
            ${ICONS.bag}
            <span class="header-badge" data-cart-badge data-count="0"></span>
          </a>
        </div>
      </div>
    </header>

    <div class="drawer-backdrop" id="drawer-backdrop" aria-hidden="true"></div>
    <aside class="mobile-drawer" id="mobile-drawer" aria-label="Mobile navigation" aria-hidden="true">
      <div class="mobile-drawer__head">
        <span class="eyebrow" id="drawer-brand-eyebrow">${escapeHtml(liveCfg.brandName)}</span>
        <button type="button" class="header-action-btn" id="mobile-menu-close" aria-label="Close navigation menu">
          ${ICONS.close}
        </button>
      </div>
      <nav class="mobile-drawer__nav" aria-label="Mobile links">
        <a href="index.html" class="mobile-drawer__link" data-i18n="nav_home">${escapeHtml(t('nav_home', 'Home'))}</a>
        ${NAV_LINKS.map((link) => `<a href="${link.href}" class="mobile-drawer__link" data-i18n="${link.key}">${escapeHtml(t(link.key, link.label))}</a>`).join('')}
        <a href="wishlist.html" class="mobile-drawer__link" data-i18n="nav_wishlist">${escapeHtml(t('nav_wishlist', 'Wishlist'))}</a>
        <a href="cart.html" class="mobile-drawer__link" data-i18n="nav_cart">${escapeHtml(t('nav_cart', 'Shopping Cart'))}</a>
        <a href="admin.html" class="mobile-drawer__link" data-i18n="nav_admin">${escapeHtml(t('nav_admin', 'Admin Portal'))}</a>
        <button type="button" class="btn btn--outline btn--sm" id="drawer-lang-toggle-btn" style="margin-top:0.75rem;align-self:flex-start;">
          ${getLang() === 'bn' ? 'Switch to English (EN)' : 'বাংলায় দেখুন (বাংলা)'}
        </button>
      </nav>
      <div class="mobile-drawer__meta">
        <span id="drawer-address">${escapeHtml(liveCfg.showroomAddress)}</span>
        <span id="drawer-phone">${escapeHtml(liveCfg.showroomPhone)}</span>
      </div>
    </aside>

    <div class="search-overlay" id="search-overlay" role="dialog" aria-modal="true" aria-label="Catalog search" aria-hidden="true">
      <div class="search-overlay__top">
        <button type="button" class="header-action-btn" id="search-close-btn" aria-label="Close search">
          ${ICONS.close}
          <span data-i18n="nav_close">${escapeHtml(t('nav_close', 'Close'))}</span>
        </button>
      </div>
      <div class="search-overlay__inner">
        <form class="search-overlay__form" id="search-overlay-form">
          <input type="search" class="search-overlay__input" id="search-overlay-input" data-i18n-placeholder="search_placeholder" placeholder="${escapeHtml(t('search_placeholder'))}" autocomplete="off">
          <button type="submit" class="btn btn--primary btn--sm" data-i18n="nav_explore">${escapeHtml(t('nav_explore', 'Explore'))}</button>
        </form>
        <div class="search-overlay__results" id="search-overlay-results"></div>
      </div>
    </div>
  `;

  // Language toggle handlers (EN | বাংলা)
  const syncLangButtons = () => {
    const isBn = getLang() === 'bn';
    const hdrBtn = document.getElementById('lang-toggle-btn');
    const drwBtn = document.getElementById('drawer-lang-toggle-btn');
    if (hdrBtn) hdrBtn.textContent = isBn ? 'EN' : 'বাংলা';
    if (drwBtn) drwBtn.textContent = isBn ? 'Switch to English (EN)' : 'বাংলায় দেখুন (বাংলা)';
  };
  document.getElementById('lang-toggle-btn')?.addEventListener('click', () => {
    toggleLang();
    syncLangButtons();
  });
  document.getElementById('drawer-lang-toggle-btn')?.addEventListener('click', () => {
    toggleLang();
    syncLangButtons();
  });
  applyDomTranslations();

  // Transparent header scroll transition
  const header = document.getElementById('site-header');
  if (transparent && header) {
    const syncScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 48);
    };
    window.addEventListener('scroll', syncScroll, { passive: true });
    syncScroll();
  }

  // Subscribe badges to store
  subscribeStore(({ cartCount, wishlistCount }) => {
    document.querySelectorAll('[data-cart-badge]').forEach((el) => {
      el.dataset.count = String(cartCount);
      el.textContent = cartCount > 0 ? String(cartCount) : '';
    });
    document.querySelectorAll('[data-wishlist-badge]').forEach((el) => {
      el.dataset.count = String(wishlistCount);
      el.textContent = wishlistCount > 0 ? String(wishlistCount) : '';
    });
  });

  // Mobile drawer handlers
  const drawer = document.getElementById('mobile-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const openBtn = document.getElementById('mobile-menu-open');
  const closeBtn = document.getElementById('mobile-menu-close');

  const setDrawer = (open) => {
    drawer.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    openBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) closeBtn.focus();
    else openBtn.focus();
  };

  openBtn?.addEventListener('click', () => setDrawer(true));
  closeBtn?.addEventListener('click', () => setDrawer(false));
  backdrop?.addEventListener('click', () => setDrawer(false));

  // Search overlay handlers
  const searchOverlay = document.getElementById('search-overlay');
  const searchOpenBtn = document.getElementById('search-open-btn');
  const searchCloseBtn = document.getElementById('search-close-btn');
  const searchInput = document.getElementById('search-overlay-input');
  const searchResults = document.getElementById('search-overlay-results');
  const searchForm = document.getElementById('search-overlay-form');
  let cachedProducts = null;

  const setSearch = async (open) => {
    searchOverlay.classList.toggle('is-open', open);
    searchOverlay.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      setTimeout(() => searchInput.focus(), 60);
      if (!cachedProducts) {
        cachedProducts = await getProducts();
        renderSearchMatches('');
      }
    } else {
      searchOpenBtn.focus();
    }
  };

  const renderSearchMatches = (query) => {
    if (!cachedProducts) return;
    const q = query.trim().toLowerCase();
    const matches = (q
      ? cachedProducts.filter((p) =>
          p.name.toLowerCase().includes(q) ||
          p.category_name.toLowerCase().includes(q) ||
          p.room.toLowerCase().includes(q) ||
          (p.materials || '').toLowerCase().includes(q)
        )
      : cachedProducts
    ).slice(0, 4);

    if (!matches.length) {
      searchResults.innerHTML = `<p class="section-lead" style="font-size:0.95rem;">No pieces found matching “${escapeHtml(query)}”.</p>`;
      return;
    }

    searchResults.innerHTML = matches.map((p) => `
      <a href="product.html?slug=${encodeURIComponent(p.slug)}" class="product-card" style="gap:0.65rem;">
        <div class="product-card__media" style="aspect-ratio:4/4;">
          <img src="${escapeHtml(sanitizeImageUrl(p.images?.[0]))}" alt="${escapeHtml(p.name)}" class="product-card__img" loading="lazy">
        </div>
        <div>
          <div class="product-card__meta"><span>${escapeHtml(p.category_name)}</span></div>
          <div class="product-card__title" style="font-size:1.05rem;">${escapeHtml(p.name)}</div>
          <div class="product-card__price">${formatPrice(p.price)}</div>
        </div>
      </a>
    `).join('');
  };

  searchOpenBtn?.addEventListener('click', () => setSearch(true));
  searchCloseBtn?.addEventListener('click', () => setSearch(false));
  searchInput?.addEventListener('input', (e) => renderSearchMatches(e.target.value));
  searchForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = searchInput.value.trim();
    window.location.href = q ? `shop.html?q=${encodeURIComponent(q)}` : 'shop.html';
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (drawer.classList.contains('is-open')) setDrawer(false);
      if (searchOverlay.classList.contains('is-open')) setSearch(false);
    }
  });

  // Sync brand/showroom text asynchronously if Supabase site_settings updates
  getSiteSettings()
    .then(({ showroom }) => {
      if (!showroom) return;
      const logoEl = document.getElementById('nav-brand-logo');
      const titleEl = document.getElementById('nav-brand-title');
      const subEl = document.getElementById('nav-brand-sub');
      const drawerBrand = document.getElementById('drawer-brand-eyebrow');
      const drawerAddr = document.getElementById('drawer-address');
      const drawerPhone = document.getElementById('drawer-phone');
      if (logoEl && showroom.logoUrl) logoEl.src = showroom.logoUrl;
      if (titleEl) titleEl.textContent = showroom.brandHeaderTitle || 'Mahabir';
      if (subEl) subEl.textContent = showroom.brandHeaderSub || 'Steel Furniture Supplier';
      if (drawerBrand) drawerBrand.textContent = showroom.brandName || 'Mahabir Furniture';
      if (drawerAddr) drawerAddr.textContent = showroom.showroomAddress || '';
      if (drawerPhone) drawerPhone.textContent = showroom.showroomPhone || '';
    })
    .catch(() => {});
}
