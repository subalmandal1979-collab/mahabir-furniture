/* ==========================================================================
   Mahabir Furniture — Interactive Admin Photo Crop, Rotate & Polish Modal
   ========================================================================== */

import {
  formatBytes,
  loadDrawableImage,
  MAX_IMAGE_DIMENSION,
  PHOTO_PRESETS,
  uploadEditedCanvas,
  validateRawImageFile,
} from '../services/storageService.js';
import { openModal, showToast } from './modal.js';

const ASPECT_OPTIONS = [
  { id: 'free', label: 'Original Ratio', ratio: null },
  { id: '4:5', label: '4:5 Portrait (Product Card)', ratio: 4 / 5 },
  { id: '1:1', label: '1:1 Square (Logo / Thumb)', ratio: 1 },
  { id: '16:9', label: '16:9 Banner (Wide)', ratio: 16 / 9 },
];

function computeCropRect(srcW, srcH, targetRatio, panX = 0.5, panY = 0.5) {
  if (!targetRatio) {
    return { sx: 0, sy: 0, sw: srcW, sh: srcH };
  }
  const srcRatio = srcW / srcH;
  if (Math.abs(srcRatio - targetRatio) < 0.01) {
    return { sx: 0, sy: 0, sw: srcW, sh: srcH };
  }
  if (srcRatio > targetRatio) {
    const sw = Math.round(srcH * targetRatio);
    const maxOffset = Math.max(0, srcW - sw);
    return { sx: Math.round(maxOffset * panX), sy: 0, sw, sh: srcH };
  }
  const sh = Math.round(srcW / targetRatio);
  const maxOffset = Math.max(0, srcH - sh);
  return { sx: 0, sy: Math.round(maxOffset * panY), sw: srcW, sh };
}

function renderTransformedCanvas(drawable, { rotation = 0, aspect = 'free', panX = 0.5, panY = 0.5, preset = 'studio', maxEdge = MAX_IMAGE_DIMENSION }) {
  const normRot = ((rotation % 360) + 360) % 360;
  const swapped = normRot === 90 || normRot === 270;
  const rotW = swapped ? drawable.height : drawable.width;
  const rotH = swapped ? drawable.width : drawable.height;

  const rotCanvas = document.createElement('canvas');
  rotCanvas.width = rotW;
  rotCanvas.height = rotH;
  const rotCtx = rotCanvas.getContext('2d');
  rotCtx.save();
  rotCtx.translate(rotW / 2, rotH / 2);
  rotCtx.rotate((normRot * Math.PI) / 180);
  rotCtx.drawImage(drawable.source, -drawable.width / 2, -drawable.height / 2);
  rotCtx.restore();

  const aspectObj = ASPECT_OPTIONS.find((a) => a.id === aspect) || ASPECT_OPTIONS[0];
  const { sx, sy, sw, sh } = computeCropRect(rotW, rotH, aspectObj.ratio, panX, panY);

  const longest = Math.max(sw, sh, 1);
  const scale = longest > maxEdge ? maxEdge / longest : 1;
  const outW = Math.max(1, Math.round(sw * scale));
  const outH = Math.max(1, Math.round(sh * scale));

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const outCtx = outCanvas.getContext('2d');
  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'high';

  const presetDef = PHOTO_PRESETS[preset] || PHOTO_PRESETS.studio;
  if (presetDef.filter && presetDef.filter !== 'none' && 'filter' in outCtx) {
    outCtx.filter = presetDef.filter;
  }
  outCtx.drawImage(rotCanvas, sx, sy, sw, sh, 0, 0, outW, outH);
  return { canvas: outCanvas, outW, outH };
}

/**
 * Opens an interactive Crop, Rotate & Polish dialog for a single uploaded image file,
 * then compresses (<= 1 MB WebP) and uploads via storageService.
 */
export async function openPhotoEditorModal(file, { defaultPreset = 'studio', defaultAspect = 'free', onUploaded } = {}) {
  validateRawImageFile(file);
  const drawable = await loadDrawableImage(file);

  const state = {
    rotation: 0,
    aspect: defaultAspect,
    panX: 0.5,
    panY: 0.5,
    preset: defaultPreset,
  };

  let uploaded = false;

  openModal({
    stacked: true,
    title: 'Crop, Rotate & Polish Photo',
    eyebrow: `Raw size: ${formatBytes(file.size)} · Output auto-compressed ≤ 1 MB WebP`,
    bodyHtml: `
      <div class="photo-editor">
        <div class="photo-editor__stage">
          <canvas id="pe-edit-canvas"></canvas>
        </div>

        <div class="photo-editor__meta" id="pe-edit-meta">Preparing preview...</div>

        <div class="form-grid" style="gap:0.85rem;">
          <div class="form-field">
            <label class="form-label">Rotate</label>
            <div style="display:flex;gap:0.5rem;">
              <button type="button" class="btn btn--outline btn--sm" id="pe-rot-left" style="flex:1;">↺ 90° Left</button>
              <button type="button" class="btn btn--outline btn--sm" id="pe-rot-right" style="flex:1;">↻ 90° Right</button>
            </div>
          </div>

          <div class="form-field">
            <label class="form-label" for="pe-edit-aspect">Crop Frame</label>
            <select class="form-select" id="pe-edit-aspect">
              ${ASPECT_OPTIONS.map((a) => `<option value="${a.id}" ${a.id === state.aspect ? 'selected' : ''}>${a.label}</option>`).join('')}
            </select>
          </div>

          <div class="form-field">
            <label class="form-label" for="pe-edit-preset">Showroom Finish Style</label>
            <select class="form-select" id="pe-edit-preset">
              <option value="studio" ${state.preset === 'studio' ? 'selected' : ''}>Showroom Auto-Polish</option>
              <option value="crisp_steel" ${state.preset === 'crisp_steel' ? 'selected' : ''}>Crisp Steel &amp; Chrome</option>
              <option value="warm_wood" ${state.preset === 'warm_wood' ? 'selected' : ''}>Warm Showroom Glow</option>
              <option value="original" ${state.preset === 'original' ? 'selected' : ''}>Original Colors</option>
            </select>
          </div>

          <div class="form-field" id="pe-pan-wrap">
            <label class="form-label" for="pe-edit-pan">Crop Focus Position</label>
            <input type="range" id="pe-edit-pan" min="0" max="100" value="50" style="width:100%;accent-color:var(--color-walnut);">
          </div>
        </div>

        <div id="pe-edit-error" style="display:none;margin-top:0.85rem;padding:0.65rem 0.85rem;border:1px solid var(--color-danger);color:var(--color-danger);background:rgba(164,45,45,0.06);font-size:0.82rem;border-radius:4px;"></div>
        <div style="display:flex;gap:0.75rem;margin-top:1.15rem;flex-wrap:wrap;">
          <button type="button" class="btn btn--primary" id="pe-edit-apply" style="flex:2;">Apply &amp; Upload (≤ 1 MB WebP)</button>
          <button type="button" class="btn btn--outline" id="pe-edit-cancel" style="flex:1;">Cancel</button>
        </div>
      </div>
    `,
    onMount: (backdrop, close) => {
      const previewCanvas = backdrop.querySelector('#pe-edit-canvas');
      const metaEl = backdrop.querySelector('#pe-edit-meta');
      const aspectEl = backdrop.querySelector('#pe-edit-aspect');
      const presetEl = backdrop.querySelector('#pe-edit-preset');
      const panEl = backdrop.querySelector('#pe-edit-pan');
      const panWrap = backdrop.querySelector('#pe-pan-wrap');
      const applyBtn = backdrop.querySelector('#pe-edit-apply');
      const errEl = backdrop.querySelector('#pe-edit-error');

      const refreshPreview = () => {
        const { canvas: previewSrc, outW, outH } = renderTransformedCanvas(drawable, {
          ...state,
          maxEdge: 480,
        });
        previewCanvas.width = previewSrc.width;
        previewCanvas.height = previewSrc.height;
        const pCtx = previewCanvas.getContext('2d');
        pCtx.drawImage(previewSrc, 0, 0);

        const normRot = ((state.rotation % 360) + 360) % 360;
        const swapped = normRot === 90 || normRot === 270;
        const rotW = swapped ? drawable.height : drawable.width;
        const rotH = swapped ? drawable.width : drawable.height;
        const aspectObj = ASPECT_OPTIONS.find((a) => a.id === state.aspect);
        const { sw, sh } = computeCropRect(rotW, rotH, aspectObj?.ratio || null, state.panX, state.panY);
        const scale = Math.max(sw, sh, 1) > MAX_IMAGE_DIMENSION ? MAX_IMAGE_DIMENSION / Math.max(sw, sh) : 1;
        const finalW = Math.max(1, Math.round(sw * scale));
        const finalH = Math.max(1, Math.round(sh * scale));

        panWrap.style.opacity = state.aspect === 'free' ? '0.45' : '1';
        panEl.disabled = state.aspect === 'free';
        metaEl.textContent = `Output: ${finalW} × ${finalH} px · Preview (${outW} × ${outH})`;
      };

      backdrop.querySelector('#pe-rot-left').addEventListener('click', () => {
        state.rotation -= 90;
        refreshPreview();
      });
      backdrop.querySelector('#pe-rot-right').addEventListener('click', () => {
        state.rotation += 90;
        refreshPreview();
      });
      aspectEl.addEventListener('change', () => {
        state.aspect = aspectEl.value;
        state.panX = 0.5;
        state.panY = 0.5;
        panEl.value = '50';
        refreshPreview();
      });
      presetEl.addEventListener('change', () => {
        state.preset = presetEl.value;
        refreshPreview();
      });
      panEl.addEventListener('input', () => {
        const v = Number(panEl.value) / 100;
        state.panX = v;
        state.panY = v;
        refreshPreview();
      });
      backdrop.querySelector('#pe-edit-cancel').addEventListener('click', () => {
        drawable.cleanup();
        close();
      });

      const observer = new MutationObserver(() => {
        if (!document.body.contains(backdrop) && !uploaded) {
          drawable.cleanup();
          observer.disconnect();
        }
      });
      observer.observe(document.body, { childList: true });

      applyBtn.addEventListener('click', async () => {
        if (errEl) {
          errEl.style.display = 'none';
          errEl.textContent = '';
        }
        applyBtn.disabled = true;
        applyBtn.textContent = 'Polishing & Uploading...';
        try {
          const { canvas: fullCanvas } = renderTransformedCanvas(drawable, {
            ...state,
            maxEdge: MAX_IMAGE_DIMENSION,
          });
          const result = await uploadEditedCanvas(fullCanvas, file.name, file.size, { preset: 'original' });
          uploaded = true;
          drawable.cleanup();
          observer.disconnect();
          onUploaded?.(result);
          showToast(`Photo polished & uploaded (${formatBytes(result.originalBytes)} → ${formatBytes(result.optimizedBytes)}).`);
          close();
        } catch (err) {
          const msg = err.message || 'Photo upload failed.';
          if (errEl) {
            errEl.textContent = msg;
            errEl.style.display = 'block';
          }
          showToast(msg, 'error');
          applyBtn.disabled = false;
          applyBtn.textContent = 'Apply & Upload (≤ 1 MB WebP)';
        }
      });

      refreshPreview();
    },
  });
}
