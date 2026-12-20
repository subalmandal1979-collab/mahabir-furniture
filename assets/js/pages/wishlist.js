/* ==========================================================================
   Mahabir Furniture — Wishlist Page
   ========================================================================== */

import { formatPrice } from '../config.js';
import { initFooter } from '../components/footer.js';
import { ICONS } from '../components/icons.js';
import { bindImageFallbacks, escapeHtml, sanitizeImageUrl, showToast } from '../components/modal.js';
import { initNavbar } from '../components/navbar.js';
import { addToCart, getWishlist, removeFromWishlist, subscribeStore } from '../state/store.js';
import { getLocalizedProduct, onLangChange, t } from '../utils/i18n.js';

function initWishlistPage() {
  initNavbar();
  initFooter();
  subscribeStore(() => renderWishlist());
  onLangChange(() => renderWishlist());
}

function renderWishlist() {
  const root = document.getElementById('wishlist-root');
  const items = getWishlist();

  if (!items.length) {
    root.innerHTML = `
      <div class="state-panel">
        <h2 class="state-panel__title">${escapeHtml(t('wish_empty_title'))}</h2>
        <p class="state-panel__desc">${escapeHtml(t('wish_empty_desc'))}</p>
        <a href="shop" class="btn btn--primary">${escapeHtml(t('wish_explore'))}</a>
      </div>
    `;
    return;
  }

  root.innerHTML = `
    <div class="grid grid--3">
      ${items.map((item) => {
        const locName = getLocalizedProduct(item).name;
        const catLabel = item.category_slug ? t(`cat_${item.category_slug}`, item.category_name || 'Showroom') : (item.category_name || 'Showroom');
        return `
        <article class="product-card">
          <div class="product-card__media">
            <a href="product?slug=${encodeURIComponent(item.slug)}">
              <img src="${escapeHtml(sanitizeImageUrl(item.image))}" alt="${escapeHtml(locName)}" class="product-card__img" loading="lazy" data-fallback="assets/images/prod-steel-almirah.jpg">
            </a>
            <button type="button" class="product-card__wishlist is-active" data-remove-wish="${escapeHtml(item.id)}" aria-label="Remove ${escapeHtml(locName)} from wishlist">
              ${ICONS.close}
            </button>
          </div>
          <div class="product-card__body">
            <div class="product-card__meta">
              <span>${escapeHtml(catLabel)}</span>
              <span>${formatPrice(item.price)}</span>
            </div>
            <a href="product?slug=${encodeURIComponent(item.slug)}" class="product-card__title">${escapeHtml(locName)}</a>
            <p style="font-size:0.82rem;color:var(--color-stone);margin-bottom:0.75rem;">${escapeHtml(item.dimensions || '')}</p>
            <button type="button" class="btn btn--outline btn--sm btn--block" data-move-cart="${escapeHtml(item.id)}">${escapeHtml(t('wish_move_cart'))}</button>
          </div>
        </article>
      `;
      }).join('')}
    </div>
  `;
  bindImageFallbacks(root);

  root.querySelectorAll('[data-remove-wish]').forEach((btn) => {
    btn.addEventListener('click', () => {
      removeFromWishlist(btn.dataset.removeWish);
      showToast('Piece removed from wishlist.');
    });
  });

  root.querySelectorAll('[data-move-cart]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = items.find((i) => i.id === btn.dataset.moveCart);
      if (!item) return;
      addToCart({ ...item, images: [item.image] }, item.variants?.[0]?.name || 'Standard Finish', 1);
      removeFromWishlist(item.id);
      showToast(`${item.name} moved to your cart.`);
    });
  });
}

initWishlistPage();
