/* ==========================================================================
   Mahabir Furniture — Subtle Scroll Reveal Observer
   ========================================================================== */

let observer = null;

export function initScrollReveal() {
  const elements = document.querySelectorAll('[data-reveal]:not(.is-visible)');
  if (!elements.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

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
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
  }

  elements.forEach((el) => observer.observe(el));
}
