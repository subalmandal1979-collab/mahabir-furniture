/* ==========================================================================
   Mahabir Furniture — Contact & Showroom Appointment Page
   ========================================================================== */

import { buildWhatsAppUrl, getLiveShowroomConfig } from '../config.js';
import { initFooter } from '../components/footer.js';
import { escapeHtml, sanitizeImageUrl, sanitizeUrl, showEnquirySuccessModal, showToast } from '../components/modal.js';
import { initNavbar } from '../components/navbar.js';
import { initScrollReveal } from '../components/scrollReveal.js';
import { submitEnquiry } from '../services/enquiryService.js';
import { getSiteSettings } from '../services/siteSettingsService.js';
import { t } from '../utils/i18n.js';

function applyContactInfo(cfg) {
  const heroImg = document.getElementById('contact-hero-img');
  if (heroImg && cfg.contactHeroImageUrl) heroImg.src = sanitizeImageUrl(cfg.contactHeroImageUrl, 'assets/images/hero-steel-showroom.jpg');

  const quarterEl = document.getElementById('contact-quarter');
  const shortAddrEl = document.getElementById('contact-short-address');
  const fullAddrEl = document.getElementById('contact-full-address');
  const propEmiEl = document.getElementById('contact-proprietor-emi');
  const hoursEl = document.getElementById('contact-hours-info');
  const directEl = document.getElementById('contact-direct-info');
  const waBtn = document.getElementById('contact-whatsapp-link');
  const mapsBtn = document.getElementById('contact-maps-link');
  const mapsBtn2 = document.getElementById('contact-maps-link-secondary');
  const mapsIframe = document.getElementById('contact-maps-iframe');

  if (quarterEl) quarterEl.textContent = cfg.showroomQuarter || 'Baguihati Showroom';
  if (shortAddrEl) shortAddrEl.textContent = cfg.showroomShortAddress || cfg.showroomAddress || '';
  if (fullAddrEl) fullAddrEl.textContent = cfg.showroomAddress || '';
  if (propEmiEl) {
    const parts = [
      cfg.proprietorName ? `Proprietor: ${cfg.proprietorName}` : '',
      cfg.emiOffer || '',
    ].filter(Boolean);
    propEmiEl.textContent = parts.join(' · ');
  }

  if (hoursEl) {
    const hoursHtml = escapeHtml(cfg.showroomHours || '').replace(/\n/g, '<br>');
    const noteHtml = cfg.showroomHoursNote
      ? `<br><span style="color:var(--color-stone);font-size:0.82rem;">${escapeHtml(cfg.showroomHoursNote)}</span>`
      : '';
    hoursEl.innerHTML = `${hoursHtml}${noteHtml}`;
  }

  if (directEl) {
    const telHref = (n) => escapeHtml(String(n || '').replace(/[^\d+]/g, ''));
    const lines = [];
    if (cfg.showroomPhone) lines.push(`<a href="tel:${telHref(cfg.showroomPhone)}">${escapeHtml(cfg.showroomPhone)}</a>`);
    if (cfg.showroomSecondaryPhone) lines.push(`<a href="tel:${telHref(cfg.showroomSecondaryPhone)}">${escapeHtml(cfg.showroomSecondaryPhone)}</a>`);
    if (cfg.showroomEmergencyPhone) {
      lines.push(
        `<span style="font-size:0.84rem;color:var(--color-stone);">Emergency (${escapeHtml(cfg.proprietorName || 'Bapi Dey')}): <a href="tel:${telHref(cfg.showroomEmergencyPhone)}">${escapeHtml(cfg.showroomEmergencyPhone)}</a></span>`
      );
    }
    if (cfg.showroomEmail) {
      lines.push(`<a href="mailto:${escapeHtml(cfg.showroomEmail)}">${escapeHtml(cfg.showroomEmail)}</a>`);
    }
    directEl.innerHTML = lines.join('<br>');
  }

  if (waBtn) {
    waBtn.href = buildWhatsAppUrl(
      `Hello ${cfg.brandName || 'Mahabir Furniture'}, I would like to enquire about your Baguihati showroom furniture.`
    );
  }
  const safeMapsUrl = sanitizeUrl(
    cfg.googleMapsUrl || 'https://maps.app.goo.gl/2VNaWuBj8tJ5LJQ98?g_st=aw',
    'https://maps.app.goo.gl/2VNaWuBj8tJ5LJQ98?g_st=aw'
  );
  if (mapsBtn) mapsBtn.href = safeMapsUrl;
  if (mapsBtn2) mapsBtn2.href = safeMapsUrl;
  if (mapsIframe && cfg.googleMapsEmbedUrl) {
    const safeEmbed = sanitizeUrl(cfg.googleMapsEmbedUrl, '');
    if (safeEmbed && mapsIframe.getAttribute('src') !== safeEmbed) {
      mapsIframe.src = safeEmbed;
    }
  }
}

async function initContactPage() {
  initNavbar();
  initFooter();
  initScrollReveal();

  applyContactInfo(getLiveShowroomConfig());
  getSiteSettings()
    .then(({ showroom }) => {
      if (showroom) applyContactInfo(showroom);
    })
    .catch(() => {});

  const form = document.getElementById('contact-enquiry-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Submitting...';

    try {
      const fd = new FormData(form);
      const saved = await submitEnquiry({
        enquiry_type: fd.get('enquiry_type'),
        customer_name: fd.get('customer_name'),
        customer_email: fd.get('customer_email'),
        customer_phone: fd.get('customer_phone'),
        preferred_date: fd.get('preferred_date') || null,
        message: fd.get('message'),
      });
      form.reset();
      showToast('Your showroom appointment request has been recorded.');
      showEnquirySuccessModal(saved);
    } catch (err) {
      showToast(err.message || 'Unable to submit request.', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = t('contact_submit', 'Confirm Request');
    }
  });
}

initContactPage();
