/* ==========================================================================
   Mahabir Furniture — Contact & Showroom Appointment Page
   ========================================================================== */

import { buildWhatsAppUrl, getLiveShowroomConfig } from '../config.js';
import { initFooter } from '../components/footer.js';
import { escapeHtml, showToast } from '../components/modal.js';
import { initNavbar } from '../components/navbar.js';
import { initScrollReveal } from '../components/scrollReveal.js';
import { submitEnquiry } from '../services/enquiryService.js';
import { getSiteSettings } from '../services/siteSettingsService.js';

function applyContactInfo(cfg) {
  const heroImg = document.getElementById('contact-hero-img');
  if (heroImg && cfg.contactHeroImageUrl) heroImg.src = cfg.contactHeroImageUrl;

  const quarterEl = document.getElementById('contact-quarter');
  const shortAddrEl = document.getElementById('contact-short-address');
  const fullAddrEl = document.getElementById('contact-full-address');
  const hoursEl = document.getElementById('contact-hours-info');
  const directEl = document.getElementById('contact-direct-info');
  const waBtn = document.getElementById('contact-whatsapp-link');

  if (quarterEl) quarterEl.textContent = cfg.showroomQuarter || 'Flagship Showroom';
  if (shortAddrEl) shortAddrEl.textContent = cfg.showroomShortAddress || cfg.showroomAddress || '';
  if (fullAddrEl) fullAddrEl.textContent = cfg.showroomAddress || '';

  if (hoursEl) {
    const hoursHtml = escapeHtml(cfg.showroomHours || '').replace(/\n/g, '<br>');
    const noteHtml = cfg.showroomHoursNote
      ? `<br><span style="color:var(--color-stone);font-size:0.82rem;">${escapeHtml(cfg.showroomHoursNote)}</span>`
      : '';
    hoursEl.innerHTML = `${hoursHtml}${noteHtml}`;
  }

  if (directEl) {
    const telHref = String(cfg.showroomPhone || '').replace(/\s+/g, '');
    directEl.innerHTML = `
      <a href="tel:${escapeHtml(telHref)}">${escapeHtml(cfg.showroomPhone)}</a><br>
      <a href="mailto:${escapeHtml(cfg.showroomEmail)}">${escapeHtml(cfg.showroomEmail)}</a>
    `;
  }

  if (waBtn) {
    waBtn.href = buildWhatsAppUrl(
      `Hello ${cfg.brandName || 'Mahabir Furniture'}, I would like to schedule a private showroom appointment.`
    );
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
      await submitEnquiry({
        enquiry_type: fd.get('enquiry_type'),
        customer_name: fd.get('customer_name'),
        customer_email: fd.get('customer_email'),
        customer_phone: fd.get('customer_phone'),
        preferred_date: fd.get('preferred_date') || null,
        message: fd.get('message'),
      });
      form.reset();
      showToast('Your showroom appointment request has been recorded.');
    } catch (err) {
      showToast(err.message || 'Unable to submit request.', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Confirm Request';
    }
  });
}

initContactPage();
