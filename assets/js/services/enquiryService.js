/* ==========================================================================
   Mahabir Furniture — Customer Enquiries & Quotation Service
   ========================================================================== */

import { getSupabaseClient, isSupabaseConfigured } from '../supabaseClient.js';

const LOCAL_ENQUIRIES_KEY = 'mahabir_local_enquiries_v2';

const SEED_ENQUIRIES = [
  {
    id: 'enq-sample-1',
    enquiry_type: 'product_quote',
    customer_name: 'Subrata Ghosh',
    customer_email: 'subrata.ghosh@example.com',
    customer_phone: '+91 98301 44510',
    product_name: 'Maharaja 3-Door Mirror Steel Almirah',
    selected_variant: 'Ivory & Teak Gloss',
    message: 'Interested in 0% EMI option and delivery to Baguihati.',
    status: 'new',
    created_at: '2026-12-17T10:20:00Z',
  },
  {
    id: 'enq-sample-2',
    enquiry_type: 'showroom_visit',
    customer_name: 'Dr. Anirban Chatterjee',
    customer_email: 'anirban.clinic@example.com',
    customer_phone: '+91 98311 78201',
    preferred_date: '2026-12-22',
    message: 'Looking for 4 steel office tables and 2 file cabinets for Salt Lake clinic.',
    status: 'quoted',
    created_at: '2026-12-15T14:45:00Z',
  },
];

function readLocalEnquiries() {
  try {
    const raw = localStorage.getItem(LOCAL_ENQUIRIES_KEY);
    return raw ? JSON.parse(raw) : structuredClone(SEED_ENQUIRIES);
  } catch {
    return structuredClone(SEED_ENQUIRIES);
  }
}

export async function submitEnquiry(payload) {
  const emailVal = String(payload.customer_email || '').trim();
  const phoneVal = String(payload.customer_phone || '').trim();
  const record = {
    enquiry_type: payload.enquiry_type || 'general',
    customer_name: String(payload.customer_name || '').trim(),
    customer_email: emailVal || null,
    customer_phone: phoneVal || null,
    product_id: payload.product_id && /^[0-9a-f-]{36}$/i.test(payload.product_id) ? payload.product_id : null,
    product_name: payload.product_name || null,
    selected_variant: payload.selected_variant || null,
    preferred_date: payload.preferred_date || null,
    cart_snapshot: payload.cart_snapshot || null,
    message: String(payload.message || '').trim() || null,
  };

  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from('enquiries').insert(record);
      if (error) throw error;
      return { ...record, status: 'new', created_at: new Date().toISOString() };
    }
  }

  const local = readLocalEnquiries();
  const saved = {
    id: crypto.randomUUID(),
    ...record,
    status: 'new',
    created_at: new Date().toISOString(),
  };
  local.unshift(saved);
  localStorage.setItem(LOCAL_ENQUIRIES_KEY, JSON.stringify(local));
  return saved;
}

export function buildEnquiryNotificationText(enq = {}) {
  const lines = ['Mahabir Furniture — New Enquiry'];
  if (enq.customer_name) lines.push(`Name: ${enq.customer_name}`);
  if (enq.customer_phone) lines.push(`Phone: ${enq.customer_phone}`);
  if (enq.product_name) {
    lines.push(`Product: ${enq.product_name}${enq.selected_variant ? ` (${enq.selected_variant})` : ''}`);
  }
  if (Array.isArray(enq.cart_snapshot) && enq.cart_snapshot.length) {
    const items = enq.cart_snapshot.map((i) => `${i.name} x${i.quantity || 1}`).join(', ');
    lines.push(`Items: ${items}`);
  }
  if (enq.preferred_date) lines.push(`Visit Date: ${enq.preferred_date}`);
  if (enq.message) lines.push(`Note: ${enq.message}`);
  return lines.join('\n');
}

export async function getEnquiries() {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from('enquiries')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    }
  }
  return readLocalEnquiries();
}

export async function updateEnquiryStatus(id, status) {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseClient();
    if (supabase) {
      const { error } = await supabase
        .from('enquiries')
        .update({ status })
        .eq('id', id);
      if (error) throw error;
      return;
    }
  }
  const local = readLocalEnquiries().map((e) => (e.id === id ? { ...e, status } : e));
  localStorage.setItem(LOCAL_ENQUIRIES_KEY, JSON.stringify(local));
}

export async function deleteEnquiry(id) {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from('enquiries').delete().eq('id', id);
      if (error) throw error;
      return;
    }
  }
  const local = readLocalEnquiries().filter((e) => e.id !== id);
  localStorage.setItem(LOCAL_ENQUIRIES_KEY, JSON.stringify(local));
}
