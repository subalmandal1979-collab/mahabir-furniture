import { initFooter } from '../components/footer.js';
import { escapeHtml, sanitizeImageUrl } from '../components/modal.js';
import { initNavbar } from '../components/navbar.js';
import { initScrollReveal } from '../components/scrollReveal.js';
import { getSiteSettings } from '../services/siteSettingsService.js';
import { getLang, onLangChange, t } from '../utils/i18n.js';

async function initAboutPage() {
  initNavbar();
  initFooter();
  initScrollReveal();

  let aboutData = null;

  const renderAboutContent = () => {
    if (!aboutData) return;
    const about = aboutData;
    const isBn = getLang() === 'bn';
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el && val !== undefined) el.textContent = val;
    };

    const bannerImg = document.getElementById('about-banner-img');
    if (bannerImg && about.bannerImageUrl) bannerImg.src = sanitizeImageUrl(about.bannerImageUrl, 'assets/images/hero-steel-showroom.jpg');
    setText('about-banner-eyebrow', isBn ? t('about_banner_eyebrow') : about.bannerEyebrow);
    setText('about-banner-title', isBn ? t('about_banner_title') : about.bannerTitle);
    setText('about-banner-lead', isBn ? t('about_banner_lead') : about.bannerLead);

    const storyImg = document.getElementById('about-story-img');
    if (storyImg && about.storyImageUrl) storyImg.src = sanitizeImageUrl(about.storyImageUrl, 'assets/images/prod-steel-almirah.jpg');
    setText('about-story-eyebrow', isBn ? t('about_story_eyebrow') : about.storyEyebrow);
    setText('about-story-title', isBn ? t('about_story_title') : about.storyTitle);
    setText('about-story-p1', isBn ? t('craft_lead') : about.storyParagraph1);
    setText('about-story-p2', isBn ? t('about_story_p2') : about.storyParagraph2);

    setText('about-prov-eyebrow', isBn ? t('about_prov_eyebrow') : about.provenanceEyebrow);
    setText('about-prov-title', isBn ? t('about_prov_title') : about.provenanceTitle);

    const provGrid = document.getElementById('about-prov-grid');
    const cards = isBn
      ? [
          { eyebrow: '০১ · স্টিল', title: t('craft_p1_t'), text: t('craft_p1_d') },
          { eyebrow: '০২ · কোটিং', title: t('craft_p2_t'), text: t('craft_p2_d') },
          { eyebrow: '০৩ · ইএমআই', title: t('craft_p3_t'), text: t('craft_p3_d') },
        ]
      : about.provenanceCards;

    if (provGrid && Array.isArray(cards)) {
      provGrid.innerHTML = cards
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

    setText('about-cta-eyebrow', isBn ? t('about_cta_eyebrow') : about.ctaEyebrow);
    setText('about-cta-title', isBn ? t('about_cta_title') : about.ctaTitle);
    setText('about-cta-text', isBn ? t('hero_subtitle') : about.ctaText);
    initScrollReveal();
  };

  try {
    const { about_page: about } = await getSiteSettings();
    aboutData = about;
    renderAboutContent();
    onLangChange(renderAboutContent);
  } catch (err) {
    console.warn('About page settings load warning:', err);
  }
}

initAboutPage();
