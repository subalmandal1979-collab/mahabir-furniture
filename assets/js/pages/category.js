/* ==========================================================================
   Mahabir Furniture — Category Page
   ========================================================================== */

import { initFooter } from '../components/footer.js';
import { escapeHtml, sanitizeImageUrl } from '../components/modal.js';
import { initNavbar } from '../components/navbar.js';
import { renderProductCard, renderSkeletonGrid } from '../components/productCard.js';
import { initScrollReveal } from '../components/scrollReveal.js';
import { getCategories, getProducts } from '../services/catalogService.js';
import { getLocalizedCategory, onLangChange, t } from '../utils/i18n.js';

async function initCategoryPage() {
  initNavbar();
  initFooter();

  const params = new URLSearchParams(window.location.search);
  const activeSlug = params.get('slug') || '';
  const grid = document.getElementById('category-products-grid');
  renderSkeletonGrid(grid, 6);

  try {
    const [categories, products] = await Promise.all([getCategories(), getProducts()]);
    const currentCat = categories.find((c) => c.slug === activeSlug) || null;

    const renderCategoryChrome = () => {
      const locCat = currentCat ? getLocalizedCategory(currentCat) : null;
      if (locCat) {
        document.title = `${locCat.name} — Mahabir Furniture`;
        document.getElementById('category-crumb').textContent = locCat.name;
        document.getElementById('category-eyebrow').textContent = locCat.eyebrow || t('cat_banner_eyebrow');
        document.getElementById('category-title').textContent = locCat.name;
        document.getElementById('category-desc').textContent = locCat.description || '';
        if (locCat.image_url) {
          document.getElementById('category-hero-img').src = sanitizeImageUrl(locCat.image_url);
          document.getElementById('category-hero-img').alt = locCat.name;
        }
      } else {
        document.getElementById('category-crumb').textContent = t('cat_all_cats');
        document.getElementById('category-eyebrow').textContent = t('cat_banner_eyebrow');
        document.getElementById('category-title').textContent = t('cat_banner_title');
        document.getElementById('category-desc').textContent = t('cat_banner_lead');
      }

      const switcher = document.getElementById('category-switcher');
      switcher.innerHTML = `
        <a href="category" class="admin-tab ${!currentCat ? 'is-active' : ''}">${escapeHtml(t('cat_all_cats'))}</a>
        ${categories.map((c) => {
          const lc = getLocalizedCategory(c);
          return `
            <a href="category?slug=${encodeURIComponent(c.slug)}" class="admin-tab ${currentCat?.slug === c.slug ? 'is-active' : ''}">
              ${escapeHtml(lc.name)}
            </a>
          `;
        }).join('')}
      `;
    };
    renderCategoryChrome();

    const maxPriceSelect = document.getElementById('cat-price-max');
    const renderFiltered = () => {
      const maxPrice = maxPriceSelect.value ? Number(maxPriceSelect.value) : null;
      const list = products.filter((p) => {
        if (currentCat && p.category_slug !== currentCat.slug) return false;
        if (maxPrice !== null && p.price > maxPrice) return false;
        return true;
      });

      const countWord = list.length === 1 ? t('cat_piece_avail') : t('cat_pieces_avail');
      document.getElementById('category-count').textContent = `${list.length} ${countWord}`;
      grid.innerHTML = '';

      if (!list.length) {
        grid.innerHTML = `
          <div class="state-panel" style="grid-column:1/-1;">
            <h2 class="state-panel__title">${escapeHtml(t('cat_empty_title'))}</h2>
            <p class="state-panel__desc">${escapeHtml(t('cat_empty_desc'))}</p>
            <a href="shop" class="btn btn--outline btn--sm">${escapeHtml(t('hero_explore'))}</a>
          </div>
        `;
        return;
      }

      list.forEach((p, idx) => grid.appendChild(renderProductCard(p, idx)));
      initScrollReveal();
    };

    maxPriceSelect.addEventListener('change', renderFiltered);
    renderFiltered();
    onLangChange(() => {
      renderCategoryChrome();
      renderFiltered();
    });
  } catch (err) {
    console.error('Category page error:', err);
    grid.innerHTML = `
      <div class="state-panel" style="grid-column:1/-1;">
        <h2 class="state-panel__title">Unable to Load Category</h2>
        <p class="state-panel__desc">Please refresh the page or return to the showroom homepage.</p>
      </div>
    `;
  }
}

initCategoryPage();
