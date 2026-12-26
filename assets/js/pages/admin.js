/* ==========================================================================
   Mahabir Furniture — Owner Admin Dashboard (Full Site Control)
   Manages Products, Categories, Banners, Rooms, Testimonials, Story & About,
   Showroom/Brand Settings, and Customer Enquiries.
   ========================================================================== */

import { formatPrice } from '../config.js';
import { initFooter } from '../components/footer.js';
import { ICONS } from '../components/icons.js';
import { escapeHtml, openModal, openSaleOfferPopup, showToast } from '../components/modal.js';
import { openPhotoEditorModal } from '../components/photoEditor.js';
import { openBrandedQuotationModal } from '../components/quotationPrint.js';
import { initNavbar } from '../components/navbar.js';
import { getAdminSession, signInAdmin, signOutAdmin } from '../services/authService.js';
import {
  deleteBanner,
  deleteCategory,
  deleteProduct,
  getBanners,
  getCategories,
  getProducts,
  slugify,
  syncSeedCatalogToBackend,
  upsertBanner,
  upsertCategory,
  upsertProduct,
} from '../services/catalogService.js';
import { deleteEnquiry, getEnquiries, updateEnquiryStatus } from '../services/enquiryService.js';
import {
  getSiteSettings,
  resetSiteSettings,
  saveSiteSetting,
} from '../services/siteSettingsService.js';
import { formatBytes, uploadProductImages } from '../services/storageService.js';
import { clearRuntimeSupabaseConfig, isSupabaseConfigured, saveRuntimeSupabaseConfig } from '../supabaseClient.js';
import { onLangChange, t } from '../utils/i18n.js';

let activeTab = 'products';
let products = [];
let categories = [];
let banners = [];
let enquiries = [];
let siteSettings = null;

let productSearch = '';
let productCatFilter = '';
let productStatusFilter = '';
let enquiryStatusFilter = '';

async function initAdminPage() {
  initNavbar();
  initFooter();
  await renderAdminGate();
  onLangChange(() => {
    renderAdminGate();
  });
}

async function renderAdminGate() {
  const root = document.getElementById('admin-root');
  const session = await getAdminSession();

  if (!session.authenticated) {
    renderLoginView(root, session);
    return;
  }

  await loadAllAdminData();
  renderDashboard(root, session);
}

function renderLoginView(root, session) {
  const configured = isSupabaseConfigured();

  root.innerHTML = `
    <div class="admin-login-box">
      <span class="eyebrow">${escapeHtml(t('admin_portal'))}</span>
      <h1 style="font-size:2rem;margin-top:0.4rem;">${escapeHtml(t('admin_signin_title'))}</h1>
      <p style="font-size:0.88rem;color:var(--color-stone);margin-top:0.6rem;margin-bottom:1.5rem;">
        ${configured
          ? escapeHtml(t('admin_login_subtitle'))
          : 'Supabase keys are not configured yet. Sign in with any email &amp; 4+ char passphrase to manage everything in Local Showcase Mode, or connect Supabase below.'}
      </p>
      ${session.error ? `<p style="color:var(--color-danger);font-size:0.85rem;margin-bottom:1rem;">${escapeHtml(session.error)}</p>` : ''}
      <form id="admin-login-form" class="form-grid" style="grid-template-columns:1fr;">
        <div class="form-field">
          <label class="form-label" for="admin-email">${escapeHtml(t('admin_email'))}</label>
          <input class="form-input" id="admin-email" name="email" type="email" required placeholder="curator@mahabirfurniture.com">
        </div>
        <div class="form-field">
          <label class="form-label" for="admin-password">${escapeHtml(t('admin_password'))}</label>
          <div class="password-input-wrap">
            <input class="form-input" id="admin-password" name="password" type="password" required placeholder="Enter password">
            <button type="button" class="password-toggle-btn" id="toggle-admin-password" aria-label="Show password" aria-pressed="false">
              ${ICONS.eye}
            </button>
          </div>
        </div>
        <button type="submit" class="btn btn--primary btn--block">${escapeHtml(t('admin_signin_btn'))}</button>
      </form>
      <div style="margin-top:1.5rem;padding-top:1.25rem;border-top:1px solid var(--border-hairline);display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
        <span style="font-size:0.76rem;color:var(--color-stone);">
          ${escapeHtml(t('admin_backend'))}: <strong>${configured ? escapeHtml(t('admin_connected')) : escapeHtml(t('admin_local_mode'))}</strong>
        </span>
        <button type="button" class="btn btn--outline btn--sm" id="connect-supabase-btn">
          ${configured ? escapeHtml(t('admin_update_keys')) : escapeHtml(t('admin_connect_sb'))}
        </button>
      </div>
    </div>
  `;

  const passInput = document.getElementById('admin-password');
  const togglePassBtn = document.getElementById('toggle-admin-password');
  togglePassBtn.addEventListener('click', () => {
    const show = passInput.type === 'password';
    passInput.type = show ? 'text' : 'password';
    togglePassBtn.innerHTML = show ? ICONS.eyeOff : ICONS.eye;
    togglePassBtn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    togglePassBtn.setAttribute('aria-pressed', String(show));
  });

  document.getElementById('connect-supabase-btn').addEventListener('click', openSupabaseConnectorModal);

  const form = document.getElementById('admin-login-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Verifying...';
    try {
      const fd = new FormData(form);
      await signInAdmin(fd.get('email'), fd.get('password'));
      showToast('Welcome back to the Atelier Dashboard.');
      await renderAdminGate();
    } catch (err) {
      showToast(err.message || 'Authentication failed.', 'error');
      btn.disabled = false;
      btn.textContent = 'Access Dashboard';
    }
  });
}

function openSupabaseConnectorModal() {
  openModal({
    title: 'Connect Supabase Project',
    eyebrow: 'Public Client Credentials Only',
    bodyHtml: `
      <p style="font-size:0.86rem;color:var(--color-stone);margin-bottom:1.25rem;">
        Enter your public Supabase Project URL and public Anon Key. Never enter a <code>service_role</code> key in browser storage.
      </p>
      <form id="sb-connect-form" class="form-grid" style="grid-template-columns:1fr;">
        <div class="form-field">
          <label class="form-label" for="sb-url">Supabase URL</label>
          <input class="form-input" id="sb-url" name="url" type="url" required placeholder="https://xyzproject.supabase.co">
        </div>
        <div class="form-field">
          <label class="form-label" for="sb-key">Supabase Public Anon Key</label>
          <input class="form-input" id="sb-key" name="anonKey" required placeholder="eyJhbGciOi...">
        </div>
        <div style="display:flex;gap:0.75rem;flex-wrap:wrap;">
          <button type="submit" class="btn btn--primary" style="flex:1;">Save &amp; Connect</button>
          <button type="button" class="btn btn--outline" id="sb-clear-btn">Reset to Demo</button>
        </div>
      </form>
    `,
    onMount: (backdrop, close) => {
      backdrop.querySelector('#sb-connect-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        saveRuntimeSupabaseConfig(fd.get('url'), fd.get('anonKey'));
        showToast('Supabase configuration saved. Reloading portal...');
        close();
        window.location.reload();
      });
      backdrop.querySelector('#sb-clear-btn').addEventListener('click', () => {
        clearRuntimeSupabaseConfig();
        showToast('Reverted to Local Showcase Mode.');
        close();
        window.location.reload();
      });
    },
  });
}

async function loadAllAdminData() {
  [products, categories, banners, enquiries, siteSettings] = await Promise.all([
    getProducts({ includeInactive: true }),
    getCategories({ includeInactive: true }),
    getBanners({ includeInactive: true }),
    getEnquiries().catch(() => []),
    getSiteSettings(),
  ]);
}

function bindSingleImageInput(container, fileInputSelector, urlInputSelector, previewSelector, options = {}) {
  const fileEl = container.querySelector(fileInputSelector);
  const urlEl = container.querySelector(urlInputSelector);
  const previewEl = previewSelector ? container.querySelector(previewSelector) : null;

  const syncPreview = (url) => {
    if (previewEl && url) previewEl.src = url;
  };

  urlEl?.addEventListener('input', () => syncPreview(urlEl.value.trim()));

  fileEl?.addEventListener('change', async (e) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    e.target.value = '';
    try {
      await openPhotoEditorModal(picked, {
        defaultPreset: options.preset || 'studio',
        defaultAspect: options.aspect || 'free',
        onUploaded: ({ url }) => {
          if (urlEl) urlEl.value = url;
          syncPreview(url);
        },
      });
    } catch (err) {
      showToast(err.message || 'Image upload failed.', 'error');
    }
  });
}

function renderDashboard(root, session) {
  const openEnquiries = enquiries.filter((e) => e.status === 'new' || e.status === 'in_progress').length;
  const lowOrReservedCount = products.filter(
    (p) => p.stock_status === 'low_stock' || p.stock_status === 'out_of_stock' || Number(p.stock_quantity || 0) <= 2
  ).length;

  root.innerHTML = `
    <div class="admin-topbar">
      <div>
        <span class="eyebrow">${session.mode === 'supabase' ? 'Supabase RLS Authenticated' : 'Local Showcase Preview'}</span>
        <h1 style="font-size:clamp(1.75rem,3vw,2.4rem);margin-top:0.25rem;">${escapeHtml(t('admin_title'))}</h1>
        <p style="font-size:0.85rem;color:var(--color-stone);">Signed in as ${escapeHtml(session.user?.email || 'Owner')}</p>
      </div>
      <div style="display:flex;gap:0.75rem;flex-wrap:wrap;">
        <a href="/" target="_blank" rel="noopener noreferrer" class="btn btn--outline btn--sm">${escapeHtml(t('admin_view_site'))}</a>
        <button type="button" class="btn btn--outline btn--sm" id="admin-sb-btn">${escapeHtml(t('admin_sb_config'))}</button>
        <button type="button" class="btn btn--charcoal btn--sm" id="admin-logout-btn">${escapeHtml(t('admin_signout'))}</button>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-card__label">${escapeHtml(t('admin_kpi_pieces'))}</div>
        <div class="kpi-card__value">${products.length}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">${escapeHtml(t('admin_kpi_low'))}</div>
        <div class="kpi-card__value" style="${lowOrReservedCount ? 'color:var(--color-warning);' : ''}">${lowOrReservedCount}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">${escapeHtml(t('admin_kpi_cats'))}</div>
        <div class="kpi-card__value">${categories.length}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">${escapeHtml(t('admin_kpi_enq'))}</div>
        <div class="kpi-card__value">${openEnquiries}</div>
      </div>
    </div>

    <div class="admin-tabs" role="tablist">
      <button type="button" class="admin-tab ${activeTab === 'products' ? 'is-active' : ''}" data-tab="products">${escapeHtml(t('admin_tab_products'))}</button>
      <button type="button" class="admin-tab ${activeTab === 'categories' ? 'is-active' : ''}" data-tab="categories">${escapeHtml(t('admin_tab_categories'))}</button>
      <button type="button" class="admin-tab ${activeTab === 'banners' ? 'is-active' : ''}" data-tab="banners">${escapeHtml(t('admin_tab_banners'))}</button>
      <button type="button" class="admin-tab ${activeTab === 'offers' ? 'is-active' : ''}" data-tab="offers">${escapeHtml(t('admin_tab_offers'))}</button>
      <button type="button" class="admin-tab ${activeTab === 'editorial' ? 'is-active' : ''}" data-tab="editorial">${escapeHtml(t('admin_tab_editorial'))}</button>
      <button type="button" class="admin-tab ${activeTab === 'story' ? 'is-active' : ''}" data-tab="story">${escapeHtml(t('admin_tab_story'))}</button>
      <button type="button" class="admin-tab ${activeTab === 'settings' ? 'is-active' : ''}" data-tab="settings">${escapeHtml(t('admin_tab_settings'))}</button>
      <button type="button" class="admin-tab ${activeTab === 'enquiries' ? 'is-active' : ''}" data-tab="enquiries">${escapeHtml(t('admin_tab_enquiries'))} (${enquiries.length})</button>
    </div>

    <div id="admin-tab-panel"></div>
  `;

  document.getElementById('admin-sb-btn').addEventListener('click', openSupabaseConnectorModal);
  document.getElementById('admin-logout-btn').addEventListener('click', async () => {
    await signOutAdmin();
    showToast('Signed out.');
    await renderAdminGate();
  });

  root.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      renderDashboard(root, session);
    });
  });

  const panel = document.getElementById('admin-tab-panel');
  if (activeTab === 'products') renderProductsTab(panel, root, session);
  else if (activeTab === 'categories') renderCategoriesTab(panel, root, session);
  else if (activeTab === 'banners') renderBannersTab(panel, root, session);
  else if (activeTab === 'offers') renderSaleOfferTab(panel, root, session);
  else if (activeTab === 'editorial') renderRoomsAndTestimonialsTab(panel, root, session);
  else if (activeTab === 'story') renderStoryAndAboutTab(panel, root, session);
  else if (activeTab === 'settings') renderSettingsTab(panel, root, session);
  else renderEnquiriesTab(panel, root, session);
}

/* --------------------------------------------------------------------------
   TAB 1: PRODUCTS CRUD + MULTI-IMAGE UPLOAD + INLINE PRICE/STOCK/VISIBILITY
   -------------------------------------------------------------------------- */
function renderProductsTab(panel, root, session) {
  const filtered = products.filter((p) => {
    const matchesSearch = !productSearch.trim()
      || `${p.name} ${p.sku} ${p.category_name} ${p.room}`.toLowerCase().includes(productSearch.trim().toLowerCase());
    const matchesCat = !productCatFilter || p.category_slug === productCatFilter;
    const matchesStatus = !productStatusFilter
      || (productStatusFilter === 'low_alert'
        ? (p.stock_status === 'low_stock' || p.stock_status === 'out_of_stock' || Number(p.stock_quantity || 0) <= 2)
        : p.stock_status === productStatusFilter);
    return matchesSearch && matchesCat && matchesStatus;
  });

  panel.innerHTML = `
    <div class="catalog-toolbar" style="margin-bottom:1.5rem;gap:0.75rem;flex-wrap:wrap;">
      <div style="display:flex;gap:0.75rem;flex-wrap:wrap;flex:1;">
        <input type="search" id="admin-prod-search" class="form-input" style="max-width:260px;" placeholder="Filter by name, SKU, room..." value="${escapeHtml(productSearch)}">
        <select id="admin-prod-cat" class="form-select" style="max-width:190px;">
          <option value="">All Categories</option>
          ${categories.map((c) => `<option value="${escapeHtml(c.slug)}" ${productCatFilter === c.slug ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
        </select>
        <select id="admin-prod-status" class="form-select" style="max-width:190px;">
          <option value="">All Statuses</option>
          <option value="low_alert" ${productStatusFilter === 'low_alert' ? 'selected' : ''}>Low / Reserved Alert</option>
          <option value="in_stock" ${productStatusFilter === 'in_stock' ? 'selected' : ''}>In Showroom</option>
          <option value="low_stock" ${productStatusFilter === 'low_stock' ? 'selected' : ''}>Limited Pieces</option>
          <option value="made_to_order" ${productStatusFilter === 'made_to_order' ? 'selected' : ''}>Made to Order</option>
          <option value="out_of_stock" ${productStatusFilter === 'out_of_stock' ? 'selected' : ''}>Reserved</option>
        </select>
      </div>
      <button type="button" class="btn btn--primary btn--sm" id="add-product-btn">+ Add New Piece</button>
    </div>

    <div class="data-table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Piece</th>
            <th>Category</th>
            <th>Price (INR)</th>
            <th>Stock</th>
            <th>Status</th>
            <th>Visible</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.map((p) => `
            <tr data-pid="${escapeHtml(p.id)}">
              <td>
                <div style="display:flex;align-items:center;gap:0.85rem;">
                  <img src="${escapeHtml(p.images[0])}" alt="" style="width:48px;height:58px;object-fit:cover;">
                  <div>
                    <div style="font-weight:600;">${escapeHtml(p.name)}</div>
                    <div style="font-size:0.74rem;color:var(--color-stone);">${escapeHtml(p.sku || '')} · ${escapeHtml(p.room || '')}</div>
                  </div>
                </div>
              </td>
              <td>${escapeHtml(p.category_name)}</td>
              <td>
                <input type="number" class="form-input" style="width:115px;padding:0.45rem 0.6rem;" value="${p.price}" data-inline-price aria-label="Price for ${escapeHtml(p.name)}">
              </td>
              <td>
                <input type="number" class="form-input" style="width:72px;padding:0.45rem 0.6rem;" min="0" value="${p.stock_quantity}" data-inline-qty aria-label="Stock quantity for ${escapeHtml(p.name)}">
              </td>
              <td>
                <select class="form-select" style="width:140px;padding:0.45rem 0.6rem;" data-inline-status aria-label="Stock status for ${escapeHtml(p.name)}">
                  <option value="in_stock" ${p.stock_status === 'in_stock' ? 'selected' : ''}>In Showroom</option>
                  <option value="low_stock" ${p.stock_status === 'low_stock' ? 'selected' : ''}>Limited Pieces</option>
                  <option value="made_to_order" ${p.stock_status === 'made_to_order' ? 'selected' : ''}>Made to Order</option>
                  <option value="out_of_stock" ${p.stock_status === 'out_of_stock' ? 'selected' : ''}>Reserved</option>
                </select>
              </td>
              <td>
                <label style="display:inline-flex;align-items:center;gap:0.35rem;font-size:0.8rem;cursor:pointer;">
                  <input type="checkbox" data-inline-active ${p.is_active !== false ? 'checked' : ''}>
                  <span>${p.is_active !== false ? 'Live' : 'Hidden'}</span>
                </label>
              </td>
              <td>
                <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                  <button type="button" class="btn btn--outline btn--sm" data-save-inline>Save</button>
                  <button type="button" class="btn btn--outline btn--sm" data-edit-prod>Edit</button>
                  <button type="button" class="btn btn--outline btn--sm" data-dup-prod title="Clone product">Copy</button>
                  <button type="button" class="btn btn--outline btn--sm" data-del-prod style="color:var(--color-danger);border-color:var(--color-danger);">Delete</button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;

  document.getElementById('admin-prod-search').addEventListener('input', (e) => {
    productSearch = e.target.value;
    renderProductsTab(panel, root, session);
  });
  document.getElementById('admin-prod-cat').addEventListener('change', (e) => {
    productCatFilter = e.target.value;
    renderProductsTab(panel, root, session);
  });
  document.getElementById('admin-prod-status').addEventListener('change', (e) => {
    productStatusFilter = e.target.value;
    renderProductsTab(panel, root, session);
  });

  document.getElementById('add-product-btn').addEventListener('click', () => {
    openProductEditorModal(null, root, session);
  });

  panel.querySelectorAll('tr[data-pid]').forEach((row) => {
    const pid = row.dataset.pid;
    const prod = products.find((p) => p.id === pid);

    row.querySelector('[data-save-inline]').addEventListener('click', async () => {
      const nextPrice = Number(row.querySelector('[data-inline-price]').value);
      const nextQty = Number(row.querySelector('[data-inline-qty]').value);
      const nextStatus = row.querySelector('[data-inline-status]').value;
      const nextActive = row.querySelector('[data-inline-active]').checked;
      try {
        await upsertProduct({
          ...prod,
          price: nextPrice,
          stock_quantity: nextQty,
          stock_status: nextStatus,
          is_active: nextActive,
        });
        await loadAllAdminData();
        renderProductsTab(panel, root, session);
        showToast(`${prod.name} updated.`);
      } catch (err) {
        showToast(err.message || 'Update failed.', 'error');
      }
    });

    row.querySelector('[data-edit-prod]').addEventListener('click', () => {
      openProductEditorModal(prod, root, session);
    });

    row.querySelector('[data-dup-prod]').addEventListener('click', () => {
      openProductEditorModal(
        {
          ...prod,
          id: undefined,
          sku: '',
          slug: '',
          name: `${prod.name} (Copy)`,
        },
        root,
        session
      );
    });

    row.querySelector('[data-del-prod]').addEventListener('click', async () => {
      if (!confirm(`Delete "${prod.name}" from the catalog?`)) return;
      try {
        await deleteProduct(pid);
        await loadAllAdminData();
        renderDashboard(root, session);
        showToast('Piece deleted.');
      } catch (err) {
        showToast(err.message || 'Delete failed.', 'error');
      }
    });
  });
}

const PRODUCT_PHOTO_SLOTS = [
  { index: 0, title: '1. Front View (Main)', subtitle: 'সামনের ছবি' },
  { index: 1, title: '2. Back View', subtitle: 'পেছনের ছবি' },
  { index: 2, title: '3. Side View', subtitle: 'পাশের ছবি' },
  { index: 3, title: '4. Top / Open View', subtitle: 'উপর / খোলা' },
  { index: 4, title: '5. Bottom / Detail', subtitle: 'নিচ / ডিটেইল' },
];

function openProductEditorModal(existing, root, session) {
  const photoList = existing?.images?.length ? existing.images.slice(0, 5) : [''];
  const workingVariants = existing?.variants?.length
    ? existing.variants.map((v) => ({
        name: v.name || 'Standard Finish',
        hex: /^#[0-9a-f]{6}$/i.test(String(v.hex || '').trim()) ? String(v.hex).trim() : '#5B3A29',
      }))
    : [{ name: 'Ivory Steel', hex: '#EDE8DD' }];
  const configuredRooms = (siteSettings?.rooms || []).map((r) => r.name);
  const roomOptions = [...new Set([...configuredRooms, 'Bedroom', 'Living Room', 'Dining Room', 'Office & Study', existing?.room].filter(Boolean))];

  openModal({
    title: existing ? `Edit ${existing.name}` : 'Add New Furniture Piece',
    eyebrow: 'Catalog Editor',
    bodyHtml: `
      <form id="prod-editor-form" class="form-grid">
        <div class="form-field form-field--full">
          <label class="form-label" for="pe-name">Piece Name *</label>
          <input class="form-input" id="pe-name" name="name" required value="${escapeHtml(existing?.name || '')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="pe-slug">URL Slug (auto if blank)</label>
          <input class="form-input" id="pe-slug" name="slug" value="${escapeHtml(existing?.slug || '')}" placeholder="maharaja-3-door-mirror-steel-almirah">
        </div>
        <div class="form-field">
          <label class="form-label" for="pe-sku">SKU</label>
          <input class="form-input" id="pe-sku" name="sku" value="${escapeHtml(existing?.sku || '')}" placeholder="MF-ALM-11">
        </div>
        <div class="form-field">
          <label class="form-label" for="pe-cat">Category *</label>
          <select class="form-select" id="pe-cat" name="category_slug" required>
            ${categories.map((c) => `
              <option value="${escapeHtml(c.slug)}" ${existing?.category_slug === c.slug ? 'selected' : ''}>${escapeHtml(c.name)}</option>
            `).join('')}
          </select>
        </div>
        <div class="form-field">
          <label class="form-label" for="pe-room">Room</label>
          <select class="form-select" id="pe-room" name="room">
            ${roomOptions.map((r) => `
              <option value="${escapeHtml(r)}" ${existing?.room === r ? 'selected' : ''}>${escapeHtml(r)}</option>
            `).join('')}
          </select>
        </div>
        <div class="form-field">
          <label class="form-label" for="pe-collection">Collection Name</label>
          <input class="form-input" id="pe-collection" name="collection_name" value="${escapeHtml(existing?.collection_name || 'Heavy-Gauge Steel Series')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="pe-price">Sale Price (INR) *</label>
          <input class="form-input" id="pe-price" name="price" type="number" min="0" required value="${existing?.price ?? 18500}">
        </div>
        <div class="form-field">
          <label class="form-label" for="pe-mrp">MRP / Original Price (INR, optional for Sale % OFF)</label>
          <input class="form-input" id="pe-mrp" name="mrp_price" type="number" min="0" value="${existing?.mrp_price ?? ''}" placeholder="e.g. 22900">
        </div>
        <div class="form-field">
          <label class="form-label" for="pe-status">Availability Status</label>
          <select class="form-select" id="pe-status" name="stock_status">
            <option value="in_stock" ${existing?.stock_status === 'in_stock' ? 'selected' : ''}>In Showroom</option>
            <option value="low_stock" ${existing?.stock_status === 'low_stock' ? 'selected' : ''}>Limited Pieces</option>
            <option value="made_to_order" ${existing?.stock_status === 'made_to_order' ? 'selected' : ''}>Made to Order</option>
            <option value="out_of_stock" ${existing?.stock_status === 'out_of_stock' ? 'selected' : ''}>Reserved</option>
          </select>
        </div>
        <div class="form-field">
          <label class="form-label" for="pe-qty">Stock Quantity</label>
          <input class="form-input" id="pe-qty" name="stock_quantity" type="number" min="0" value="${existing?.stock_quantity ?? 2}">
        </div>
        <div class="form-field form-field--full">
          <label class="form-label" for="pe-lead">Delivery / Lead Time Note</label>
          <input class="form-input" id="pe-lead" name="lead_time" value="${escapeHtml(existing?.lead_time || 'In Showroom — 7 Day Delivery')}">
        </div>
        <div class="form-field form-field--full">
          <label class="form-label" for="pe-dims">Dimensions</label>
          <input class="form-input" id="pe-dims" name="dimensions" value="${escapeHtml(existing?.dimensions || '')}" placeholder="W 220 × D 95 × H 76 cm">
        </div>
        <div class="form-field form-field--full">
          <label class="form-label" for="pe-mats">Materials</label>
          <input class="form-input" id="pe-mats" name="materials" value="${escapeHtml(existing?.materials || '')}" placeholder="Kiln-dried American Walnut, Belgian Linen">
        </div>
        <div class="form-field form-field--full">
          <div class="builder-header">
            <label class="form-label" style="margin:0;">Colour Options (কালার অপশন)</label>
            <button type="button" class="btn btn--outline btn--sm" id="pe-add-colour-btn">+ Add Colour</button>
          </div>
          <div class="colour-rows-list" id="pe-colour-rows"></div>
          <p style="font-size:0.75rem;color:var(--color-stone);margin-top:0.35rem;">
            Add 1 colour if single finish, or press <strong>+ Add Colour</strong> for multiple colours.
          </p>
        </div>
        <div class="form-field form-field--full">
          <label class="form-label" for="pe-short-desc">Short Card Summary</label>
          <input class="form-input" id="pe-short-desc" name="short_description" value="${escapeHtml(existing?.short_description || '')}" placeholder="Concise one-line overview">
        </div>
        <div class="form-field form-field--full">
          <label class="form-label" for="pe-desc">Editorial Description</label>
          <textarea class="form-textarea" id="pe-desc" name="description">${escapeHtml(existing?.description || '')}</textarea>
        </div>
        <div class="form-field form-field--full">
          <label class="form-label" for="pe-photo-preset">Photo Auto-Edit Style (before uploading)</label>
          <select class="form-select" id="pe-photo-preset" style="margin-bottom:0.65rem;">
            <option value="studio" selected>Showroom Auto-Polish (Contrast &amp; Clarity — Recommended)</option>
            <option value="crisp_steel">Crisp Steel &amp; Chrome (Best for Almirah &amp; Steel Beds)</option>
            <option value="warm_wood">Warm Showroom Glow (Best for Box Beds, Mandir &amp; Sofas)</option>
            <option value="original">Original Colors (Resize &amp; Compress ≤ 1 MB only)</option>
          </select>
          <div class="builder-header">
            <label class="form-label" style="margin:0;">Product Photos (<span id="pe-photo-count">${photoList.length}</span> / 5 Angles)</label>
            <button type="button" class="btn btn--outline btn--sm" id="pe-add-photo-btn">+ Add Photo</button>
          </div>
          <div class="photo-slots-grid" id="pe-photo-slots"></div>
          <div style="margin-top:0.85rem;padding-top:0.75rem;border-top:1px dashed var(--border-hairline);">
            <label class="form-label" for="pe-images">Or Quick Batch Upload (select 1–5 photos at once)</label>
            <input class="form-input" id="pe-images" type="file" accept="image/jpeg,image/png,image/webp" multiple>
            <p style="font-size:0.76rem;color:var(--color-stone);margin-top:0.35rem;">
              Each photo opens Crop, Rotate &amp; Polish · Raw photos up to 10 MB are compressed ≤ 1 MB (WebP).
            </p>
          </div>
        </div>
        <div class="form-field form-field--full" style="display:flex;gap:1.5rem;flex-wrap:wrap;">
          <label><input type="checkbox" name="is_bestseller" ${existing?.is_bestseller ? 'checked' : ''}> Bestseller</label>
          <label><input type="checkbox" name="is_featured" ${existing ? (existing.is_featured ? 'checked' : '') : 'checked'}> Featured (Homepage)</label>
          <label><input type="checkbox" name="is_active" ${existing?.is_active !== false ? 'checked' : ''}> Visible on Storefront</label>
        </div>
        <div class="form-field form-field--full" id="pe-form-error" style="display:none;padding:0.75rem 0.9rem;border:1px solid var(--color-danger);color:var(--color-danger);background:rgba(164,45,45,0.06);font-size:0.84rem;border-radius:4px;"></div>
        <div class="form-field form-field--full">
          <button type="submit" class="btn btn--primary btn--block" id="pe-save-btn">Save Piece</button>
        </div>
      </form>
    `,
    onMount: (backdrop, close) => {
      const colourWrap = backdrop.querySelector('#pe-colour-rows');
      const addColourBtn = backdrop.querySelector('#pe-add-colour-btn');

      const renderColours = (focusIndex = null) => {
        colourWrap.innerHTML = workingVariants.map((variant, i) => `
          <div class="colour-row">
            <input type="color" class="colour-row__picker" data-colour-hex="${i}" value="${escapeHtml(variant.hex || '#5B3A29')}" aria-label="Choose colour swatch ${i + 1}">
            <input type="text" class="form-input" data-colour-name="${i}" value="${escapeHtml(variant.name || '')}" placeholder="Colour name (e.g. Teak Wood, Maroon, Ivory)">
            ${workingVariants.length > 1
              ? `<button type="button" class="btn btn--outline btn--sm colour-row__rm" data-colour-rm="${i}" aria-label="Remove colour">×</button>`
              : ''}
          </div>
        `).join('');

        colourWrap.querySelectorAll('[data-colour-hex]').forEach((picker) => {
          picker.addEventListener('input', () => {
            workingVariants[Number(picker.dataset.colourHex)].hex = picker.value;
          });
        });

        colourWrap.querySelectorAll('[data-colour-name]').forEach((input) => {
          input.addEventListener('input', () => {
            workingVariants[Number(input.dataset.colourName)].name = input.value;
          });
        });

        colourWrap.querySelectorAll('[data-colour-rm]').forEach((btn) => {
          btn.addEventListener('click', () => {
            workingVariants.splice(Number(btn.dataset.colourRm), 1);
            renderColours();
          });
        });

        if (focusIndex !== null) {
          colourWrap.querySelector(`[data-colour-name="${focusIndex}"]`)?.focus();
        }
      };

      addColourBtn.addEventListener('click', () => {
        workingVariants.push({ name: '', hex: '#5B3A29' });
        renderColours(workingVariants.length - 1);
      });
      renderColours();

      const slotsWrap = backdrop.querySelector('#pe-photo-slots');
      const addPhotoBtn = backdrop.querySelector('#pe-add-photo-btn');
      const photoCountEl = backdrop.querySelector('#pe-photo-count');

      const renderSlots = () => {
        if (photoCountEl) photoCountEl.textContent = String(photoList.length);
        if (addPhotoBtn) {
          addPhotoBtn.disabled = photoList.length >= 5;
          addPhotoBtn.textContent = photoList.length >= 5 ? 'Max 5 Added' : '+ Add Photo';
        }

        slotsWrap.innerHTML = photoList.map((src, idx) => {
          const slot = PRODUCT_PHOTO_SLOTS[idx] || { index: idx, title: `${idx + 1}. Extra View`, subtitle: 'অতিরিক্ত ছবি' };
          return `
            <div class="photo-slot-card ${idx === 0 ? 'is-primary' : ''}">
              <div class="photo-slot-card__head">
                <strong>${slot.title}</strong>
                <span>${slot.subtitle}</span>
              </div>
              <div class="photo-slot-card__media">
                ${src
                  ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(slot.title)}">`
                  : `<span class="photo-slot-card__empty">No Photo</span>`}
                ${src && idx > 0
                  ? `<button type="button" class="photo-slot-card__btn photo-slot-card__btn--main" data-slot-main="${idx}" title="Make Front / Primary">★ Front</button>`
                  : ''}
                ${(src || photoList.length > 1)
                  ? `<button type="button" class="photo-slot-card__btn photo-slot-card__btn--rm" data-slot-rm="${idx}" aria-label="Remove ${escapeHtml(slot.title)}">×</button>`
                  : ''}
              </div>
              <div class="photo-slot-card__actions">
                <label class="btn btn--outline btn--sm btn--block" style="cursor:pointer;text-align:center;">
                  ${src ? 'Replace / Edit' : '+ Upload Photo'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" data-slot-file="${idx}" hidden>
                </label>
                <input class="form-input photo-slot-card__url" type="text" data-slot-url="${idx}" value="${escapeHtml(src)}" placeholder="Or paste URL / image path...">
              </div>
            </div>
          `;
        }).join('');

        slotsWrap.querySelectorAll('[data-slot-rm]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.slotRm);
            if (photoList.length > 1) {
              photoList.splice(idx, 1);
            } else {
              photoList[0] = '';
            }
            renderSlots();
          });
        });

        slotsWrap.querySelectorAll('[data-slot-main]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.slotMain);
            const prevFront = photoList[0];
            photoList[0] = photoList[idx];
            photoList[idx] = prevFront;
            renderSlots();
          });
        });

        slotsWrap.querySelectorAll('[data-slot-url]').forEach((input) => {
          input.addEventListener('input', () => {
            photoList[Number(input.dataset.slotUrl)] = input.value.trim();
          });
          input.addEventListener('change', () => {
            photoList[Number(input.dataset.slotUrl)] = input.value.trim();
            renderSlots();
          });
        });

        slotsWrap.querySelectorAll('[data-slot-file]').forEach((fileInput) => {
          fileInput.addEventListener('change', async (e) => {
            const picked = e.target.files?.[0];
            if (!picked) return;
            const slotIdx = Number(fileInput.dataset.slotFile);
            const preset = backdrop.querySelector('#pe-photo-preset')?.value || 'studio';
            e.target.value = '';
            try {
              await openPhotoEditorModal(picked, {
                defaultPreset: preset,
                defaultAspect: '4:5',
                onUploaded: ({ url }) => {
                  photoList[slotIdx] = url;
                  renderSlots();
                },
              });
            } catch (err) {
              const msg = err.message || 'Image upload failed.';
              const box = backdrop.querySelector('#pe-form-error');
              if (box) { box.textContent = msg; box.style.display = 'block'; }
              showToast(msg, 'error');
            }
          });
        });
      };

      addPhotoBtn.addEventListener('click', () => {
        if (photoList.length >= 5) return;
        photoList.push('');
        renderSlots();
      });
      renderSlots();

      backdrop.querySelector('#pe-images').addEventListener('change', async (e) => {
        const allFiles = Array.from(e.target.files || []);
        if (!allFiles.length) return;
        e.target.value = '';

        while (photoList.length < 5 && photoList.filter((u) => !u).length < allFiles.length) {
          photoList.push('');
        }
        const emptyIndices = photoList
          .map((val, idx) => (val ? -1 : idx))
          .filter((idx) => idx !== -1);
        const targetIndices = emptyIndices.length ? emptyIndices : [0, 1, 2, 3, 4].slice(0, photoList.length);
        const files = allFiles.slice(0, targetIndices.length);
        if (allFiles.length > files.length) {
          showToast(`Maximum 5 photos per item. Using first ${files.length} photo(s).`);
        }

        const preset = backdrop.querySelector('#pe-photo-preset')?.value || 'studio';
        try {
          if (files.length === 1) {
            await openPhotoEditorModal(files[0], {
              defaultPreset: preset,
              defaultAspect: '4:5',
              onUploaded: ({ url }) => {
                photoList[targetIndices[0]] = url;
                const box = backdrop.querySelector('#pe-form-error');
                if (box) box.style.display = 'none';
                renderSlots();
              },
            });
            return;
          }
          let uploadStats = null;
          const uploaded = await uploadProductImages(files, {
            preset,
            onStats: (stats) => {
              uploadStats = stats;
            },
          });
          uploaded.forEach((url, i) => {
            photoList[targetIndices[i]] = url;
          });
          renderSlots();
          if (uploadStats) {
            showToast(
              `${uploaded.length} photo(s) polished & attached (${formatBytes(uploadStats.originalBytes)} → ${formatBytes(uploadStats.optimizedBytes)}).`
            );
          } else {
            showToast(`${uploaded.length} image(s) attached.`);
          }
        } catch (err) {
          showFormError(err.message || 'Image upload failed.');
        }
      });

      const errorBox = backdrop.querySelector('#pe-form-error');
      const saveBtn = backdrop.querySelector('#pe-save-btn');
      const showFormError = (msg) => {
        if (errorBox) {
          errorBox.textContent = msg;
          errorBox.style.display = 'block';
        }
        showToast(msg, 'error');
      };

      backdrop.querySelector('#prod-editor-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (errorBox) {
          errorBox.style.display = 'none';
          errorBox.textContent = '';
        }
        const fd = new FormData(e.target);
        const cleanVariants = workingVariants
          .map((v) => ({
            name: String(v.name || '').trim(),
            hex: /^#[0-9a-f]{6}$/i.test(String(v.hex || '').trim()) ? String(v.hex).trim() : '#5B3A29',
          }))
          .filter((v) => v.name);
        const variants = cleanVariants.length ? cleanVariants : [{ name: 'Standard Finish', hex: '#5B3A29' }];

        const desc = String(fd.get('description') || '').trim();
        const shortDesc = String(fd.get('short_description') || '').trim() || desc.slice(0, 140);
        const finalImages = photoList.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 5);

        if (!existing && !finalImages.length) {
          showFormError('Please upload at least 1 product photo (or click Apply & Upload in the photo editor) before saving.');
          return;
        }

        if (saveBtn) {
          saveBtn.disabled = true;
          saveBtn.textContent = 'Saving to Live Storefront...';
        }

        try {
          await upsertProduct({
            id: existing?.id,
            slug: String(fd.get('slug') || '').trim() || existing?.slug || slugify(fd.get('name')),
            name: fd.get('name'),
            sku: fd.get('sku'),
            category_slug: fd.get('category_slug'),
            room: fd.get('room'),
            collection_name: fd.get('collection_name'),
            lead_time: fd.get('lead_time'),
            price: Number(fd.get('price')),
            mrp_price: fd.get('mrp_price') ? Number(fd.get('mrp_price')) : null,
            stock_status: fd.get('stock_status'),
            stock_quantity: Number(fd.get('stock_quantity')),
            dimensions: fd.get('dimensions'),
            materials: fd.get('materials'),
            description: desc,
            short_description: shortDesc,
            variants,
            images: finalImages.length ? finalImages : ['assets/images/prod-steel-almirah.jpg'],
            is_bestseller: fd.get('is_bestseller') === 'on',
            is_featured: fd.get('is_featured') === 'on',
            is_active: fd.get('is_active') === 'on',
          });
          await loadAllAdminData();
          renderDashboard(root, session);
          showToast('Product saved & live on storefront.');
          close();
        } catch (err) {
          showFormError(err.message || 'Failed to save product.');
          if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.textContent = 'Save Piece';
          }
        }
      });
    },
  });
}

/* --------------------------------------------------------------------------
   TAB 2: CATEGORIES CRUD
   -------------------------------------------------------------------------- */
function renderCategoriesTab(panel, root, session) {
  panel.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;flex-wrap:wrap;gap:0.75rem;">
      <p style="font-size:0.86rem;color:var(--color-stone);">Categories appear on the Homepage, Navigation, Footer, and Shop filters.</p>
      <button type="button" class="btn btn--primary btn--sm" id="add-cat-btn">+ Add Category</button>
    </div>
    <div class="data-table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Category</th>
            <th>Slug</th>
            <th>Eyebrow</th>
            <th>Order</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${categories.map((c) => `
            <tr data-cid="${escapeHtml(c.id)}">
              <td>
                <div style="display:flex;align-items:center;gap:0.75rem;">
                  <img src="${escapeHtml(c.image_url)}" alt="" style="width:44px;height:54px;object-fit:cover;">
                  <strong>${escapeHtml(c.name)}</strong>
                </div>
              </td>
              <td><code>${escapeHtml(c.slug)}</code></td>
              <td>${escapeHtml(c.eyebrow || '')}</td>
              <td>${c.sort_order ?? 0}</td>
              <td>${c.is_active !== false ? 'Visible' : 'Hidden'}</td>
              <td>
                <div style="display:flex;gap:0.5rem;">
                  <button type="button" class="btn btn--outline btn--sm" data-edit-cat>Edit</button>
                  <button type="button" class="btn btn--outline btn--sm" data-del-cat style="color:var(--color-danger);border-color:var(--color-danger);">Delete</button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;

  document.getElementById('add-cat-btn').addEventListener('click', () => openCategoryModal(null, root, session));

  panel.querySelectorAll('tr[data-cid]').forEach((row) => {
    const cat = categories.find((c) => c.id === row.dataset.cid);
    row.querySelector('[data-edit-cat]').addEventListener('click', () => openCategoryModal(cat, root, session));
    row.querySelector('[data-del-cat]').addEventListener('click', async () => {
      if (!confirm(`Delete category "${cat.name}"?`)) return;
      try {
        await deleteCategory(cat.id);
        await loadAllAdminData();
        renderDashboard(root, session);
        showToast('Category deleted.');
      } catch (err) {
        showToast(err.message || 'Delete failed.', 'error');
      }
    });
  });
}

function openCategoryModal(existing, root, session) {
  const initialImg = existing?.image_url || 'assets/images/cat-seating.jpg';
  openModal({
    title: existing ? `Edit ${existing.name}` : 'Add Category',
    eyebrow: 'Taxonomy',
    bodyHtml: `
      <form id="cat-form" class="form-grid" style="grid-template-columns:1fr;">
        <div class="form-field">
          <label class="form-label" for="cf-name">Category Name *</label>
          <input class="form-input" id="cf-name" name="name" required value="${escapeHtml(existing?.name || '')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="cf-slug">Slug (auto if blank)</label>
          <input class="form-input" id="cf-slug" name="slug" value="${escapeHtml(existing?.slug || '')}" placeholder="seating">
        </div>
        <div class="form-field">
          <label class="form-label" for="cf-eyebrow">Editorial Eyebrow</label>
          <input class="form-input" id="cf-eyebrow" name="eyebrow" value="${escapeHtml(existing?.eyebrow || '')}" placeholder="Living & Lounge">
        </div>
        <div class="form-field">
          <label class="form-label" for="cf-desc">Description</label>
          <textarea class="form-textarea" id="cf-desc" name="description">${escapeHtml(existing?.description || '')}</textarea>
        </div>
        <div class="form-field">
          <label class="form-label" for="cf-order">Sort Order</label>
          <input class="form-input" id="cf-order" name="sort_order" type="number" value="${existing?.sort_order ?? categories.length + 1}">
        </div>
        <div class="form-field">
          <label class="form-label" for="cf-img-url">Cover Image URL or Upload</label>
          <input class="form-input" id="cf-img-url" name="image_url" value="${escapeHtml(initialImg)}" style="margin-bottom:0.5rem;">
          <input class="form-input" id="cf-img" type="file" accept="image/jpeg,image/png,image/webp">
          <img id="cf-img-preview" class="admin-inline-preview" src="${escapeHtml(initialImg)}" alt="Category preview">
        </div>
        <div class="form-field">
          <label><input type="checkbox" name="is_active" ${existing?.is_active !== false ? 'checked' : ''}> Visible on Storefront</label>
        </div>
        <button type="submit" class="btn btn--primary btn--block">Save Category</button>
      </form>
    `,
    onMount: (backdrop, close) => {
      bindSingleImageInput(backdrop, '#cf-img', '#cf-img-url', '#cf-img-preview');
      backdrop.querySelector('#cat-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        try {
          await upsertCategory({
            id: existing?.id,
            name: fd.get('name'),
            slug: String(fd.get('slug') || '').trim() || existing?.slug || slugify(fd.get('name')),
            eyebrow: fd.get('eyebrow'),
            description: fd.get('description'),
            sort_order: Number(fd.get('sort_order')),
            image_url: String(fd.get('image_url') || '').trim() || initialImg,
            is_active: fd.get('is_active') === 'on',
          });
          await loadAllAdminData();
          renderDashboard(root, session);
          showToast('Category saved.');
          close();
        } catch (err) {
          showToast(err.message || 'Save failed.', 'error');
        }
      });
    },
  });
}

/* --------------------------------------------------------------------------
   TAB 3: HOMEPAGE BANNERS
   -------------------------------------------------------------------------- */
function renderBannersTab(panel, root, session) {
  const coreSlots = ['hero', 'collection_primary', 'collection_secondary_1', 'collection_secondary_2'];

  panel.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;flex-wrap:wrap;gap:0.75rem;">
      <p style="font-size:0.86rem;color:var(--color-stone);">Edit the Homepage Hero banner and Featured Collections mosaic cards.</p>
      <button type="button" class="btn btn--primary btn--sm" id="add-banner-btn">+ Add Banner Slot</button>
    </div>
    <div class="grid grid--2">
      ${banners.map((b) => `
        <article class="kpi-card" data-slot="${escapeHtml(b.slot)}">
          <div style="aspect-ratio:16/9;overflow:hidden;margin-bottom:1rem;background:var(--color-ivory-warm);">
            <img src="${escapeHtml(b.image_url)}" alt="" style="width:100%;height:100%;object-fit:cover;">
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
            <span class="eyebrow">${escapeHtml(b.slot)}</span>
            <span style="font-size:0.74rem;color:var(--color-stone);">${b.is_active !== false ? 'Active' : 'Hidden'}</span>
          </div>
          <h3 style="font-size:1.35rem;margin-top:0.35rem;">${escapeHtml(b.title)}</h3>
          <p style="font-size:0.86rem;color:var(--color-stone);margin-top:0.4rem;margin-bottom:1rem;">${escapeHtml(b.subtitle || '')}</p>
          <div style="display:flex;gap:0.5rem;">
            <button type="button" class="btn btn--outline btn--sm" data-edit-banner>Edit Banner</button>
            ${!coreSlots.includes(b.slot) ? `<button type="button" class="btn btn--outline btn--sm" data-del-banner style="color:var(--color-danger);border-color:var(--color-danger);">Delete</button>` : ''}
          </div>
        </article>
      `).join('')}
    </div>
  `;

  document.getElementById('add-banner-btn').addEventListener('click', () => openBannerModal(null, root, session));

  panel.querySelectorAll('[data-edit-banner]').forEach((btn) => {
    const slot = btn.closest('[data-slot]').dataset.slot;
    const banner = banners.find((b) => b.slot === slot);
    btn.addEventListener('click', () => openBannerModal(banner, root, session));
  });

  panel.querySelectorAll('[data-del-banner]').forEach((btn) => {
    const slot = btn.closest('[data-slot]').dataset.slot;
    const banner = banners.find((b) => b.slot === slot);
    btn.addEventListener('click', async () => {
      if (!confirm(`Delete banner slot "${banner.slot}"?`)) return;
      try {
        await deleteBanner(banner.id);
        await loadAllAdminData();
        renderDashboard(root, session);
        showToast('Banner deleted.');
      } catch (err) {
        showToast(err.message || 'Delete failed.', 'error');
      }
    });
  });
}

function openBannerModal(banner, root, session) {
  const initialImg = banner?.image_url || 'assets/images/hero-living.jpg';
  openModal({
    title: banner ? `Edit Banner (${banner.slot})` : 'Add Banner Slot',
    eyebrow: 'Homepage Curation',
    bodyHtml: `
      <form id="banner-form" class="form-grid" style="grid-template-columns:1fr;">
        ${banner ? '' : `
          <div class="form-field">
            <label class="form-label" for="bf-slot">Slot Key *</label>
            <input class="form-input" id="bf-slot" name="slot" required placeholder="e.g. hero or promo_1">
          </div>
        `}
        <div class="form-field">
          <label class="form-label" for="bf-eye">Eyebrow</label>
          <input class="form-input" id="bf-eye" name="eyebrow" value="${escapeHtml(banner?.eyebrow || '')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="bf-title">Headline *</label>
          <input class="form-input" id="bf-title" name="title" required value="${escapeHtml(banner?.title || '')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="bf-sub">Subtitle</label>
          <textarea class="form-textarea" id="bf-sub" name="subtitle">${escapeHtml(banner?.subtitle || '')}</textarea>
        </div>
        <div class="form-field">
          <label class="form-label" for="bf-cta">Button Label</label>
          <input class="form-input" id="bf-cta" name="cta_label" value="${escapeHtml(banner?.cta_label || 'Explore Collection')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="bf-href">Destination URL</label>
          <input class="form-input" id="bf-href" name="cta_href" value="${escapeHtml(banner?.cta_href || 'shop')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="bf-img-url">Banner Image URL or Upload</label>
          <input class="form-input" id="bf-img-url" name="image_url" value="${escapeHtml(initialImg)}" style="margin-bottom:0.5rem;">
          <input class="form-input" id="bf-img" type="file" accept="image/jpeg,image/png,image/webp">
          <img id="bf-img-preview" class="admin-inline-preview" src="${escapeHtml(initialImg)}" alt="Banner preview">
        </div>
        <div class="form-field">
          <label><input type="checkbox" name="is_active" ${banner?.is_active !== false ? 'checked' : ''}> Active on Homepage</label>
        </div>
        <button type="submit" class="btn btn--primary btn--block">Save Banner</button>
      </form>
    `,
    onMount: (backdrop, close) => {
      bindSingleImageInput(backdrop, '#bf-img', '#bf-img-url', '#bf-img-preview');
      backdrop.querySelector('#banner-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        try {
          await upsertBanner({
            id: banner?.id,
            slot: banner?.slot || slugify(fd.get('slot')),
            eyebrow: fd.get('eyebrow'),
            title: fd.get('title'),
            subtitle: fd.get('subtitle'),
            cta_label: fd.get('cta_label'),
            cta_href: fd.get('cta_href'),
            image_url: String(fd.get('image_url') || '').trim() || initialImg,
            is_active: fd.get('is_active') === 'on',
          });
          await loadAllAdminData();
          renderDashboard(root, session);
          showToast('Homepage banner updated.');
          close();
        } catch (err) {
          showToast(err.message || 'Banner update failed.', 'error');
        }
      });
    },
  });
}

/* --------------------------------------------------------------------------
   TAB 4: ROOMS & TESTIMONIALS
   -------------------------------------------------------------------------- */
function renderRoomsAndTestimonialsTab(panel, root, session) {
  const rooms = siteSettings?.rooms || [];
  const testimonials = siteSettings?.testimonials || [];

  panel.innerHTML = `
    <section style="margin-bottom:3rem;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.25rem;flex-wrap:wrap;gap:0.75rem;">
        <div>
          <span class="eyebrow">Homepage Section 5</span>
          <h2 style="font-size:1.5rem;margin-top:0.2rem;">Shop by Room</h2>
        </div>
        <button type="button" class="btn btn--primary btn--sm" id="add-room-btn">+ Add Room</button>
      </div>
      <div class="grid grid--4">
        ${rooms.map((r, idx) => `
          <article class="kpi-card" data-room-idx="${idx}">
            <div style="aspect-ratio:4/3;overflow:hidden;margin-bottom:0.85rem;background:var(--color-ivory-warm);">
              <img src="${escapeHtml(r.image_url)}" alt="" style="width:100%;height:100%;object-fit:cover;">
            </div>
            <span class="eyebrow">${escapeHtml(r.eyebrow || '')}</span>
            <h3 style="font-size:1.15rem;margin-top:0.25rem;">${escapeHtml(r.name)}</h3>
            <p style="font-size:0.8rem;color:var(--color-stone);margin-top:0.3rem;margin-bottom:0.85rem;">${escapeHtml(r.subtitle || '')}</p>
            <div style="display:flex;gap:0.5rem;">
              <button type="button" class="btn btn--outline btn--sm" data-edit-room>Edit</button>
              <button type="button" class="btn btn--outline btn--sm" data-del-room style="color:var(--color-danger);border-color:var(--color-danger);">Delete</button>
            </div>
          </article>
        `).join('')}
      </div>
    </section>

    <section>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.25rem;flex-wrap:wrap;gap:0.75rem;">
        <div>
          <span class="eyebrow">Homepage Section 7</span>
          <h2 style="font-size:1.5rem;margin-top:0.2rem;">Patron &amp; Architect Testimonials</h2>
        </div>
        <button type="button" class="btn btn--primary btn--sm" id="add-testi-btn">+ Add Testimonial</button>
      </div>
      <div class="grid grid--3">
        ${testimonials.map((t, idx) => `
          <article class="kpi-card" data-testi-idx="${idx}">
            <p style="font-size:0.9rem;line-height:1.65;margin-bottom:1rem;">${escapeHtml(t.quote)}</p>
            <div style="font-weight:600;font-size:0.88rem;">${escapeHtml(t.author)}</div>
            <div style="font-size:0.78rem;color:var(--color-stone);margin-bottom:1rem;">${escapeHtml(t.role)}</div>
            <div style="display:flex;gap:0.5rem;">
              <button type="button" class="btn btn--outline btn--sm" data-edit-testi>Edit</button>
              <button type="button" class="btn btn--outline btn--sm" data-del-testi style="color:var(--color-danger);border-color:var(--color-danger);">Delete</button>
            </div>
          </article>
        `).join('')}
      </div>
    </section>
  `;

  document.getElementById('add-room-btn').addEventListener('click', () => openRoomModal(null, root, session));
  panel.querySelectorAll('[data-edit-room]').forEach((btn) => {
    const idx = Number(btn.closest('[data-room-idx]').dataset.roomIdx);
    btn.addEventListener('click', () => openRoomModal(idx, root, session));
  });
  panel.querySelectorAll('[data-del-room]').forEach((btn) => {
    const idx = Number(btn.closest('[data-room-idx]').dataset.roomIdx);
    btn.addEventListener('click', async () => {
      if (!confirm(`Remove room "${rooms[idx].name}"?`)) return;
      const next = rooms.filter((_, i) => i !== idx);
      try {
        await saveSiteSetting('rooms', next);
        await loadAllAdminData();
        renderDashboard(root, session);
        showToast('Room removed.');
      } catch (err) {
        showToast(err.message || 'Failed to remove room.', 'error');
      }
    });
  });

  document.getElementById('add-testi-btn').addEventListener('click', () => openTestimonialModal(null, root, session));
  panel.querySelectorAll('[data-edit-testi]').forEach((btn) => {
    const idx = Number(btn.closest('[data-testi-idx]').dataset.testiIdx);
    btn.addEventListener('click', () => openTestimonialModal(idx, root, session));
  });
  panel.querySelectorAll('[data-del-testi]').forEach((btn) => {
    const idx = Number(btn.closest('[data-testi-idx]').dataset.testiIdx);
    btn.addEventListener('click', async () => {
      if (!confirm(`Delete testimonial from "${testimonials[idx].author}"?`)) return;
      const next = testimonials.filter((_, i) => i !== idx);
      try {
        await saveSiteSetting('testimonials', next);
        await loadAllAdminData();
        renderDashboard(root, session);
        showToast('Testimonial deleted.');
      } catch (err) {
        showToast(err.message || 'Failed to delete testimonial.', 'error');
      }
    });
  });
}

function openRoomModal(editIdx, root, session) {
  const rooms = [...(siteSettings?.rooms || [])];
  const existing = editIdx !== null ? rooms[editIdx] : null;
  const initialImg = existing?.image_url || 'assets/images/hero-living.jpg';

  openModal({
    title: existing ? `Edit ${existing.name}` : 'Add Room',
    eyebrow: 'Shop by Room',
    bodyHtml: `
      <form id="room-form" class="form-grid" style="grid-template-columns:1fr;">
        <div class="form-field">
          <label class="form-label" for="rm-name">Room Name *</label>
          <input class="form-input" id="rm-name" name="name" required value="${escapeHtml(existing?.name || '')}" placeholder="Outdoor Terrace">
        </div>
        <div class="form-field">
          <label class="form-label" for="rm-eye">Eyebrow</label>
          <input class="form-input" id="rm-eye" name="eyebrow" value="${escapeHtml(existing?.eyebrow || '')}" placeholder="05 · Pavilion">
        </div>
        <div class="form-field">
          <label class="form-label" for="rm-sub">Subtitle</label>
          <textarea class="form-textarea" id="rm-sub" name="subtitle">${escapeHtml(existing?.subtitle || '')}</textarea>
        </div>
        <div class="form-field">
          <label class="form-label" for="rm-href">Destination Link (auto if blank)</label>
          <input class="form-input" id="rm-href" name="href" value="${escapeHtml(existing?.href || '')}" placeholder="shop?room=Living+Room">
        </div>
        <div class="form-field">
          <label class="form-label" for="rm-img-url">Room Image URL or Upload</label>
          <input class="form-input" id="rm-img-url" name="image_url" value="${escapeHtml(initialImg)}" style="margin-bottom:0.5rem;">
          <input class="form-input" id="rm-img" type="file" accept="image/jpeg,image/png,image/webp">
          <img id="rm-img-preview" class="admin-inline-preview" src="${escapeHtml(initialImg)}" alt="Room preview">
        </div>
        <button type="submit" class="btn btn--primary btn--block">Save Room</button>
      </form>
    `,
    onMount: (backdrop, close) => {
      bindSingleImageInput(backdrop, '#rm-img', '#rm-img-url', '#rm-img-preview');
      backdrop.querySelector('#room-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const name = String(fd.get('name')).trim();
        const item = {
          name,
          eyebrow: String(fd.get('eyebrow') || '').trim(),
          subtitle: String(fd.get('subtitle') || '').trim(),
          href: String(fd.get('href') || '').trim() || `shop?room=${encodeURIComponent(name)}`,
          image_url: String(fd.get('image_url') || '').trim() || initialImg,
        };
        if (editIdx !== null) rooms[editIdx] = item;
        else rooms.push(item);

        try {
          await saveSiteSetting('rooms', rooms);
          await loadAllAdminData();
          renderDashboard(root, session);
          showToast('Room saved.');
          close();
        } catch (err) {
          showToast(err.message || 'Failed to save room.', 'error');
        }
      });
    },
  });
}

function openTestimonialModal(editIdx, root, session) {
  const testimonials = [...(siteSettings?.testimonials || [])];
  const existing = editIdx !== null ? testimonials[editIdx] : null;

  openModal({
    title: existing ? 'Edit Testimonial' : 'Add Testimonial',
    eyebrow: 'Patron Words',
    bodyHtml: `
      <form id="testi-form" class="form-grid" style="grid-template-columns:1fr;">
        <div class="form-field">
          <label class="form-label" for="tf-quote">Quote *</label>
          <textarea class="form-textarea" id="tf-quote" name="quote" required>${escapeHtml(existing?.quote || '')}</textarea>
        </div>
        <div class="form-field">
          <label class="form-label" for="tf-author">Author Name *</label>
          <input class="form-input" id="tf-author" name="author" required value="${escapeHtml(existing?.author || '')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="tf-role">Role / Location</label>
          <input class="form-input" id="tf-role" name="role" value="${escapeHtml(existing?.role || '')}" placeholder="Private Residence, Kolkata">
        </div>
        <button type="submit" class="btn btn--primary btn--block">Save Testimonial</button>
      </form>
    `,
    onMount: (backdrop, close) => {
      backdrop.querySelector('#testi-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const item = {
          quote: String(fd.get('quote')).trim(),
          author: String(fd.get('author')).trim(),
          role: String(fd.get('role') || '').trim(),
        };
        if (editIdx !== null) testimonials[editIdx] = item;
        else testimonials.push(item);

        try {
          await saveSiteSetting('testimonials', testimonials);
          await loadAllAdminData();
          renderDashboard(root, session);
          showToast('Testimonial saved.');
          close();
        } catch (err) {
          showToast(err.message || 'Failed to save testimonial.', 'error');
        }
      });
    },
  });
}

/* --------------------------------------------------------------------------
   TAB 5: CRAFTSMANSHIP STORY & ABOUT US PAGE
   -------------------------------------------------------------------------- */
function renderStoryAndAboutTab(panel, root, session) {
  const craft = siteSettings.craft_story;
  const about = siteSettings.about_page;

  panel.innerHTML = `
    <div class="grid grid--2" style="align-items:start;">
      <form id="craft-story-form" class="kpi-card form-grid" style="grid-template-columns:1fr;">
        <div>
          <span class="eyebrow">Homepage Section 6</span>
          <h2 style="font-size:1.5rem;margin-top:0.25rem;">Craftsmanship Story</h2>
        </div>
        <div class="form-field">
          <label class="form-label" for="cs-eye">Eyebrow</label>
          <input class="form-input" id="cs-eye" name="eyebrow" value="${escapeHtml(craft.eyebrow || '')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="cs-title">Headline *</label>
          <input class="form-input" id="cs-title" name="title" required value="${escapeHtml(craft.title || '')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="cs-lead">Story Lead</label>
          <textarea class="form-textarea" id="cs-lead" name="lead">${escapeHtml(craft.lead || '')}</textarea>
        </div>
        <div class="form-field">
          <label class="form-label" for="cs-img-url">Story Image URL or Upload</label>
          <input class="form-input" id="cs-img-url" name="image_url" value="${escapeHtml(craft.image_url || '')}" style="margin-bottom:0.5rem;">
          <input class="form-input" id="cs-img" type="file" accept="image/jpeg,image/png,image/webp">
          <img id="cs-img-preview" class="admin-inline-preview" src="${escapeHtml(craft.image_url || '')}" alt="Story preview">
        </div>
        ${[0, 1, 2].map((i) => `
          <div style="padding-top:0.75rem;border-top:1px solid var(--border-hairline);">
            <span class="eyebrow">Pillar 0${i + 1}</span>
            <div class="form-field" style="margin-top:0.5rem;">
              <label class="form-label" for="cs-p-title-${i}">Title</label>
              <input class="form-input" id="cs-p-title-${i}" name="p_title_${i}" value="${escapeHtml(craft.pillars?.[i]?.title || '')}">
            </div>
            <div class="form-field" style="margin-top:0.5rem;">
              <label class="form-label" for="cs-p-text-${i}">Description</label>
              <input class="form-input" id="cs-p-text-${i}" name="p_text_${i}" value="${escapeHtml(craft.pillars?.[i]?.text || '')}">
            </div>
          </div>
        `).join('')}
        <button type="submit" class="btn btn--primary btn--block">Save Craftsmanship Story</button>
      </form>

      <form id="about-page-form" class="kpi-card form-grid" style="grid-template-columns:1fr;">
        <div>
          <span class="eyebrow">About Us Page</span>
          <h2 style="font-size:1.5rem;margin-top:0.25rem;">Heritage &amp; Provenance</h2>
        </div>
        <div class="form-field">
          <label class="form-label" for="ab-ban-eye">Banner Eyebrow</label>
          <input class="form-input" id="ab-ban-eye" name="bannerEyebrow" value="${escapeHtml(about.bannerEyebrow || '')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="ab-ban-title">Banner Headline *</label>
          <input class="form-input" id="ab-ban-title" name="bannerTitle" required value="${escapeHtml(about.bannerTitle || '')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="ab-ban-lead">Banner Lead</label>
          <textarea class="form-textarea" id="ab-ban-lead" name="bannerLead">${escapeHtml(about.bannerLead || '')}</textarea>
        </div>
        <div class="form-field">
          <label class="form-label" for="ab-ban-img-url">Banner Image URL or Upload</label>
          <input class="form-input" id="ab-ban-img-url" name="bannerImageUrl" value="${escapeHtml(about.bannerImageUrl || '')}" style="margin-bottom:0.5rem;">
          <input class="form-input" id="ab-ban-img" type="file" accept="image/jpeg,image/png,image/webp">
          <img id="ab-ban-img-preview" class="admin-inline-preview" src="${escapeHtml(about.bannerImageUrl || '')}" alt="About banner preview">
        </div>
        <div class="form-field">
          <label class="form-label" for="ab-st-eye">Story Eyebrow</label>
          <input class="form-input" id="ab-st-eye" name="storyEyebrow" value="${escapeHtml(about.storyEyebrow || '')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="ab-st-title">Story Headline</label>
          <input class="form-input" id="ab-st-title" name="storyTitle" value="${escapeHtml(about.storyTitle || '')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="ab-st-p1">Story Paragraph 1</label>
          <textarea class="form-textarea" id="ab-st-p1" name="storyParagraph1">${escapeHtml(about.storyParagraph1 || '')}</textarea>
        </div>
        <div class="form-field">
          <label class="form-label" for="ab-st-p2">Story Paragraph 2</label>
          <textarea class="form-textarea" id="ab-st-p2" name="storyParagraph2">${escapeHtml(about.storyParagraph2 || '')}</textarea>
        </div>
        <div class="form-field">
          <label class="form-label" for="ab-st-img-url">Story Image URL or Upload</label>
          <input class="form-input" id="ab-st-img-url" name="storyImageUrl" value="${escapeHtml(about.storyImageUrl || '')}" style="margin-bottom:0.5rem;">
          <input class="form-input" id="ab-st-img" type="file" accept="image/jpeg,image/png,image/webp">
          <img id="ab-st-img-preview" class="admin-inline-preview" src="${escapeHtml(about.storyImageUrl || '')}" alt="About story preview">
        </div>
        ${[0, 1, 2].map((i) => `
          <div style="padding-top:0.75rem;border-top:1px solid var(--border-hairline);">
            <span class="eyebrow">Provenance Card 0${i + 1}</span>
            <div class="form-field" style="margin-top:0.5rem;">
              <label class="form-label" for="ab-pr-eye-${i}">Label</label>
              <input class="form-input" id="ab-pr-eye-${i}" name="prov_eye_${i}" value="${escapeHtml(about.provenanceCards?.[i]?.eyebrow || '')}">
            </div>
            <div class="form-field" style="margin-top:0.5rem;">
              <label class="form-label" for="ab-pr-title-${i}">Title</label>
              <input class="form-input" id="ab-pr-title-${i}" name="prov_title_${i}" value="${escapeHtml(about.provenanceCards?.[i]?.title || '')}">
            </div>
            <div class="form-field" style="margin-top:0.5rem;">
              <label class="form-label" for="ab-pr-text-${i}">Description</label>
              <input class="form-input" id="ab-pr-text-${i}" name="prov_text_${i}" value="${escapeHtml(about.provenanceCards?.[i]?.text || '')}">
            </div>
          </div>
        `).join('')}
        <div class="form-field">
          <label class="form-label" for="ab-cta-title">Bottom CTA Headline</label>
          <input class="form-input" id="ab-cta-title" name="ctaTitle" value="${escapeHtml(about.ctaTitle || '')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="ab-cta-text">Bottom CTA Description</label>
          <textarea class="form-textarea" id="ab-cta-text" name="ctaText">${escapeHtml(about.ctaText || '')}</textarea>
        </div>
        <button type="submit" class="btn btn--primary btn--block">Save About Us Content</button>
      </form>
    </div>
  `;

  bindSingleImageInput(panel, '#cs-img', '#cs-img-url', '#cs-img-preview');
  bindSingleImageInput(panel, '#ab-ban-img', '#ab-ban-img-url', '#ab-ban-img-preview');
  bindSingleImageInput(panel, '#ab-st-img', '#ab-st-img-url', '#ab-st-img-preview');

  document.getElementById('craft-story-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const updated = {
      eyebrow: String(fd.get('eyebrow') || '').trim(),
      title: String(fd.get('title') || '').trim(),
      lead: String(fd.get('lead') || '').trim(),
      image_url: String(fd.get('image_url') || '').trim() || craft.image_url,
      pillars: [0, 1, 2].map((i) => ({
        num: `0${i + 1}`,
        title: String(fd.get(`p_title_${i}`) || '').trim(),
        text: String(fd.get(`p_text_${i}`) || '').trim(),
      })),
    };
    try {
      await saveSiteSetting('craft_story', updated);
      await loadAllAdminData();
      showToast('Craftsmanship Story saved.');
    } catch (err) {
      showToast(err.message || 'Save failed.', 'error');
    }
  });

  document.getElementById('about-page-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const updated = {
      ...about,
      bannerEyebrow: String(fd.get('bannerEyebrow') || '').trim(),
      bannerTitle: String(fd.get('bannerTitle') || '').trim(),
      bannerLead: String(fd.get('bannerLead') || '').trim(),
      bannerImageUrl: String(fd.get('bannerImageUrl') || '').trim() || about.bannerImageUrl,
      storyEyebrow: String(fd.get('storyEyebrow') || '').trim(),
      storyTitle: String(fd.get('storyTitle') || '').trim(),
      storyParagraph1: String(fd.get('storyParagraph1') || '').trim(),
      storyParagraph2: String(fd.get('storyParagraph2') || '').trim(),
      storyImageUrl: String(fd.get('storyImageUrl') || '').trim() || about.storyImageUrl,
      provenanceCards: [0, 1, 2].map((i) => ({
        eyebrow: String(fd.get(`prov_eye_${i}`) || '').trim(),
        title: String(fd.get(`prov_title_${i}`) || '').trim(),
        text: String(fd.get(`prov_text_${i}`) || '').trim(),
      })),
      ctaTitle: String(fd.get('ctaTitle') || '').trim(),
      ctaText: String(fd.get('ctaText') || '').trim(),
    };
    try {
      await saveSiteSetting('about_page', updated);
      await loadAllAdminData();
      showToast('About Us page updated.');
    } catch (err) {
      showToast(err.message || 'Save failed.', 'error');
    }
  });
}

/* --------------------------------------------------------------------------
   TAB 6: SHOWROOM & BRAND SETTINGS + BACKUP
   -------------------------------------------------------------------------- */
function renderSettingsTab(panel, root, session) {
  const sr = siteSettings.showroom;

  panel.innerHTML = `
    <div class="grid grid--2" style="align-items:start;">
      <form id="showroom-settings-form" class="kpi-card form-grid">
        <div class="form-field form-field--full">
          <span class="eyebrow">Brand &amp; Contact Control</span>
          <h2 style="font-size:1.5rem;margin-top:0.25rem;">Showroom, Brand &amp; WhatsApp</h2>
        </div>

        <div class="form-field">
          <label class="form-label" for="sr-brand">Full Brand Name *</label>
          <input class="form-input" id="sr-brand" name="brandName" required value="${escapeHtml(sr.brandName || '')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="sr-head-title">Header Main Logo Word</label>
          <input class="form-input" id="sr-head-title" name="brandHeaderTitle" value="${escapeHtml(sr.brandHeaderTitle || '')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="sr-head-sub">Header Sub-label</label>
          <input class="form-input" id="sr-head-sub" name="brandHeaderSub" value="${escapeHtml(sr.brandHeaderSub || '')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="sr-quarter">Showroom Quarter Label</label>
          <input class="form-input" id="sr-quarter" name="showroomQuarter" value="${escapeHtml(sr.showroomQuarter || '')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="sr-proprietor">Proprietor / Owner Name</label>
          <input class="form-input" id="sr-proprietor" name="proprietorName" value="${escapeHtml(sr.proprietorName || '')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="sr-emi">EMI / Offer Highlight</label>
          <input class="form-input" id="sr-emi" name="emiOffer" value="${escapeHtml(sr.emiOffer || '')}">
        </div>

        <div class="form-field form-field--full">
          <label class="form-label" for="sr-footer-desc">Footer Brand Description</label>
          <textarea class="form-textarea" id="sr-footer-desc" name="footerDescription">${escapeHtml(sr.footerDescription || '')}</textarea>
        </div>

        <div class="form-field">
          <label class="form-label" for="sr-phone">Showroom Primary Phone *</label>
          <input class="form-input" id="sr-phone" name="showroomPhone" required value="${escapeHtml(sr.showroomPhone || '')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="sr-phone2">Showroom Secondary Phone</label>
          <input class="form-input" id="sr-phone2" name="showroomSecondaryPhone" value="${escapeHtml(sr.showroomSecondaryPhone || '')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="sr-phone-emg">Emergency Phone</label>
          <input class="form-input" id="sr-phone-emg" name="showroomEmergencyPhone" value="${escapeHtml(sr.showroomEmergencyPhone || '')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="sr-wa">WhatsApp Number (digits with country code) *</label>
          <input class="form-input" id="sr-wa" name="whatsappNumber" required value="${escapeHtml(sr.whatsappNumber || '')}" placeholder="919836420320">
        </div>
        <div class="form-field form-field--full">
          <label class="form-label" for="sr-email">Showroom Email (optional)</label>
          <input class="form-input" id="sr-email" name="showroomEmail" type="email" value="${escapeHtml(sr.showroomEmail || '')}" placeholder="name@example.com">
        </div>

        <div class="form-field form-field--full">
          <label class="form-label" for="sr-short-addr">Showroom Short Heading Address</label>
          <input class="form-input" id="sr-short-addr" name="showroomShortAddress" value="${escapeHtml(sr.showroomShortAddress || '')}">
        </div>
        <div class="form-field form-field--full">
          <label class="form-label" for="sr-addr">Full Showroom Address *</label>
          <input class="form-input" id="sr-addr" name="showroomAddress" required value="${escapeHtml(sr.showroomAddress || '')}">
        </div>
        <div class="form-field form-field--full">
          <label class="form-label" for="sr-maps">Google Maps Link (Get Directions)</label>
          <input class="form-input" id="sr-maps" name="googleMapsUrl" type="url" value="${escapeHtml(sr.googleMapsUrl || 'https://maps.app.goo.gl/2VNaWuBj8tJ5LJQ98?g_st=aw')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="sr-hours">Opening Hours (two lines supported)</label>
          <textarea class="form-textarea" id="sr-hours" name="showroomHours" style="min-height:80px;">${escapeHtml(sr.showroomHours || '')}</textarea>
        </div>
        <div class="form-field">
          <label class="form-label" for="sr-hours-note">Hours Sub-note</label>
          <input class="form-input" id="sr-hours-note" name="showroomHoursNote" value="${escapeHtml(sr.showroomHoursNote || '')}">
        </div>

        <div class="form-field form-field--full">
          <label class="form-label" for="sr-headline">Homepage Showroom Section Headline</label>
          <input class="form-input" id="sr-headline" name="showroomHeadline" value="${escapeHtml(sr.showroomHeadline || '')}">
        </div>
        <div class="form-field form-field--full">
          <label class="form-label" for="sr-lead">Homepage Showroom Section Description</label>
          <textarea class="form-textarea" id="sr-lead" name="showroomLead">${escapeHtml(sr.showroomLead || '')}</textarea>
        </div>
        <div class="form-field form-field--full">
          <label class="form-label" for="sr-logo-url">Shop Logo URL or Upload</label>
          <input class="form-input" id="sr-logo-url" name="logoUrl" value="${escapeHtml(sr.logoUrl || '')}" style="margin-bottom:0.5rem;">
          <input class="form-input" id="sr-logo-img" type="file" accept="image/jpeg,image/png,image/webp">
          <img id="sr-logo-preview" class="admin-inline-preview" style="max-width:110px;max-height:110px;" src="${escapeHtml(sr.logoUrl || '')}" alt="Shop logo preview">
        </div>
        <div class="form-field form-field--full">
          <label class="form-label" for="sr-img-url">Homepage Showroom Image URL or Upload</label>
          <input class="form-input" id="sr-img-url" name="showroomImageUrl" value="${escapeHtml(sr.showroomImageUrl || '')}" style="margin-bottom:0.5rem;">
          <input class="form-input" id="sr-img" type="file" accept="image/jpeg,image/png,image/webp">
          <img id="sr-img-preview" class="admin-inline-preview" src="${escapeHtml(sr.showroomImageUrl || '')}" alt="Homepage showroom preview">
        </div>
        <div class="form-field form-field--full">
          <label class="form-label" for="sr-cimg-url">Contact Page Showroom Photo URL or Upload</label>
          <input class="form-input" id="sr-cimg-url" name="contactHeroImageUrl" value="${escapeHtml(sr.contactHeroImageUrl || '')}" style="margin-bottom:0.5rem;">
          <input class="form-input" id="sr-cimg" type="file" accept="image/jpeg,image/png,image/webp">
          <img id="sr-cimg-preview" class="admin-inline-preview" src="${escapeHtml(sr.contactHeroImageUrl || '')}" alt="Contact showroom preview">
        </div>

        <div class="form-field form-field--full">
          <button type="submit" class="btn btn--primary btn--block">Save Showroom &amp; Brand Settings</button>
        </div>
      </form>

      <div class="kpi-card" style="display:flex;flex-direction:column;gap:1.25rem;">
        <div>
          <span class="eyebrow">Owner Utilities</span>
          <h2 style="font-size:1.5rem;margin-top:0.25rem;">Backup &amp; Maintenance</h2>
          <p style="font-size:0.88rem;color:var(--color-stone);margin-top:0.5rem;">
            Download a complete JSON snapshot of your products, categories, banners, editorial content, and enquiries, or restore default editorial copy.
          </p>
        </div>
        <button type="button" class="btn btn--primary" id="sync-steel-catalog-btn">Sync Steel Furniture Catalog &amp; Photos</button>
        <button type="button" class="btn btn--outline" id="export-json-btn">Download Full JSON Backup</button>
        <button type="button" class="btn btn--outline" id="reset-settings-btn" style="color:var(--color-danger);border-color:var(--color-danger);">
          Reset Editorial Settings to Defaults
        </button>
      </div>
    </div>
  `;

  bindSingleImageInput(panel, '#sr-logo-img', '#sr-logo-url', '#sr-logo-preview', { preset: 'original', aspect: '1:1' });
  bindSingleImageInput(panel, '#sr-img', '#sr-img-url', '#sr-img-preview');
  bindSingleImageInput(panel, '#sr-cimg', '#sr-cimg-url', '#sr-cimg-preview');

  document.getElementById('showroom-settings-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const updated = {
      ...sr,
      brandName: String(fd.get('brandName') || '').trim(),
      brandHeaderTitle: String(fd.get('brandHeaderTitle') || '').trim(),
      brandHeaderSub: String(fd.get('brandHeaderSub') || '').trim(),
      logoUrl: String(fd.get('logoUrl') || '').trim() || sr.logoUrl,
      proprietorName: String(fd.get('proprietorName') || '').trim(),
      emiOffer: String(fd.get('emiOffer') || '').trim(),
      footerDescription: String(fd.get('footerDescription') || '').trim(),
      showroomQuarter: String(fd.get('showroomQuarter') || '').trim(),
      showroomPhone: String(fd.get('showroomPhone') || '').trim(),
      showroomSecondaryPhone: String(fd.get('showroomSecondaryPhone') || '').trim(),
      showroomEmergencyPhone: String(fd.get('showroomEmergencyPhone') || '').trim(),
      whatsappNumber: String(fd.get('whatsappNumber') || '').trim(),
      showroomEmail: String(fd.get('showroomEmail') || '').trim(),
      showroomShortAddress: String(fd.get('showroomShortAddress') || '').trim(),
      showroomAddress: String(fd.get('showroomAddress') || '').trim(),
      googleMapsUrl: String(fd.get('googleMapsUrl') || '').trim() || sr.googleMapsUrl,
      showroomHours: String(fd.get('showroomHours') || '').trim(),
      showroomHoursNote: String(fd.get('showroomHoursNote') || '').trim(),
      showroomHeadline: String(fd.get('showroomHeadline') || '').trim(),
      showroomLead: String(fd.get('showroomLead') || '').trim(),
      showroomImageUrl: String(fd.get('showroomImageUrl') || '').trim() || sr.showroomImageUrl,
      contactHeroImageUrl: String(fd.get('contactHeroImageUrl') || '').trim() || sr.contactHeroImageUrl,
    };

    try {
      await saveSiteSetting('showroom', updated);
      await loadAllAdminData();
      initNavbar();
      initFooter();
      showToast('Showroom & Brand settings saved.');
    } catch (err) {
      showToast(err.message || 'Failed to save settings.', 'error');
    }
  });

  document.getElementById('sync-steel-catalog-btn').addEventListener('click', async () => {
    if (!confirm('Replace legacy demo items in Supabase with the 14 Steel & Home Furniture products, 6 categories, and new showroom photos?')) return;
    const btn = document.getElementById('sync-steel-catalog-btn');
    btn.disabled = true;
    btn.textContent = 'Syncing Catalog...';
    try {
      await syncSeedCatalogToBackend();
      await loadAllAdminData();
      renderDashboard(root, session);
      showToast('Steel Furniture catalog & photos synced to database!');
    } catch (err) {
      showToast(err.message || 'Catalog sync failed.', 'error');
      btn.disabled = false;
      btn.textContent = 'Sync Steel Furniture Catalog & Photos';
    }
  });

  document.getElementById('export-json-btn').addEventListener('click', () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      products,
      categories,
      banners,
      siteSettings,
      enquiries,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mahabir-furniture-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON downloaded.');
  });

  document.getElementById('reset-settings-btn').addEventListener('click', async () => {
    if (!confirm('Reset Showroom Info, Story, About Page, Rooms & Testimonials back to default values? Products and Categories will not be touched.')) return;
    try {
      await resetSiteSettings();
      await loadAllAdminData();
      renderDashboard(root, session);
      showToast('Editorial settings reset to defaults.');
    } catch (err) {
      showToast(err.message || 'Reset failed.', 'error');
    }
  });
}

/* --------------------------------------------------------------------------
   TAB: HOMEPAGE SALE / OFFER POPUP
   -------------------------------------------------------------------------- */
function renderSaleOfferTab(panel, root, session) {
  const offer = siteSettings?.sale_offer || {};
  const isLive = Boolean(offer.is_active && (offer.title || offer.image_url));

  panel.innerHTML = `
    <div class="kpi-card" style="max-width:780px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;flex-wrap:wrap;margin-bottom:1.25rem;">
        <div>
          <span class="eyebrow">Homepage Offer &amp; Sale Announcement</span>
          <h2 style="font-size:1.55rem;margin-top:0.25rem;">অফার ও সেল পপআপ (Homepage Sale Popup)</h2>
          <p style="font-size:0.85rem;color:var(--color-stone);margin-top:0.35rem;">
            ডিফল্ট অবস্থায় এটি বন্ধ থাকে (কোনো ডেমো পপআপ দেখায় না)। যখন কোনো সেল বা অফার দিতে চাইবেন, শুধু নিচের সুইচ চালু করে সেভ করলেই হোম পেজে পপআপ দেখাবে।
          </p>
        </div>
        <span class="status-pill ${isLive ? 'status-pill--in-stock' : 'status-pill--out-of-stock'}">
          ${isLive ? 'LIVE on Homepage' : 'OFF (Hidden)'}
        </span>
      </div>

      <form id="sale-offer-form" class="form-grid">
        <div class="form-field form-field--full" style="padding:0.85rem 1rem;background:var(--color-ivory-warm);border:1px solid var(--border-hairline);border-radius:6px;">
          <label style="display:flex;align-items:center;gap:0.6rem;font-weight:600;cursor:pointer;">
            <input type="checkbox" id="so-active" name="is_active" ${offer.is_active ? 'checked' : ''}>
            <span>Show Offer / Sale Popup on Homepage (হোম পেজে সেল পপআপ চালু করুন)</span>
          </label>
        </div>

        <div class="form-field">
          <label class="form-label" for="so-badge">Badge / Tag (e.g. Puja Sale, 20% OFF)</label>
          <input class="form-input" id="so-badge" name="badge" value="${escapeHtml(offer.badge || '')}" placeholder="Festive Sale · Limited Time">
        </div>
        <div class="form-field">
          <label class="form-label" for="so-code">Highlight / Promo Code (Optional)</label>
          <input class="form-input" id="so-code" name="offer_code" value="${escapeHtml(offer.offer_code || '')}" placeholder="e.g. Extra ₹1,500 OFF or MAHABIR10">
        </div>

        <div class="form-field form-field--full">
          <label class="form-label" for="so-title">Offer Headline *</label>
          <input class="form-input" id="so-title" name="title" value="${escapeHtml(offer.title || '')}" placeholder="e.g. Grand Steel Almirah & Box Bed Sale!">
        </div>

        <div class="form-field form-field--full">
          <label class="form-label" for="so-subtitle">Offer Details / Description</label>
          <textarea class="form-textarea" id="so-subtitle" name="subtitle" placeholder="Share discount details, validity dates, or 0% EMI offer...">${escapeHtml(offer.subtitle || '')}</textarea>
        </div>

        <div class="form-field">
          <label class="form-label" for="so-cta-label">Button Label</label>
          <input class="form-input" id="so-cta-label" name="cta_label" value="${escapeHtml(offer.cta_label || 'Explore Offer')}">
        </div>
        <div class="form-field">
          <label class="form-label" for="so-cta-href">Button Link (Destination)</label>
          <input class="form-input" id="so-cta-href" name="cta_href" value="${escapeHtml(offer.cta_href || 'shop')}" placeholder="shop or category?slug=almirah-wardrobe">
        </div>

        <div class="form-field form-field--full">
          <label class="form-label" for="so-img-url">Offer Poster / Photo (Optional — Upload or Paste URL)</label>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.5rem;">
            <input class="form-input" id="so-img-url" name="image_url" type="text" value="${escapeHtml(offer.image_url || '')}" placeholder="Optional offer banner URL..." style="flex:1;min-width:220px;">
            <button type="button" class="btn btn--outline btn--sm" id="so-clear-img-btn">Remove Photo</button>
          </div>
          <input class="form-input" id="so-img-file" type="file" accept="image/jpeg,image/png,image/webp">
          <img id="so-img-preview" class="admin-inline-preview" src="${escapeHtml(offer.image_url || '')}" alt="Offer preview" style="${offer.image_url ? '' : 'display:none;'}margin-top:0.65rem;">
        </div>

        <div class="form-field form-field--full" id="so-form-error" style="display:none;padding:0.75rem 0.9rem;border:1px solid var(--color-danger);color:var(--color-danger);background:rgba(164,45,45,0.06);font-size:0.84rem;border-radius:4px;"></div>

        <div class="form-field form-field--full" style="display:flex;gap:0.75rem;flex-wrap:wrap;">
          <button type="submit" class="btn btn--primary" id="so-save-btn">Save Offer Settings</button>
          <button type="button" class="btn btn--outline" id="so-preview-btn">Preview Popup</button>
          ${offer.is_active ? `<button type="button" class="btn btn--outline" id="so-disable-btn" style="color:var(--color-danger);border-color:var(--color-danger);margin-left:auto;">Turn Off Offer Popup</button>` : ''}
        </div>
      </form>
    </div>
  `;

  const form = panel.querySelector('#sale-offer-form');
  const errBox = panel.querySelector('#so-form-error');
  const previewImg = panel.querySelector('#so-img-preview');
  const imgUrlInput = panel.querySelector('#so-img-url');

  bindSingleImageInput(panel, '#so-img-file', '#so-img-url', '#so-img-preview', { aspect: '16:9' });
  imgUrlInput?.addEventListener('input', () => {
    if (previewImg) previewImg.style.display = imgUrlInput.value.trim() ? 'block' : 'none';
  });
  panel.querySelector('#so-img-url')?.addEventListener('change', () => {
    if (previewImg) previewImg.style.display = imgUrlInput.value.trim() ? 'block' : 'none';
  });

  // Ensure preview img becomes visible right after upload fills #so-img-url
  const syncImgObserver = new MutationObserver(() => {
    if (previewImg && previewImg.getAttribute('src')) previewImg.style.display = 'block';
  });
  if (previewImg) syncImgObserver.observe(previewImg, { attributes: true, attributeFilter: ['src'] });

  panel.querySelector('#so-clear-img-btn')?.addEventListener('click', () => {
    if (imgUrlInput) imgUrlInput.value = '';
    if (previewImg) {
      previewImg.removeAttribute('src');
      previewImg.style.display = 'none';
    }
  });

  const collectDraft = (activeOverride = null) => {
    const fd = new FormData(form);
    return {
      is_active: activeOverride !== null ? activeOverride : fd.get('is_active') === 'on',
      badge: String(fd.get('badge') || '').trim(),
      offer_code: String(fd.get('offer_code') || '').trim(),
      title: String(fd.get('title') || '').trim(),
      subtitle: String(fd.get('subtitle') || '').trim(),
      cta_label: String(fd.get('cta_label') || '').trim() || 'Explore Offer',
      cta_href: String(fd.get('cta_href') || '').trim() || 'shop',
      image_url: String(fd.get('image_url') || '').trim(),
      updated_at: new Date().toISOString(),
    };
  };

  panel.querySelector('#so-preview-btn')?.addEventListener('click', () => {
    const draft = collectDraft(true);
    if (!draft.title && !draft.image_url) {
      showToast('Enter an Offer Headline or upload an Offer Photo to preview.', 'error');
      return;
    }
    openSaleOfferPopup(draft, { isPreview: true });
  });

  panel.querySelector('#so-disable-btn')?.addEventListener('click', async () => {
    try {
      const offPayload = collectDraft(false);
      await saveSiteSetting('sale_offer', offPayload);
      await loadAllAdminData();
      renderDashboard(root, session);
      showToast('Sale popup turned off on Homepage.');
    } catch (err) {
      if (errBox) { errBox.textContent = err.message || 'Could not update.'; errBox.style.display = 'block'; }
      showToast(err.message || 'Update failed.', 'error');
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (errBox) { errBox.style.display = 'none'; errBox.textContent = ''; }
    const payload = collectDraft();
    if (payload.is_active && !payload.title && !payload.image_url) {
      const msg = 'Please add an Offer Headline or upload an Offer Photo before enabling the Homepage popup.';
      if (errBox) { errBox.textContent = msg; errBox.style.display = 'block'; }
      showToast(msg, 'error');
      return;
    }

    const saveBtn = panel.querySelector('#so-save-btn');
    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.textContent = 'Saving...';
    }
    try {
      await saveSiteSetting('sale_offer', payload);
      await loadAllAdminData();
      renderDashboard(root, session);
      showToast(payload.is_active ? 'Offer saved & LIVE on Homepage popup!' : 'Offer saved (currently hidden).');
    } catch (err) {
      const msg = err.message || 'Save failed.';
      if (errBox) { errBox.textContent = msg; errBox.style.display = 'block'; }
      showToast(msg, 'error');
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save Offer Settings';
      }
    }
  });
}

/* --------------------------------------------------------------------------
   TAB 7: CUSTOMER ENQUIRIES
   -------------------------------------------------------------------------- */
function renderEnquiriesTab(panel, root, session) {
  const filtered = enquiryStatusFilter
    ? enquiries.filter((e) => e.status === enquiryStatusFilter)
    : enquiries;

  if (!enquiries.length) {
    panel.innerHTML = `
      <div class="state-panel">
        <h2 class="state-panel__title">No Customer Enquiries Yet</h2>
        <p class="state-panel__desc">Quotation requests, showroom appointments, and product enquiries will appear here.</p>
      </div>
    `;
    return;
  }

  panel.innerHTML = `
    <div class="catalog-toolbar" style="margin-bottom:1.5rem;">
      <select id="admin-enq-filter" class="form-select" style="max-width:220px;">
        <option value="">All Statuses (${enquiries.length})</option>
        <option value="new" ${enquiryStatusFilter === 'new' ? 'selected' : ''}>New</option>
        <option value="in_progress" ${enquiryStatusFilter === 'in_progress' ? 'selected' : ''}>In Progress</option>
        <option value="quoted" ${enquiryStatusFilter === 'quoted' ? 'selected' : ''}>Quoted</option>
        <option value="archived" ${enquiryStatusFilter === 'archived' ? 'selected' : ''}>Archived</option>
      </select>
    </div>

    <div class="data-table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Client</th>
            <th>Type &amp; Subject</th>
            <th>Notes</th>
            <th>Date</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.map((e) => `
            <tr data-eid="${escapeHtml(e.id)}">
              <td>
                <strong>${escapeHtml(e.customer_name)}</strong><br>
                <span style="font-size:0.78rem;color:var(--color-stone);">${escapeHtml(e.customer_email)}</span><br>
                <span style="font-size:0.78rem;color:var(--color-stone);">${escapeHtml(e.customer_phone || '')}</span>
              </td>
              <td>
                <span class="eyebrow">${escapeHtml(e.enquiry_type.replace(/_/g, ' '))}</span><br>
                <span>${escapeHtml(e.product_name || (e.cart_snapshot ? `${e.cart_snapshot.length} cart items` : 'Showroom Consultation'))}</span>
                ${e.selected_variant ? `<div style="font-size:0.76rem;color:var(--color-stone);">Finish: ${escapeHtml(e.selected_variant)}</div>` : ''}
                ${e.preferred_date ? `<div style="font-size:0.76rem;color:var(--color-stone);">Preferred Date: ${escapeHtml(e.preferred_date)}</div>` : ''}
              </td>
              <td style="max-width:300px;">${escapeHtml(e.message || '—')}</td>
              <td style="font-size:0.78rem;color:var(--color-stone);">${new Date(e.created_at).toLocaleDateString()}</td>
              <td>
                <select class="form-select" data-enq-status style="width:140px;padding:0.45rem 0.6rem;">
                  <option value="new" ${e.status === 'new' ? 'selected' : ''}>New</option>
                  <option value="in_progress" ${e.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
                  <option value="quoted" ${e.status === 'quoted' ? 'selected' : ''}>Quoted</option>
                  <option value="archived" ${e.status === 'archived' ? 'selected' : ''}>Archived</option>
                </select>
              </td>
              <td>
                <div style="display:flex;gap:0.45rem;">
                  <button type="button" class="btn btn--outline btn--sm" data-print-enq>Print</button>
                  <button type="button" class="btn btn--outline btn--sm" data-del-enq style="color:var(--color-danger);border-color:var(--color-danger);">Delete</button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;

  document.getElementById('admin-enq-filter').addEventListener('change', (e) => {
    enquiryStatusFilter = e.target.value;
    renderEnquiriesTab(panel, root, session);
  });

  panel.querySelectorAll('[data-enq-status]').forEach((select) => {
    select.addEventListener('change', async () => {
      const id = select.closest('tr').dataset.eid;
      try {
        await updateEnquiryStatus(id, select.value);
        await loadAllAdminData();
        renderDashboard(root, session);
        showToast('Enquiry status updated.');
      } catch (err) {
        showToast(err.message || 'Status update failed.', 'error');
      }
    });
  });

  panel.querySelectorAll('[data-print-enq]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.closest('tr').dataset.eid;
      const enq = enquiries.find((item) => item.id === id);
      if (enq) openPrintableEnquiryModal(enq);
    });
  });

  panel.querySelectorAll('[data-del-enq]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.closest('tr').dataset.eid;
      if (!confirm('Delete this customer enquiry?')) return;
      try {
        await deleteEnquiry(id);
        await loadAllAdminData();
        renderDashboard(root, session);
        showToast('Enquiry deleted.');
      } catch (err) {
        showToast(err.message || 'Delete failed.', 'error');
      }
    });
  });
}

function openPrintableEnquiryModal(enq) {
  const items = Array.isArray(enq.cart_snapshot) ? enq.cart_snapshot : [];
  const productSummary = enq.product_name
    ? `${enq.product_name}${enq.selected_variant ? ` (${enq.selected_variant})` : ''}`
    : '';

  openBrandedQuotationModal({
    referenceId: `MF-${String(enq.id || '').slice(0, 8).toUpperCase()}`,
    createdAt: enq.created_at || new Date().toISOString(),
    enquiryType: enq.enquiry_type || 'Showroom Enquiry',
    customer: {
      name: enq.customer_name,
      phone: enq.customer_phone,
      email: enq.customer_email,
      preferredDate: enq.preferred_date,
    },
    items,
    productSummary,
    notes: enq.message || '',
    allowClientEdit: false,
  });
}

initAdminPage();
