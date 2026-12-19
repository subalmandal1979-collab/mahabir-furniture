/* ==========================================================================
   Mahabir Furniture — Accessible Modals & Toast Notifications
   ========================================================================== */

import { ICONS } from './icons.js';

function ensureToastRegion() {
  let region = document.querySelector('.toast-region');
  if (!region) {
    region = document.createElement('div');
    region.className = 'toast-region';
    region.setAttribute('aria-live', 'polite');
    document.body.appendChild(region);
  }
  return region;
}

export function showToast(message, variant = 'default') {
  const region = ensureToastRegion();
  const toast = document.createElement('div');
  toast.className = `toast ${variant === 'error' ? 'toast--error' : ''}`;
  toast.innerHTML = `
    <span>${escapeHtml(message)}</span>
    <button type="button" aria-label="Dismiss notification">${ICONS.close}</button>
  `;
  toast.querySelector('button').addEventListener('click', () => toast.remove());
  region.appendChild(toast);
  setTimeout(() => toast.remove(), 4200);
}

export function openModal({ title, eyebrow = '', bodyHtml = '', onMount = null, stacked = false }) {
  if (!stacked) closeActiveModal();
  const opener = document.activeElement;

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  if (stacked) backdrop.style.zIndex = '1300';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', title);

  backdrop.innerHTML = `
    <div class="modal-dialog">
      <div class="modal-header">
        <div>
          ${eyebrow ? `<span class="eyebrow">${escapeHtml(eyebrow)}</span>` : ''}
          <h2 class="modal-title">${escapeHtml(title)}</h2>
        </div>
        <button type="button" class="header-action-btn" data-modal-close aria-label="Close modal">
          ${ICONS.close}
        </button>
      </div>
      <div class="modal-body">${bodyHtml}</div>
    </div>
  `;

  document.body.appendChild(backdrop);
  requestAnimationFrame(() => backdrop.classList.add('is-open'));

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      const modals = document.querySelectorAll('.modal-backdrop');
      if (!modals.length || modals[modals.length - 1] === backdrop) {
        close();
      }
    }
  };

  const close = () => {
    document.removeEventListener('keydown', handleKeyDown);
    backdrop.classList.remove('is-open');
    setTimeout(() => backdrop.remove(), 220);
    if (opener && typeof opener.focus === 'function') {
      opener.focus();
    }
  };

  backdrop.querySelector('[data-modal-close]').addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  document.addEventListener('keydown', handleKeyDown);

  const firstInput = backdrop.querySelector('input, select, textarea, button:not([data-modal-close])');
  if (firstInput) setTimeout(() => firstInput.focus(), 60);

  if (typeof onMount === 'function') {
    onMount(backdrop, close);
  }

  return close;
}

export function closeActiveModal() {
  document.querySelectorAll('.modal-backdrop').forEach((el) => el.remove());
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeUrl(url, fallback = '#') {
  const raw = String(url ?? '').trim();
  if (!raw) return fallback;
  const compact = raw.replace(/[\u0000-\u0020]+/g, '');
  if (compact.startsWith('//')) return fallback;
  const cleanHtmlUrl = (val) =>
    val
      .replace(/^index\.html([?#].*)?$/i, (_, q) => (q ? `/${q}` : '/'))
      .replace(/^(shop|category|product|about|contact|cart|wishlist|admin)\.html([?#].*)?$/i, '$1$2');
  if (!/^[a-z][a-z0-9+.-]*:/i.test(compact)) return cleanHtmlUrl(raw);
  if (/^(https?:|mailto:|tel:)/i.test(compact)) return raw;
  return fallback;
}

export function sanitizeImageUrl(url, fallback = 'assets/images/prod-steel-almirah.jpg') {
  const raw = String(url ?? '').trim();
  if (!raw) return fallback;
  const compact = raw.replace(/[\u0000-\u0020]+/g, '');
  if (compact.startsWith('//')) return fallback;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(compact)) return raw;
  if (/^https?:\/\//i.test(compact)) return raw;
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[a-z0-9+/=]+$/i.test(compact)) return raw;
  return fallback;
}

export function bindImageFallbacks(root = document, fallback = 'assets/images/prod-steel-almirah.jpg') {
  root?.querySelectorAll('img[data-fallback]').forEach((img) => {
    img.addEventListener(
      'error',
      () => {
        img.src = img.dataset.fallback || fallback;
      },
      { once: true }
    );
  });
}
