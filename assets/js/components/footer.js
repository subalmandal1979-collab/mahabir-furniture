/* ==========================================================================
   Mahabir Furniture — Warm Sand Footer, Store Location Map & Floating WhatsApp
   ========================================================================== */

import { buildWhatsAppUrl, getLiveShowroomConfig } from '../config.js';
import { getCategories } from '../services/catalogService.js';
import { getSiteSettings } from '../services/siteSettingsService.js';
import { getLang, onLangChange, t } from '../utils/i18n.js';
import { ICONS } from './icons.js';
import { escapeHtml, sanitizeImageUrl, sanitizeUrl } from './modal.js';

export function initFooter() {
  const mount = document.getElementById('site-footer-mount');
  if (!mount) return;
  const isAdminPage = window.location.pathname.includes('admin');

  const mountFloatingControls = (cfg) => {
    let scrollBtn = document.getElementById('scroll-top-btn');
    if (!scrollBtn) {
      scrollBtn = document.createElement('button');
      scrollBtn.type = 'button';
      scrollBtn.id = 'scroll-top-btn';
      scrollBtn.className = 'scroll-top-btn';
      scrollBtn.setAttribute('aria-label', 'Scroll to top');
      scrollBtn.innerHTML = ICONS.arrowUp;
      scrollBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      document.body.appendChild(scrollBtn);
      if (window.scrollY > 340) scrollBtn.classList.add('is-visible');
    }

    if (isAdminPage) return;
    let waFloat = document.getElementById('whatsapp-float-btn');
    if (!waFloat) {
      waFloat = document.createElement('a');
      waFloat.id = 'whatsapp-float-btn';
      waFloat.className = 'whatsapp-float';
      waFloat.target = '_blank';
      waFloat.rel = 'noopener noreferrer';
      waFloat.setAttribute('aria-label', 'Chat with Mahabir Furniture on WhatsApp');
      waFloat.innerHTML = ICONS.whatsapp;
      document.body.appendChild(waFloat);
    }
    waFloat.href = sanitizeUrl(
      buildWhatsAppUrl(`Hello ${cfg.brandName || 'Mahabir Furniture'}, I am interested in your steel & home furniture.`),
      '#'
    );
  };

  const renderFooter = (cfg, categories = null) => {
    const year = new Date().getFullYear();
    const isBn = getLang() === 'bn';
    const rawHours = String(cfg.showroomHours || 'Mon – Sun · 10:00 AM – 9:00 PM').replace(/\n+/g, ' · ');
    const hoursOneLine = isBn && rawHours.includes('10:00 AM') ? t('footer_hours') : rawHours;
    const isDefaultAddr = !cfg.showroomAddress || cfg.showroomAddress.includes('Baguihati');
    const displayAddress = isBn && isDefaultAddr ? t('footer_address') : (cfg.showroomAddress || t('footer_address'));
    const isDefaultDesc = !cfg.footerDescription || cfg.footerDescription.includes('All Types of Steel Furniture Supplier');
    const displayDesc = isBn && isDefaultDesc ? t('footer_desc') : (cfg.footerDescription || '');
    const propName = isBn && (!cfg.proprietorName || cfg.proprietorName === 'Bapi Dey') ? 'বাপি দে' : (cfg.proprietorName || 'Bapi Dey');
    const telHref = (num) => escapeHtml(String(num || '').replace(/[^\d+]/g, ''));
    const catLinks = Array.isArray(categories) && categories.length
      ? categories.slice(0, 6).map(
          (c) => `<li><a href="category?slug=${encodeURIComponent(c.slug)}">${escapeHtml(t(`cat_${c.slug}`, c.name))}</a></li>`
        ).join('')
      : `
        <li><a href="category?slug=almirah-wardrobe">${escapeHtml(t('cat_almirah-wardrobe'))}</a></li>
        <li><a href="category?slug=beds-mattresses">${escapeHtml(t('cat_beds-mattresses'))}</a></li>
        <li><a href="category?slug=sofa-seating">${escapeHtml(t('cat_sofa-seating'))}</a></li>
        <li><a href="category?slug=mandir-pooja">${escapeHtml(t('cat_mandir-pooja'))}</a></li>
      `;

    const mapsHref = sanitizeUrl(
      cfg.googleMapsUrl || 'https://maps.app.goo.gl/2VNaWuBj8tJ5LJQ98?g_st=aw',
      'https://maps.app.goo.gl/2VNaWuBj8tJ5LJQ98?g_st=aw'
    );
    const mapsEmbed = sanitizeUrl(
      cfg.googleMapsEmbedUrl || 'https://www.google.com/maps?q=Mahabir+Furniture,+Jagatpur+Main+Rd,+Hatiara,+Kestopur,+Kolkata,+West+Bengal+700159&output=embed',
      ''
    );

    mount.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-location-band">
            <div>
              <h2 style="font-size:1.5rem;font-weight:700;">${escapeHtml(t('store_location', 'Store Location'))}</h2>
              <p style="font-size:0.84rem;color:var(--color-stone);margin-top:0.35rem;">${escapeHtml(t('footer_prop_label', 'Prop'))}: ${escapeHtml(propName)}</p>
            </div>
            <div>
              <a href="${escapeHtml(mapsHref)}" target="_blank" rel="noopener noreferrer" style="font-weight:600;text-decoration:underline;text-underline-offset:3px;">
                ${escapeHtml(displayAddress)}
              </a>
              <p style="font-size:0.84rem;color:var(--color-stone);margin-top:0.45rem;">${escapeHtml(hoursOneLine)}</p>
              <div style="margin-top:0.85rem;">
                <a href="${escapeHtml(mapsHref)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--pill btn--sm">
                  ${escapeHtml(t('get_directions', 'Get directions'))}
                </a>
              </div>
            </div>
            <div class="footer-location-map">
              ${mapsEmbed ? `<iframe title="Mahabir Furniture Baguihati Location" src="${escapeHtml(mapsEmbed)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>` : ''}
            </div>
            <div style="justify-self:end;">
              <img src="${escapeHtml(sanitizeImageUrl(cfg.logoUrl, 'assets/images/logo-mahabir.jpg'))}" alt="${escapeHtml(cfg.brandName)} logo" style="width:76px;height:76px;object-fit:cover;border-radius:10px;border:1px solid var(--border-hairline);">
            </div>
          </div>

          <div class="footer-grid">
            <div>
              <div class="footer-brand__title">${escapeHtml(cfg.brandName)}</div>
              <p class="footer-brand__desc">${escapeHtml(displayDesc)}</p>
            </div>

            <div>
              <h3 class="footer-col__title">${escapeHtml(t('footer_collections'))}</h3>
              <ul class="footer-links">
                <li><a href="shop">${escapeHtml(t('sec_collections_cta'))}</a></li>
                ${catLinks}
              </ul>
            </div>

            <div>
              <h3 class="footer-col__title">${escapeHtml(t('footer_services'))}</h3>
              <ul class="footer-links">
                <li><a href="about">${escapeHtml(t('footer_craft'))}</a></li>
                <li><a href="contact">${escapeHtml(t('footer_visit'))}</a></li>
                <li><a href="wishlist">${escapeHtml(t('footer_wishlist'))}</a></li>
                <li><a href="cart">${escapeHtml(t('footer_cart'))}</a></li>
                <li><a href="admin">${escapeHtml(t('footer_admin'))}</a></li>
              </ul>
            </div>

            <div>
              <h3 class="footer-col__title">${escapeHtml(t('direct_contact', 'Direct Contact'))}</h3>
              <ul class="footer-links">
                ${cfg.showroomPhone ? `<li><a href="tel:${telHref(cfg.showroomPhone)}">${escapeHtml(cfg.showroomPhone)}</a></li>` : ''}
                ${cfg.showroomSecondaryPhone ? `<li><a href="tel:${telHref(cfg.showroomSecondaryPhone)}">${escapeHtml(cfg.showroomSecondaryPhone)}</a></li>` : ''}
                ${cfg.showroomEmergencyPhone ? `<li><a href="tel:${telHref(cfg.showroomEmergencyPhone)}">${escapeHtml(t('footer_emergency', 'Emergency'))}: ${escapeHtml(cfg.showroomEmergencyPhone)}</a></li>` : ''}
                ${cfg.showroomEmail ? `<li><a href="mailto:${escapeHtml(cfg.showroomEmail)}">${escapeHtml(cfg.showroomEmail)}</a></li>` : ''}
                <li><a href="${escapeHtml(mapsHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('open_google_maps'))} ↗</a></li>
              </ul>
            </div>
          </div>
        </div>

        <div class="footer-utilities-bar">
          <div class="container footer-bottom">
            <span>&copy; ${year} ${escapeHtml(cfg.brandName)}. ${escapeHtml(t('footer_rights'))}</span>
            <span>${escapeHtml(getLang() === 'bn' ? t('footer_emi') : (cfg.emiOffer || t('footer_emi')))}</span>
            <span class="footer-credit">${escapeHtml(t('footer_developed_by'))} <a href="https://www.linkedin.com/in/palas-das-04b435395" target="_blank" rel="noopener noreferrer"><strong>Palas</strong></a></span>
          </div>
        </div>
      </footer>
    `;
    mountFloatingControls(cfg);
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
