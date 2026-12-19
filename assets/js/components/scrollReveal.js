/* ==========================================================================
   Mahabir Furniture — Scroll Reveal, Scroll Progress & Tactile Click Ripple
   ========================================================================== */

let observer = null;
let motionBound = false;

export function initScrollReveal() {
  const elements = document.querySelectorAll('[data-reveal]:not(.is-visible)');
  if (elements.length) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
    } else {
      if (!observer) {
        observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.06, rootMargin: '0px 0px -20px 0px' }
        );
      }
      elements.forEach((el) => observer.observe(el));
    }
  }

  initInteractiveMotion();
}

export function initInteractiveMotion() {
  if (motionBound || typeof window === 'undefined') return;
  motionBound = true;

  // 1. Smooth Scroll Progress Bar + Scroll-to-Top visibility
  let scrollRaf = 0;
  const syncScrollUI = () => {
    scrollRaf = 0;
    const progressEl = document.getElementById('scroll-progress-bar');
    const topBtn = document.getElementById('scroll-top-btn');
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));

    if (progressEl) {
      progressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    if (topBtn) {
      topBtn.classList.toggle('is-visible', window.scrollY > 340);
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(syncScrollUI);
    },
    { passive: true }
  );
  syncScrollUI();

  // 2. Tactile Click Ripple across buttons, pills, tabs & circle categories
  document.addEventListener('pointerdown', (e) => {
    const target = e.target.closest(
      '.btn, .circle-category-card__ring, .variant-pill, .admin-tab, .filter-chip-btn, .scroll-top-btn, .whatsapp-float'
    );
    if (!target || target.disabled) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = target.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const size = Math.max(rect.width, rect.height) * 1.15;
    const ripple = document.createElement('span');
    ripple.className = 'click-ripple';
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${e.clientY - rect.top - size / 2}px`;

    target.querySelectorAll('.click-ripple').forEach((el) => el.remove());
    target.appendChild(ripple);
    setTimeout(() => ripple.remove(), 520);
  });
}
