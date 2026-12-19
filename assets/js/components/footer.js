/* ==========================================================================
   Mahabir Furniture — Editorial Footer Component
   ========================================================================== */

import { getLiveShowroomConfig } from '../config.js';
import { getCategories } from '../services/catalogService.js';
import { getSiteSettings } from '../services/siteSettingsService.js';
import { escapeHtml, sanitizeImageUrl, sanitizeUrl } from './modal.js';
import { onLangChange, t } from '../utils/i18n.js';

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

    const mapsHref = sanitizeUrl(
      cfg.googleMapsUrl || 'https://maps.app.goo.gl/2VNaWuBj8tJ5LJQ98?g_st=aw',
      'https://maps.app.goo.gl/2VNaWuBj8tJ5LJQ98?g_st=aw'
    );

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
              <h3 class="footer-col__title">${escapeHtml(t('footer_collections'))}</h3>
              <ul class="footer-links">
                <li><a href="shop.html">${escapeHtml(t('sec_collections_cta'))}</a></li>
                ${catLinks}
              </ul>
            </div>

            <div>
              <h3 class="footer-col__title">${escapeHtml(t('footer_services'))}</h3>
              <ul class="footer-links">
                <li><a href="about.html">${escapeHtml(t('footer_craft'))}</a></li>
                <li><a href="contact.html">${escapeHtml(t('footer_visit'))}</a></li>
                <li><a href="wishlist.html">${escapeHtml(t('footer_wishlist'))}</a></li>
                <li><a href="cart.html">${escapeHtml(t('footer_cart'))}</a></li>
                <li><a href="admin.html">${escapeHtml(t('footer_admin'))}</a></li>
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
                <li><a href="${escapeHtml(mapsHref)}" target="_blank" rel="noopener noreferrer" style="color:var(--color-muted-gold);">${escapeHtml(t('open_google_maps'))} ↗</a></li>
              </ul>
            </div>
          </div>

          <div class="footer-bottom">
            <span>&copy; ${year} ${escapeHtml(cfg.brandName)}. ${escapeHtml(t('footer_rights'))}</span>
            <span>${escapeHtml(cfg.emiOffer || '0% Interest & Down Payment with EMI Facility on Purchase')}</span>
            <span class="footer-credit">${escapeHtml(t('footer_developed_by'))} <a href="https://www.linkedin.com/in/palas-das-04b435395" target="_blank" rel="noopener noreferrer"><strong>Palas</strong></a></span>
          </div>
        </div>
      </footer>
    `;
  };

  let latestCfg = getLiveShowroomConfig();
  let latestCats = null;
  renderFooter(latestCfg, latestCats);

  onLangChange(() => renderFooter(latestCfg, latestCats));

  Promise.all([
    getSiteSettings().catch(() => null),
    getCategories().catch(() => null),
  ]).then(([settings, categories]) => {
    latestCfg = settings?.showroom ? { ...getLiveShowroomConfig(), ...settings.showroom } : getLiveShowroomConfig();
    latestCats = categories;
    renderFooter(latestCfg, latestCats);
  });
}
