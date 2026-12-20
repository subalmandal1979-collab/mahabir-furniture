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
  brandTagline: 'All Types of Steel Furniture Supplier',
  logoUrl: 'assets/images/logo-mahabir.jpg',
  proprietorName: 'Bapi Dey',
  emiOffer: '0% Interest & Down Payment with EMI Facility on Purchase',
  // Set these via window.__MAHABIR_CONFIG__ or connect via Admin Settings
  supabaseUrl: runtimeConfig.supabaseUrl || storedConfig.supabaseUrl || 'https://qaosuiyuaepgrzviraqf.supabase.co',
  supabaseAnonKey: runtimeConfig.supabaseAnonKey || storedConfig.supabaseAnonKey || 'sb_publishable_A9Zo1UWIOGa6e12nYMIRog_zhHSQDG7',
  storageBucket: 'product-images',
  whatsappNumber: runtimeConfig.whatsappNumber || '919836420320',
  showroomEmail: '',
  showroomPhone: '9836420320',
  showroomSecondaryPhone: '8272901737',
  showroomEmergencyPhone: '9836715320',
  showroomAddress: "Baguihati, Jagatpur Roy's Market, Kol - 59",
  googleMapsUrl: 'https://maps.app.goo.gl/2VNaWuBj8tJ5LJQ98?g_st=aw',
  googleMapsEmbedUrl: 'https://www.google.com/maps?q=Mahabir+Furniture,+Jagatpur+Main+Rd,+Hatiara,+Kestopur,+Kolkata,+West+Bengal+700159&output=embed',
  currencyCode: 'INR',
  currencyLocale: 'en-IN',
};

export function getLiveShowroomConfig() {
  try {
    const raw = JSON.parse(localStorage.getItem('mahabir_site_settings_v5') || '{}');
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

export function buildSmsUrl(message) {
  const live = getLiveShowroomConfig();
  const digits = String(live.showroomPhone || live.whatsappNumber || CONFIG.showroomPhone).replace(/\D/g, '');
  const e164 = digits.length === 10 ? `91${digits}` : digits;
  return `sms:+${e164}?body=${encodeURIComponent(message)}`;
}
