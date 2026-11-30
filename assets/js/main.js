/**
 * AUTO – main site script
 * Header scroll state, mobile navigation, FAQ accordion, list filters and form helpers.
 */
(function () {
  "use strict";

  const body = document.body;
  const header = document.querySelector('#header');

  /**
   * Apply .scrolled class to the body as the page is scrolled down
   */
  function toggleScrolled() {
    if (!header) return;
    if (!header.classList.contains('scroll-up-sticky') && !header.classList.contains('sticky-top') && !header.classList.contains('fixed-top')) return;
    window.scrollY > 100 ? body.classList.add('scrolled') : body.classList.remove('scrolled');
  }
  document.addEventListener('scroll', toggleScrolled, { passive: true });
  window.addEventListener('load', toggleScrolled);

  /**
   * Mobile nav toggle
   */
  const mobileNavToggleBtn = document.querySelector('.mobile-nav-toggle');

  function mobileNavToggle() {
    body.classList.toggle('mobile-nav-active');
    mobileNavToggleBtn.classList.toggle('bi-list');
    mobileNavToggleBtn.classList.toggle('bi-x');
    mobileNavToggleBtn.setAttribute('aria-expanded', body.classList.contains('mobile-nav-active') ? 'true' : 'false');
  }

  if (mobileNavToggleBtn) {
    mobileNavToggleBtn.addEventListener('click', mobileNavToggle);
    mobileNavToggleBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        mobileNavToggle();
      }
    });
  }

  /**
   * Hide mobile nav on same-page/hash links
   */
  document.querySelectorAll('#navmenu a').forEach((link) => {
    link.addEventListener('click', () => {
      if (document.querySelector('.mobile-nav-active') && !link.classList.contains('toggle-dropdown')) {
        mobileNavToggle();
      }
    });
  });

  /**
   * Toggle mobile nav dropdowns
   */
  document.querySelectorAll('.navmenu .toggle-dropdown').forEach((toggle) => {
    toggle.addEventListener('click', function (e) {
      e.preventDefault();
      this.parentNode.classList.toggle('active');
      this.parentNode.nextElementSibling.classList.toggle('dropdown-active');
      e.stopImmediatePropagation();
    });
  });

  /**
   * FAQ accordion (answers stay in the DOM for search engines and screen readers)
   */
  document.querySelectorAll('.faq-item').forEach((item) => {
    const button = item.querySelector('.faq-question');
    if (!button) return;
    const toggle = () => {
      const open = item.classList.toggle('faq-active');
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    button.addEventListener('click', toggle);
    const icon = item.querySelector('.faq-toggle');
    if (icon) icon.addEventListener('click', toggle);
  });

  /**
   * Live filter for lists/tables: <input data-filter-target="#list"> filters
   * that element's [data-filter-item] children by their text.
   */
  document.querySelectorAll('[data-filter-target]').forEach((input) => {
    const container = document.querySelector(input.dataset.filterTarget);
    if (!container) return;
    const items = Array.from(container.querySelectorAll('[data-filter-item]'));
    const scope = input.closest('section') || document;
    const count = scope.querySelector('[data-filter-count]');
    const empty = scope.querySelector('[data-filter-empty]');
    const noun = (count && count.dataset.filterNoun) || 'shown';
    const update = () => {
      // Every word must appear somewhere in the item ("chicago claims", "TX hearing").
      const terms = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      let shown = 0;
      items.forEach((item) => {
        const text = item.textContent.toLowerCase();
        const match = terms.every((t) => text.includes(t));
        item.hidden = !match;
        if (match) shown++;
      });
      if (count) {
        count.textContent = terms.length ? `${shown} of ${items.length} ${noun}` : (count.dataset.filterNoun ? `${items.length} ${noun}` : '');
      }
      if (empty) empty.hidden = shown > 0;
    };
    input.addEventListener('input', update);
    scope.querySelectorAll('[data-filter-clear]').forEach((btn) => {
      btn.addEventListener('click', () => {
        input.value = '';
        update();
        input.focus();
      });
    });
  });

  /**
   * Preselect a form field from the URL, e.g. /contact/?topic=membership
   */
  const params = new URLSearchParams(window.location.search);
  document.querySelectorAll('[data-prefill-param]').forEach((field) => {
    const value = params.get(field.dataset.prefillParam);
    if (value && Array.from(field.options || []).some((o) => o.value === value)) {
      field.value = value;
    }
  });

  /**
   * Forms without a configured endpoint (see _config.yml `forms`) never submit
   */
  document.querySelectorAll('form[data-form-pending]').forEach((form) => {
    form.addEventListener('submit', (e) => e.preventDefault());
  });

})();
