/* ESI suggestions use the official WhatsApp contact, not NGL. */
(() => {
  'use strict';
  const WA_NUMBER = '2348108391083';
  const WA_BASE = 'https://wa.me/' + WA_NUMBER;
  function openWhatsApp(message) {
    const url = WA_BASE + (message ? '?text=' + encodeURIComponent(message) : '');
    const popup = window.open(url, '_blank');
    if (popup) { try { popup.opener = null; } catch (_) {} }
    else window.location.assign(url);
  }
  function isSuggestionTrigger(el) {
    const signature = [el.textContent || '', el.id || '',
      typeof el.className === 'string' ? el.className : '',
      el.getAttribute('onclick') || '', el.getAttribute('href') || ''].join(' ');
    return /openSuggestionBtn|suggest-btn|website\s*suggestion|make\s+suggestions|suggestion\s+box|ask\s+anonymously/i.test(signature);
  }
  document.addEventListener('click', event => {
    const el = event.target && event.target.closest
      ? event.target.closest('button,a,[role="button"]') : null;
    if (!el || !isSuggestionTrigger(el) || document.getElementById('suggestionForm')) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.stopImmediatePropagation) event.stopImmediatePropagation();
    openWhatsApp('Good day Elite Scholar Institute, I would like to make a suggestion.');
  }, true);
  document.addEventListener('submit', event => {
    const form = event.target;
    if (!form || form.tagName !== 'FORM' || document.getElementById('suggestionForm') ||
      !/suggestion/i.test([form.id || '', typeof form.className === 'string' ? form.className : '', form.textContent || ''].join(' '))) return;
    const category = form.querySelector('[name="category"],#category');
    const message = form.querySelector('[name="message"],#message,textarea');
    const body = '*Make Suggestions*\n\n*Category:* ' + (category && category.value || 'Other') +
      '\n*Message:* ' + (message && message.value || '');
    event.preventDefault();
    event.stopPropagation();
    if (event.stopImmediatePropagation) event.stopImmediatePropagation();
    openWhatsApp(body);
  }, true);
})();
