/* ==========================================================================
   Mahabir Furniture — Catalog Data Service (Supabase + Local Showcase Fallback)
   ========================================================================== */

import { getSupabaseClient, isSupabaseConfigured } from '../supabaseClient.js';
import { SEED_BANNERS, SEED_CATEGORIES, SEED_PRODUCTS } from '../data/seedData.js';

const LOCAL_PRODUCTS_KEY = 'mahabir_local_products_v4';
const LOCAL_CATEGORIES_KEY = 'mahabir_local_categories_v4';
const LOCAL_BANNERS_KEY = 'mahabir_local_banners_v4';
const LOCAL_MRP_KEY = 'mahabir_mrp_map_v1';

const catalogCache = {
  categories: null,
  banners: null,
  products: null,
};

export function invalidateCatalogCache() {
  catalogCache.categories = null;
  catalogCache.banners = null;
  catalogCache.products = null;
}

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

function writeLocal(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function slugify(text, fallbackPrefix = 'item') {
  const clean = String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return clean || `${fallbackPrefix}-${Date.now().toString(36)}`;
}

function isValidUuid(val) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(val || '').trim());
}

function readMrpMap() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_MRP_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveMrpEntry(id, slug, mrp) {
  try {
    const map = readMrpMap();
    if (id) map[id] = mrp;
    if (slug) map[slug] = mrp;
    localStorage.setItem(LOCAL_MRP_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

function normalizeProduct(row, categories = []) {
  const cat = categories.find((c) => c.slug === row.category_slug || c.id === row.category_id);
  const price = Number(row.price || 0);
  const mrpMap = readMrpMap();
  const seedMatch = SEED_PRODUCTS.find((s) => s.slug === row.slug);
  let rawMrp = row.mrp_price;
  if (rawMrp === undefined) {
    if (row.id && Object.prototype.hasOwnProperty.call(mrpMap, row.id)) {
      rawMrp = mrpMap[row.id];
    } else if (row.slug && Object.prototype.hasOwnProperty.call(mrpMap, row.slug)) {
      rawMrp = mrpMap[row.slug];
    } else {
      rawMrp = seedMatch?.mrp_price ?? null;
    }
  }
  const mrpPrice = rawMrp && Number(rawMrp) > price ? Number(rawMrp) : null;

  const LEGACY_SHARED_PHOTO_MAP = {
    wardrobe: { old: 'assets/images/prod-steel-almirah.jpg', next: 'assets/images/prod-wardrobe.jpg' },
    'steel-bed': { old: 'assets/images/prod-steel-iron-bed.jpg', next: 'assets/images/prod-steel-bed.jpg' },
    mattress: { old: 'assets/images/prod-box-bed.jpg', next: 'assets/images/prod-mattress.jpg' },
  };
  let normalizedImages = Array.isArray(row.images) && row.images.length
    ? [...row.images]
    : [seedMatch?.images?.[0] || 'assets/images/prod-steel-almirah.jpg'];
  const upgrade = LEGACY_SHARED_PHOTO_MAP[row.slug];
  if (upgrade && normalizedImages[0] === upgrade.old) {
    normalizedImages[0] = upgrade.next;
  }

  return {
    ...row,
    price,
    mrp_price: mrpPrice,
    stock_quantity: Number(row.stock_quantity ?? 0),
    category_name: row.category_name || cat?.name || row.category_slug || 'Collection',
    variants: Array.isArray(row.variants) ? row.variants : [],
    images: normalizedImages,
  };
}

async function fetchAllCategories() {
  if (!catalogCache.categories) {
    catalogCache.categories = (async () => {
      if (isSupabaseConfigured()) {
        const supabase = await getSupabaseClient();
        if (supabase) {
          const { data, error } = await supabase
            .from('categories')
            .select('*')
            .order('sort_order', { ascending: true });
          if (!error && Array.isArray(data) && data.length) {
            return data;
          }
        }
      }
      return readLocal(LOCAL_CATEGORIES_KEY, SEED_CATEGORIES);
    })().catch((err) => {
      catalogCache.categories = null;
      throw err;
    });
  }
  return catalogCache.categories;
}

export async function getCategories({ includeInactive = false } = {}) {
  const all = await fetchAllCategories();
  return includeInactive ? all : all.filter((c) => c.is_active !== false);
}

async function fetchAllBanners() {
  if (!catalogCache.banners) {
    catalogCache.banners = (async () => {
      if (isSupabaseConfigured()) {
        const supabase = await getSupabaseClient();
        if (supabase) {
          const { data, error } = await supabase.from('homepage_banners').select('*');
          if (!error && Array.isArray(data) && data.length) {
            return data;
          }
        }
      }
      return readLocal(LOCAL_BANNERS_KEY, SEED_BANNERS);
    })().catch((err) => {
      catalogCache.banners = null;
      throw err;
    });
  }
  return catalogCache.banners;
}

export async function getBanners({ includeInactive = false } = {}) {
  const all = await fetchAllBanners();
  return includeInactive ? all : all.filter((b) => b.is_active !== false);
}

async function fetchAllProducts() {
  if (!catalogCache.products) {
    catalogCache.products = (async () => {
      const categories = await getCategories({ includeInactive: true });
      if (isSupabaseConfigured()) {
        const supabase = await getSupabaseClient();
        if (supabase) {
          const { data, error } = await supabase
            .from('products')
            .select('*')
            .order('created_at', { ascending: false });
          if (error) {
            console.warn('Supabase products query error (falling back):', error.message || error);
          } else if (Array.isArray(data) && data.length) {
            return data.map((p) => normalizeProduct(p, categories));
          }
        }
      }
      return readLocal(LOCAL_PRODUCTS_KEY, SEED_PRODUCTS).map((p) => normalizeProduct(p, categories));
    })().catch((err) => {
      catalogCache.products = null;
      throw err;
    });
  }
  return catalogCache.products;
}

export async function getProducts({ includeInactive = false } = {}) {
  const all = await fetchAllProducts();
  return includeInactive ? all : all.filter((p) => p.is_active !== false);
}

export async function getProductBySlugOrId(slugOrId) {
  const products = await getProducts({ includeInactive: true });
  return products.find((p) => p.slug === slugOrId || p.id === slugOrId) || null;
}

export async function upsertProduct(payload) {
  invalidateCatalogCache();
  const categories = await getCategories({ includeInactive: true });
  const matchedCat = categories.find((c) => c.slug === payload.category_slug);
  const existingValidId = isValidUuid(payload.id) ? String(payload.id).trim() : null;
  const fallbackPrefix = slugify(payload.sku || '', 'item').replace(/-.*$/, '') || 'piece';
  const record = {
    id: existingValidId || crypto.randomUUID(),
    sku: payload.sku?.trim() || `MF-${Date.now().toString().slice(-5)}`,
    name: payload.name.trim(),
    slug: payload.slug?.trim() || slugify(payload.name, fallbackPrefix),
    category_id: isValidUuid(matchedCat?.id) ? matchedCat.id : null,
    category_slug: payload.category_slug,
    room: payload.room || 'Living Room',
    collection_name: payload.collection_name || 'Heavy-Gauge Steel Series',
    price: Number(payload.price || 0),
    mrp_price: payload.mrp_price ? Number(payload.mrp_price) : null,
    short_description: payload.short_description || '',
    description: payload.description || '',
    dimensions: payload.dimensions || '',
    materials: payload.materials || '',
    lead_time: payload.lead_time || 'In Showroom — 7 Day Delivery',
    stock_status: payload.stock_status || 'in_stock',
    stock_quantity: Number(payload.stock_quantity ?? 1),
    is_bestseller: Boolean(payload.is_bestseller),
    is_featured: Boolean(payload.is_featured),
    is_active: payload.is_active !== false,
    variants: Array.isArray(payload.variants) ? payload.variants : [],
    images: Array.isArray(payload.images) && payload.images.length
      ? payload.images
      : ['assets/images/prod-steel-almirah.jpg'],
  };

  saveMrpEntry(record.id, record.slug, record.mrp_price);

  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseClient();
    if (supabase) {
      const dbPayload = { ...record };
      if (!existingValidId) delete dbPayload.id;
      let { data, error } = await supabase
        .from('products')
        .upsert(dbPayload, { onConflict: 'id' })
        .select()
        .single();
      if (error && String(error.message || '').includes('mrp_price')) {
        delete dbPayload.mrp_price;
        ({ data, error } = await supabase
          .from('products')
          .upsert(dbPayload, { onConflict: 'id' })
          .select()
          .single());
      }
      if (error && !existingValidId && String(error.message || '').includes('products_slug_key')) {
        dbPayload.slug = `${dbPayload.slug}-${Date.now().toString(36).slice(-4)}`;
        ({ data, error } = await supabase
          .from('products')
          .upsert(dbPayload, { onConflict: 'id' })
          .select()
          .single());
      }
      if (error) throw error;
      if (data?.id) saveMrpEntry(data.id, data.slug, record.mrp_price);
      return normalizeProduct({ ...data, mrp_price: data?.mrp_price ?? record.mrp_price }, categories);
    }
  }

  const existing = readLocal(LOCAL_PRODUCTS_KEY, SEED_PRODUCTS);
  const idx = existing.findIndex((p) => p.id === record.id);
  const localRecord = normalizeProduct(record, categories);
  if (idx >= 0) {
    existing[idx] = localRecord;
  } else {
    existing.unshift(localRecord);
  }
  writeLocal(LOCAL_PRODUCTS_KEY, existing);
  return localRecord;
}

export async function deleteProduct(productId) {
  invalidateCatalogCache();
  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from('products').delete().eq('id', productId);
      if (error) throw error;
      return;
    }
  }
  const existing = readLocal(LOCAL_PRODUCTS_KEY, SEED_PRODUCTS);
  writeLocal(LOCAL_PRODUCTS_KEY, existing.filter((p) => p.id !== productId));
}

export async function upsertCategory(payload) {
  invalidateCatalogCache();
  const record = {
    id: payload.id || crypto.randomUUID(),
    name: payload.name.trim(),
    slug: payload.slug?.trim() || slugify(payload.name),
    eyebrow: payload.eyebrow || 'Collection',
    description: payload.description || '',
    image_url: payload.image_url || 'assets/images/prod-steel-almirah.jpg',
    sort_order: Number(payload.sort_order ?? 10),
    is_active: payload.is_active !== false,
  };

  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseClient();
    if (supabase) {
      const dbPayload = { ...record };
      if (!payload.id) delete dbPayload.id;
      const { data, error } = await supabase
        .from('categories')
        .upsert(dbPayload, { onConflict: 'id' })
        .select()
        .single();
      if (error) throw error;
      return data;
    }
  }

  const existing = readLocal(LOCAL_CATEGORIES_KEY, SEED_CATEGORIES);
  const idx = existing.findIndex((c) => c.id === record.id);
  if (idx >= 0) existing[idx] = record;
  else existing.push(record);
  writeLocal(LOCAL_CATEGORIES_KEY, existing);
  return record;
}

export async function deleteCategory(categoryId) {
  invalidateCatalogCache();
  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from('categories').delete().eq('id', categoryId);
      if (error) throw error;
      return;
    }
  }
  const existing = readLocal(LOCAL_CATEGORIES_KEY, SEED_CATEGORIES);
  writeLocal(LOCAL_CATEGORIES_KEY, existing.filter((c) => c.id !== categoryId));
}

export async function upsertBanner(payload) {
  invalidateCatalogCache();
  const record = {
    id: payload.id || crypto.randomUUID(),
    slot: payload.slot,
    eyebrow: payload.eyebrow || '',
    title: payload.title.trim(),
    subtitle: payload.subtitle || '',
    cta_label: payload.cta_label || 'Explore Collection',
    cta_href: payload.cta_href || 'shop',
    image_url: payload.image_url || 'assets/images/hero-steel-showroom.jpg',
    is_active: payload.is_active !== false,
  };

  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from('homepage_banners')
        .upsert(record, { onConflict: 'slot' })
        .select()
        .single();
      if (error) throw error;
      return data;
    }
  }

  const existing = readLocal(LOCAL_BANNERS_KEY, SEED_BANNERS);
  const idx = existing.findIndex((b) => b.slot === record.slot || b.id === record.id);
  if (idx >= 0) existing[idx] = record;
  else existing.push(record);
  writeLocal(LOCAL_BANNERS_KEY, existing);
  return record;
}

export async function deleteBanner(bannerId) {
  invalidateCatalogCache();
  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from('homepage_banners').delete().eq('id', bannerId);
      if (error) throw error;
      return;
    }
  }
  const existing = readLocal(LOCAL_BANNERS_KEY, SEED_BANNERS);
  writeLocal(LOCAL_BANNERS_KEY, existing.filter((b) => b.id !== bannerId));
}

export async function syncSeedCatalogToBackend() {
  invalidateCatalogCache();
  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseClient();
    if (supabase) {
      // Remove legacy demo SKUs/categories cleanly so the steel showroom catalog replaces them
      const { error: delProdErr } = await supabase.from('products').delete().like('sku', 'MF-%');
      if (delProdErr) throw delProdErr;

      const { error: delCatErr } = await supabase
        .from('categories')
        .delete()
        .in('slug', ['seating', 'bedroom', 'storage', 'study', 'lighting', 'steel-almirahs', 'steel-beds', 'dining-tables', 'office-study', 'racks-utility']);
      if (delCatErr) throw delCatErr;

      const catRows = SEED_CATEGORIES.map(({ id, ...rest }) => rest);
      const { data: savedCats, error: catErr } = await supabase
        .from('categories')
        .upsert(catRows, { onConflict: 'slug' })
        .select();
      if (catErr) throw catErr;

      const catIdBySlug = new Map((savedCats || []).map((c) => [c.slug, c.id]));

      const bannerRows = SEED_BANNERS.map(({ id, ...rest }) => rest);
      const { error: banErr } = await supabase
        .from('homepage_banners')
        .upsert(bannerRows, { onConflict: 'slot' });
      if (banErr) throw banErr;

      const prodRows = SEED_PRODUCTS.map(({ id, category_name, ...rest }) => ({
        ...rest,
        category_id: catIdBySlug.get(rest.category_slug) || null,
      }));
      const { error: prodErr } = await supabase
        .from('products')
        .upsert(prodRows, { onConflict: 'slug' });
      if (prodErr) throw prodErr;

      return;
    }
  }

  writeLocal(LOCAL_CATEGORIES_KEY, structuredClone(SEED_CATEGORIES));
  writeLocal(LOCAL_BANNERS_KEY, structuredClone(SEED_BANNERS));
  writeLocal(LOCAL_PRODUCTS_KEY, structuredClone(SEED_PRODUCTS));
}
