/* ==========================================================================
   Mahabir Furniture — Shop All Catalog Page
   ========================================================================== */

import { initFooter } from '../components/footer.js';
import { escapeHtml } from '../components/modal.js';
import { initNavbar } from '../components/navbar.js';
import { renderProductCard, renderSkeletonGrid } from '../components/productCard.js';
import { initScrollReveal } from '../components/scrollReveal.js';
import { getCategories, getProducts } from '../services/catalogService.js';
import { onLangChange, t } from '../utils/i18n.js';

const state = {
  query: '',
  category: '',
  room: '',
  minPrice: '',
  maxPrice: '',
  stock: '',
  sort: 'featured',
};

let allProducts = [];
let allCategories = [];

async function initShopPage() {
  initNavbar();
  initFooter();

  const params = new URLSearchParams(window.location.search);
  state.query = params.get('q') || '';
  state.category = params.get('category') || '';
  state.room = params.get('room') || '';
  state.sort = params.get('sort') || 'featured';

  const searchEl = document.getElementById('shop-search');
  searchEl.value = state.query;

  const grid = document.getElementById('shop-products-grid');
  renderSkeletonGrid(grid, 6);

  try {
    [allCategories, allProducts] = await Promise.all([
      getCategories(),
      getProducts(),
    ]);

    renderFilterSidebar();
    bindFilterEvents();
    applyFilters();
    onLangChange(() => {
      renderFilterSidebar();
      applyFilters();
      const mobileToggle = document.getElementById('mobile-filter-toggle');
      const sidebar = document.getElementById('shop-sidebar');
      if (mobileToggle && sidebar) {
        const isOpen = sidebar.classList.contains('is-open');
        mobileToggle.textContent = isOpen ? t('shop_filter_hide') : t('shop_filter_show');
      }
    });
  } catch (err) {
    console.error('Shop page load error:', err);
    grid.innerHTML = `
      <div class="state-panel" style="grid-column:1/-1;">
        <h2 class="state-panel__title">Catalog Unavailable</h2>
        <p class="state-panel__desc">We could not load the furniture catalog right now. Please try again shortly.</p>
      </div>
    `;
  }
}

function renderFilterSidebar() {
  const catWrap = document.getElementById('filter-categories');
  const roomWrap = document.getElementById('filter-rooms');

  const countByCat = (slug) => allProducts.filter((p) => p.category_slug === slug).length;

  catWrap.innerHTML = `
    <button type="button" class="filter-chip-btn ${!state.category ? 'is-active' : ''}" data-cat="">
      <span>${escapeHtml(t('shop_all_cats'))}</span>
      <span>${allProducts.length}</span>
    </button>
    ${allCategories.map((c) => `
      <button type="button" class="filter-chip-btn ${state.category === c.slug ? 'is-active' : ''}" data-cat="${escapeHtml(c.slug)}">
        <span>${escapeHtml(t(`cat_${c.slug}`, c.name))}</span>
        <span>${countByCat(c.slug)}</span>
      </button>
    `).join('')}
  `;

  const rooms = [...new Set(allProducts.map((p) => p.room).filter(Boolean))];
  roomWrap.innerHTML = `
    <button type="button" class="filter-chip-btn ${!state.room ? 'is-active' : ''}" data-room="">
      <span>${escapeHtml(t('shop_all_rooms'))}</span>
      <span>${allProducts.length}</span>
    </button>
    ${rooms.map((room) => `
      <button type="button" class="filter-chip-btn ${state.room === room ? 'is-active' : ''}" data-room="${escapeHtml(room)}">
        <span>${escapeHtml(t(`room_${room}`, room))}</span>
        <span>${allProducts.filter((p) => p.room === room).length}</span>
      </button>
    `).join('')}
  `;
}

function bindFilterEvents() {
  document.getElementById('shop-search').addEventListener('input', (e) => {
    state.query = e.target.value;
    applyFilters();
  });

  document.getElementById('price-min').addEventListener('input', (e) => {
    state.minPrice = e.target.value;
    applyFilters();
  });

  document.getElementById('price-max').addEventListener('input', (e) => {
    state.maxPrice = e.target.value;
    applyFilters();
  });

  document.getElementById('filter-stock').addEventListener('change', (e) => {
    state.stock = e.target.value;
    applyFilters();
  });

  document.getElementById('shop-sort').addEventListener('change', (e) => {
    state.sort = e.target.value;
    applyFilters();
  });

  document.getElementById('filter-categories').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    state.category = btn.dataset.cat;
    renderFilterSidebar();
    applyFilters();
  });

  document.getElementById('filter-rooms').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-room]');
    if (!btn) return;
    state.room = btn.dataset.room;
    renderFilterSidebar();
    applyFilters();
  });

  document.getElementById('reset-filters-btn').addEventListener('click', resetFilters);

  const mobileToggle = document.getElementById('mobile-filter-toggle');
  const sidebar = document.getElementById('shop-sidebar');
  if (mobileToggle && sidebar) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = sidebar.classList.toggle('is-open');
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
      mobileToggle.textContent = isOpen ? t('shop_filter_hide') : t('shop_filter_show');
    });
  }
}

function resetFilters() {
  state.query = '';
  state.category = '';
  state.room = '';
  state.minPrice = '';
  state.maxPrice = '';
  state.stock = '';
  state.sort = 'featured';

  document.getElementById('shop-search').value = '';
  document.getElementById('price-min').value = '';
  document.getElementById('price-max').value = '';
  document.getElementById('filter-stock').value = '';
  document.getElementById('shop-sort').value = 'featured';

  renderFilterSidebar();
  applyFilters();
}

function applyFilters() {
  const q = state.query.trim().toLowerCase();
  const min = state.minPrice !== '' ? Number(state.minPrice) : null;
  const max = state.maxPrice !== '' ? Number(state.maxPrice) : null;

  let filtered = allProducts.filter((p) => {
    if (state.category && p.category_slug !== state.category) return false;
    if (state.room && p.room !== state.room) return false;
    if (state.stock && p.stock_status !== state.stock) return false;
    if (min !== null && p.price < min) return false;
    if (max !== null && p.price > max) return false;
    if (q) {
      const hay = `${p.name} ${p.category_name} ${p.room} ${p.materials} ${p.short_description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (state.sort === 'price-asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (state.sort === 'price-desc') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (state.sort === 'name-asc') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else {
    filtered.sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
  }

  const countEl = document.getElementById('shop-result-count');
  countEl.textContent = `${t('shop_showing')} ${filtered.length} ${t('shop_pieces')}`;

  const grid = document.getElementById('shop-products-grid');
  grid.innerHTML = '';

  if (!filtered.length) {
    grid.innerHTML = `
      <div class="state-panel" style="grid-column:1/-1;">
        <h2 class="state-panel__title">${escapeHtml(t('shop_no_match'))}</h2>
        <p class="state-panel__desc">${escapeHtml(t('shop_no_match_desc'))}</p>
        <button type="button" class="btn btn--outline btn--sm" id="empty-reset-btn">${escapeHtml(t('shop_clear_filters'))}</button>
      </div>
    `;
    document.getElementById('empty-reset-btn')?.addEventListener('click', resetFilters);
    return;
  }

  filtered.forEach((product, idx) => grid.appendChild(renderProductCard(product, idx)));
  initScrollReveal();
}

initShopPage();
