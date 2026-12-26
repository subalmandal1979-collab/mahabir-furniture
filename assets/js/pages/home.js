/* ==========================================================================
   Mahabir Furniture — Homepage Entry Module (Warm Cream & Walnut Showcase)
   ========================================================================== */

import { ICONS } from '../components/icons.js';
import { initFooter } from '../components/footer.js';
import { escapeHtml, openSaleOfferPopup, sanitizeImageUrl, sanitizeUrl } from '../components/modal.js';
import { initNavbar } from '../components/navbar.js';
import { renderProductCard, renderSkeletonGrid } from '../components/productCard.js';
import { initScrollReveal } from '../components/scrollReveal.js';
import { getBanners, getCategories, getProducts } from '../services/catalogService.js';
import { getSiteSettings } from '../services/siteSettingsService.js';
import { getLang, getLocalizedTestimonials, onLangChange, t } from '../utils/i18n.js';

const CIRCLE_CATEGORIES = [
  { label: 'Best Seller', href: 'shop?sort=featured', icon: 'catStar' },
  { label: 'Steel Almirah & Wardrobe', href: 'category?slug=almirah-wardrobe', icon: 'catAlmirah' },
  { label: 'Steel, Iron & Box Beds', href: 'category?slug=beds-mattresses', icon: 'catBed' },
  { label: 'Puja Mandir', href: 'category?slug=mandir-pooja', icon: 'catMandir' },
  { label: 'Alna & Shoe Rack', href: 'category?slug=alna-shoerack', icon: 'catAlna' },
  { label: 'Sofa & Cum Bed', href: 'category?slug=sofa-seating', icon: 'catSofa' },
  { label: 'Dining & Fibre Chair', href: 'category?slug=dining-chairs', icon: 'catDining' },
];

async function initHomePage() {
  initNavbar();
  initFooter();
  renderCircleCategories();
  initScrollReveal();

  const bestsellersGrid = document.getElementById('home-bestsellers-grid');
  renderSkeletonGrid(bestsellersGrid, 4);

  try {
    const [banners, categories, products, siteSettings] = await Promise.all([
      getBanners(),
      getCategories(),
      getProducts(),
      getSiteSettings(),
    ]);

    applyHero(banners);
    renderCircleCategories(categories);
    renderHomeProductGrids(products, bestsellersGrid);
    applyCraftStory(siteSettings.craft_story);
    renderTestimonials(siteSettings.testimonials);

    if (siteSettings.sale_offer?.is_active) {
      setTimeout(() => openSaleOfferPopup(siteSettings.sale_offer), 550);
    }

    onLangChange(() => {
      applyHero(banners);
      renderCircleCategories(categories);
      renderHomeProductGrids(products, bestsellersGrid);
      applyCraftStory(siteSettings.craft_story);
      renderTestimonials(siteSettings.testimonials);
      initScrollReveal();
    });
    initScrollReveal();
  } catch (err) {
    console.error('Homepage load error:', err);
    if (bestsellersGrid) {
      bestsellersGrid.innerHTML = `
        <div class="state-panel" style="grid-column:1/-1;">
          <h3 class="state-panel__title">Unable to load showroom pieces</h3>
          <p class="state-panel__desc">Please refresh the page or inspect your catalog connection.</p>
        </div>
      `;
    }
  }
}

function applyHero(banners) {
  const hero = banners.find((b) => b.slot === 'hero');
  const eyebrow = document.getElementById('hero-eyebrow');
  const title = document.getElementById('hero-title');
  const subtitle = document.getElementById('hero-subtitle');
  const cta = document.getElementById('hero-cta');

  const isLegacySeeded =
    !hero ||
    hero.title === 'Almirahs, Beds, Sofas & Everyday Essentials.' ||
    hero.title === 'Built for Generations. Priced for Every Home.';

  if (eyebrow) {
    eyebrow.textContent =
      getLang() === 'bn' || isLegacySeeded
        ? t('hero_eyebrow')
        : (hero.eyebrow || t('hero_eyebrow'));
  }
  if (title) {
    title.textContent =
      getLang() === 'bn' || isLegacySeeded
        ? t('hero_title')
        : (hero.title || t('hero_title'));
  }
  if (subtitle) {
    subtitle.textContent =
      getLang() === 'bn' || isLegacySeeded
        ? t('hero_subtitle')
        : (hero.subtitle || t('hero_subtitle'));
  }
  if (cta) {
    cta.textContent =
      getLang() === 'bn' || isLegacySeeded
        ? t('hero_explore')
        : (hero.cta_label || t('hero_explore'));
    cta.href = sanitizeUrl(hero?.cta_href, 'shop');
  }
  if (hero?.image_url) {
    const heroImg = document.getElementById('hero-bg-img');
    const safeHeroImg = sanitizeImageUrl(hero.image_url, 'assets/images/hero-steel-showroom.jpg');
    if (heroImg && heroImg.getAttribute('src') !== safeHeroImg) {
      heroImg.src = safeHeroImg;
    }
  }
}

function renderCircleCategories(categories = []) {
  const wrap = document.getElementById('home-circle-categories');
  if (!wrap) return;

  const iconForSlug = (slug) => {
    if (slug.includes('almirah')) return 'catAlmirah';
    if (slug.includes('bed')) return 'catBed';
    if (slug.includes('mandir')) return 'catMandir';
    if (slug.includes('alna')) return 'catAlna';
    if (slug.includes('sofa')) return 'catSofa';
    if (slug.includes('dining')) return 'catDining';
    return 'catStar';
  };

  const items = Array.isArray(categories) && categories.length
    ? [
        { ...CIRCLE_CATEGORIES[0], label: t('cat_best_seller', CIRCLE_CATEGORIES[0].label) },
        ...categories.slice(0, 6).map((c) => ({
          label: t(`cat_${c.slug}`, c.name),
          href: `category?slug=${encodeURIComponent(c.slug)}`,
          icon: iconForSlug(c.slug || ''),
        })),
      ]
    : CIRCLE_CATEGORIES.map((item) => ({
        ...item,
        label: item.href.includes('sort=')
          ? t('cat_best_seller', item.label)
          : t(`cat_${item.href.split('slug=')[1] || ''}`, item.label),
      }));

  wrap.innerHTML = items
    .map(
      (item) => `
      <a href="${escapeHtml(sanitizeUrl(item.href, 'shop'))}" class="circle-category-card">
        <div class="circle-category-card__ring">${ICONS[item.icon] || ICONS.catStar}</div>
        <span class="circle-category-card__label">${escapeHtml(item.label)}</span>
      </a>
    `
    )
    .join('');
}

function renderProductSlice(containerId, list, limit = 4) {
  const grid = document.getElementById(containerId);
  if (!grid) return;
  grid.innerHTML = '';
  list.slice(0, limit).forEach((product, idx) => {
    grid.appendChild(renderProductCard(product, idx));
  });
}

function renderHomeProductGrids(products, bestsellersGrid) {
  if (bestsellersGrid) {
    const bestsellers = products.filter((p) => p.is_bestseller || p.is_featured);
    const display = (bestsellers.length >= 4 ? bestsellers : products).slice(0, 8);
    bestsellersGrid.innerHTML = '';
    display.forEach((product, idx) => {
      bestsellersGrid.appendChild(renderProductCard(product, idx));
    });
  }

  const almirahs = products.filter((p) => p.category_slug === 'almirah-wardrobe');
  const beds = products.filter((p) => p.category_slug === 'beds-mattresses');
  const living = products.filter((p) =>
    ['mandir-pooja', 'sofa-seating', 'dining-chairs', 'alna-shoerack'].includes(p.category_slug)
  );

  renderProductSlice('home-almirah-grid', almirahs.length ? almirahs : products, 4);
  renderProductSlice('home-beds-grid', beds.length ? beds : products, 4);
  renderProductSlice('home-living-grid', living.length ? living : products, 8);
}

function applyCraftStory(story) {
  if (!story) return;
  const img = document.getElementById('craft-img');
  const eyebrow = document.getElementById('craft-eyebrow');
  const heading = document.getElementById('craft-heading');
  const lead = document.getElementById('craft-lead');
  const pillarsEl = document.getElementById('craft-pillars-list');

  const isBn = getLang() === 'bn';
  const isDefaultStory =
    !story.title ||
    story.title.includes('CRCA') ||
    story.title.includes('Termite');

  if (img && story.image_url) img.src = sanitizeImageUrl(story.image_url, 'assets/images/prod-steel-almirah.jpg');
  if (eyebrow) eyebrow.textContent = isBn && isDefaultStory ? t('craft_eyebrow') : (story.eyebrow || '');
  if (heading) heading.textContent = isBn && isDefaultStory ? t('craft_title') : (story.title || '');
  if (lead) lead.textContent = isBn && isDefaultStory ? t('craft_lead') : (story.lead || '');

  const localizedPillars = isBn && isDefaultStory
    ? [
        { num: '01', title: t('craft_p1_t'), text: t('craft_p1_d') },
        { num: '02', title: t('craft_p2_t'), text: t('craft_p2_d') },
        { num: '03', title: t('craft_p3_t'), text: t('craft_p3_d') },
      ]
    : story.pillars;

  if (pillarsEl && Array.isArray(localizedPillars)) {
    pillarsEl.innerHTML = localizedPillars
      .map(
        (p, i) => `
      <div class="craft-pillar">
        <span class="craft-pillar__num">${escapeHtml(p.num || String(i + 1).padStart(2, '0'))}</span>
        <div>
          <h3 class="craft-pillar__title">${escapeHtml(p.title)}</h3>
          <p class="craft-pillar__text">${escapeHtml(p.text)}</p>
        </div>
      </div>
    `
      )
      .join('');
  }
}

function renderTestimonials(testimonials = []) {
  const grid = document.getElementById('home-testimonials-grid');
  if (!grid) return;
  const localized = getLocalizedTestimonials(testimonials);

  grid.innerHTML = localized
    .map(
      (item, idx) => `
    <article class="testimonial-card" data-reveal data-reveal-delay="${(idx % 3) + 1}">
      <p class="testimonial-card__quote">${escapeHtml(item.quote)}</p>
      <div>
        <div class="testimonial-card__author">${escapeHtml(item.author)}</div>
        <div class="testimonial-card__role">${escapeHtml(item.role)}</div>
      </div>
    </article>
  `
    )
    .join('');
}

initHomePage();
