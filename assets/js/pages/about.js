import { initFooter } from '../components/footer.js';
import { escapeHtml, sanitizeImageUrl } from '../components/modal.js';
import { initNavbar } from '../components/navbar.js';
import { initScrollReveal } from '../components/scrollReveal.js';
import { getSiteSettings } from '../services/siteSettingsService.js';

async function initAboutPage() {
  initNavbar();
  initFooter();
  initScrollReveal();

  try {
    const { about_page: about } = await getSiteSettings();
    if (!about) return;

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el && val !== undefined) el.textContent = val;
    };

    const bannerImg = document.getElementById('about-banner-img');
    if (bannerImg && about.bannerImageUrl) bannerImg.src = sanitizeImageUrl(about.bannerImageUrl, 'assets/images/craftsmanship-atelier.jpg');
    setText('about-banner-eyebrow', about.bannerEyebrow);
    setText('about-banner-title', about.bannerTitle);
    setText('about-banner-lead', about.bannerLead);

    const storyImg = document.getElementById('about-story-img');
    if (storyImg && about.storyImageUrl) storyImg.src = sanitizeImageUrl(about.storyImageUrl, 'assets/images/craftsmanship-atelier.jpg');
    setText('about-story-eyebrow', about.storyEyebrow);
    setText('about-story-title', about.storyTitle);
    setText('about-story-p1', about.storyParagraph1);
    setText('about-story-p2', about.storyParagraph2);

    setText('about-prov-eyebrow', about.provenanceEyebrow);
    setText('about-prov-title', about.provenanceTitle);

    const provGrid = document.getElementById('about-prov-grid');
    if (provGrid && Array.isArray(about.provenanceCards)) {
      provGrid.innerHTML = about.provenanceCards
        .map(
          (card, idx) => `
        <article class="kpi-card" data-reveal data-reveal-delay="${(idx % 3) + 1}">
          <span class="eyebrow">${escapeHtml(card.eyebrow || '')}</span>
          <h3 style="font-size:1.4rem;margin-top:0.65rem;">${escapeHtml(card.title || '')}</h3>
          <p style="margin-top:0.75rem;color:var(--color-stone);font-size:0.94rem;">${escapeHtml(card.text || '')}</p>
        </article>
      `
        )
        .join('');
    }

    setText('about-cta-eyebrow', about.ctaEyebrow);
    setText('about-cta-title', about.ctaTitle);
    setText('about-cta-text', about.ctaText);
    initScrollReveal();
  } catch (err) {
    console.warn('About page settings load warning:', err);
  }
}

initAboutPage();
