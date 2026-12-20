/* ESI suggestion entry points now open the official NGL question page. */
(() => {
  'use strict';
  const NGL_URL = 'https://ngl.link/simon14919';
  function signature(el) {
    return [el.textContent || '', el.id || '', typeof el.className === 'string' ? el.className : '',
      el.getAttribute('onclick') || '', el.getAttribute('href') || ''].join(' ');
  }
  function isNglTrigger(el) {
    return /openSuggestionBtn|suggest-btn|website\s*suggestion|make\s+suggestions|suggestion\s+box|ask\s+anonymously/i.test(signature(el));
  }
  function openNgl() {
    const popup = window.open(NGL_URL, '_blank');
    if (popup) { try { popup.opener = null; } catch (_) {} }
    else window.location.assign(NGL_URL);
  }
  document.addEventListener('click', event => {
    const target = event.target;
    const el = target && target.closest ? target.closest('button,a,[role="button"]') : null;
    if (!el || !isNglTrigger(el)) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.stopImmediatePropagation) event.stopImmediatePropagation();
    openNgl();
  }, true);
  document.addEventListener('submit', event => {
    const form = event.target;
    if (!form || form.tagName !== 'FORM') return;
    const sig = [form.id || '', typeof form.className === 'string' ? form.className : '', form.textContent || ''].join(' ');
    if (!/suggestion/i.test(sig)) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.stopImmediatePropagation) event.stopImmediatePropagation();
    openNgl();
  }, true);
  function updateLabels() {
    document.querySelectorAll('#openSuggestionBtn,.suggest-btn,button,a').forEach(el => {
      if (!isNglTrigger(el)) return;
      if (el.tagName === 'A') { el.href = NGL_URL; el.target = '_blank'; el.rel = 'noopener noreferrer'; }
      if (el.tagName === 'BUTTON') el.type = 'button';
      el.textContent = 'Make Suggestions';
      el.setAttribute('aria-label', 'Make Suggestions');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', updateLabels, { once: true });
  else updateLabels();
})();
