/* ESI Notification Bell V3 — standalone sitewide notification control */
(() => {
  'use strict';
  if (window.__ESI_NOTIFICATION_BELL_V3__) return;
  window.__ESI_NOTIFICATION_BELL_V3__ = true;

  const path = (location.pathname || '').toLowerCase();
  if (path === '/notification.html' || path.endsWith('/notification.html')) return;

  const BUTTON = 'esi-notification-bell-v3';
  // Each page owns its own bell coordinates. Single Player, Multiplayer, and
  // every other page can be positioned independently without sharing state.
  const POSITION_KEY = 'esi_notification_bell_position_v2:' + (path || '/');
  const BADGE = 'esi-notification-bell-v3-badge';
  const STYLE = 'esi-notification-bell-v3-style';
  const DB_URL = 'https://elite-notification-default-rtdb.firebaseio.com';
  const CONFIG = {
    apiKey: 'AIzaSyDkjELsB4qeaumvsMAIDGIFZgNzl6eoBPM',
    authDomain: 'elite-notification.firebaseapp.com',
    databaseURL: DB_URL,
    projectId: 'elite-notification',
    storageBucket: 'elite-notification.firebasestorage.app',
    messagingSenderId: '359910414254',
    appId: '1:359910414254:web:a1bafd3e23fd554a975a3f'
  };
  let feed = {};
  let feedStarted = false;

  function addStyles() {
    if (document.getElementById(STYLE)) return;
    const style = document.createElement('style');
    style.id = STYLE;
    style.textContent = `
      #notifBellBtn,#esiFloatingNotificationBell,#esi-notification-bell-v2{display:none!important;visibility:hidden!important;pointer-events:none!important}
      #${BUTTON}{
        position:fixed!important;right:12px!important;left:auto!important;top:calc(260px + env(safe-area-inset-top))!important;bottom:auto!important;
        z-index:2147483647!important;width:50px!important;height:50px!important;min-width:50px!important;
        display:flex!important;align-items:center!important;justify-content:center!important;
        padding:0!important;margin:0!important;border:2px solid rgba(255,255,255,.9)!important;
        border-radius:50%!important;background:linear-gradient(145deg,#164fbd,#071e58)!important;
        color:#fff!important;font:normal 23px/1 system-ui,sans-serif!important;
        box-shadow:0 8px 24px rgba(0,0,0,.42),0 0 0 4px rgba(29,105,255,.2)!important;
        opacity:1!important;visibility:visible!important;pointer-events:auto!important;
        cursor:grab!important;touch-action:none!important;user-select:none!important;-webkit-user-select:none!important;-webkit-tap-highlight-color:transparent!important
      }
      #${BUTTON}:active{filter:brightness(1.12)!important}
      #${BUTTON} .esi-bell-icon{display:inline-block;transform-origin:50% 12%;will-change:transform;animation:esiBellIdleShake 5.2s ease-in-out 1.2s infinite}
      @keyframes esiBellIdleShake{0%,88%,100%{transform:rotate(0)}90%{transform:rotate(13deg)}92%{transform:rotate(-11deg)}94%{transform:rotate(8deg)}96%{transform:rotate(-5deg)}98%{transform:rotate(2deg)}}
      #${BUTTON}.esi-bell-dragging{filter:brightness(1.16)!important;box-shadow:0 12px 30px rgba(0,0,0,.42),0 0 0 7px rgba(59,130,246,.26)!important}
      #${BUTTON}.esi-bell-swing .esi-bell-icon{animation:esiBellSwingRelease .72s cubic-bezier(.2,.8,.2,1) both}
      @keyframes esiBellSwingRelease{0%{transform:rotate(0)}12%{transform:rotate(24deg)}25%{transform:rotate(-19deg)}39%{transform:rotate(14deg)}53%{transform:rotate(-10deg)}68%{transform:rotate(6deg)}82%{transform:rotate(-3deg)}100%{transform:rotate(0)}}
      @media(prefers-reduced-motion:reduce){#${BUTTON} .esi-bell-icon,#${BUTTON}.esi-bell-swing .esi-bell-icon{animation:none!important}}
      #${BADGE}{
        position:absolute!important;right:-5px!important;top:-5px!important;min-width:19px!important;height:19px!important;
        box-sizing:border-box!important;padding:0 4px!important;border:2px solid #fff!important;border-radius:20px!important;
        display:none!important;align-items:center!important;justify-content:center!important;
        background:#ef233c!important;color:#fff!important;font:800 10px/15px Arial,sans-serif!important;
        box-shadow:0 2px 7px rgba(0,0,0,.35)!important
      }
      #${BADGE}.show{display:flex!important}
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function getReadIds() {
    try {
      const value = JSON.parse(localStorage.getItem('notif_read_ids') || '[]');
      return Array.isArray(value) ? value : [];
    } catch (_) { return []; }
  }

  function refreshBadge() {
    const badge = document.getElementById(BADGE);
    if (!badge) return;
    const read = new Set(getReadIds());
    const unread = Object.keys(feed || {}).filter(id => !read.has(id)).length;
    badge.textContent = unread > 99 ? '99+' : String(unread);
    badge.classList.toggle('show', unread > 0);
    const button = document.getElementById(BUTTON);
    if (button) button.setAttribute('aria-label', unread ? 'Notifications, ' + unread + ' unread' : 'Notifications');
  }

  function installDrag(button) {
    if (!button || button.dataset.esiDragReady === '1') return;
    button.dataset.esiDragReady = '1';
    let active = false, moved = false, pointerId = null;
    let startX = 0, startY = 0, originX = 0, originY = 0;
    let currentX = 0, currentY = 0;
    let suppressClickUntil = 0;
    const clamp = (x, y) => {
      const rect = button.getBoundingClientRect();
      const width = rect.width || 50, height = rect.height || 50;
      return {
        x: Math.max(0, Math.min(Math.max(0, window.innerWidth - width), x)),
        y: Math.max(0, Math.min(Math.max(0, window.innerHeight - height), y))
      };
    };
    const place = (x, y, persist) => {
      const p = clamp(x, y);
      button.style.setProperty('position', 'fixed', 'important');
      currentX = p.x; currentY = p.y;
      button.style.setProperty('left', '0px', 'important');
      button.style.setProperty('top', '0px', 'important');
      button.style.setProperty('right', 'auto', 'important');
      button.style.setProperty('bottom', 'auto', 'important');
      button.style.setProperty('transform', 'translate3d(' + p.x + 'px,' + p.y + 'px,0)', 'important');
      if (persist) {
        try { localStorage.setItem(POSITION_KEY, JSON.stringify(p)); } catch (_) {}
      }
    };
    // Start each page at its own default position unless that page has a saved placement.
    button.style.setProperty('left', '0px', 'important');
    button.style.setProperty('top', '0px', 'important');
    button.style.setProperty('right', 'auto', 'important');
    button.style.setProperty('bottom', 'auto', 'important');
    place(Math.max(0, window.innerWidth - 62), 260, false);
    button.style.setProperty('cursor', 'grab', 'important');
    try {
      const saved = JSON.parse(localStorage.getItem(POSITION_KEY) || 'null');
      if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) place(saved.x, saved.y, false);
    } catch (_) {}
    button.style.setProperty('touch-action', 'none', 'important');
    button.style.setProperty('user-select', 'none', 'important');
    button.style.setProperty('-webkit-user-select', 'none', 'important');
    button.addEventListener('pointerdown', event => {
      if (event.isPrimary === false || (event.button !== undefined && event.button !== 0)) return;
      active = true;
      moved = false;
      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      const rect = button.getBoundingClientRect();
      originX = rect.left;
      originY = rect.top;
      button.classList.remove('esi-bell-swing');
      button.classList.add('esi-bell-dragging');
      button.style.setProperty('cursor', 'grabbing', 'important');
      button.style.setProperty('will-change', 'transform');
      try { if (button.setPointerCapture && event.pointerId !== undefined) button.setPointerCapture(event.pointerId); } catch (_) {}
    }, {passive:true});
    window.addEventListener('pointermove', event => {
      if (!active || event.pointerId !== pointerId) return;
      const dx = event.clientX - startX, dy = event.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      moved = true;
      place(originX + dx, originY + dy, false);
      if (event.cancelable) event.preventDefault();
    }, {passive:false});
    const finish = event => {
      if (!active || (event.pointerId !== undefined && event.pointerId !== pointerId)) return;
      active = false;
      try { if (button.releasePointerCapture && event.pointerId !== undefined && button.hasPointerCapture?.(event.pointerId)) button.releasePointerCapture(event.pointerId); } catch (_) {}
      pointerId = null;
      button.style.setProperty('cursor', 'grab', 'important');
      button.style.removeProperty('will-change');
      button.classList.remove('esi-bell-dragging');
      if (moved) {
        place(currentX, currentY, true);
        button.classList.remove('esi-bell-swing');
        void button.offsetWidth;
        button.classList.add('esi-bell-swing');
        suppressClickUntil = Date.now() + 500;
        if (event.cancelable) event.preventDefault();
      }
    };
    window.addEventListener('pointerup', finish, {passive:false});
    window.addEventListener('pointercancel', finish, {passive:false});
    button.addEventListener('click', event => {
      if (Date.now() < suppressClickUntil) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);
    window.addEventListener('resize', () => {
      const rect = button.getBoundingClientRect();
      if (button.style.left) place(rect.left, rect.top, true);
    }, {passive:true});
    button.title = 'Hold and drag to move this notification bell';
    button.setAttribute('draggable', 'false');
  }

  function mount() {
    if (path === '/notification.html' || path.endsWith('/notification.html')) return;
    addStyles();
    let button = document.getElementById(BUTTON);
    if (!button) {
      button = document.createElement('button');
      button.id = BUTTON;
      button.type = 'button';
      button.setAttribute('aria-label', 'Notifications');
      button.innerHTML = '<span class="esi-bell-icon" aria-hidden="true">🔔</span><span id="' + BADGE + '"></span>';
      button.addEventListener('click', () => { location.assign('/notification.html'); });
      (document.body || document.documentElement).appendChild(button);
    }
    const icon = button.querySelector('span[aria-hidden="true"]');
    if (icon) icon.classList.add('esi-bell-icon');
    installDrag(button);
    refreshBadge();
  }

  function loadSdk(callback) {
    if (window.firebase && firebase.database && firebase.auth) return callback();
    const sources = [
      'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
      'https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js',
      'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js'
    ];
    let index = 0;
    const loadNext = () => {
      if (window.firebase && firebase.database && firebase.auth) return callback();
      if (index >= sources.length) return callback(new Error('Firebase SDK unavailable'));
      const src = sources[index++];
      const existing = Array.from(document.scripts).find(item => item.src === src);
      if (existing) {
        if (existing.dataset.esiV3Loaded === '1') return loadNext();
        existing.addEventListener('load', loadNext, {once:true});
        existing.addEventListener('error', loadNext, {once:true});
        return;
      }
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = () => { script.dataset.esiV3Loaded = '1'; loadNext(); };
      script.onerror = loadNext;
      (document.head || document.documentElement).appendChild(script);
    };
    loadNext();
  }

  function startFeed() {
    if (feedStarted) return;
    feedStarted = true;
    loadSdk(error => {
      if (error || !window.firebase || !firebase.database || !firebase.auth) return;
      let app;
      try {
        app = firebase.apps.find(item => item.name === 'esi-notification-bell-v3') ||
          firebase.initializeApp(CONFIG, 'esi-notification-bell-v3');
      } catch (error) {
        console.warn('[ESI Bell V3] Firebase setup failed:', error);
        return;
      }
      const auth = app.auth();
      const listen = () => {
        if (!auth.currentUser) return;
        app.database().ref('notifications').orderByChild('timestamp').limitToLast(100).on('value', snapshot => {
          feed = snapshot.val() || {};
          refreshBadge();
        }, error => console.warn('[ESI Bell V3] Notification feed unavailable:', error));
      };
      if (auth.currentUser) listen();
      else auth.signInAnonymously().then(listen).catch(error => console.warn('[ESI Bell V3] Anonymous notification access unavailable:', error));
    });
  }

  function boot() {
    mount();
    startFeed();
    window.addEventListener('storage', event => { if (event.key === 'notif_read_ids') refreshBadge(); });
    window.addEventListener('esi:notifications-updated', event => { feed = event.detail || feed; refreshBadge(); });
    window.addEventListener('pageshow', mount);
    if (window.MutationObserver) {
      const observer = new MutationObserver(() => { if (!document.getElementById(BUTTON)) mount(); });
      observer.observe(document.documentElement, {childList:true,subtree:true});
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, {once:true});
  else boot();
})();
