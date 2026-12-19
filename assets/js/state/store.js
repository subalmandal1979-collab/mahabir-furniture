/* ==========================================================================
   Mahabir Furniture — Persistent Cart & Wishlist Store
   ========================================================================== */

const CART_KEY = 'mahabir_cart_v1';
const WISHLIST_KEY = 'mahabir_wishlist_v1';
const RECENT_KEY = 'mahabir_recent_v1';
const DEFAULT_IMG = 'assets/images/prod-steel-almirah.jpg';

const listeners = new Set();

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('Unable to persist store state:', err);
  }
  notify();
}

function notify() {
  const snapshot = getStoreState();
  listeners.forEach((fn) => {
    try {
      fn(snapshot);
    } catch (err) {
      console.error('Store listener error:', err);
    }
  });
}

export function subscribeStore(fn) {
  listeners.add(fn);
  fn(getStoreState());
  return () => listeners.delete(fn);
}

export function getCart() {
  return readJson(CART_KEY, []);
}

export function getWishlist() {
  return readJson(WISHLIST_KEY, []);
}

export function getStoreState() {
  const cart = getCart();
  const wishlist = getWishlist();
  const cartCount = cart.reduce((sum, item) => sum + Number(item.quantity || 1), 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0);
  return {
    cart,
    wishlist,
    cartCount,
    wishlistCount: wishlist.length,
    cartSubtotal,
  };
}

export function addToCart(product, variantName = '', quantity = 1) {
  const cart = getCart();
  const chosenVariant = variantName || product.variants?.[0]?.name || 'Standard Finish';
  const existing = cart.find(
    (item) => item.id === product.id && item.variant === chosenVariant
  );

  if (existing) {
    existing.quantity = Math.min(99, Number(existing.quantity) + Number(quantity));
  } else {
    cart.push({
      id: product.id,
      slug: product.slug,
      sku: product.sku || '',
      name: product.name,
      price: Number(product.price),
      image: product.images?.[0] || DEFAULT_IMG,
      variant: chosenVariant,
      dimensions: product.dimensions || '',
      quantity: Math.max(1, Number(quantity)),
    });
  }
  writeJson(CART_KEY, cart);
}

export function updateCartQuantity(productId, variant, quantity) {
  const cart = getCart();
  const nextQty = Number(quantity);
  const updated = nextQty <= 0
    ? cart.filter((item) => !(item.id === productId && item.variant === variant))
    : cart.map((item) =>
        item.id === productId && item.variant === variant
          ? { ...item, quantity: Math.min(99, nextQty) }
          : item
      );
  writeJson(CART_KEY, updated);
}

export function removeFromCart(productId, variant) {
  const updated = getCart().filter(
    (item) => !(item.id === productId && item.variant === variant)
  );
  writeJson(CART_KEY, updated);
}

export function clearCart() {
  writeJson(CART_KEY, []);
}

export function isInWishlist(productId) {
  return getWishlist().some((item) => item.id === productId);
}

export function toggleWishlist(product) {
  const list = getWishlist();
  const exists = list.some((item) => item.id === product.id);
  const updated = exists
    ? list.filter((item) => item.id !== product.id)
    : [
        {
          id: product.id,
          slug: product.slug,
          name: product.name,
          price: Number(product.price),
          category_name: product.category_name || product.category_slug || '',
          stock_status: product.stock_status || 'in_stock',
          dimensions: product.dimensions || '',
          image: product.images?.[0] || DEFAULT_IMG,
          variants: product.variants || [],
        },
        ...list,
      ];
  writeJson(WISHLIST_KEY, updated);
  return !exists;
}

export function removeFromWishlist(productId) {
  const updated = getWishlist().filter((item) => item.id !== productId);
  writeJson(WISHLIST_KEY, updated);
}

export function getRecentlyViewed() {
  return readJson(RECENT_KEY, []);
}

export function addRecentlyViewed(product) {
  if (!product?.id) return;
  const current = getRecentlyViewed().filter((item) => item.id !== product.id);
  const next = [
    {
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: Number(product.price || 0),
      category_name: product.category_name || product.category_slug || '',
      stock_status: product.stock_status || 'in_stock',
      variants: product.variants || [],
      images: Array.isArray(product.images) && product.images.length ? product.images : [DEFAULT_IMG],
    },
    ...current,
  ].slice(0, 4);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}
