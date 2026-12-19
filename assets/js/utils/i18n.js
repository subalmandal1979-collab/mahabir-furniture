/* ==========================================================================
   Mahabir Furniture — Bilingual Support (English / বাংলা)
   ========================================================================== */

const LANG_STORAGE_KEY = 'mahabir_lang_v1';

const DICT = {
  en: {
    nav_shop_all: 'Catalog',
    nav_almirah: 'Almirah',
    nav_beds: 'Beds',
    nav_mandir: 'Mandir',
    nav_sofa: 'Sofas',
    nav_categories: 'Categories',
    nav_about: 'About Us',
    nav_showroom: 'Showroom',
    nav_home: 'Home',
    nav_search: 'Search',
    nav_wishlist: 'Wishlist',
    nav_cart: 'Shopping Cart',
    nav_admin: 'Admin Portal',
    nav_menu: 'Menu',
    nav_close: 'Close',
    nav_explore: 'Explore',
    search_placeholder: 'Search almirah, steel/iron bed, wardrobe, mandir, alna, sofa, mattress...',

    hero_eyebrow: 'Baguihati Showroom · 0% Interest EMI',
    hero_title: 'Built for Generations. Priced for Every Home.',
    hero_subtitle: 'Heavy-gauge CRCA steel almirahs, steel & box beds, sofas, mandirs & dining sets — crafted for Kolkata homes.',
    hero_explore: 'Shop All Furniture',
    visit_showroom: 'Visit Showroom',
    get_directions: 'Get Directions',
    get_directions_maps: 'Get Directions on Google Maps',
    browse_catalog: 'Browse Catalog',
    whatsapp_msg: 'Message on WhatsApp',
    map_eyebrow: 'Showroom Location',
    map_title: 'Find Mahabir Furniture on Google Maps',
    open_google_maps: 'Open in Google Maps',
    store_location: 'Store Location',
    direct_contact: 'Direct Contact',
    col_almirah_title: 'Almirah, Wardrobe & Chester',
    col_beds_title: 'Steel, Iron, Box Beds & Mattresses',
    col_living_title: 'Mandir, Sofa, Dining & Daily Utility',
    view_all: 'View all',

    sec_collections_eyebrow: 'Showroom Showcase',
    sec_collections_title: 'Curated Furniture Categories',
    sec_collections_cta: 'Explore All Pieces',
    sec_categories_eyebrow: 'Browse by Department',
    sec_categories_title: 'Every Corner of Your Home',
    sec_bestsellers_eyebrow: 'Most Popular',
    sec_bestsellers_title: 'Customer Favorites at Baguihati',
    sec_bestsellers_cta: 'View Full Catalog',
    sec_rooms_eyebrow: 'Shop by Room',
    sec_rooms_title: 'Furnish Every Room with Heavy-Gauge Steel',
    sec_testimonials_eyebrow: 'Patrons & Families',
    sec_testimonials_title: 'Trusted Across Baguihati & Kolkata',
    discover_heritage: 'Discover Our Craftsmanship',

    card_popular: 'Popular',
    card_add_selection: 'Add to Selection',
    card_reserved: 'Reserved',
    stock_in_stock: 'In Showroom',
    stock_low_stock: 'Limited Pieces',
    stock_made_to_order: 'Made to Order',
    stock_out_of_stock: 'Currently Reserved',
    stock_available: 'Available',

    footer_collections: 'Collections',
    footer_services: 'Showroom & Services',
    footer_craft: 'Our Craftsmanship',
    footer_visit: 'Visit Baguihati Showroom',
    footer_wishlist: 'Saved Wishlist',
    footer_cart: 'Selection & Quotation',
    footer_admin: 'Admin Dashboard',
    footer_rights: 'All rights reserved.',
    footer_developed_by: 'Developed by',

    cart_empty_title: 'Your Selection Is Empty',
    cart_empty_desc: 'Browse steel almirahs, beds, wardrobes, sofas, dining sets, and home essentials to build your quotation.',
    cart_explore: 'Explore Shop All',
    cart_summary_title: 'Quotation Summary',
    cart_items_label: 'Selected Pieces',
    cart_est_subtotal: 'Estimated Subtotal',
    cart_est_total: 'Estimated Total',
    cart_note: 'Final colour/finish, custom dimensions, and Baguihati delivery timing will be confirmed by Mahabir Furniture.',
    cart_req_quote: 'Request Showroom Quotation',
    cart_send_wa: 'Send via WhatsApp',
    cart_print_pdf: 'Print / Save Branded PDF Estimate',
    cart_remove: 'Remove',
    cart_finish: 'Finish',

    wish_empty_title: 'Your Wishlist Is Empty',
    wish_empty_desc: 'Save almirahs, beds, wardrobes, or sofas while exploring our showroom catalog.',
    wish_explore: 'Explore Collection',
    wish_move_cart: 'Move to Cart',

    pdp_add_cart: 'Add to Selection',
    pdp_save_wish: 'Save to Wishlist',
    pdp_saved_wish: 'Saved in Wishlist',
    pdp_req_quote: 'Request Price / Custom Quote',
    pdp_ask_wa: 'Ask on WhatsApp',
    pdp_dimensions: 'Dimensions',
    pdp_materials: 'Materials',
    pdp_availability: 'Availability',
    pdp_room: 'Room',

    shop_search_placeholder: 'Search almirah, bed, wardrobe, mandir...',
    shop_clear_filters: 'Reset Filters',
    shop_showing: 'Showing',
    shop_pieces: 'pieces',
    shop_no_match: 'No matching pieces found',
    shop_no_match_desc: 'Try clearing some filters or searching with a different furniture keyword.',

    contact_banner_title: 'Visit Our Baguihati Showroom',
    contact_form_eyebrow: 'Showroom Visit & Enquiry',
    contact_form_title: 'Book Visit or Request Quote',
    contact_type: 'Enquiry Type',
    contact_name: 'Full Name *',
    contact_phone: 'Phone / WhatsApp *',
    contact_email: 'Email Address (Optional)',
    contact_date: 'Preferred Showroom Date (Optional)',
    contact_notes: 'Project Notes or Pieces of Interest *',
    contact_submit: 'Confirm Request',
    contact_hours: 'Visiting Hours',
    contact_desk: 'Direct Desk',
  },
  bn: {
    nav_shop_all: 'সব পণ্য',
    nav_almirah: 'আলমারি',
    nav_beds: 'খাট / বেড',
    nav_mandir: 'মন্দির',
    nav_sofa: 'সোফা',
    nav_categories: 'ক্যাটাগরি',
    nav_about: 'আমাদের কথা',
    nav_showroom: 'শোরুম',
    nav_home: 'হোম',
    nav_search: 'খুঁজুন',
    nav_wishlist: 'পছন্দ',
    nav_cart: 'কার্ট',
    nav_admin: 'অ্যাডমিন পোর্টাল',
    nav_menu: 'মেনু',
    nav_close: 'বন্ধ করুন',
    nav_explore: 'দেখুন',
    search_placeholder: 'আলমারি, স্টিল/লোহার খাট, ওয়ার্ড্রোব, মন্দির, আলনা, সোফা খুঁজুন...',

    hero_eyebrow: 'বাগুইহাটি শোরুম · ০% সুদে EMI সুবিধা',
    hero_title: 'আপনার সাধ্য, আমাদের দায়িত্ব — স্টিল ও হোম ফার্নিচার হোক সবার নাগালে।',
    hero_subtitle: 'মজবুত স্টিল আলমারি, খাট, বক্স বেড, সোফা, মন্দির ও ডাইনিং সেট — সহজ ডাউন পেমেন্ট ও ০% EMI সুবিধায়।',
    hero_explore: 'সব ফার্নিচার দেখুন',
    visit_showroom: 'শোরুমে আসুন',
    get_directions: 'রাস্তা দেখুন (Maps)',
    get_directions_maps: 'Google Maps-এ রাস্তা দেখুন',
    browse_catalog: 'সব ফার্নিচার দেখুন',
    whatsapp_msg: 'WhatsApp-এ মেসেজ করুন',
    map_eyebrow: 'শোরুমের লোকেশন',
    map_title: 'Google Maps-এ মহাবীর ফার্নিচার খুঁজুন',
    open_google_maps: 'Google Maps-এ খুলুন',
    store_location: 'শোরুমের ঠিকানা',
    direct_contact: 'সরাসরি যোগাযোগ',
    col_almirah_title: 'আলমারি, ওয়ার্ড্রোব ও চেস্টার',
    col_beds_title: 'স্টিল, লোহা, বক্স খাট ও ম্যাট্রেস',
    col_living_title: 'মন্দির, সোফা, ডাইনিং ও আলনা',
    view_all: 'সব দেখুন',

    sec_collections_eyebrow: 'শোরুম শোকেস',
    sec_collections_title: 'সেরা ফার্নিচার কালেকশন',
    sec_collections_cta: 'সব পণ্য দেখুন',
    sec_categories_eyebrow: 'ক্যাটাগরি অনুযায়ী দেখুন',
    sec_categories_title: 'আপনার ঘরের প্রতিটি প্রয়োজনে',
    sec_bestsellers_eyebrow: 'সবচেয়ে জনপ্রিয়',
    sec_bestsellers_title: 'বাগুইহাটি শোরুমে সেরা বিক্রি',
    sec_bestsellers_cta: 'সম্পূর্ণ ক্যাটালগ দেখুন',
    sec_rooms_eyebrow: 'ঘর অনুযায়ী বাছুন',
    sec_rooms_title: 'হেভি-গেজ স্টিলে সাজান প্রতিটি ঘর',
    sec_testimonials_eyebrow: 'ক্রেতাদের মতামত',
    sec_testimonials_title: 'বাগুইহাটি ও কলকাতায় বিশ্বস্ত নাম',
    discover_heritage: 'আমাদের গুণমান জানুন',

    card_popular: 'জনপ্রিয়',
    card_add_selection: 'কার্টে যোগ করুন',
    card_reserved: 'স্টক শেষ',
    stock_in_stock: 'শোরুমে আছে',
    stock_low_stock: 'অল্প স্টক বাকি',
    stock_made_to_order: 'অর্ডারে তৈরি হয়',
    stock_out_of_stock: 'বর্তমানে রিজার্ভড',
    stock_available: 'পাওয়া যাচ্ছে',

    footer_collections: 'কালেকশন',
    footer_services: 'শোরুম ও পরিষেবা',
    footer_craft: 'আমাদের গুণমান',
    footer_visit: 'বাগুইহাটি শোরুম ভিজিট',
    footer_wishlist: 'পছন্দের তালিকা',
    footer_cart: 'কার্ট ও কোটেশন',
    footer_admin: 'অ্যাডমিন ড্যাশবোর্ড',
    footer_rights: 'সর্বস্বত্ব সংরক্ষিত।',
    footer_developed_by: 'ডেভেলপড বাই',

    cart_empty_title: 'আপনার কার্ট এখন খালি',
    cart_empty_desc: 'কোটেশন তৈরি করতে স্টিল আলমারি, খাট, ওয়ার্ড্রোব, সোফা বা ডাইনিং সেট যোগ করুন।',
    cart_explore: 'সব ফার্নিচার দেখুন',
    cart_summary_title: 'কোটেশন হিসাব',
    cart_items_label: 'নির্বাচিত পণ্য',
    cart_est_subtotal: 'আনুমানিক মোট',
    cart_est_total: 'মোট আনুমানিক মূল্য',
    cart_note: 'ফাইনাল কালার, কাস্টম সাইজ এবং বাগুইহাটি ডেলিভারির সময় মহাবীর ফার্নিচার থেকে নিশ্চিত করা হবে।',
    cart_req_quote: 'কোটেশন রিকোয়েস্ট পাঠান',
    cart_send_wa: 'WhatsApp-এ পাঠান',
    cart_print_pdf: 'ব্র্যান্ডেড PDF / প্রিন্ট কোটেশন',
    cart_remove: 'বাদ দিন',
    cart_finish: 'কালার/ফিনিশ',

    wish_empty_title: 'পছন্দের তালিকা খালি',
    wish_empty_desc: 'পছন্দের আলমারি, খাট, সোফা বা ওয়ার্ড্রোব এখানে সেভ করে রাখুন।',
    wish_explore: 'কালেকশন দেখুন',
    wish_move_cart: 'কার্টে নিন',

    pdp_add_cart: 'কার্টে যোগ করুন',
    pdp_save_wish: 'পছন্দে সেভ করুন',
    pdp_saved_wish: 'পছন্দে সেভ করা আছে',
    pdp_req_quote: 'দাম / কাস্টম কোটেশন চান',
    pdp_ask_wa: 'WhatsApp-এ জিজ্ঞাসা করুন',
    pdp_dimensions: 'সাইজ / মাপ',
    pdp_materials: 'উপাদান',
    pdp_availability: 'স্টক অবস্থা',
    pdp_room: 'ঘরের ধরন',

    shop_search_placeholder: 'আলমারি, খাট, ওয়ার্ড্রোব, মন্দির খুঁজুন...',
    shop_clear_filters: 'ফিল্টার রিসেট',
    shop_showing: 'দেখানো হচ্ছে',
    shop_pieces: 'টি পণ্য',
    shop_no_match: 'কোনো পণ্য পাওয়া যায়নি',
    shop_no_match_desc: 'অন্য নাম লিখে সার্চ করুন অথবা ফিল্টার রিসেট করুন।',

    contact_banner_title: 'আমাদের বাগুইহাটি শোরুমে আসুন',
    contact_form_eyebrow: 'শোরুম ভিজিট ও ইনকোয়ারি',
    contact_form_title: 'ভিজিট বুক করুন বা কোটেশন চান',
    contact_type: 'ইনকোয়ারির ধরন',
    contact_name: 'পুরো নাম *',
    contact_phone: 'ফোন / WhatsApp *',
    contact_email: 'ইমেইল (ঐচ্ছিক)',
    contact_date: 'শোরুমে আসার তারিখ (ঐচ্ছিক)',
    contact_notes: 'কোন ফার্নিচার বা মাপ প্রয়োজন তা লিখুন *',
    contact_submit: 'রিকোয়েস্ট পাঠান',
    contact_hours: 'খোলার সময়',
    contact_desk: 'সরাসরি যোগাযোগ',
  },
};

export function getLang() {
  try {
    const val = localStorage.getItem(LANG_STORAGE_KEY);
    return val === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

export function t(key, fallback = '') {
  const lang = getLang();
  return DICT[lang]?.[key] || DICT.en[key] || fallback || key;
}

export function applyDomTranslations(root = document) {
  const lang = getLang();
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang;
  }
  root?.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) {
      const val = t(key, el.textContent);
      if (val) el.textContent = val;
    }
  });
  root?.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) {
      const val = t(key, el.getAttribute('placeholder') || '');
      if (val) el.setAttribute('placeholder', val);
    }
  });
}

export function setLang(lang) {
  const next = lang === 'bn' ? 'bn' : 'en';
  try {
    localStorage.setItem(LANG_STORAGE_KEY, next);
  } catch {
    // ignore storage restriction
  }
  applyDomTranslations();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('mahabir:langchange', { detail: next }));
  }
  return next;
}

export function toggleLang() {
  return setLang(getLang() === 'bn' ? 'en' : 'bn');
}

export function onLangChange(handler) {
  if (typeof window === 'undefined') return () => {};
  const listener = (e) => handler(e.detail || getLang());
  window.addEventListener('mahabir:langchange', listener);
  return () => window.removeEventListener('mahabir:langchange', listener);
}
