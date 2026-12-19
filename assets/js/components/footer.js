/* ==========================================================================
   Mahabir Furniture — Editorial Footer Component
   ========================================================================== */

import { getLiveShowroomConfig } from '../config.js';
import { getCategories } from '../services/catalogService.js';
import { getSiteSettings } from '../services/siteSettingsService.js';
import { escapeHtml } from './modal.js';

export function initFooter() {
  const mount = document.getElementById('site-footer-mount');
  if (!mount) return;

  const renderFooter = (cfg, categories = null) => {
    const year = new Date().getFullYear();
    const hoursOneLine = String(cfg.showroomHours || 'Tue – Sun · 10:30 AM – 7:30 PM').replace(/\n+/g, ' · ');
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
              <div class="footer-brand__title">${escapeHtml(cfg.brandName)}</div>
              <p class="footer-brand__desc">${escapeHtml(cfg.footerDescription || '')}</p>
            </div>

            <div>
              <h3 class="footer-col__title">Collections</h3>
              <ul class="footer-links">
                <li><a href="shop.html">Shop All Pieces</a></li>
                ${catLinks}
              </ul>
            </div>

            <div>
              <h3 class="footer-col__title">Atelier &amp; Services</h3>
              <ul class="footer-links">
                <li><a href="about.html">Our Craftsmanship</a></li>
                <li><a href="contact.html">Book a Private Viewing</a></li>
                <li><a href="wishlist.html">Saved Wishlist</a></li>
                <li><a href="cart.html">Selection &amp; Quotation</a></li>
                <li><a href="admin.html">Admin Dashboard</a></li>
              </ul>
            </div>

            <div>
              <h3 class="footer-col__title">Flagship Showroom</h3>
              <ul class="footer-links">
                <li><span>${escapeHtml(cfg.showroomAddress)}</span></li>
                <li><a href="tel:${escapeHtml(String(cfg.showroomPhone || '').replace(/\s+/g, ''))}">${escapeHtml(cfg.showroomPhone)}</a></li>
                <li><a href="mailto:${escapeHtml(cfg.showroomEmail)}">${escapeHtml(cfg.showroomEmail)}</a></li>
                <li><span>${escapeHtml(hoursOneLine)}</span></li>
              </ul>
            </div>
          </div>

          <div class="footer-bottom">
            <span>&copy; ${year} ${escapeHtml(cfg.brandName)}. All rights reserved.</span>
            <span>Bespoke Commissions &amp; Architectural Trade Program</span>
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
