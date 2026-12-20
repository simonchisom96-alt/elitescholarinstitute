/* ESI Notification Bell V2 — independent, self-contained control */
(() => {
  'use strict';
  if (window.__ESI_NOTIFICATION_BELL_V2__) return;
  window.__ESI_NOTIFICATION_BELL_V2__ = true;

  const path = (location.pathname || '').toLowerCase();
  if (path === '/notification.html' || path.endsWith('/notification.html')) return;

  const STYLE_ID = 'esi-notification-bell-v2-style';
  const BUTTON_ID = 'esi-notification-bell-v2';
  const BADGE_ID = 'esi-notification-bell-v2-count';
  const DB_URL = 'https://elite-notification-default-rtdb.firebaseio.com';
  const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyDkjELsB4qeaumvsMAIDGIFZgNzl6eoBPM',
    authDomain: 'elite-notification.firebaseapp.com',
    databaseURL: DB_URL,
    projectId: 'elite-notification',
    storageBucket: 'elite-notification.firebasestorage.app',
    messagingSenderId: '359910414254',
    appId: '1:359910414254:web:a1bafd3e23fd554a975a3f'
  };
  let feed = {};
  let started = false;

  function installStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #notifBellBtn,#esiFloatingNotificationBell{display:none!important;visibility:hidden!important;pointer-events:none!important}
      #${BUTTON_ID}{
        position:fixed!important;top:calc(260px + env(safe-area-inset-top))!important;right:12px!important;
        z-index:2147483646!important;width:48px!important;height:48px!important;min-width:48px!important;
        border:1px solid rgba(255,255,255,.38)!important;border-radius:50%!important;
        display:flex!important;align-items:center!important;justify-content:center!important;
        padding:0!important;margin:0!important;background:linear-gradient(145deg,#1769ff,#073b9c)!important;
        color:#fff!important;font-size:22px!important;line-height:1!important;
        box-shadow:0 7px 22px rgba(0,0,0,.34),0 0 0 3px rgba(23,105,255,.16)!important;
        cursor:pointer!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important;
        -webkit-tap-highlight-color:transparent!important
      }
      #${BUTTON_ID}:active{transform:scale(.94)!important}
      #${BADGE_ID}{
        position:absolute!important;right:-4px!important;top:-4px!important;min-width:18px!important;height:18px!important;
        padding:0 5px!important;border:2px solid #fff!important;border-radius:20px!important;
        background:#f5223b!important;color:#fff!important;font:800 10px/14px Arial,sans-serif!important;
        text-align:center!important;display:none!important;align-items:center!important;justify-content:center!important;
        box-shadow:0 2px 7px rgba(0,0,0,.3)!important
      }
      #${BADGE_ID}.visible{display:flex!important}
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function unreadCount() {
    let read = [];
    try { read = JSON.parse(localStorage.getItem('notif_read_ids') || '[]'); } catch (_) {}
    if (!Array.isArray(read)) read = [];
    const ids = Object.keys(feed || {});
    return ids.reduce((n, id) => n + (read.includes(id) ? 0 : 1), 0);
  }

  function updateBadge() {
    const badge = document.getElementById(BADGE_ID);
    if (!badge) return;
    const count = unreadCount();
    badge.textContent = count > 99 ? '99+' : String(count);
    badge.classList.toggle('visible', count > 0);
    const button = document.getElementById(BUTTON_ID);
    if (button) button.setAttribute('aria-label', count ? 'Open ESI inbox, ' + count + ' unread' : 'Open ESI inbox');
  }

  function mount() {
    if (path === '/notification.html' || path.endsWith('/notification.html')) return;
    installStyle();
    let button = document.getElementById(BUTTON_ID);
    if (!button) {
      button = document.createElement('button');
      button.id = BUTTON_ID;
      button.type = 'button';
      button.setAttribute('aria-label', 'Open ESI inbox');
      button.innerHTML = '<span aria-hidden="true">🔔</span><span id="' + BADGE_ID + '"></span>';
      (document.body || document.documentElement).appendChild(button);
      button.addEventListener('click', () => { location.href = '/notification.html'; });
    }
    updateBadge();
  }

  function loadFirebase(done) {
    const urls = [
      'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
      'https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js',
      'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js'
    ];
    let index = 0;
    function next() {
      if (window.firebase && firebase.database && firebase.auth) return done();
      if (index >= urls.length) return done(new Error('Firebase SDK unavailable'));
      const src = urls[index++];
      if (document.querySelector('script[src="' + src + '"]')) {
        const existing = document.querySelector('script[src="' + src + '"]');
        if (existing.dataset.esiBellLoaded === '1') return next();
        existing.addEventListener('load', next, { once: true });
        existing.addEventListener('error', next, { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = next;
      script.onerror = next;
      (document.head || document.documentElement).appendChild(script);
    }
    next();
  }

  function startFeed() {
    if (started) return;
    started = true;
    loadFirebase(error => {
      if (error || !window.firebase || !firebase.database || !firebase.auth) return;
      let app;
      try {
        app = firebase.apps.find(item => item.name === 'esi-notification-bell-v2') ||
          firebase.initializeApp(FIREBASE_CONFIG, 'esi-notification-bell-v2');
      } catch (e) {
        console.warn('[ESI bell V2] Firebase initialization failed', e);
        return;
      }
      const auth = app.auth();
      const connect = () => {
        if (!auth.currentUser) return;
        app.database().ref('notifications').orderByChild('timestamp').limitToLast(100).on('value', snapshot => {
          feed = snapshot.val() || {};
          updateBadge();
          window.dispatchEvent(new CustomEvent('esi:notifications-updated', { detail: feed }));
        }, e => console.warn('[ESI bell V2] Notification feed unavailable', e));
      };
      if (auth.currentUser) connect();
      else auth.signInAnonymously().then(connect).catch(e => console.warn('[ESI bell V2] Anonymous session unavailable', e));
    });
  }

  function boot() {
    mount();
    startFeed();
    window.addEventListener('storage', event => { if (event.key === 'notif_read_ids') updateBadge(); });
    window.addEventListener('pageshow', mount);
    window.addEventListener('esi:notifications-updated', event => { feed = event.detail || feed; updateBadge(); });
    if (window.MutationObserver) {
      const observer = new MutationObserver(() => {
        if (!document.getElementById(BUTTON_ID)) mount();
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
