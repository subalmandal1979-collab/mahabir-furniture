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
import { getLang, onLangChange, t } from '../utils/i18n.js';

function applyContactInfo(cfg) {
  const isBn = getLang() === 'bn';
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

  if (quarterEl) {
    quarterEl.textContent = isBn && (!cfg.showroomQuarter || cfg.showroomQuarter === 'Baguihati Showroom')
      ? t('contact_quarter')
      : (cfg.showroomQuarter || t('contact_quarter'));
  }
  if (shortAddrEl) {
    shortAddrEl.textContent = isBn && (!cfg.showroomShortAddress || cfg.showroomShortAddress.includes('Baguihati'))
      ? t('contact_short_address')
      : (cfg.showroomShortAddress || cfg.showroomAddress || '');
  }
  if (fullAddrEl) {
    fullAddrEl.textContent = isBn && (!cfg.showroomAddress || cfg.showroomAddress.includes('Baguihati'))
      ? t('footer_address')
      : (cfg.showroomAddress || '');
  }
  if (propEmiEl) {
    const propName = isBn && (!cfg.proprietorName || cfg.proprietorName === 'Bapi Dey') ? 'বাপি দে' : cfg.proprietorName;
    const emiText = isBn && (!cfg.emiOffer || cfg.emiOffer.includes('0%')) ? t('footer_emi') : cfg.emiOffer;
    const parts = [
      propName ? `${t('footer_prop_label')}: ${propName}` : '',
      emiText || '',
    ].filter(Boolean);
    propEmiEl.textContent = parts.join(' · ');
  }

  if (hoursEl) {
    const rawHours = String(cfg.showroomHours || '');
    const hoursHtml = isBn && (!rawHours || rawHours.includes('10:00 AM'))
      ? escapeHtml(t('footer_hours'))
      : escapeHtml(rawHours).replace(/\n/g, '<br>');
    const noteText = isBn && (!cfg.showroomHoursNote || cfg.showroomHoursNote.includes('0%'))
      ? t('contact_emi_note')
      : cfg.showroomHoursNote;
    const noteHtml = noteText
      ? `<br><span style="color:var(--color-stone);font-size:0.82rem;">${escapeHtml(noteText)}</span>`
      : '';
    hoursEl.innerHTML = `${hoursHtml}${noteHtml}`;
  }

  if (directEl) {
    const telHref = (n) => escapeHtml(String(n || '').replace(/[^\d+]/g, ''));
    const propName = isBn && (!cfg.proprietorName || cfg.proprietorName === 'Bapi Dey') ? 'বাপি দে' : (cfg.proprietorName || 'Bapi Dey');
    const lines = [];
    if (cfg.showroomPhone) lines.push(`<a href="tel:${telHref(cfg.showroomPhone)}">${escapeHtml(cfg.showroomPhone)}</a>`);
    if (cfg.showroomSecondaryPhone) lines.push(`<a href="tel:${telHref(cfg.showroomSecondaryPhone)}">${escapeHtml(cfg.showroomSecondaryPhone)}</a>`);
    if (cfg.showroomEmergencyPhone) {
      lines.push(
        `<span style="font-size:0.84rem;color:var(--color-stone);">${escapeHtml(t('footer_emergency', 'Emergency'))} (${escapeHtml(propName)}): <a href="tel:${telHref(cfg.showroomEmergencyPhone)}">${escapeHtml(cfg.showroomEmergencyPhone)}</a></span>`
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

  let latestShowroom = getLiveShowroomConfig();
  applyContactInfo(latestShowroom);
  onLangChange(() => applyContactInfo(latestShowroom));
  getSiteSettings()
    .then(({ showroom }) => {
      if (showroom) {
        latestShowroom = showroom;
        applyContactInfo(latestShowroom);
      }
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
