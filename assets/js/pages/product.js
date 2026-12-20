/* ==========================================================================
   Mahabir Furniture — Product Details Page (PDP)
   ========================================================================== */

import { buildWhatsAppUrl, formatPrice } from '../config.js';
import { initFooter } from '../components/footer.js';
import { ICONS } from '../components/icons.js';
import { bindImageFallbacks, escapeHtml, openModal, sanitizeImageUrl, showEnquirySuccessModal, showToast } from '../components/modal.js';
import { initNavbar } from '../components/navbar.js';
import { formatStockLabel, renderProductCard } from '../components/productCard.js';
import { initScrollReveal } from '../components/scrollReveal.js';
import { getProductBySlugOrId, getProducts } from '../services/catalogService.js';
import { submitEnquiry } from '../services/enquiryService.js';
import { addRecentlyViewed, addToCart, getRecentlyViewed, isInWishlist, toggleWishlist } from '../state/store.js';
import { getLocalizedLeadTime, getLocalizedProduct, onLangChange, t } from '../utils/i18n.js';

async function initProductPage() {
  initNavbar();
  initFooter();

  const root = document.getElementById('pdp-root');
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug') || params.get('id');

  try {
    const allProducts = await getProducts();
    const product = slug
      ? (await getProductBySlugOrId(slug))
      : allProducts[0];

    if (!product) {
      root.innerHTML = `
        <div class="state-panel">
          <h1 class="state-panel__title">Product Not Found</h1>
          <p class="state-panel__desc">This item may have been removed or updated in our showroom catalog.</p>
          <a href="shop" class="btn btn--primary">Return to Shop All</a>
        </div>
      `;
      return;
    }

    document.title = `${product.name} — Mahabir Furniture`;
    renderProductDetail(root, product);
    renderRelated(allProducts, product);
    addRecentlyViewed(product);
    onLangChange(() => {
      renderProductDetail(root, product);
      renderRelated(allProducts, product);
      renderRecentlyViewed(product.id);
    });
    renderRecentlyViewed(product.id);
    initScrollReveal();
  } catch (err) {
    console.error('Product details load error:', err);
    root.innerHTML = `
      <div class="state-panel">
        <h1 class="state-panel__title">Unable to Load Specification</h1>
        <p class="state-panel__desc">Please refresh or return to the catalog.</p>
        <a href="shop" class="btn btn--outline">Back to Catalog</a>
      </div>
    `;
  }
}

function renderProductDetail(root, product) {
  const loc = getLocalizedProduct(product);
  const locCatName = t(`cat_${product.category_slug}`, product.category_name);
  let selectedImageIdx = 0;
  let selectedVariant = product.variants?.[0]?.name || 'Signature Finish';
  let quantity = 1;
  const wished = isInWishlist(product.id);
  const stockClass = `status-pill--${product.stock_status.replace(/_/g, '-')}`;

  root.innerHTML = `
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="/">${escapeHtml(t('nav_home'))}</a>
      <span aria-hidden="true">/</span>
      <a href="category?slug=${encodeURIComponent(product.category_slug)}">${escapeHtml(locCatName)}</a>
      <span aria-hidden="true">/</span>
      <span>${escapeHtml(loc.name)}</span>
    </nav>

    <div class="pdp-grid">
      <div class="pdp-gallery">
        <div class="pdp-gallery__main">
          <img id="pdp-main-img" src="${escapeHtml(sanitizeImageUrl(product.images[0]))}" alt="${escapeHtml(product.name)}" data-fallback="assets/images/prod-steel-almirah.jpg">
        </div>
        ${product.images.length > 1 ? `
          <div class="pdp-gallery__thumbs" id="pdp-thumbs">
            ${product.images.slice(0, 5).map((src, i) => {
              const angleNames = ['Front', 'Back', 'Side', 'Top', 'Bottom'];
              const angle = angleNames[i] || `View ${i + 1}`;
              return `
                <button type="button" class="pdp-thumb ${i === 0 ? 'is-active' : ''}" data-img-idx="${i}" aria-label="${angle} view" title="${angle} view">
                  <img src="${escapeHtml(sanitizeImageUrl(src))}" alt="${escapeHtml(product.name)} — ${angle} view" loading="lazy" data-fallback="assets/images/prod-steel-almirah.jpg">
                </button>
              `;
            }).join('')}
          </div>
        ` : ''}
      </div>

      <div class="pdp-info">
        <span class="eyebrow">${escapeHtml(locCatName)}</span>
        <h1 class="pdp-title">${escapeHtml(loc.name)}</h1>

        <div class="pdp-price-row">
          <div style="display:flex;align-items:baseline;flex-wrap:wrap;gap:0.65rem;">
            <span class="pdp-price">${formatPrice(product.price)}</span>
            ${Number(product.mrp_price || 0) > Number(product.price || 0)
              ? `<del class="product-card__mrp" style="font-size:1rem;">${formatPrice(product.mrp_price)}</del><span class="product-card__discount" style="font-size:0.9rem;">${Math.round(((product.mrp_price - product.price) / product.mrp_price) * 100)}% ${escapeHtml(t('card_off', 'OFF'))}</span>`
              : ''}
          </div>
          <span class="status-pill ${stockClass}">${escapeHtml(formatStockLabel(product.stock_status))}</span>
        </div>

        <p class="pdp-desc">${escapeHtml(loc.description || loc.short_description)}</p>

        ${product.variants?.length ? `
          <div class="pdp-variants">
            <span class="form-label">${escapeHtml(t('pdp_finish_label', 'Finish / Colour'))}: <strong id="pdp-variant-label">${escapeHtml(selectedVariant)}</strong></span>
            <div class="variant-pills" id="pdp-variant-pills">
              ${product.variants.map((v, idx) => `
                <button type="button" class="variant-pill ${idx === 0 ? 'is-active' : ''}" data-variant="${escapeHtml(v.name)}">
                  <span class="swatch-dot" style="background-color:${escapeHtml(v.hex || '#5B3A29')}"></span>
                  <span>${escapeHtml(v.name)}</span>
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="pdp-actions">
          <div class="pdp-action-row">
            <div class="qty-stepper" aria-label="Quantity selector">
              <button type="button" id="qty-dec" aria-label="Decrease quantity">-</button>
              <span id="qty-val">1</span>
              <button type="button" id="qty-inc" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" class="btn btn--primary" id="pdp-add-cart" ${product.stock_status === 'out_of_stock' ? 'disabled' : ''}>
              ${product.stock_status === 'out_of_stock' ? escapeHtml(t('stock_out_of_stock')) : escapeHtml(t('pdp_add_cart'))}
            </button>
            <button type="button" class="btn btn--outline" id="pdp-wishlist-btn" aria-pressed="${wished}" aria-label="${wished ? 'Remove from wishlist' : 'Add to wishlist'}">
              ${wished ? ICONS.heartFilled : ICONS.heart}
            </button>
          </div>

          <div class="pdp-enquiry-row">
            <a href="${escapeHtml(buildWhatsAppMessage(product, selectedVariant))}" target="_blank" rel="noopener noreferrer" class="btn btn--charcoal" id="pdp-whatsapp-btn">
              ${ICONS.phone}
              <span>${escapeHtml(t('pdp_ask_wa'))}</span>
            </a>
            <button type="button" class="btn btn--outline" id="pdp-quote-btn">${escapeHtml(t('pdp_req_quote'))}</button>
          </div>
          <button type="button" class="btn btn--outline btn--sm" id="pdp-share-btn" style="align-self:flex-start;">
            ${ICONS.share}
            <span>${escapeHtml(t('pdp_share'))}</span>
          </button>
        </div>

        <dl class="pdp-specs">
          <div class="pdp-spec-row">
            <dt>SKU</dt>
            <dd>${escapeHtml(product.sku || 'Showroom Item')}</dd>
          </div>
          <div class="pdp-spec-row">
            <dt>${escapeHtml(t('pdp_dimensions'))}</dt>
            <dd>${escapeHtml(product.dimensions || 'Standard & custom sizes available')}</dd>
          </div>
          <div class="pdp-spec-row">
            <dt>${escapeHtml(t('pdp_materials'))}</dt>
            <dd>${escapeHtml(product.materials || 'Heavy-gauge steel / showroom grade finish')}</dd>
          </div>
          <div class="pdp-spec-row">
            <dt>${escapeHtml(t('pdp_availability'))}</dt>
            <dd>${escapeHtml(getLocalizedLeadTime(product.lead_time || 'In Showroom'))} (${product.stock_quantity} ${escapeHtml(t('pdp_avail_unit', 'available'))})</dd>
          </div>
          <div class="pdp-spec-row">
            <dt>${escapeHtml(t('pdp_room'))}</dt>
            <dd>${escapeHtml(t(`room_${product.room}`, product.room))}</dd>
          </div>
        </dl>
      </div>
    </div>
  `;
  bindImageFallbacks(root);

  const mainImg = document.getElementById('pdp-main-img');
  const thumbs = document.getElementById('pdp-thumbs');
  thumbs?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-img-idx]');
    if (!btn) return;
    selectedImageIdx = Number(btn.dataset.imgIdx);
    mainImg.src = sanitizeImageUrl(product.images[selectedImageIdx]);
    thumbs.querySelectorAll('.pdp-thumb').forEach((t) => t.classList.remove('is-active'));
    btn.classList.add('is-active');
  });

  mainImg?.addEventListener('click', () => {
    openModal({
      title: product.name,
      eyebrow: `${selectedVariant}`,
      bodyHtml: `<img src="${escapeHtml(sanitizeImageUrl(product.images[selectedImageIdx]))}" alt="${escapeHtml(product.name)}" style="width:100%;max-height:70vh;object-fit:contain;">`,
    });
  });

  const variantPills = document.getElementById('pdp-variant-pills');
  const whatsappBtn = document.getElementById('pdp-whatsapp-btn');
  variantPills?.addEventListener('click', (e) => {
    const pill = e.target.closest('[data-variant]');
    if (!pill) return;
    selectedVariant = pill.dataset.variant;
    document.getElementById('pdp-variant-label').textContent = selectedVariant;
    variantPills.querySelectorAll('.variant-pill').forEach((p) => p.classList.remove('is-active'));
    pill.classList.add('is-active');
    whatsappBtn.href = buildWhatsAppMessage(product, selectedVariant);
  });

  const qtyVal = document.getElementById('qty-val');
  document.getElementById('qty-dec').addEventListener('click', () => {
    quantity = Math.max(1, quantity - 1);
    qtyVal.textContent = String(quantity);
  });
  document.getElementById('qty-inc').addEventListener('click', () => {
    quantity = Math.min(20, quantity + 1);
    qtyVal.textContent = String(quantity);
  });

  document.getElementById('pdp-add-cart').addEventListener('click', () => {
    addToCart(product, selectedVariant, quantity);
    showToast(`${product.name} (${selectedVariant}) added to your cart.`);
  });

  const wishBtn = document.getElementById('pdp-wishlist-btn');
  wishBtn.addEventListener('click', () => {
    const added = toggleWishlist(product);
    wishBtn.setAttribute('aria-pressed', String(added));
    wishBtn.innerHTML = added ? ICONS.heartFilled : ICONS.heart;
    showToast(added ? 'Saved to your wishlist.' : 'Removed from wishlist.');
  });

  document.getElementById('pdp-quote-btn').addEventListener('click', () => {
    openQuotationModal(product, selectedVariant);
  });

  document.getElementById('pdp-share-btn')?.addEventListener('click', async () => {
    const shareUrl = window.location.href;
    const shareText = `${product.name} — ${formatPrice(product.price)} at Mahabir Furniture, Baguihati`;
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, text: shareText, url: shareUrl });
        return;
      } catch {
        // user cancelled or unsupported; fallback cleanly
      }
    }
    try {
      await navigator.clipboard?.writeText(shareUrl);
      showToast(t('pdp_share_copied'));
    } catch {
      window.open(buildWhatsAppUrl(`${shareText}\n${shareUrl}`), '_blank', 'noopener,noreferrer');
    }
  });
}

function buildWhatsAppMessage(product, variant) {
  return buildWhatsAppUrl(
    `Hello Mahabir Furniture (Baguihati), I would like to enquire about ${product.name} (SKU: ${product.sku || 'N/A'}) in ${variant} (${formatPrice(product.price)}).`
  );
}

function openQuotationModal(product, selectedVariant) {
  const loc = getLocalizedProduct(product);
  openModal({
    title: t('quote_title'),
    eyebrow: loc.name,
    bodyHtml: `
      <form id="quote-form" class="form-grid">
        <div class="form-field form-field--full">
          <label class="form-label" for="q-name">${escapeHtml(t('contact_name'))}</label>
          <input class="form-input" id="q-name" name="customer_name" required placeholder="${escapeHtml(t('contact_name_ph'))}">
        </div>
        <div class="form-field">
          <label class="form-label" for="q-phone">${escapeHtml(t('contact_phone'))}</label>
          <input class="form-input" id="q-phone" name="customer_phone" type="tel" required placeholder="+91 98...">
        </div>
        <div class="form-field">
          <label class="form-label" for="q-email">${escapeHtml(t('contact_email'))}</label>
          <input class="form-input" id="q-email" name="customer_email" type="email" placeholder="name@example.com">
        </div>
        <div class="form-field form-field--full">
          <label class="form-label" for="q-order-mode">${escapeHtml(t('quote_order_type'))}</label>
          <select class="form-select" id="q-order-mode" name="order_mode">
            <option value="Standard Showroom Piece">${escapeHtml(t('quote_opt_standard'))}</option>
            <option value="Custom Size / Gauge Request">${escapeHtml(t('quote_opt_custom'))}</option>
            <option value="Bulk / Hostel / Office Order">${escapeHtml(t('quote_opt_bulk'))}</option>
          </select>
        </div>
        <div class="form-field form-field--full">
          <label class="form-label" for="q-message">${escapeHtml(t('quote_size_notes'))}</label>
          <textarea class="form-textarea" id="q-message" name="message" placeholder="${escapeHtml(selectedVariant)}"></textarea>
        </div>
        <div class="form-field form-field--full">
          <button type="submit" class="btn btn--primary btn--block">${escapeHtml(t('quote_submit'))}</button>
        </div>
      </form>
    `,
    onMount: (backdrop, close) => {
      const form = backdrop.querySelector('#quote-form');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
        try {
          const fd = new FormData(form);
          const mode = fd.get('order_mode');
          const rawMsg = String(fd.get('message') || '').trim();
          const saved = await submitEnquiry({
            enquiry_type: 'product_quote',
            customer_name: fd.get('customer_name'),
            customer_email: fd.get('customer_email'),
            customer_phone: fd.get('customer_phone'),
            product_id: product.id,
            product_name: product.name,
            selected_variant: selectedVariant,
            message: mode ? `[${mode}] ${rawMsg}`.trim() : rawMsg,
          });
          showToast('Quotation request submitted. Our Baguihati showroom team will contact you shortly.');
          showEnquirySuccessModal(saved);
        } catch (err) {
          showToast(err.message || 'Could not submit quotation.', 'error');
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit Quotation Request';
        }
      });
    },
  });
}

function renderRelated(allProducts, current) {
  const grid = document.getElementById('pdp-related-grid');
  const related = allProducts
    .filter((p) => p.id !== current.id)
    .sort((a, b) => Number(b.category_slug === current.category_slug) - Number(a.category_slug === current.category_slug))
    .slice(0, 4);

  grid.innerHTML = '';
  related.forEach((p, idx) => grid.appendChild(renderProductCard(p, idx)));
}

function renderRecentlyViewed(currentId) {
  const section = document.getElementById('pdp-recent-section');
  const grid = document.getElementById('pdp-recent-grid');
  if (!section || !grid) return;

  const recent = getRecentlyViewed().filter((item) => item.id !== currentId);
  if (!recent.length) {
    section.hidden = true;
    return;
  }
  section.hidden = false;
  grid.innerHTML = '';
  recent.forEach((item, idx) => grid.appendChild(renderProductCard(item, idx)));
}

initProductPage();
