/* ==========================================================================
   Mahabir Furniture — Storage Service (1 MB Upload Cap + Auto-Edit & WebP)
   ========================================================================== */

import { CONFIG } from '../config.js';
import { getSupabaseClient, isSupabaseConfigured } from '../supabaseClient.js';

export const MAX_RAW_BYTES = 10 * 1024 * 1024; // 10 MB max input photo before optimization
export const MAX_UPLOAD_BYTES = 1 * 1024 * 1024; // 1 MB strict final upload limit
export const TARGET_OPTIMIZED_BYTES = 850 * 1024; // Target ~850 KB or smaller
export const MAX_IMAGE_DIMENSION = 1400; // Max longest edge (px)

const MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};
const ALLOWED_TYPES = Object.keys(MIME_TO_EXT);
const ALLOWED_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp']);

export const PHOTO_PRESETS = {
  studio: {
    label: 'Showroom Auto-Polish',
    filter: 'contrast(1.05) saturate(1.06) brightness(1.02)',
  },
  crisp_steel: {
    label: 'Crisp Steel & Chrome',
    filter: 'contrast(1.08) saturate(1.03) brightness(1.03)',
  },
  warm_wood: {
    label: 'Warm Showroom Glow',
    filter: 'contrast(1.04) saturate(1.09) sepia(0.05) brightness(1.02)',
  },
  original: {
    label: 'Original Colors',
    filter: 'none',
  },
};

export function formatBytes(bytes) {
  const num = Number(bytes || 0);
  if (num >= 1024 * 1024) return `${(num / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.max(1, Math.round(num / 1024))} KB`;
}

export function validateRawImageFile(file) {
  const rawExt = file.name.includes('.') ? file.name.split('.').pop()?.toLowerCase() : '';
  if (!ALLOWED_TYPES.includes(file.type) || (rawExt && !ALLOWED_EXTS.has(rawExt))) {
    throw new Error(`${file.name}: Only JPEG, PNG, and WebP images are permitted.`);
  }
  if (file.size > MAX_RAW_BYTES) {
    throw new Error(`${file.name}: Raw image exceeds 10 MB input limit.`);
  }
}

function readFileAsDataUrl(fileOrBlob, label = 'image') {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error(`Unable to read ${label}`));
    reader.readAsDataURL(fileOrBlob);
  });
}

export async function loadDrawableImage(file) {
  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(file);
    return {
      source: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      cleanup: () => bitmap.close?.(),
    };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Unable to decode ${file.name}`));
      el.src = objectUrl;
    });
    return {
      source: img,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function renderScaledSourceCanvas(source, targetWidth, targetHeight, filterCss, fillWhite = false) {
  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser canvas is unavailable for image optimization.');
  }

  if (fillWhite) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  if (filterCss && filterCss !== 'none' && 'filter' in ctx) {
    ctx.filter = filterCss;
  }
  ctx.drawImage(source, 0, 0, targetWidth, targetHeight);
  return canvas;
}

async function compressDrawableToWeb(source, srcWidth, srcHeight, fileName, { preset = 'studio', maxDimension = MAX_IMAGE_DIMENSION } = {}) {
  const chosenPreset = PHOTO_PRESETS[preset] || PHOTO_PRESETS.studio;
  const longestSide = Math.max(srcWidth, srcHeight, 1);
  const scale = longestSide > maxDimension ? maxDimension / longestSide : 1;

  const qualitySteps = [0.86, 0.78, 0.7, 0.62, 0.52];
  const dimensionPasses = [1, 0.82, 0.68];

  let bestBlob = null;
  let bestWidth = Math.max(1, Math.round(srcWidth * scale));
  let bestHeight = Math.max(1, Math.round(srcHeight * scale));
  let outputMime = 'image/webp';

  for (const dimFactor of dimensionPasses) {
    const w = Math.max(1, Math.round(srcWidth * scale * dimFactor));
    const h = Math.max(1, Math.round(srcHeight * scale * dimFactor));
    const canvas = renderScaledSourceCanvas(source, w, h, chosenPreset.filter, false);

    for (const q of qualitySteps) {
      let blob = await canvasToBlob(canvas, 'image/webp', q);
      let mime = 'image/webp';
      if (!blob) {
        const jpgCanvas = renderScaledSourceCanvas(source, w, h, chosenPreset.filter, true);
        blob = await canvasToBlob(jpgCanvas, 'image/jpeg', q);
        mime = 'image/jpeg';
      }
      if (!blob) continue;

      bestBlob = blob;
      bestWidth = w;
      bestHeight = h;
      outputMime = mime;

      if (blob.size <= TARGET_OPTIMIZED_BYTES) {
        return {
          blob,
          mimeType: outputMime,
          ext: MIME_TO_EXT[outputMime] || 'webp',
          width: bestWidth,
          height: bestHeight,
        };
      }
    }
  }

  if (!bestBlob) {
    throw new Error(`Unable to process ${fileName}.`);
  }
  if (bestBlob.size > MAX_UPLOAD_BYTES) {
    throw new Error(`${fileName}: Image still exceeds 1 MB (${formatBytes(bestBlob.size)}) after compression.`);
  }

  return {
    blob: bestBlob,
    mimeType: outputMime,
    ext: MIME_TO_EXT[outputMime] || 'webp',
    width: bestWidth,
    height: bestHeight,
  };
}

async function storeOptimizedBlob(optimized, fallbackLabel) {
  if (optimized.blob.size > MAX_UPLOAD_BYTES) {
    throw new Error(`${fallbackLabel}: Final upload must stay within 1 MB.`);
  }

  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseClient();
    if (supabase) {
      const path = `products/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${optimized.ext}`;
      const { error: uploadError } = await supabase.storage
        .from(CONFIG.storageBucket)
        .upload(path, optimized.blob, {
          contentType: optimized.mimeType,
          cacheControl: '31536000',
          upsert: false,
        });
      if (uploadError) {
        throw new Error(
          `Photo upload failed (${uploadError.message}). Make sure Supabase Storage bucket "product-images" & admin upload policies (rls.sql) are active and you are signed in.`
        );
      }

      const { data } = supabase.storage
        .from(CONFIG.storageBucket)
        .getPublicUrl(path);
      return data.publicUrl;
    }
  }

  return readFileAsDataUrl(optimized.blob, fallbackLabel);
}

/**
 * Resizes, subtly enhances, and compresses an image file so the final file stays strictly <= 1 MB.
 */
export async function optimizeImageForWeb(file, options = {}) {
  if (typeof document === 'undefined') {
    return { blob: file, mimeType: file.type, ext: MIME_TO_EXT[file.type] || 'webp', width: 0, height: 0 };
  }
  const drawable = await loadDrawableImage(file);
  try {
    return await compressDrawableToWeb(drawable.source, drawable.width, drawable.height, file.name, options);
  } finally {
    drawable.cleanup();
  }
}

/**
 * Uploads an already-edited/cropped HTMLCanvasElement (already filtered or with preset='original').
 */
export async function uploadEditedCanvas(canvas, fileName, originalBytes, { preset = 'original', maxDimension = MAX_IMAGE_DIMENSION } = {}) {
  const optimized = await compressDrawableToWeb(canvas, canvas.width, canvas.height, fileName, {
    preset,
    maxDimension,
  });
  const url = await storeOptimizedBlob(optimized, fileName);
  return {
    url,
    originalBytes: Number(originalBytes || 0),
    optimizedBytes: optimized.blob.size,
    width: optimized.width,
    height: optimized.height,
  };
}

export async function uploadProductImages(files, options = {}) {
  const { preset = 'studio', onStats } = options;
  const fileList = Array.from(files || []);
  const uploadedUrls = [];

  let totalOriginalBytes = 0;
  let totalOptimizedBytes = 0;

  for (const file of fileList) {
    validateRawImageFile(file);
    totalOriginalBytes += file.size;

    const optimized = await optimizeImageForWeb(file, { preset });
    const url = await storeOptimizedBlob(optimized, file.name);
    totalOptimizedBytes += optimized.blob.size;
    uploadedUrls.push(url);
  }

  onStats?.({
    count: uploadedUrls.length,
    originalBytes: totalOriginalBytes,
    optimizedBytes: totalOptimizedBytes,
    preset,
  });

  return uploadedUrls;
}
