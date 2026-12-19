/* ==========================================================================
   Mahabir Furniture — Site Settings & Editorial Content Service
   Manages Showroom/Brand info, Craftsmanship Story, About Page, Rooms & Testimonials
   across Supabase (site_settings table) and Local Showcase Mode (localStorage).
   ========================================================================== */

import { CONFIG } from '../config.js';
import { ROOMS_DATA, TESTIMONIALS } from '../data/seedData.js';
import { getSupabaseClient, isSupabaseConfigured } from '../supabaseClient.js';

export const LOCAL_SITE_SETTINGS_KEY = 'mahabir_site_settings_v1';

export const DEFAULT_SITE_SETTINGS = {
  showroom: {
    brandName: CONFIG.brandName,
    brandHeaderTitle: 'Mahabir',
    brandHeaderSub: 'Furniture Atelier',
    brandTagline: CONFIG.brandTagline,
    footerDescription:
      'Heirloom architectural furniture crafted from kiln-dried American walnut, Roman travertine, and unbleached Belgian linen. Designed for quiet, enduring interiors.',
    showroomQuarter: 'Kolkata Flagship',
    showroomHeadline: 'Visit the Flagship Showroom',
    showroomLead:
      'Experience our timber finishes, stone slabs, and Belgian textiles in natural daylight. Private design consultations are available daily with our senior curators.',
    showroomAddress: CONFIG.showroomAddress,
    showroomShortAddress: '14 Loudon Street, Heritage Quarter',
    showroomHours: 'Tuesday – Sunday\n10:30 AM – 7:30 PM',
    showroomHoursNote: 'Mondays by private appointment',
    showroomPhone: CONFIG.showroomPhone,
    showroomEmail: CONFIG.showroomEmail,
    whatsappNumber: CONFIG.whatsappNumber,
    showroomImageUrl: 'assets/images/cat-dining.jpg',
    contactHeroImageUrl: 'assets/images/hero-living.jpg',
  },
  craft_story: {
    eyebrow: 'The Atelier',
    title: 'Built by Hand. Seasoned for Decades.',
    lead:
      'Every Mahabir silhouette begins with single-origin solid timber, air-seasoned and kiln-dried to structural stillness before meeting traditional mortise-and-tenon joinery and hand-rubbed natural oils.',
    image_url: 'assets/images/craftsmanship-atelier.jpg',
    pillars: [
      {
        num: '01',
        title: 'Kiln-Dried American Walnut',
        text: 'Selected plank-by-plank for uninterrupted grain figure and lasting dimensional stability.',
      },
      {
        num: '02',
        title: 'Honed Italian Travertine & Brass',
        text: 'Unlacquered solid brass hardware and natural stone sealed to age gracefully with touch.',
      },
      {
        num: '03',
        title: 'Bespoke Architectural Sizing',
        text: 'Custom dimensions and COM upholstery available for interior designers and private patrons.',
      },
    ],
  },
  about_page: {
    bannerEyebrow: 'Heritage & Philosophy',
    bannerTitle: 'Crafted for Stillness. Built to Outlive Trends.',
    bannerLead:
      'Founded on the conviction that furniture should age with dignity, Mahabir pairs traditional joinery with quiet architectural proportion.',
    bannerImageUrl: 'assets/images/craftsmanship-atelier.jpg',
    storyEyebrow: 'Three Generations of Joinery',
    storyTitle: 'From Single Timber Planks to Heirloom Silhouettes.',
    storyParagraph1:
      'Every piece leaves our workshop unhurried. Rather than concealing frames behind synthetic veneers, we build exclusively with solid kiln-dried American walnut, honed Italian travertine, and natural wool and linen textiles.',
    storyParagraph2:
      'Our master cabinetmakers finish each surface with seven hand-rubbed coats of pure tung oil and beeswax, preserving the tactile grain of the wood so every table and armrest deepens in character over years of daily use.',
    storyImageUrl: 'assets/images/prod-sofa-detail.jpg',
    provenanceEyebrow: 'Material Provenance',
    provenanceTitle: 'Honest Matter, Unhurried Finish',
    provenanceCards: [
      {
        eyebrow: '01 · Timber',
        title: 'FSC-Certified Walnut',
        text: 'Kiln-dried to 8% moisture equilibrium for enduring stability across humid coastal and dry continental climates.',
      },
      {
        eyebrow: '02 · Stone',
        title: 'Honed Roman Travertine',
        text: 'Cut from quarry-selected slabs, open-pore honed and protected with breathable matte mineral sealers.',
      },
      {
        eyebrow: '03 · Textiles',
        title: 'Belgian Linen & Bouclé',
        text: 'Heavyweight unbleached weaves and vegetable-tanned saddle leathers sourced from family-owned European mills.',
      },
    ],
    ctaEyebrow: 'Architectural Trade & Private Commissions',
    ctaTitle: 'Collaborate With Our Showroom Curators',
    ctaText:
      'We work closely with residential architects, interior studios, and private collectors on bespoke dimensions, custom timber stains, and COM upholstery.',
  },
  rooms: structuredClone(ROOMS_DATA),
  testimonials: structuredClone(TESTIMONIALS),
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
  };
}

export async function getSiteSettings() {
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
}

export async function saveSiteSetting(key, value) {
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
