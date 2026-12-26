/* ==========================================================================
   Mahabir Furniture — Site Settings & Editorial Content Service
   Manages Showroom/Brand info, Craftsmanship Story, About Page, Rooms & Testimonials
   across Supabase (site_settings table) and Local Showcase Mode (localStorage).
   ========================================================================== */

import { CONFIG } from '../config.js';
import { ROOMS_DATA, TESTIMONIALS } from '../data/seedData.js';
import { getSupabaseClient, isSupabaseConfigured } from '../supabaseClient.js';

export const LOCAL_SITE_SETTINGS_KEY = 'mahabir_site_settings_v5';

export const DEFAULT_SITE_SETTINGS = {
  showroom: {
    brandName: CONFIG.brandName,
    brandHeaderTitle: 'Mahabir',
    brandHeaderSub: 'Steel Furniture Supplier',
    brandTagline: CONFIG.brandTagline,
    logoUrl: CONFIG.logoUrl,
    proprietorName: CONFIG.proprietorName,
    emiOffer: CONFIG.emiOffer,
    footerDescription:
      "All Types of Steel Furniture Supplier. 0% Interest & Down Payment with EMI Facility on Purchase. Showroom: Baguihati, Jagatpur Roy's Market, Kol - 59.",
    showroomQuarter: 'Baguihati Showroom',
    showroomHeadline: 'Visit Our Baguihati Showroom',
    showroomLead:
      'All types of steel furniture available with 0% Interest & Down Payment with EMI Facility on Purchase. Visit our Baguihati showroom or speak with Bapi Dey.',
    showroomAddress: CONFIG.showroomAddress,
    showroomShortAddress: "Baguihati, Jagatpur Roy's Market",
    showroomHours: 'Monday – Sunday\n10:00 AM – 9:00 PM',
    showroomHoursNote: '0% Interest & Down Payment EMI Available',
    showroomPhone: CONFIG.showroomPhone,
    showroomSecondaryPhone: CONFIG.showroomSecondaryPhone,
    showroomEmergencyPhone: CONFIG.showroomEmergencyPhone,
    showroomEmail: CONFIG.showroomEmail,
    whatsappNumber: CONFIG.whatsappNumber,
    googleMapsUrl: CONFIG.googleMapsUrl,
    googleMapsEmbedUrl: CONFIG.googleMapsEmbedUrl,
    showroomImageUrl: 'assets/images/prod-steel-almirah.jpg',
    contactHeroImageUrl: 'assets/images/hero-steel-showroom.jpg',
  },
  craft_story: {
    eyebrow: 'Why Mahabir Steel',
    title: 'Heavy-Gauge CRCA Steel. Zero Termite Risk.',
    lead:
      'Every Mahabir almirah, box bed, office desk, and utility cabinet is built from thick CRCA steel sheet with multi-stage anti-rust powder coating—engineered for decades of daily Indian home and office use.',
    image_url: 'assets/images/prod-steel-almirah.jpg',
    pillars: [
      {
        num: '01',
        title: '18 & 20-Gauge Heavy Steel Sheet',
        text: 'Rigid welded framing and heavy-duty sheet thickness that prevents bending, warping, and termite damage.',
      },
      {
        num: '02',
        title: 'Oven-Baked Anti-Rust Powder Coating',
        text: 'Scratch-resistant ivory, teak-finish, maroon, and charcoal coatings built for humid Kolkata weather.',
      },
      {
        num: '03',
        title: '0% Interest & Down Payment EMI',
        text: 'Easy zero-interest EMI facility on purchase across almirahs, steel beds, sofa-cum-beds, and dining sets.',
      },
    ],
  },
  about_page: {
    bannerEyebrow: 'All Types of Steel Furniture Supplier',
    bannerTitle: 'Strength in Every Sheet. Value for Every Family.',
    bannerLead:
      "Serving Kolkata homes and offices from Baguihati, Jagatpur Roy's Market with heavy-duty steel almirahs, beds, sofas, dining sets, and 0% EMI.",
    bannerImageUrl: 'assets/images/hero-steel-showroom.jpg',
    storyEyebrow: 'Baguihati Showroom · Bapi Dey',
    storyTitle: 'Built to Last Generations Without Termites or Rust.',
    storyParagraph1:
      'At Mahabir Furniture, we specialise in all types of home and commercial steel furniture—from 2-door and 3-door mirror almirahs with secret lockers to hydraulic steel box beds, sofa-cum-beds, and lockable office tables.',
    storyParagraph2:
      'Every piece is inspected for gauge strength, smooth lock action, and clean powder-coated finishing. Plus, our 0% Interest & Down Payment EMI facility makes upgrading your home furniture simple and affordable.',
    storyImageUrl: 'assets/images/prod-steel-almirah.jpg',
    provenanceEyebrow: 'Our Quality Promise',
    provenanceTitle: 'Heavy Steel, Secure Locks & Easy EMI',
    provenanceCards: [
      {
        eyebrow: '01 · Steel Gauge',
        title: 'Genuine CRCA & Mild Steel',
        text: 'Heavy-gauge steel sheets and tubular frames tested for load bearing, rigid doors, and zero termite risk.',
      },
      {
        eyebrow: '02 · Finish & Security',
        title: 'Anti-Rust Coat & Safe Lockers',
        text: 'Multi-coat powder finishes in teak wood, ivory, and metallic tones paired with 6-lever pin locks.',
      },
      {
        eyebrow: '03 · Easy Purchase',
        title: '0% Interest & Down Payment EMI',
        text: 'Flexible zero-interest EMI options and fast local delivery across Baguihati, Rajarhat, Salt Lake & Kolkata.',
      },
    ],
    ctaEyebrow: 'Visit or Enquire Today',
    ctaTitle: 'Looking for Custom Sizes or Bulk Orders?',
    ctaText:
      'We supply homes, hostels, offices, clinics, and schools across Kolkata with custom steel almirahs, desks, racks, and beds.',
  },
  rooms: structuredClone(ROOMS_DATA),
  testimonials: structuredClone(TESTIMONIALS),
  sale_offer: {
    is_active: false,
    badge: '',
    title: '',
    subtitle: '',
    offer_code: '',
    cta_label: 'Explore Offer',
    cta_href: 'shop',
    image_url: '',
    updated_at: '',
  },
};

function readLocalSettings() {
  try {
    const raw = localStorage.getItem(LOCAL_SITE_SETTINGS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeLocalSettings(settingsObj) {
  try {
    localStorage.setItem(LOCAL_SITE_SETTINGS_KEY, JSON.stringify(settingsObj));
  } catch {
    // Ignore storage quota errors in private mode
  }
}

function mergeSettings(raw = {}) {
  return {
    showroom: { ...DEFAULT_SITE_SETTINGS.showroom, ...(raw.showroom || {}) },
    craft_story: {
      ...DEFAULT_SITE_SETTINGS.craft_story,
      ...(raw.craft_story || {}),
      pillars:
        Array.isArray(raw.craft_story?.pillars) && raw.craft_story.pillars.length
          ? raw.craft_story.pillars
          : structuredClone(DEFAULT_SITE_SETTINGS.craft_story.pillars),
    },
    about_page: {
      ...DEFAULT_SITE_SETTINGS.about_page,
      ...(raw.about_page || {}),
      provenanceCards:
        Array.isArray(raw.about_page?.provenanceCards) && raw.about_page.provenanceCards.length
          ? raw.about_page.provenanceCards
          : structuredClone(DEFAULT_SITE_SETTINGS.about_page.provenanceCards),
    },
    rooms: Array.isArray(raw.rooms) ? raw.rooms : structuredClone(DEFAULT_SITE_SETTINGS.rooms),
    testimonials: Array.isArray(raw.testimonials)
      ? raw.testimonials
      : structuredClone(DEFAULT_SITE_SETTINGS.testimonials),
    sale_offer: { ...DEFAULT_SITE_SETTINGS.sale_offer, ...(raw.sale_offer || {}) },
  };
}

let settingsPromise = null;

export async function getSiteSettings() {
  if (!settingsPromise) {
    settingsPromise = (async () => {
      const local = readLocalSettings();

      if (isSupabaseConfigured()) {
        const supabase = await getSupabaseClient();
        if (supabase) {
          try {
            const { data, error } = await supabase.from('site_settings').select('key, value');
            if (!error && Array.isArray(data) && data.length) {
              const remoteMap = {};
              data.forEach((row) => {
                remoteMap[row.key] = row.value;
              });
              const merged = mergeSettings({ ...local, ...remoteMap });
              writeLocalSettings(merged);
              return merged;
            }
          } catch (err) {
            console.warn('site_settings fallback to local defaults:', err);
          }
        }
      }

      return mergeSettings(local);
    })().catch((err) => {
      settingsPromise = null;
      throw err;
    });
  }
  return settingsPromise;
}

export async function saveSiteSetting(key, value) {
  settingsPromise = null;
  const current = mergeSettings(readLocalSettings());
  current[key] = value;

  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseClient();
    if (supabase) {
      const { error } = await supabase
        .from('site_settings')
        .upsert({ key, value }, { onConflict: 'key' });
      if (error) {
        throw new Error(
          error.message?.includes('site_settings')
            ? 'Supabase table "site_settings" is missing. Please run the updated supabase/schema.sql and supabase/rls.sql in your Supabase SQL Editor.'
            : error.message
        );
      }
    }
  }

  writeLocalSettings(current);
  return current;
}

export async function resetSiteSettings() {
  settingsPromise = null;
  const defaults = structuredClone(DEFAULT_SITE_SETTINGS);
  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseClient();
    if (supabase) {
      const rows = Object.entries(defaults).map(([key, value]) => ({ key, value }));
      const { error } = await supabase.from('site_settings').upsert(rows, { onConflict: 'key' });
      if (error) throw error;
    }
  }
  writeLocalSettings(defaults);
  return defaults;
}
