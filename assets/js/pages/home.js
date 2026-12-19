/* ==========================================================================
   Mahabir Furniture — Homepage Entry Module
   ========================================================================== */

import { initFooter } from '../components/footer.js';
import { escapeHtml, sanitizeImageUrl, sanitizeUrl } from '../components/modal.js';
import { initNavbar } from '../components/navbar.js';
import { renderProductCard, renderSkeletonGrid } from '../components/productCard.js';
import { initScrollReveal } from '../components/scrollReveal.js';
import { getBanners, getCategories, getProducts } from '../services/catalogService.js';
import { getSiteSettings } from '../services/siteSettingsService.js';
import { onLangChange } from '../utils/i18n.js';

async function initHomePage() {
  initNavbar({ transparent: true });
  initFooter();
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

    applyHeroAndCollections(banners);
    renderCategories(categories);
    renderBestsellers(products, bestsellersGrid);
    onLangChange(() => {
      renderBestsellers(products, bestsellersGrid);
      initScrollReveal();
    });
    renderRooms(siteSettings.rooms);
    applyCraftStory(siteSettings.craft_story);
    renderTestimonials(siteSettings.testimonials);
    applyShowroomSection(siteSettings.showroom);
    initScrollReveal();
  } catch (err) {
    console.error('Homepage load error:', err);
    bestsellersGrid.innerHTML = `
      <div class="state-panel" style="grid-column:1/-1;">
        <h3 class="state-panel__title">Unable to load showroom pieces</h3>
        <p class="state-panel__desc">Please refresh the page or inspect your catalog connection.</p>
      </div>
    `;
  }
}

function applyHeroAndCollections(banners) {
  const hero = banners.find((b) => b.slot === 'hero');
  if (hero) {
    document.getElementById('hero-eyebrow').textContent = hero.eyebrow || 'Signature Collection';
    document.getElementById('hero-title').textContent = hero.title;
    document.getElementById('hero-subtitle').textContent = hero.subtitle;
    const cta = document.getElementById('hero-cta');
    cta.textContent = hero.cta_label || 'Explore Collection';
    cta.href = sanitizeUrl(hero.cta_href, 'shop.html');
    if (hero.image_url) {
      const heroImg = document.getElementById('hero-bg-img');
      const safeHeroImg = sanitizeImageUrl(hero.image_url, 'assets/images/hero-steel-showroom.jpg');
      if (heroImg && heroImg.getAttribute('src') !== safeHeroImg) {
        heroImg.src = safeHeroImg;
      }
    }
  }

  const primary = banners.find((b) => b.slot === 'collection_primary');
  const sec1 = banners.find((b) => b.slot === 'collection_secondary_1');
  const sec2 = banners.find((b) => b.slot === 'collection_secondary_2');

  const container = document.getElementById('featured-collections-grid');
  if (!container) return;

  const renderCard = (item, tall = false) =>
    item
      ? `
    <a href="${escapeHtml(sanitizeUrl(item.cta_href, 'shop.html'))}" class="collection-feature ${tall ? 'collection-feature--tall' : ''}" data-reveal>
      <img src="${escapeHtml(sanitizeImageUrl(item.image_url))}" alt="${escapeHtml(item.title)}" class="collection-feature__img" loading="lazy">
      <div class="collection-feature__overlay">
        <span class="editorial-card__eyebrow">${escapeHtml(item.eyebrow || 'Collection')}</span>
        <h3 class="collection-feature__title">${escapeHtml(item.title)}</h3>
        <p class="collection-feature__desc">${escapeHtml(item.subtitle || '')}</p>
      </div>
    </a>
  `
      : '';

  container.innerHTML = `
    ${renderCard(primary, true)}
    <div class="collections-mosaic__stack">
      ${renderCard(sec1, false)}
      ${renderCard(sec2, false)}
    </div>
  `;
}

function renderCategories(categories) {
  const grid = document.getElementById('home-categories-grid');
  if (!grid) return;

  grid.innerHTML = categories
    .slice(0, 6)
    .map(
      (cat, idx) => `
    <a href="category.html?slug=${encodeURIComponent(cat.slug)}" class="editorial-card" data-reveal data-reveal-delay="${(idx % 3) + 1}">
      <div class="editorial-card__media">
        <img src="${escapeHtml(sanitizeImageUrl(cat.image_url))}" alt="${escapeHtml(cat.name)}" class="editorial-card__img" loading="lazy">
      </div>
      <div class="editorial-card__scrim"></div>
      <div class="editorial-card__content">
        <span class="editorial-card__eyebrow">${escapeHtml(cat.eyebrow || 'Collection')}</span>
        <h3 class="editorial-card__title">${escapeHtml(cat.name)}</h3>
      </div>
    </a>
  `
    )
    .join('');
}

function renderBestsellers(products, grid) {
  if (!grid) return;
  const bestsellers = products.filter((p) => p.is_bestseller);
  const display = (bestsellers.length >= 4 ? bestsellers : products).slice(0, 4);

  grid.innerHTML = '';
  display.forEach((product, idx) => {
    grid.appendChild(renderProductCard(product, idx));
  });
}

function renderRooms(rooms = []) {
  const grid = document.getElementById('home-rooms-grid');
  if (!grid) return;

  grid.innerHTML = rooms
    .map(
      (room, idx) => `
    <a href="${escapeHtml(sanitizeUrl(room.href, `shop.html?room=${encodeURIComponent(room.name)}`))}" class="editorial-card" data-reveal data-reveal-delay="${(idx % 4) + 1}">
      <div class="editorial-card__media">
        <img src="${escapeHtml(sanitizeImageUrl(room.image_url))}" alt="${escapeHtml(room.name)}" class="editorial-card__img" loading="lazy">
      </div>
      <div class="editorial-card__scrim"></div>
      <div class="editorial-card__content">
        <span class="editorial-card__eyebrow">${escapeHtml(room.eyebrow || '')}</span>
        <h3 class="editorial-card__title">${escapeHtml(room.name)}</h3>
      </div>
    </a>
  `
    )
    .join('');
}

function applyCraftStory(story) {
  if (!story) return;
  const img = document.getElementById('craft-img');
  const eyebrow = document.getElementById('craft-eyebrow');
  const heading = document.getElementById('craft-heading');
  const lead = document.getElementById('craft-lead');
  const pillarsEl = document.getElementById('craft-pillars-list');

  if (img && story.image_url) img.src = sanitizeImageUrl(story.image_url, 'assets/images/craftsmanship-atelier.jpg');
  if (eyebrow) eyebrow.textContent = story.eyebrow || '';
  if (heading) heading.textContent = story.title || '';
  if (lead) lead.textContent = story.lead || '';

  if (pillarsEl && Array.isArray(story.pillars)) {
    pillarsEl.innerHTML = story.pillars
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

  grid.innerHTML = testimonials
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

function applyShowroomSection(showroom) {
  if (!showroom) return;
  const img = document.getElementById('home-showroom-img');
  const eyebrow = document.getElementById('home-showroom-eyebrow');
  const heading = document.getElementById('showroom-heading');
  const lead = document.getElementById('home-showroom-lead');
  const addr = document.getElementById('home-showroom-address');
  const hours = document.getElementById('home-showroom-hours');

  if (img && showroom.showroomImageUrl) img.src = sanitizeImageUrl(showroom.showroomImageUrl, 'assets/images/hero-steel-showroom.jpg');
  if (eyebrow) eyebrow.textContent = showroom.showroomQuarter || 'Baguihati Showroom';
  if (heading) heading.textContent = showroom.showroomHeadline || 'Visit Our Baguihati Showroom';
  if (lead) lead.textContent = showroom.showroomLead || '';
  if (addr) {
    const ownerLine = showroom.proprietorName
      ? `<br><span style="color:var(--color-stone);font-size:0.86rem;">Proprietor: ${escapeHtml(showroom.proprietorName)}</span>`
      : '';
    addr.innerHTML = `${escapeHtml(showroom.showroomAddress || '')}${ownerLine}`;
  }
  if (hours) {
    const phones = [showroom.showroomPhone, showroom.showroomSecondaryPhone]
      .filter(Boolean)
      .map((n) => `<a href="tel:${escapeHtml(String(n).replace(/[^\d+]/g, ''))}">${escapeHtml(n)}</a>`)
      .join(' / ');
    const emerg = showroom.showroomEmergencyPhone
      ? `<br><span style="font-size:0.84rem;color:var(--color-stone);">Emergency: <a href="tel:${escapeHtml(String(showroom.showroomEmergencyPhone).replace(/[^\d+]/g, ''))}">${escapeHtml(showroom.showroomEmergencyPhone)}</a></span>`
      : '';
    const hoursText = escapeHtml(showroom.showroomHours || '').replace(/\n/g, '<br>');
    hours.innerHTML = `${hoursText}${phones ? `<br>${phones}` : ''}${emerg}`;
  }
  const mapsLink = document.getElementById('home-maps-link');
  if (mapsLink && showroom.googleMapsUrl) {
    mapsLink.href = sanitizeUrl(showroom.googleMapsUrl, 'https://maps.app.goo.gl/2VNaWuBj8tJ5LJQ98?g_st=aw');
  }
}

initHomePage();
