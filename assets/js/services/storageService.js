/* ==========================================================================
   Mahabir Furniture — Storage Service (Supabase Storage + Local Validation)
   ========================================================================== */

import { CONFIG } from '../config.js';
import { getSupabaseClient, isSupabaseConfigured } from '../supabaseClient.js';

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};
const ALLOWED_TYPES = Object.keys(MIME_TO_EXT);
const ALLOWED_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp']);

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error(`Unable to read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export async function uploadProductImages(files) {
  const fileList = Array.from(files || []);
  const uploadedUrls = [];

  for (const file of fileList) {
    const rawExt = file.name.includes('.') ? file.name.split('.').pop()?.toLowerCase() : '';
    if (!ALLOWED_TYPES.includes(file.type) || (rawExt && !ALLOWED_EXTS.has(rawExt))) {
      throw new Error(`${file.name}: Only JPEG, PNG, and WebP images are permitted.`);
    }
    if (file.size > MAX_BYTES) {
      throw new Error(`${file.name}: Image exceeds 5 MB limit.`);
    }

    if (isSupabaseConfigured()) {
      const supabase = await getSupabaseClient();
      if (supabase) {
        const ext = MIME_TO_EXT[file.type] || 'jpg';
        const path = `products/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from(CONFIG.storageBucket)
          .upload(path, file, { cacheControl: '3600', upsert: false });
        if (uploadError) throw uploadError;

        const { data } = supabase.storage
          .from(CONFIG.storageBucket)
          .getPublicUrl(path);
        uploadedUrls.push(data.publicUrl);
        continue;
      }
    }

    const dataUrl = await readFileAsDataUrl(file);
    uploadedUrls.push(dataUrl);
  }

  return uploadedUrls;
}
