/* ==========================================================================
   Mahabir Furniture — Walnut Sticky Header, Mobile Drawer, Search & Cart Drawer
   ========================================================================== */

import { buildWhatsAppUrl, formatPrice, getLiveShowroomConfig } from '../config.js';
import { getProducts } from '../services/catalogService.js';
import { getSiteSettings } from '../services/siteSettingsService.js';
import { getStoreState, removeFromCart, subscribeStore, updateCartQuantity } from '../state/store.js';
import { applyDomTranslations, getLang, getLocalizedProduct, onLangChange, t, toggleLang } from '../utils/i18n.js';
import { ICONS } from './icons.js';
import { bindImageFallbacks, escapeHtml, sanitizeImageUrl, sanitizeUrl } from './modal.js';
import { initInteractiveMotion } from './scrollReveal.js';

const NAV_LINKS = [
  { key: 'nav_home', label: 'Home', href: '/', match: 'index' },
  { key: 'nav_shop_all', label: 'Catalog', href: 'shop', match: 'shop' },
  { key: 'nav_almirah', label: 'Almirah', href: 'category?slug=almirah-wardrobe', match: 'almirah-wardrobe' },
  { key: 'nav_beds', label: 'Beds', href: 'category?slug=beds-mattresses', match: 'beds-mattresses' },
  { key: 'nav_mandir', label: 'Mandir', href: 'category?slug=mandir-pooja', match: 'mandir-pooja' },
  { key: 'nav_sofa', label: 'Sofas', href: 'category?slug=sofa-seating', match: 'sofa-seating' },
  { key: 'nav_showroom', label: 'Store Location', href: 'contact', match: 'contact' },
];

export function initNavbar() {
  const rawSlug = (window.location.pathname.split('/').pop() || 'index').replace(/\.html$/i, '');
  const currentFile = rawSlug || 'index';
  const currentQuery = window.location.search || '';
  const mount = document.getElementById('site-header-mount');
  if (!mount) return;
  const liveCfg = getLiveShowroomConfig();

  const isNavActive = (link) =>
    (currentFile === link.match && !link.href.includes('?')) ||
    (link.href.includes('?') && currentQuery.includes(link.match));

  mount.innerHTML = `
    <a href="#main-content" class="skip-link">Skip to main content</a>
    <header class="site-header" id="site-header">
      <div class="container header-inner">
        <div style="display:flex;align-items:center;gap:0.75rem;">
          <button type="button" class="mobile-menu-toggle" id="mobile-menu-open" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-drawer">
            ${ICONS.menu}
            <span data-i18n="nav_menu">${escapeHtml(t('nav_menu', 'Menu'))}</span>
          </button>

          <a href="/" class="header-brand" aria-label="${escapeHtml(liveCfg.brandName)} Home">
            <img class="header-brand__logo" id="nav-brand-logo" src="${escapeHtml(sanitizeImageUrl(liveCfg.logoUrl, 'assets/images/logo-mahabir.jpg'))}" alt="${escapeHtml(liveCfg.brandName)} logo">
            <span class="header-brand__text">
              <span class="header-brand__name" id="nav-brand-title">${escapeHtml(liveCfg.brandHeaderTitle || 'Mahabir')}</span>
              <span class="header-brand__sub" id="nav-brand-sub">${escapeHtml(getLang() === 'bn' && (!liveCfg.brandHeaderSub || liveCfg.brandHeaderSub === 'Steel Furniture Supplier') ? t('nav_brand_sub') : (liveCfg.brandHeaderSub || t('nav_brand_sub')))}</span>
            </span>
          </a>
        </div>

        <nav class="header-nav" aria-label="Primary navigation">
          ${NAV_LINKS.map((link) => `
            <a href="${link.href}" class="header-nav__link" data-i18n="${link.key}" ${isNavActive(link) ? 'aria-current="page"' : ''}>
              ${escapeHtml(t(link.key, link.label))}
            </a>
          `).join('')}
        </nav>

        <div class="header-actions">
          <button type="button" class="lang-toggle-btn" id="lang-toggle-btn" aria-label="Switch language between English and Bengali">
            <span class="lang-opt ${getLang() !== 'bn' ? 'is-active' : ''}">EN</span><span class="lang-opt ${getLang() === 'bn' ? 'is-active' : ''}">বাং</span>
          </button>
          <button type="button" class="header-action-btn" id="search-open-btn" aria-label="Search catalog">
            ${ICONS.search}
          </button>
          <a href="wishlist" class="header-action-btn" aria-label="Wishlist">
            ${ICONS.heart}
            <span class="header-badge" data-wishlist-badge data-count="0"></span>
          </a>
          <button type="button" class="header-action-btn" id="nav-cart-open-btn" aria-label="Open cart drawer">
            ${ICONS.bag}
            <span class="header-badge" data-cart-badge data-count="0"></span>
          </button>
        </div>
      </div>
      <span class="scroll-progress-bar" id="scroll-progress-bar" aria-hidden="true"></span>
    </header>

    <div class="drawer-backdrop" id="drawer-backdrop" aria-hidden="true"></div>
    <aside class="mobile-drawer" id="mobile-drawer" aria-label="Mobile navigation" aria-hidden="true">
      <div class="mobile-drawer__head">
        <span class="eyebrow" id="drawer-brand-eyebrow">${escapeHtml(liveCfg.brandName)}</span>
        <button type="button" class="header-action-btn" id="mobile-menu-close" aria-label="Close navigation menu" style="color:var(--color-charcoal);">
          ${ICONS.close}
        </button>
      </div>
      <nav class="mobile-drawer__nav" aria-label="Mobile links">
        ${NAV_LINKS.map((link) => `<a href="${link.href}" class="mobile-drawer__link" data-i18n="${link.key}">${escapeHtml(t(link.key, link.label))}</a>`).join('')}
        <a href="wishlist" class="mobile-drawer__link" data-i18n="nav_wishlist">${escapeHtml(t('nav_wishlist', 'Wishlist'))}</a>
        <a href="cart" class="mobile-drawer__link" data-i18n="nav_cart">${escapeHtml(t('nav_cart', 'Shopping Cart'))}</a>
        <a href="admin" class="mobile-drawer__link" data-i18n="nav_admin">${escapeHtml(t('nav_admin', 'Admin Portal'))}</a>
        <button type="button" class="btn btn--outline btn--sm" id="drawer-lang-toggle-btn" style="margin-top:0.75rem;align-self:flex-start;">
          ${getLang() === 'bn' ? 'Switch to English (EN)' : 'বাংলায় দেখুন (বাংলা)'}
        </button>
      </nav>
      <div class="mobile-drawer__meta">
        <span id="drawer-address">${escapeHtml(liveCfg.showroomAddress)}</span>
        <span id="drawer-phone">${escapeHtml(liveCfg.showroomPhone)}</span>
      </div>
    </aside>

    <aside class="cart-drawer" id="cart-drawer" aria-label="Shopping cart drawer" aria-hidden="true">
      <div class="cart-drawer__head">
        <h2 style="font-size:1.25rem;font-weight:700;" data-i18n="nav_cart">${escapeHtml(t('nav_cart', 'Your Cart'))}</h2>
        <button type="button" class="header-action-btn" id="cart-drawer-close" aria-label="Close cart drawer" style="color:var(--color-charcoal);">
          ${ICONS.close}
        </button>
      </div>
      <div class="cart-drawer__body" id="cart-drawer-body"></div>
      <div class="cart-drawer__foot" id="cart-drawer-foot"></div>
    </aside>

    <div class="search-overlay" id="search-overlay" role="dialog" aria-modal="true" aria-label="Catalog search" aria-hidden="true">
      <div class="search-overlay__top">
        <button type="button" class="header-action-btn" id="search-close-btn" aria-label="Close search" style="color:var(--color-charcoal);">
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

  let latestShowroom = liveCfg;

  // Language toggle handlers (EN | বাংলা)
  const syncLangButtons = () => {
    const isBn = getLang() === 'bn';
    const hdrBtn = document.getElementById('lang-toggle-btn');
    const drwBtn = document.getElementById('drawer-lang-toggle-btn');
    const subEl = document.getElementById('nav-brand-sub');
    const drawerAddr = document.getElementById('drawer-address');
    if (hdrBtn) {
      hdrBtn.innerHTML = `<span class="lang-opt ${!isBn ? 'is-active' : ''}">EN</span><span class="lang-opt ${isBn ? 'is-active' : ''}">বাং</span>`;
    }
    if (drwBtn) drwBtn.textContent = isBn ? 'Switch to English (EN)' : 'বাংলায় দেখুন (বাংলা)';
    if (subEl) {
      const customSub = latestShowroom?.brandHeaderSub;
      subEl.textContent = isBn && (!customSub || customSub === 'Steel Furniture Supplier')
        ? t('nav_brand_sub')
        : (customSub || 'Steel Furniture Supplier');
    }
    if (drawerAddr) {
      const customAddr = latestShowroom?.showroomAddress;
      drawerAddr.textContent = isBn && (!customAddr || customAddr.includes('Baguihati'))
        ? t('footer_address')
        : (customAddr || t('footer_address'));
    }
  };
  document.getElementById('lang-toggle-btn')?.addEventListener('click', () => {
    toggleLang();
    syncLangButtons();
  });
  document.getElementById('drawer-lang-toggle-btn')?.addEventListener('click', () => {
    toggleLang();
    syncLangButtons();
  });
  onLangChange(() => syncLangButtons());
  applyDomTranslations();
  initInteractiveMotion();

  const drawer = document.getElementById('mobile-drawer');
  const cartDrawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const openBtn = document.getElementById('mobile-menu-open');
  const closeBtn = document.getElementById('mobile-menu-close');
  const cartOpenBtn = document.getElementById('nav-cart-open-btn');
  const cartCloseBtn = document.getElementById('cart-drawer-close');

  const setDrawer = (open) => {
    if (open) cartDrawer.classList.remove('is-open');
    drawer.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    openBtn?.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) closeBtn?.focus();
    else openBtn?.focus();
  };

  const setCartDrawer = (open) => {
    if (open) drawer.classList.remove('is-open');
    cartDrawer.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    cartDrawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) cartCloseBtn?.focus();
  };

  const renderCartDrawer = () => {
    const bodyEl = document.getElementById('cart-drawer-body');
    const footEl = document.getElementById('cart-drawer-foot');
    if (!bodyEl || !footEl) return;
    const { cart, cartSubtotal } = getStoreState();

    if (!cart.length) {
      bodyEl.innerHTML = `
        <div style="text-align:center;margin:auto;padding:2rem 1rem;">
          <p style="font-size:1.1rem;font-weight:600;">${escapeHtml(t('cart_empty_title'))}</p>
          <p style="font-size:0.85rem;color:var(--color-stone);margin-top:0.5rem;">${escapeHtml(t('cart_empty_desc'))}</p>
          <a href="shop" class="btn btn--primary btn--block" style="margin-top:1.25rem;">${escapeHtml(t('cart_explore'))}</a>
        </div>
      `;
      footEl.innerHTML = '';
      return;
    }

    bodyEl.innerHTML = cart.map((item, idx) => {
      const locName = getLocalizedProduct(item).name;
      return `
      <div class="cart-drawer__item" data-cd-idx="${idx}">
        <img src="${escapeHtml(sanitizeImageUrl(item.image))}" alt="${escapeHtml(locName)}" data-fallback="assets/images/prod-steel-almirah.jpg">
        <div>
          <a href="product?slug=${encodeURIComponent(item.slug)}" style="font-weight:600;font-size:0.9rem;">${escapeHtml(locName)}</a>
          <div style="font-size:0.76rem;color:var(--color-stone);margin-top:0.15rem;">${escapeHtml(item.variant)}</div>
          <div style="display:flex;align-items:center;gap:0.5rem;margin-top:0.45rem;">
            <button type="button" class="btn btn--outline btn--sm" data-cd-step="-1" style="padding:0.2rem 0.55rem;">-</button>
            <span style="font-size:0.82rem;font-weight:600;">${item.quantity}</span>
            <button type="button" class="btn btn--outline btn--sm" data-cd-step="1" style="padding:0.2rem 0.55rem;">+</button>
            <button type="button" data-cd-rm style="margin-left:auto;font-size:0.74rem;color:var(--color-danger);">${escapeHtml(t('cart_remove'))}</button>
          </div>
        </div>
        <div style="font-weight:700;font-size:0.88rem;">${formatPrice(item.price * item.quantity)}</div>
      </div>
    `;
    }).join('');
    bindImageFallbacks(bodyEl);

    bodyEl.querySelectorAll('.cart-drawer__item').forEach((row) => {
      const item = cart[Number(row.dataset.cdIdx)];
      row.querySelectorAll('[data-cd-step]').forEach((btn) => {
        btn.addEventListener('click', () => {
          updateCartQuantity(item.id, item.variant, item.quantity + Number(btn.dataset.cdStep));
        });
      });
      row.querySelector('[data-cd-rm]').addEventListener('click', () => {
        removeFromCart(item.id, item.variant);
      });
    });

    const summaryLines = cart.map((i) => `• ${i.quantity}× ${i.name} (${i.variant})`).join('\n');
    const waUrl = buildWhatsAppUrl(`Hello Mahabir Furniture, I want an estimate for:\n${summaryLines}\nSubtotal: ${formatPrice(cartSubtotal)}`);

    footEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;font-weight:700;font-size:1rem;margin-bottom:0.25rem;">
        <span>${escapeHtml(t('cart_est_total'))}</span>
        <span>${formatPrice(cartSubtotal)}</span>
      </div>
      <a href="cart" class="btn btn--primary btn--block">${escapeHtml(t('cart_view_full'))}</a>
      <a href="${escapeHtml(sanitizeUrl(waUrl))}" target="_blank" rel="noopener noreferrer" class="btn btn--outline btn--block">${escapeHtml(t('cart_send_wa'))}</a>
    `;
  };

  subscribeStore(({ cartCount, wishlistCount }) => {
    document.querySelectorAll('[data-cart-badge]').forEach((el) => {
      el.dataset.count = String(cartCount);
      el.textContent = cartCount > 0 ? String(cartCount) : '';
    });
    document.querySelectorAll('[data-wishlist-badge]').forEach((el) => {
      el.dataset.count = String(wishlistCount);
      el.textContent = wishlistCount > 0 ? String(wishlistCount) : '';
    });
    renderCartDrawer();
  });
  onLangChange(() => renderCartDrawer());

  openBtn?.addEventListener('click', () => setDrawer(true));
  closeBtn?.addEventListener('click', () => setDrawer(false));
  cartOpenBtn?.addEventListener('click', () => setCartDrawer(true));
  cartCloseBtn?.addEventListener('click', () => setCartDrawer(false));
  backdrop?.addEventListener('click', () => {
    setDrawer(false);
    setCartDrawer(false);
  });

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
      searchOpenBtn?.focus();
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

    searchResults.innerHTML = matches.map((p) => {
      const loc = getLocalizedProduct(p);
      return `
      <a href="product?slug=${encodeURIComponent(p.slug)}" class="product-card" style="gap:0.65rem;">
        <div class="product-card__media" style="aspect-ratio:4/4;">
          <img src="${escapeHtml(sanitizeImageUrl(p.images?.[0]))}" alt="${escapeHtml(loc.name)}" class="product-card__img" loading="lazy">
        </div>
        <div>
          <div class="product-card__meta"><span>${escapeHtml(t(`cat_${p.category_slug}`, p.category_name))}</span></div>
          <div class="product-card__title" style="font-size:1.05rem;">${escapeHtml(loc.name)}</div>
          <div class="product-card__price">${formatPrice(p.price)}</div>
        </div>
      </a>
    `;
    }).join('');
  };

  searchOpenBtn?.addEventListener('click', () => setSearch(true));
  searchCloseBtn?.addEventListener('click', () => setSearch(false));
  searchInput?.addEventListener('input', (e) => renderSearchMatches(e.target.value));
  searchForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = searchInput.value.trim();
    window.location.href = q ? `shop?q=${encodeURIComponent(q)}` : 'shop';
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (drawer.classList.contains('is-open')) setDrawer(false);
      if (cartDrawer.classList.contains('is-open')) setCartDrawer(false);
      if (searchOverlay.classList.contains('is-open')) setSearch(false);
    }
  });

  getSiteSettings()
    .then(({ showroom }) => {
      if (!showroom) return;
      latestShowroom = { ...liveCfg, ...showroom };
      const logoEl = document.getElementById('nav-brand-logo');
      const titleEl = document.getElementById('nav-brand-title');
      const drawerBrand = document.getElementById('drawer-brand-eyebrow');
      const drawerPhone = document.getElementById('drawer-phone');
      if (logoEl && showroom.logoUrl) logoEl.src = sanitizeImageUrl(showroom.logoUrl, 'assets/images/logo-mahabir.jpg');
      if (titleEl) titleEl.textContent = showroom.brandHeaderTitle || 'Mahabir';
      if (drawerBrand) drawerBrand.textContent = showroom.brandName || 'Mahabir Furniture';
      if (drawerPhone) drawerPhone.textContent = showroom.showroomPhone || '';
      syncLangButtons();
    })
    .catch(() => {});
}
