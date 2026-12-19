/* ==========================================================================
   Mahabir Furniture — Shopping Cart & Formal Quotation Page
   ========================================================================== */

import { buildWhatsAppUrl, formatPrice } from '../config.js';
import { initFooter } from '../components/footer.js';
import { ICONS } from '../components/icons.js';
import { bindImageFallbacks, escapeHtml, openModal, sanitizeImageUrl, sanitizeUrl, showToast } from '../components/modal.js';
import { initNavbar } from '../components/navbar.js';
import { submitEnquiry } from '../services/enquiryService.js';
import { clearCart, getStoreState, removeFromCart, subscribeStore, updateCartQuantity } from '../state/store.js';

function initCartPage() {
  initNavbar();
  initFooter();
  subscribeStore(() => renderCart());
}

function renderCart() {
  const root = document.getElementById('cart-root');
  const { cart, cartSubtotal } = getStoreState();

  if (!cart.length) {
    root.innerHTML = `
      <div class="state-panel">
        <h2 class="state-panel__title">Your Selection Is Empty</h2>
        <p class="state-panel__desc">Browse steel almirahs, beds, wardrobes, sofas, dining sets, and home essentials to build your quotation.</p>
        <a href="shop.html" class="btn btn--primary">Explore Shop All</a>
      </div>
    `;
    return;
  }

  const summaryLines = cart
    .map((item) => `• ${item.quantity}× ${item.name} (${item.variant}) — ${formatPrice(item.price * item.quantity)}`)
    .join('\n');
  const whatsappLink = buildWhatsAppUrl(
    `Hello Mahabir Furniture (Baguihati), I would like a quotation for my selection:\n${summaryLines}\nEstimated Subtotal: ${formatPrice(cartSubtotal)}`
  );

  root.innerHTML = `
    <div class="cart-layout">
      <div>
        ${cart.map((item, idx) => `
          <div class="cart-item" data-idx="${idx}">
            <a href="product.html?slug=${encodeURIComponent(item.slug)}">
              <img src="${escapeHtml(sanitizeImageUrl(item.image))}" alt="${escapeHtml(item.name)}" class="cart-item__img" data-fallback="assets/images/prod-steel-almirah.jpg">
            </a>
            <div>
              <a href="product.html?slug=${encodeURIComponent(item.slug)}" class="product-card__title">${escapeHtml(item.name)}</a>
              <p style="font-size:0.82rem;color:var(--color-stone);margin-top:0.25rem;">Finish: ${escapeHtml(item.variant)}</p>
              ${item.dimensions ? `<p style="font-size:0.78rem;color:var(--color-stone);">${escapeHtml(item.dimensions)}</p>` : ''}
              <div style="display:flex;align-items:center;gap:1rem;margin-top:1rem;">
                <div class="qty-stepper" style="width:110px;height:38px;">
                  <button type="button" data-qty-step="-1" aria-label="Decrease quantity">-</button>
                  <span>${item.quantity}</span>
                  <button type="button" data-qty-step="1" aria-label="Increase quantity">+</button>
                </div>
                <button type="button" class="header-action-btn" data-remove-item aria-label="Remove ${escapeHtml(item.name)}" style="font-size:0.7rem;color:var(--color-stone);">
                  ${ICONS.trash}
                  <span>Remove</span>
                </button>
              </div>
            </div>
            <div style="font-weight:600;">${formatPrice(item.price * item.quantity)}</div>
          </div>
        `).join('')}
      </div>

      <aside class="cart-summary">
        <span class="eyebrow">Quotation Summary</span>
        <h2 style="font-size:1.5rem;margin-top:0.4rem;margin-bottom:1.25rem;">Showroom Estimate</h2>
        <div class="cart-summary__row">
          <span>Items Subtotal</span>
          <span>${formatPrice(cartSubtotal)}</span>
        </div>
        <div class="cart-summary__row">
          <span>Local Delivery &amp; Fitting</span>
          <span>Confirmed on Call</span>
        </div>
        <div class="cart-summary__row cart-summary__total">
          <span>Estimated Total</span>
          <span>${formatPrice(cartSubtotal)}</span>
        </div>
        <p style="font-size:0.78rem;color:var(--color-stone);margin-top:0.75rem;margin-bottom:1.5rem;">
          Final colour/finish, custom dimensions, and Baguihati delivery timing will be confirmed by Mahabir Furniture.
        </p>
        <div style="display:flex;flex-direction:column;gap:0.75rem;">
          <button type="button" class="btn btn--primary btn--block" id="cart-quote-btn">Request Showroom Quotation</button>
          <a href="${escapeHtml(sanitizeUrl(whatsappLink))}" target="_blank" rel="noopener noreferrer" class="btn btn--charcoal btn--block">
            ${ICONS.phone}
            <span>Send via WhatsApp</span>
          </a>
          <button type="button" class="btn btn--outline btn--block" id="cart-print-btn">Print / Save PDF Estimate</button>
        </div>
      </aside>
    </div>
  `;
  bindImageFallbacks(root);

  root.querySelectorAll('.cart-item').forEach((row) => {
    const idx = Number(row.dataset.idx);
    const item = cart[idx];
    row.querySelectorAll('[data-qty-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const delta = Number(btn.dataset.qtyStep);
        updateCartQuantity(item.id, item.variant, item.quantity + delta);
      });
    });
    row.querySelector('[data-remove-item]').addEventListener('click', () => {
      removeFromCart(item.id, item.variant);
      showToast(`${item.name} removed from selection.`);
    });
  });

  document.getElementById('cart-quote-btn').addEventListener('click', () => {
    openCartQuoteModal(cart, cartSubtotal);
  });

  document.getElementById('cart-print-btn').addEventListener('click', () => {
    window.print();
  });
}

function openCartQuoteModal(cart, subtotal) {
  openModal({
    title: 'Submit Selection for Quotation',
    eyebrow: `${cart.length} ${cart.length === 1 ? 'Piece' : 'Pieces'} · ${formatPrice(subtotal)}`,
    bodyHtml: `
      <form id="cart-quote-form" class="form-grid">
        <div class="form-field form-field--full">
          <label class="form-label" for="cq-name">Full Name *</label>
          <input class="form-input" id="cq-name" name="customer_name" required>
        </div>
        <div class="form-field">
          <label class="form-label" for="cq-phone">Phone / WhatsApp *</label>
          <input class="form-input" id="cq-phone" name="customer_phone" type="tel" required placeholder="+91 98...">
        </div>
        <div class="form-field">
          <label class="form-label" for="cq-email">Email Address (Optional)</label>
          <input class="form-input" id="cq-email" name="customer_email" type="email" placeholder="name@example.com">
        </div>
        <div class="form-field form-field--full">
          <label class="form-label" for="cq-notes">Delivery Address &amp; Project Timeline</label>
          <textarea class="form-textarea" id="cq-notes" name="message" placeholder="City, preferred delivery window, or architect contact..."></textarea>
        </div>
        <div class="form-field form-field--full">
          <button type="submit" class="btn btn--primary btn--block">Send Quotation Request</button>
        </div>
      </form>
    `,
    onMount: (backdrop, close) => {
      const form = backdrop.querySelector('#cart-quote-form');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = form.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'Submitting...';
        try {
          const fd = new FormData(form);
          await submitEnquiry({
            enquiry_type: 'cart_quote',
            customer_name: fd.get('customer_name'),
            customer_email: fd.get('customer_email'),
            customer_phone: fd.get('customer_phone'),
            cart_snapshot: cart,
            message: fd.get('message'),
          });
          clearCart();
          showToast('Quotation request submitted. Our Baguihati showroom team will contact you shortly.');
          close();
        } catch (err) {
          showToast(err.message || 'Unable to submit request.', 'error');
          btn.disabled = false;
          btn.textContent = 'Send Quotation Request';
        }
      });
    },
  });
}

initCartPage();
