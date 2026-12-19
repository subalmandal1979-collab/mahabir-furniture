/* ==========================================================================
   Mahabir Furniture — Supabase ESM Client & Graceful Mode Detection
   ========================================================================== */

import { CONFIG } from './config.js';

let clientPromise = null;

export function isSupabaseConfigured() {
  return Boolean(
    CONFIG.supabaseUrl &&
    CONFIG.supabaseAnonKey &&
    CONFIG.supabaseUrl.startsWith('https://') &&
    !CONFIG.supabaseUrl.includes('your-project-ref')
  );
}

export async function getSupabaseClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }

  if (!clientPromise) {
    clientPromise = import('https://esm.sh/@supabase/supabase-js@2')
      .then(({ createClient }) => createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      }))
      .catch((error) => {
        console.warn('Unable to initialize Supabase SDK:', error);
        return null;
      });
  }

  return clientPromise;
}

export function saveRuntimeSupabaseConfig(url, anonKey) {
  localStorage.setItem('mahabir_supabase_config', JSON.stringify({
    supabaseUrl: url.trim(),
    supabaseAnonKey: anonKey.trim(),
  }));
  clientPromise = null;
}

export function clearRuntimeSupabaseConfig() {
  localStorage.removeItem('mahabir_supabase_config');
  clientPromise = null;
}
