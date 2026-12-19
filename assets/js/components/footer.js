/* ==========================================================================
   Mahabir Furniture — Editorial Footer Component
   ========================================================================== */

import { getLiveShowroomConfig } from '../config.js';
import { getCategories } from '../services/catalogService.js';
import { getSiteSettings } from '../services/siteSettingsService.js';
import { escapeHtml, sanitizeImageUrl } from './modal.js';

export function initFooter() {
  const mount = document.getElementById('site-footer-mount');
  if (!mount) return;

  const renderFooter = (cfg, categories = null) => {
    const year = new Date().getFullYear();
    const hoursOneLine = String(cfg.showroomHours || 'Mon – Sun · 10:00 AM – 9:00 PM').replace(/\n+/g, ' · ');
    const telHref = (num) => escapeHtml(String(num || '').replace(/[^\d+]/g, ''));
    const catLinks = Array.isArray(categories) && categories.length
      ? categories.slice(0, 5).map(
          (c) => `<li><a href="category.html?slug=${encodeURIComponent(c.slug)}">${escapeHtml(c.name)}</a></li>`
        ).join('')
      : `
        <li><a href="category.html?slug=seating">Seating &amp; Sofas</a></li>
        <li><a href="category.html?slug=dining-tables">Dining &amp; Tables</a></li>
        <li><a href="category.html?slug=bedroom">Bedroom Suites</a></li>
        <li><a href="category.html?slug=storage">Storage &amp; Credenzas</a></li>
        <li><a href="category.html?slug=lighting">Lighting &amp; Accents</a></li>
      `;

    mount.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <img src="${escapeHtml(sanitizeImageUrl(cfg.logoUrl, 'assets/images/logo-mahabir.jpg'))}" alt="${escapeHtml(cfg.brandName)} logo" style="width:72px;height:72px;object-fit:cover;border-radius:8px;border:1px solid rgba(182,154,104,0.35);margin-bottom:1rem;">
              <div class="footer-brand__title">${escapeHtml(cfg.brandName)}</div>
              <p class="footer-brand__desc">${escapeHtml(cfg.footerDescription || '')}</p>
              ${cfg.proprietorName ? `<p style="font-size:0.82rem;color:var(--color-muted-gold);margin-top:0.75rem;">Proprietor: ${escapeHtml(cfg.proprietorName)}</p>` : ''}
            </div>

            <div>
              <h3 class="footer-col__title">Collections</h3>
              <ul class="footer-links">
                <li><a href="shop.html">Shop All Pieces</a></li>
                ${catLinks}
              </ul>
            </div>

            <div>
              <h3 class="footer-col__title">Showroom &amp; Services</h3>
              <ul class="footer-links">
                <li><a href="about.html">Our Craftsmanship</a></li>
                <li><a href="contact.html">Visit Baguihati Showroom</a></li>
                <li><a href="wishlist.html">Saved Wishlist</a></li>
                <li><a href="cart.html">Selection &amp; Quotation</a></li>
                <li><a href="admin.html">Admin Dashboard</a></li>
              </ul>
            </div>

            <div>
              <h3 class="footer-col__title">Baguihati Showroom</h3>
              <ul class="footer-links">
                <li><span>${escapeHtml(cfg.showroomAddress)}</span></li>
                ${cfg.showroomPhone ? `<li><a href="tel:${telHref(cfg.showroomPhone)}">${escapeHtml(cfg.showroomPhone)}</a></li>` : ''}
                ${cfg.showroomSecondaryPhone ? `<li><a href="tel:${telHref(cfg.showroomSecondaryPhone)}">${escapeHtml(cfg.showroomSecondaryPhone)}</a></li>` : ''}
                ${cfg.showroomEmergencyPhone ? `<li><a href="tel:${telHref(cfg.showroomEmergencyPhone)}">Emergency (${escapeHtml(cfg.proprietorName || 'Bapi Dey')}): ${escapeHtml(cfg.showroomEmergencyPhone)}</a></li>` : ''}
                ${cfg.showroomEmail ? `<li><a href="mailto:${escapeHtml(cfg.showroomEmail)}">${escapeHtml(cfg.showroomEmail)}</a></li>` : ''}
                <li><span>${escapeHtml(hoursOneLine)}</span></li>
              </ul>
            </div>
          </div>

          <div class="footer-bottom">
            <span>&copy; ${year} ${escapeHtml(cfg.brandName)}. All rights reserved.</span>
            <span>${escapeHtml(cfg.emiOffer || '0% Interest & Down Payment with EMI Facility on Purchase')}</span>
            <span class="footer-credit">Developed by <a href="https://www.linkedin.com/in/palas-das-04b435395" target="_blank" rel="noopener noreferrer"><strong>Palas</strong></a></span>
          </div>
        </div>
      </footer>
    `;
  };

  renderFooter(getLiveShowroomConfig());

  Promise.all([
    getSiteSettings().catch(() => null),
    getCategories().catch(() => null),
  ]).then(([settings, categories]) => {
    const cfg = settings?.showroom ? { ...getLiveShowroomConfig(), ...settings.showroom } : getLiveShowroomConfig();
    renderFooter(cfg, categories);
  });
}
