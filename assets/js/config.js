/* ==========================================================================
   Mahabir Furniture — Public Client Configuration
   Only public/publishable values belong here. Never place service_role keys
   or private credentials in frontend source code.
   ========================================================================== */

const runtimeConfig = typeof window !== 'undefined' && window.__MAHABIR_CONFIG__
  ? window.__MAHABIR_CONFIG__
  : {};

const storedConfig = (() => {
  try {
    return JSON.parse(localStorage.getItem('mahabir_supabase_config') || '{}');
  } catch {
    return {};
  }
})();

export const CONFIG = {
  brandName: 'Mahabir Furniture',
  brandTagline: 'Atelier & Showroom',
  // Set these via window.__MAHABIR_CONFIG__ or connect via Admin Settings
  supabaseUrl: runtimeConfig.supabaseUrl || storedConfig.supabaseUrl || 'https://qaosuiyuaepgrzviraqf.supabase.co',
  supabaseAnonKey: runtimeConfig.supabaseAnonKey || storedConfig.supabaseAnonKey || 'sb_publishable_A9Zo1UWIOGa6e12nYMIRog_zhHSQDG7',
  storageBucket: 'product-images',
  whatsappNumber: runtimeConfig.whatsappNumber || '919830012345',
  showroomEmail: 'concierge@mahabirfurniture.com',
  showroomPhone: '+91 33 4018 7290',
  showroomAddress: '14 Loudon Street, Park Street Heritage Quarter, Kolkata 700017',
  currencyCode: 'INR',
  currencyLocale: 'en-IN',
};

export function getLiveShowroomConfig() {
  try {
    const raw = JSON.parse(localStorage.getItem('mahabir_site_settings_v1') || '{}');
    return { ...CONFIG, ...(raw.showroom || {}) };
  } catch {
    return { ...CONFIG };
  }
}

export function formatPrice(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat(CONFIG.currencyLocale, {
    style: 'currency',
    currency: CONFIG.currencyCode,
    maximumFractionDigits: 0,
  }).format(num);
}

export function buildWhatsAppUrl(message) {
  const live = getLiveShowroomConfig();
  const cleanPhone = String(live.whatsappNumber || CONFIG.whatsappNumber).replace(/\D/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
