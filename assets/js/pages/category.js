/* ==========================================================================
   Mahabir Furniture — Category Page
   ========================================================================== */

import { initFooter } from '../components/footer.js';
import { escapeHtml, sanitizeImageUrl } from '../components/modal.js';
import { initNavbar } from '../components/navbar.js';
import { renderProductCard, renderSkeletonGrid } from '../components/productCard.js';
import { initScrollReveal } from '../components/scrollReveal.js';
import { getCategories, getProducts } from '../services/catalogService.js';
import { onLangChange } from '../utils/i18n.js';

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

    if (currentCat) {
      document.title = `${currentCat.name} — Mahabir Furniture`;
      document.getElementById('category-crumb').textContent = currentCat.name;
      document.getElementById('category-eyebrow').textContent = currentCat.eyebrow || 'Collection';
      document.getElementById('category-title').textContent = currentCat.name;
      document.getElementById('category-desc').textContent = currentCat.description || '';
      if (currentCat.image_url) {
        document.getElementById('category-hero-img').src = sanitizeImageUrl(currentCat.image_url);
        document.getElementById('category-hero-img').alt = currentCat.name;
      }
    }

    const switcher = document.getElementById('category-switcher');
    switcher.innerHTML = `
      <a href="category.html" class="admin-tab ${!currentCat ? 'is-active' : ''}">All Categories</a>
      ${categories.map((c) => `
        <a href="category.html?slug=${encodeURIComponent(c.slug)}" class="admin-tab ${currentCat?.slug === c.slug ? 'is-active' : ''}">
          ${escapeHtml(c.name)}
        </a>
      `).join('')}
    `;

    const maxPriceSelect = document.getElementById('cat-price-max');
    const renderFiltered = () => {
      const maxPrice = maxPriceSelect.value ? Number(maxPriceSelect.value) : null;
      const list = products.filter((p) => {
        if (currentCat && p.category_slug !== currentCat.slug) return false;
        if (maxPrice !== null && p.price > maxPrice) return false;
        return true;
      });

      document.getElementById('category-count').textContent = `${list.length} ${list.length === 1 ? 'Piece' : 'Pieces'} Available`;
      grid.innerHTML = '';

      if (!list.length) {
        grid.innerHTML = `
          <div class="state-panel" style="grid-column:1/-1;">
            <h2 class="state-panel__title">No Pieces in This Filter</h2>
            <p class="state-panel__desc">Adjust the price filter above or explore our full atelier archive.</p>
            <a href="shop.html" class="btn btn--outline btn--sm">Explore Shop All</a>
          </div>
        `;
        return;
      }

      list.forEach((p, idx) => grid.appendChild(renderProductCard(p, idx)));
      initScrollReveal();
    };

    maxPriceSelect.addEventListener('change', renderFiltered);
    renderFiltered();
    onLangChange(renderFiltered);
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
