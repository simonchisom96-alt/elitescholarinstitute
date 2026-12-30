/* ESI isolated installation popup. Loaded directly by every HTML page. */
(() => {
  'use strict';
  if (window.__esiInstallPopupStandalone) return;
  window.__esiInstallPopupStandalone = true;

  const DELAY_MS = 15000;
  const VISIBLE_MS = 15000;
  const REPEAT_MS = 240000;
  let host = null;
  let hideTimer = 0;
  let nextTimer = 0;
  let visible = false;
  let observer = null;

  const nativeAndroid = () => /ESIAndroid\//i.test(navigator.userAgent);
  const installed = () => !!window.matchMedia?.('(display-mode: standalone)').matches ||
    !!window.matchMedia?.('(display-mode: window-controls-overlay)').matches ||
    navigator.standalone === true || nativeAndroid();

  function createHost() {
    if (host && host.isConnected) return host;
    host = document.createElement('div');
    host.id = 'esi-install-popup-isolated';
    host.setAttribute('popover', 'manual');
    host.setAttribute('role', 'region');
    host.setAttribute('aria-label', 'Install or update Elite Scholar Institute');

    const shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `
      <style>
        :host {
          all: initial !important;
          position: fixed !important;
          inset: auto auto auto 50% !important;
          top: max(8px, env(safe-area-inset-top)) !important;
          transform: translateX(-50%) !important;
          width: min(420px, calc(100vw - 24px)) !important;
          max-width: calc(100vw - 24px) !important;
          margin: 0 !important;
          padding: 0 !important;
          border: 0 !important;
          background: transparent !important;
          color: white !important;
          overflow: visible !important;
          z-index: 2147483647 !important;
          pointer-events: none !important;
          box-sizing: border-box !important;
        }
        :host(:popover-open) { display: block !important; }
        .card {
          position: relative;
          box-sizing: border-box;
          width: 100%;
          padding: 15px 15px 13px;
          border: 1px solid rgba(212,175,55,.9);
          border-radius: 17px;
          background: linear-gradient(145deg,#071a38 0%,#04142f 72%,#0b2448 100%);
          color: #fff;
          box-shadow: 0 16px 48px rgba(0,0,0,.48);
          font: 13px/1.45 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
          pointer-events: auto;
          contain: layout paint style;
        }
        .head { display:flex; align-items:center; gap:11px; padding-right:28px; }
        .mark {
          display:block; flex:0 0 44px; width:44px; height:44px; object-fit:cover;
          border:1px solid rgba(212,175,55,.75); border-radius:12px;
        }
        .brand { display:block; color:#f5d778; font-size:12px; font-weight:900; letter-spacing:.35px; }
        .message { display:block; margin-top:4px; color:#e5e7eb; font-size:12px; line-height:1.45; }
        .close {
          position:absolute; right:9px; top:9px; width:28px; height:28px;
          border:1px solid rgba(255,255,255,.2); border-radius:50%;
          background:rgba(255,255,255,.08); color:#fff; font-size:18px; line-height:1; cursor:pointer;
        }
        .action {
          display:block; width:100%; margin-top:13px; padding:12px 14px;
          border:0; border-radius:11px;
          background:linear-gradient(90deg,#d4af37,#f5d778);
          color:#04142f; font-size:13px; font-weight:900; letter-spacing:.25px; cursor:pointer;
        }
        .foot { margin-top:8px; color:#aebbd0; text-align:center; font-size:10px; }
        button:focus-visible { outline:3px solid #fff; outline-offset:3px; }
      </style>
      <section class="card">
        <button class="close" type="button" aria-label="Close popup">×</button>
        <div class="head">
          <img class="mark" src="/logo.jpg" alt="Elite Scholar Institute">
          <div>
            <strong class="brand">ELITE SCHOLAR INSTITUTE</strong>
            <span class="message"></span>
          </div>
        </div>
        <button class="action" type="button">INSTALL ESI</button>
        <div class="foot">Premium online tutorials for JAMB, WAEC, NECO &amp; Post-UTME</div>
      </section>`;

    shadow.querySelector('.close').addEventListener('click', hidePopup);
    shadow.querySelector('.action').addEventListener('click', async () => {
      const button = shadow.querySelector('.action');
      if (button.disabled) return;
      button.disabled = true;
      const originalLabel = button.textContent;
      button.textContent = nativeAndroid() ? 'CHECKING ESI FILES…' : 'OPENING ESI…';
      try {
        // Call the actual installer/update handler directly. Do not rely on a
        // cross-script custom event being registered before this control is used.
        if (typeof window.__ESIInstallNow === 'function') {
          await window.__ESIInstallNow();
        } else if (nativeAndroid() && typeof window.ESIAndroid?.checkForUpdates === 'function') {
          window.ESIAndroid.checkForUpdates();
        } else {
          window.dispatchEvent(new CustomEvent('esi:install-popup-action'));
        }
      } catch (error) {
        console.error('[ESI install popup] Action failed:', error);
      } finally {
        window.setTimeout(() => {
          if (button.isConnected) {
            button.disabled = false;
            button.textContent = originalLabel;
          }
        }, 1200);
      }
    });
    updateCopy();
    (document.body || document.documentElement).appendChild(host);
    return host;
  }

  function updateCopy() {
    if (!host) return;
    const root = host.shadowRoot;
    const message = root.querySelector('.message');
    const action = root.querySelector('.action');
    if (nativeAndroid()) {
      message.textContent = 'Your ESI app is installed. Check for fresh website files automatically without reinstalling the APK.';
      action.textContent = 'CHECK FOR UPDATES';
    } else if (installed()) {
      message.textContent = 'ESI is already installed on this device. Check for the latest version or continue studying.';
      action.textContent = 'CHECK / OPEN ESI';
    } else if (/Android/i.test(navigator.userAgent)) {
      message.textContent = 'Install ESI for quick access to your tutorials, CBT practice and study resources.';
      action.textContent = 'INSTALL THE ESI APP';
    } else if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) {
      message.textContent = 'Add Elite Scholar Institute to your Home Screen for quick access to your studies.';
      action.textContent = 'ADD TO HOME SCREEN';
    } else {
      message.textContent = 'Install Elite Scholar Institute for quick access to your tutorials and CBT practice.';
      action.textContent = 'INSTALL ESI';
    }
  }

  function moveToTopLayer() {
    if (!visible || !host || !host.isConnected) return;
    try {
      if (typeof host.showPopover === 'function') {
        if (host.matches(':popover-open')) host.hidePopover();
        host.showPopover();
      }
    } catch (_) {
      host.style.setProperty('position','fixed','important');
      host.style.setProperty('z-index','2147483647','important');
      host.style.setProperty('display','block','important');
    }
  }

  function showPopup() {
    if (document.visibilityState === 'hidden') {
      nextTimer = window.setTimeout(showPopup, 1000);
      return;
    }
    const popup = createHost();
    updateCopy();
    visible = true;
    try {
      if (typeof popup.showPopover === 'function' && !popup.matches(':popover-open')) popup.showPopover();
      else popup.style.setProperty('display','block','important');
    } catch (_) {
      popup.style.setProperty('display','block','important');
      popup.style.setProperty('position','fixed','important');
      popup.style.setProperty('z-index','2147483647','important');
    }
    clearTimeout(hideTimer);
    clearTimeout(nextTimer);
    hideTimer = window.setTimeout(hidePopup, VISIBLE_MS);
    nextTimer = window.setTimeout(showPopup, REPEAT_MS);
  }

  function hidePopup() {
    visible = false;
    clearTimeout(hideTimer);
    if (host) {
      try { if (typeof host.hidePopover === 'function' && host.matches(':popover-open')) host.hidePopover(); } catch (_) {}
      host.style.setProperty('display','none','important');
    }
  }

  function armPageTimer() {
    clearTimeout(hideTimer);
    clearTimeout(nextTimer);
    hidePopup();
    nextTimer = window.setTimeout(showPopup, DELAY_MS);
  }

  function protectPopup() {
    if (observer || !document.documentElement) return;
    observer = new MutationObserver(records => {
      if (visible && (!host || !host.isConnected)) {
        createHost();
        moveToTopLayer();
        return;
      }
      if (!visible) return;
      const laterOverlay = records.some(record => {
        if (record.type === 'attributes') {
          const el = record.target;
          return el !== host && el.matches?.('dialog[open],[popover][popover]:not(#esi-install-popup-isolated)[open]');
        }
        return [...record.addedNodes].some(node => node.nodeType === 1 &&
          (node.matches?.('dialog[open],[popover][open]') || node.querySelector?.('dialog[open],[popover][open]')));
      });
      if (laterOverlay) queueMicrotask(moveToTopLayer);
    });
    observer.observe(document.documentElement, { subtree:true, childList:true, attributes:true, attributeFilter:['open','popover','style','class'] });
  }

  function init() {
    createHost();
    protectPopup();
    armPageTimer();
  }

  window.addEventListener('pageshow', event => { if (event.persisted) armPageTimer(); });
  window.addEventListener('pagehide', () => { clearTimeout(hideTimer); clearTimeout(nextTimer); hidePopup(); });
  window.addEventListener('appinstalled', updateCopy);
  window.addEventListener('beforeinstallprompt', updateCopy);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once:true });
  else init();
})();