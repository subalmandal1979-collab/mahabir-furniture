/* ==========================================================================
   Mahabir Furniture — Branded Letterhead Quotation / PDF Print Sheet
   ========================================================================== */

import { formatPrice, getLiveShowroomConfig } from '../config.js';
import { escapeHtml, openModal, sanitizeImageUrl } from './modal.js';

/**
 * Opens an official branded Mahabir Furniture quotation sheet modal ready for A4 PDF / print.
 */
export function openBrandedQuotationModal({
  referenceId = '',
  createdAt = new Date().toISOString(),
  enquiryType = 'Showroom Quotation',
  customer = {},
  items = [],
  notes = '',
  productSummary = '',
  allowClientEdit = false,
} = {}) {
  const cfg = getLiveShowroomConfig();
  const refCode =
    referenceId ||
    `MF-${new Date(createdAt).toISOString().slice(0, 10).replace(/-/g, '')}-${String(Math.floor(1000 + Math.random() * 9000))}`;
  const formattedDate = new Date(createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const normalizedItems = Array.isArray(items) ? items : [];
  const estimatedTotal = normalizedItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );

  const phones = [cfg.showroomPhone, cfg.showroomSecondaryPhone].filter(Boolean).join(' / ');
  const logoSrc = sanitizeImageUrl(cfg.logoUrl, 'assets/images/logo-mahabir.jpg');

  openModal({
    title: 'Official Quotation Estimate',
    eyebrow: cfg.brandName || 'Mahabir Furniture',
    bodyHtml: `
      ${allowClientEdit ? `
        <div class="no-print quote-client-bar">
          <div class="form-grid" style="gap:0.75rem;">
            <div class="form-field">
              <label class="form-label" for="qt-client-name">Customer Name (for PDF)</label>
              <input class="form-input" id="qt-client-name" placeholder="Optional customer name" value="${escapeHtml(customer.name || '')}">
            </div>
            <div class="form-field">
              <label class="form-label" for="qt-client-phone">Customer Phone (for PDF)</label>
              <input class="form-input" id="qt-client-phone" placeholder="+91 ..." value="${escapeHtml(customer.phone || '')}">
            </div>
          </div>
        </div>
      ` : ''}

      <article class="quotation-sheet" id="printable-quotation-sheet">
        <header class="quotation-sheet__header">
          <div class="quotation-sheet__brand">
            <img src="${escapeHtml(logoSrc)}" alt="${escapeHtml(cfg.brandName)} logo" class="quotation-sheet__logo">
            <div>
              <h2 class="quotation-sheet__title">${escapeHtml(cfg.brandName || 'Mahabir Furniture')}</h2>
              <p class="quotation-sheet__sub">${escapeHtml(cfg.brandTagline || 'All Types of Steel Furniture Supplier')}</p>
              <p class="quotation-sheet__meta-line">${escapeHtml(cfg.showroomAddress || "Baguihati, Jagatpur Roy's Market, Kol - 59")}</p>
              <p class="quotation-sheet__meta-line">
                Prop: ${escapeHtml(cfg.proprietorName || 'Bapi Dey')} · Ph: ${escapeHtml(phones)}${cfg.showroomEmergencyPhone ? ` · Emg: ${escapeHtml(cfg.showroomEmergencyPhone)}` : ''}
              </p>
            </div>
          </div>
          <div class="quotation-sheet__doc-meta">
            <div class="quotation-sheet__doc-badge">QUOTATION ESTIMATE</div>
            <div><strong>Ref:</strong> ${escapeHtml(refCode)}</div>
            <div><strong>Date:</strong> ${escapeHtml(formattedDate)}</div>
            <div><strong>Type:</strong> ${escapeHtml(String(enquiryType).replace(/_/g, ' '))}</div>
          </div>
        </header>

        <section class="quotation-sheet__client">
          <div>
            <strong>Prepared For:</strong> <span id="qt-display-name">${escapeHtml(customer.name || 'Valued Customer')}</span>
          </div>
          <div>
            <strong>Phone:</strong> <span id="qt-display-phone">${escapeHtml(customer.phone || '—')}</span>
            ${customer.email ? ` · <strong>Email:</strong> ${escapeHtml(customer.email)}` : ''}
          </div>
          ${customer.preferredDate ? `<div><strong>Preferred Visit Date:</strong> ${escapeHtml(customer.preferredDate)}</div>` : ''}
        </section>

        ${productSummary ? `<p class="quotation-sheet__subject"><strong>Product / Subject:</strong> ${escapeHtml(productSummary)}</p>` : ''}

        ${normalizedItems.length ? `
          <table class="quotation-sheet__table">
            <thead>
              <tr>
                <th>#</th>
                <th>Furniture Item &amp; Finish</th>
                <th style="text-align:center;">Qty</th>
                <th style="text-align:right;">Unit Price</th>
                <th style="text-align:right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${normalizedItems.map((item, idx) => {
                const qty = Number(item.quantity || 1);
                const unit = Number(item.price || 0);
                return `
                  <tr>
                    <td>${idx + 1}</td>
                    <td>
                      <strong>${escapeHtml(item.name)}</strong>
                      ${item.variant ? `<div class="quotation-sheet__dim">Finish: ${escapeHtml(item.variant)}</div>` : ''}
                      ${item.dimensions ? `<div class="quotation-sheet__dim">Size: ${escapeHtml(item.dimensions)}</div>` : ''}
                    </td>
                    <td style="text-align:center;">${qty}</td>
                    <td style="text-align:right;">${formatPrice(unit)}</td>
                    <td style="text-align:right;"><strong>${formatPrice(unit * qty)}</strong></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="4" style="text-align:right;"><strong>Estimated Total (INR)</strong></td>
                <td style="text-align:right;"><strong>${formatPrice(estimatedTotal)}</strong></td>
              </tr>
            </tfoot>
          </table>
        ` : ''}

        ${notes ? `<div class="quotation-sheet__notes"><strong>Notes &amp; Specifications:</strong> ${escapeHtml(notes)}</div>` : ''}

        <footer class="quotation-sheet__footer">
          <div>
            <p class="quotation-sheet__emi">${escapeHtml(cfg.emiOffer || '0% Interest & Down Payment with EMI Facility on Purchase')}</p>
            <p class="quotation-sheet__terms">
              * Prices and custom sizing/gauge specifications are subject to final confirmation at our Baguihati showroom. Estimate valid for 15 days.
            </p>
          </div>
          <div class="quotation-sheet__sign">
            <div class="quotation-sheet__sign-line"></div>
            <span>Authorized Signatory</span>
            <small>${escapeHtml(cfg.brandName || 'Mahabir Furniture')}</small>
          </div>
        </footer>
      </article>

      <div class="no-print" style="display:flex;gap:0.75rem;margin-top:1.25rem;flex-wrap:wrap;">
        <button type="button" class="btn btn--primary" id="qt-print-now-btn" style="flex:1;">Print / Save as PDF</button>
      </div>
    `,
    onMount: (backdrop) => {
      const nameInput = backdrop.querySelector('#qt-client-name');
      const phoneInput = backdrop.querySelector('#qt-client-phone');
      const nameDisplay = backdrop.querySelector('#qt-display-name');
      const phoneDisplay = backdrop.querySelector('#qt-display-phone');

      nameInput?.addEventListener('input', () => {
        nameDisplay.textContent = nameInput.value.trim() || 'Valued Customer';
      });
      phoneInput?.addEventListener('input', () => {
        phoneDisplay.textContent = phoneInput.value.trim() || '—';
      });
      backdrop.querySelector('#qt-print-now-btn')?.addEventListener('click', () => {
        window.print();
      });
    },
  });
}
