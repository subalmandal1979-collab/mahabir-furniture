/* ==========================================================================
   Mahabir Furniture — Reusable Editorial Product Card Component
   ========================================================================== */

import { formatPrice } from '../config.js';
import { addToCart, isInWishlist, toggleWishlist } from '../state/store.js';
import { ICONS } from './icons.js';
import { bindImageFallbacks, escapeHtml, sanitizeImageUrl, showToast } from './modal.js';
import { getLocalizedCategoryLabel, getLocalizedProduct, t } from '../utils/i18n.js';

export function formatStockLabel(status) {
  switch (status) {
    case 'in_stock': return t('stock_in_stock', 'In Showroom');
    case 'low_stock': return t('stock_low_stock', 'Limited Pieces');
    case 'made_to_order': return t('stock_made_to_order', 'Made to Order');
    case 'out_of_stock': return t('stock_out_of_stock', 'Currently Reserved');
    default: return t('stock_available', 'Available');
  }
}

export function renderProductCard(product, index = 0) {
  const loc = getLocalizedProduct(product);
  const fallbackImg = 'assets/images/prod-steel-almirah.jpg';
  const primaryImg = sanitizeImageUrl(product.images?.[0], fallbackImg);
  const wished = isInWishlist(product.id);
  const href = `product?slug=${encodeURIComponent(product.slug)}`;
  const catLabel = getLocalizedCategoryLabel(product.category_slug, product.category_name);

  const hasSale = Number(product.mrp_price || 0) > Number(product.price || 0);
  const discountPct = hasSale
    ? Math.round(((Number(product.mrp_price) - Number(product.price)) / Number(product.mrp_price)) * 100)
    : 0;

  const swatchesHtml = (product.variants || [])
    .slice(0, 4)
    .map((v) => `<span class="swatch-dot" style="background-color:${escapeHtml(v.hex || '#5B3A29')}" title="${escapeHtml(v.name)}"></span>`)
    .join('');

  const card = document.createElement('article');
  card.className = 'product-card';
  card.setAttribute('data-reveal', '');
  card.setAttribute('data-reveal-delay', String((index % 4) + 1));

  card.innerHTML = `
    <div class="product-card__media">
      <a href="${href}" aria-label="View ${escapeHtml(loc.name)}">
        <img class="product-card__img product-card__img--primary" src="${escapeHtml(primaryImg)}" alt="${escapeHtml(loc.name)}" loading="lazy" decoding="async" data-fallback="${fallbackImg}">
      </a>
      ${hasSale ? `<span class="product-card__sale-badge">${escapeHtml(t('card_sale', 'Sale'))}</span>` : ''}
      ${product.is_bestseller ? `<span class="product-card__tag">${escapeHtml(t('card_popular', 'Popular'))}</span>` : ''}
      <button type="button" class="product-card__wishlist ${wished ? 'is-active' : ''}" data-wish-btn aria-label="${wished ? 'Remove from wishlist' : 'Save to wishlist'}" aria-pressed="${wished}">
        ${wished ? ICONS.heartFilled : ICONS.heart}
      </button>
      <div class="product-card__quick-bar">
        <button type="button" class="btn btn--gold btn--sm btn--block" data-quick-add ${product.stock_status === 'out_of_stock' ? 'disabled' : ''}>
          ${product.stock_status === 'out_of_stock' ? escapeHtml(t('card_reserved', 'Reserved')) : escapeHtml(t('card_add_selection', 'Add to Selection'))}
        </button>
      </div>
    </div>
    <div class="product-card__body">
      <div class="product-card__meta">
        <span>${escapeHtml(catLabel)}</span>
        <span>${escapeHtml(formatStockLabel(product.stock_status))}</span>
      </div>
      <a href="${href}" class="product-card__title">${escapeHtml(loc.name)}</a>
      <div class="product-card__footer">
        <div class="product-card__price-wrap">
          <span class="product-card__price">${formatPrice(product.price)}</span>
          ${hasSale ? `<del class="product-card__mrp">${formatPrice(product.mrp_price)}</del><span class="product-card__discount">${discountPct}% ${escapeHtml(t('card_off', 'OFF'))}</span>` : ''}
        </div>
        <div class="swatch-row">${swatchesHtml}</div>
      </div>
    </div>
  `;
  bindImageFallbacks(card, fallbackImg);

  const wishBtn = card.querySelector('[data-wish-btn]');
  wishBtn.addEventListener('click', () => {
    const added = toggleWishlist(product);
    wishBtn.classList.toggle('is-active', added);
    wishBtn.setAttribute('aria-pressed', String(added));
    wishBtn.innerHTML = added ? ICONS.heartFilled : ICONS.heart;
    showToast(added ? `${product.name} saved to wishlist.` : `${product.name} removed from wishlist.`);
  });

  const quickAddBtn = card.querySelector('[data-quick-add]');
  quickAddBtn.addEventListener('click', () => {
    addToCart(product, product.variants?.[0]?.name || 'Standard Finish', 1);
    quickAddBtn.blur();
    showToast(`${product.name} added to your selection.`);
  });

  return card;
}

export function renderSkeletonGrid(container, count = 4) {
  container.innerHTML = '';
  for (let i = 0; i < count; i += 1) {
    const skel = document.createElement('div');
    skel.className = 'skeleton-card';
    skel.innerHTML = `
      <div class="skeleton-box skeleton-box--media"></div>
      <div class="skeleton-box skeleton-box--line skeleton-box--short"></div>
      <div class="skeleton-box skeleton-box--line"></div>
    `;
    container.appendChild(skel);
  }
}
