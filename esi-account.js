/* Elite Scholar Institute — unified account layer.
   One Home-page decision coordinates permanent ESI and guest sessions.
   Permanent credentials are restored across the central and Single Player projects.
   Guest identities remain separate and are never linked or migrated into permanent accounts.
*/
(function () {
  'use strict';
  if (window.ESIAccount) return;

  const CENTRAL_CONFIG = {
    apiKey: "AIzaSyCj-zqKRfpcGVRvfq6vJtk9OXLp0G4n7BU",
    authDomain: "project-76067.firebaseapp.com",
    databaseURL: "https://project-76067-default-rtdb.firebaseio.com",
    projectId: "project-76067",
    storageBucket: "project-76067.firebasestorage.app",
    messagingSenderId: "625734125340",
    appId: "1:625734125340:web:66f843e0b1e41f7baa5cd9"
  };
  const SOLO_CONFIG = {
    apiKey: "AIzaSyD4JwzZUn5RFMWaj1IP5r2cNWFupaeYWV0",
    authDomain: "leadersboard-7dacc.firebaseapp.com",
    databaseURL: "https://leadersboard-7dacc-default-rtdb.firebaseio.com",
    projectId: "leadersboard-7dacc",
    storageBucket: "leadersboard-7dacc.firebasestorage.app",
    messagingSenderId: "855741214857",
    appId: "1:855741214857:web:d943c7c24d78ec581d5658"
  };

  function isHomePage() {
    const p = location.pathname;
    return p === '/' || /\/index\.html$/i.test(p);
  }

  let firebaseSDKPromise = null;
  // Cached before the sign-in button becomes active. The Google popup must be
  // opened synchronously from the user's tap, before any awaited Firebase work.
  let readyAuth = null;
  const PROMPT_SESSION_KEY = 'esi_account_prompt_seen_v1';
  const GUEST_VISIT_SESSION_KEY = 'esi_guest_visit_active_v1';
  const GUEST_NAME_SESSION_KEY = 'esi_guest_display_name_v1';
  let dismissedThisPage = false;
  let accountTransitionBusy = false;
  let fallbackGuestName = null;
  let identityReadyResolve;
  let identityReadyResult = null;
  const identityReadyPromise = new Promise(resolve => { identityReadyResolve = resolve; });
  function finishIdentityReady(result) {
    if (identityReadyResult) return;
    identityReadyResult = result;
    identityReadyResolve(result);
  }
  function ensureFirebaseSDK() {
    if (window.firebase && firebase.auth && firebase.database) return Promise.resolve();
    if (firebaseSDKPromise) return firebaseSDKPromise;
    firebaseSDKPromise = (async () => {
      const base = 'https://www.gstatic.com/firebasejs/10.12.2/';
      const loadScript = url => new Promise((resolve, reject) => {
        const existing = document.querySelector('script[data-esi-firebase-sdk="' + url + '"]');
        if (existing) {
          if (url.includes('firebase-auth') && firebase.auth) return resolve();
          if (url.includes('firebase-database') && firebase.database) return resolve();
          existing.addEventListener('load', resolve, { once: true });
          existing.addEventListener('error', () => reject(new Error('Firebase sign-in libraries could not be loaded. Check your connection and refresh.')), { once: true });
          return;
        }
        const script = document.createElement('script');
        script.src = url;
        script.async = true;
        script.dataset.esiFirebaseSdk = url;
        script.onload = resolve;
        script.onerror = () => reject(new Error('Firebase sign-in libraries could not be loaded. Check your connection and refresh.'));
        document.head.appendChild(script);
      });
      if (!window.firebase) await loadScript(base + 'firebase-app-compat.js');
      const pending = [];
      if (!firebase.auth) pending.push(loadScript(base + 'firebase-auth-compat.js'));
      if (!firebase.database) pending.push(loadScript(base + 'firebase-database-compat.js'));
      await Promise.all(pending);
      if (!window.firebase || !firebase.auth || !firebase.database) {
        throw new Error('Firebase sign-in libraries could not be loaded. Check your connection and refresh.');
      }
    })();
    return firebaseSDKPromise;
  }

  // Start loading Firebase while the page is rendering so the sign-in controls
  // are ready sooner when the account prompt is shown.
  const firebaseSDKWarmup = ensureFirebaseSDK().catch(error => {
    console.warn('[ESI Account] Firebase warm-up deferred:', error && error.message || error);
    return false;
  });

  function getAuth() {
    if (!window.firebase || !firebase.auth) return null;
    const central = getCentralAuth();
    if (isHomePage()) return central;
    // A permanent ESI account uses the central identity on every page.
    // Anonymous/guest play retains its existing leaderboard-project session.
    return central && central.currentUser && !central.currentUser.isAnonymous
      ? central : getSoloAuth();
  }

  let pageScrollLockState = null;
  let pageScrollGuardsInstalled = false;
  function installPageScrollGuards() {
    if (pageScrollGuardsInstalled) return;
    pageScrollGuardsInstalled = true;
    // The overlay must not allow touch/wheel gestures to reach the page beneath it.
    // Gestures that start inside the sign-in panel remain available for panel scrolling.
    const isInsidePanel = target => !!(target && target.closest && target.closest('#esiGoogleAccount .esi-account-panel'));
    document.addEventListener('touchmove', event => {
      if (pageScrollLockState && !isInsidePanel(event.target)) event.preventDefault();
    }, { passive: false, capture: true });
    document.addEventListener('wheel', event => {
      if (pageScrollLockState && !isInsidePanel(event.target)) event.preventDefault();
    }, { passive: false, capture: true });
  }
  function lockPageScroll(locked) {
    if (locked) {
      if (pageScrollLockState || !document.body) return;
      const body = document.body;
      const html = document.documentElement;
      pageScrollLockState = {
        bodyOverflow: body.style.overflow,
        bodyPosition: body.style.position,
        bodyTop: body.style.top,
        bodyWidth: body.style.width,
        htmlOverflow: html.style.overflow,
        scrollY: window.scrollY || window.pageYOffset || 0
      };
      html.style.overflow = 'hidden';
      body.style.overflow = 'hidden';
      body.style.position = 'fixed';
      body.style.top = '-' + pageScrollLockState.scrollY + 'px';
      body.style.width = '100%';
      return;
    }
    if (!pageScrollLockState || !document.body) return;
    const state = pageScrollLockState;
    pageScrollLockState = null;
    const body = document.body;
    const html = document.documentElement;
    html.style.overflow = state.htmlOverflow;
    body.style.overflow = state.bodyOverflow;
    body.style.position = state.bodyPosition;
    body.style.top = state.bodyTop;
    body.style.width = state.bodyWidth;
    window.scrollTo(0, state.scrollY);
  }

  function ensureUI() {
    if (document.getElementById('esiGoogleAccount')) return;
    const style = document.createElement('style');
    style.textContent = `
      #esiGoogleAccount{position:fixed;inset:0;z-index:999999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(2,9,22,.86);backdrop-filter:blur(8px);font:500 14px/1.5 Poppins,Arial,sans-serif;color:#fff;overscroll-behavior:none;touch-action:none}
      #esiGoogleAccount[hidden]{display:none!important}
      #esiGoogleAccount .esi-account-panel{display:block;width:min(440px,100%);max-height:calc(100dvh - 28px);overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:26px 22px 22px;border:1px solid #c9a43a;border-radius:22px;background:linear-gradient(155deg,#10284a,#04142f 72%);box-shadow:0 22px 80px #000a;text-align:center}
      #esiGoogleAccount .esi-account-mark{display:block;width:82px;height:82px;object-fit:cover;margin:0 auto 13px;border-radius:50%;border:2px solid #c9a43a;box-shadow:0 5px 20px #0006}
      #esiGoogleAccount .esi-account-title{font-weight:800;color:#fff;font-size:18px;line-height:1.2;margin:0 0 7px;text-transform:uppercase}
      #esiGoogleAccount .esi-account-copy{font-weight:400;color:#c5d2e8;font-size:12px;line-height:1.55;margin:0 auto 15px;max-width:340px}
      #esiGoogleAccount .esi-tabs{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:0 0 14px;padding:4px;border:1px solid #526681;border-radius:11px;background:#06152b}
      #esiGoogleAccount .esi-tab{border:0;border-radius:8px;padding:10px 6px;background:transparent;color:#c5d2e8;font:700 12px Poppins,Arial;cursor:pointer}
      #esiGoogleAccount .esi-tab.active{background:#d2ad54;color:#07162e}
      #esiGoogleAccount .esi-field{text-align:left;margin:0 0 11px}
      #esiGoogleAccount .esi-field label{display:block;margin:0 0 5px;color:#dce7f8;font-size:11px;font-weight:600}
      #esiGoogleAccount .esi-input-wrap{display:flex;align-items:center;gap:7px;width:100%;border:1px solid #526681;border-radius:10px;background:#071a34;padding:0 10px}
      #esiGoogleAccount .esi-input-wrap:focus-within{border-color:#d2ad54;box-shadow:0 0 0 2px #d2ad5425}
      #esiGoogleAccount .esi-input-wrap input{min-width:0;flex:1;width:100%;height:46px;border:0;outline:0;background:transparent;color:#fff;font:500 14px Poppins,Arial;letter-spacing:.3px}
      #esiGoogleAccount .esi-input-wrap input::placeholder{color:#8193ad}

      #esiGoogleAccount .esi-input-wrap input::selection{background:#dbeafe;color:#12325b}
      #esiGoogleAccount .esi-input-wrap input::-moz-selection{background:#dbeafe;color:#12325b}
      #esiGoogleAccount .esi-input-wrap input{-webkit-appearance:none;appearance:none;user-select:text;-webkit-user-select:text}
      #esiGoogleAccount .esi-input-wrap input{caret-color:#f5d778;-webkit-tap-highlight-color:transparent}
      #esiGoogleAccount .esi-input-wrap input:-webkit-autofill,
      #esiGoogleAccount .esi-input-wrap input:-webkit-autofill:hover,
      #esiGoogleAccount .esi-input-wrap input:-webkit-autofill:focus{
        -webkit-text-fill-color:#fff!important;
        caret-color:#f5d778!important;
        -webkit-box-shadow:0 0 0 1000px #071a34 inset!important;
        box-shadow:0 0 0 1000px #071a34 inset!important;
        transition:background-color 999999s ease-out 0s;
      }

      #esiGoogleAccount .esi-eye{display:grid;place-items:center;flex:0 0 34px;width:34px;height:34px;border:0;border-radius:8px;background:transparent;color:#d2ad54;cursor:pointer}
      #esiGoogleAccount .esi-eye svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
      #esiGoogleAccount .esi-account-action{box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:9px;width:100%;min-height:47px;padding:12px 15px;border:0;border-radius:10px;background:linear-gradient(135deg,#e4c36e,#bd9137);color:#07162e;font-weight:800;font-size:13px;cursor:pointer}
      #esiGoogleAccount .esi-account-action:disabled{opacity:.65;cursor:wait}
      #esiGoogleAccount .esi-account-action.secondary{margin-top:10px;min-height:42px;background:transparent;color:#c5d2e8;border:1px solid #526681;box-shadow:none;font-size:12px}
      #esiGoogleAccount .esi-text-link{display:inline-block;margin:2px 0 12px;padding:0;border:0;background:none;color:#e5c46e;font:600 11px Poppins,Arial;text-decoration:underline;cursor:pointer}
      #esiGoogleAccount .esi-forgot[hidden]{display:none!important}
      #esiResetPanel{position:fixed;inset:0;z-index:1000001;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(2,9,22,.88);backdrop-filter:blur(7px)}
      #esiResetPanel[hidden]{display:none!important}
      #esiResetPanel .esi-reset-card{width:min(360px,100%);padding:23px 20px 19px;border:1px solid #c9a43a;border-radius:18px;background:linear-gradient(155deg,#10284a,#04142f 72%);box-shadow:0 20px 65px #000b;text-align:center}
      #esiResetPanel h3{margin:0 0 7px;color:#fff;font:800 16px Poppins,Arial}
      #esiResetPanel p{margin:0 0 16px;color:#c5d2e8;font:400 11px/1.5 Poppins,Arial}
      #esiResetPanel input{box-sizing:border-box;width:100%;height:46px;margin:0 0 12px;padding:0 12px;border:1px solid #526681;border-radius:10px;outline:0;background:#071a34;color:#fff;font:500 13px Poppins,Arial}
      #esiResetPanel input:focus{border-color:#d2ad54;box-shadow:0 0 0 2px #d2ad5425}
      #esiResetPanel button{width:100%;min-height:44px;border:0;border-radius:10px;background:linear-gradient(135deg,#e4c36e,#bd9137);color:#07162e;font:800 11px Poppins,Arial;cursor:pointer}
      #esiResetPanel button:disabled{opacity:.6;cursor:wait}
      #esiResetPanel .esi-reset-close{margin-top:9px;background:transparent;color:#c5d2e8;border:1px solid #526681}
      #esiResetPanel .esi-reset-status{min-height:16px;margin:11px 0 0;color:#c5d2e8;font:500 10px/1.5 Poppins,Arial;overflow-wrap:anywhere}
      #esiResetPanel .esi-reset-status.error{color:#ffb6b6}
      #esiResetPanel .esi-reset-status.success{color:#8ce5a4}
      #esiGoogleAccount .esi-mode-switch{margin:12px 0 2px;text-align:center;color:#c5d2e8;font-size:11px;line-height:1.6}
      #esiGoogleAccount .esi-mode-switch-link{border:0;padding:0 2px;background:transparent;color:#e5c46e;font:700 11px Poppins,Arial;text-decoration:underline;cursor:pointer}
      #esiGoogleAccount .esi-account-status{font-size:11px;color:#c5d2e8;overflow-wrap:anywhere;margin:12px 0 0;min-height:17px}
      #esiGoogleAccount .esi-google-g{width:19px;height:19px;flex:0 0 19px}
      #esiGoogleAccount .esi-google-signin{margin-top:10px;min-height:45px;background:#fff;color:#202124;border:1px solid #d8deea;font-weight:700}
      #esiGoogleAccount .esi-google-signin[hidden],#esiGoogleAccount .esi-auth-divider[hidden]{display:none!important}
      #esiGoogleAccount .esi-google-signin:disabled{opacity:.65}
      #esiGoogleAccount .esi-auth-divider{display:flex;align-items:center;gap:10px;margin:13px 0 2px;color:#aebdd2;font-size:10px;font-weight:600}
      #esiGoogleAccount .esi-auth-divider:before,#esiGoogleAccount .esi-auth-divider:after{content:"";height:1px;flex:1;background:#526681}
      @media(max-width:520px){#esiGoogleAccount{padding:10px}#esiGoogleAccount .esi-account-panel{padding:22px 17px 18px}}
    `;

    style.textContent += `
      #esiGoogleAccount{background:rgba(248,250,253,.94);backdrop-filter:blur(12px);color:#202124}
      #esiGoogleAccount .esi-account-panel{background:#fff;border:1px solid #dadce0;border-radius:24px;box-shadow:0 12px 40px rgba(60,64,67,.18);color:#202124}
      #esiGoogleAccount .esi-account-title{color:#202124}
      #esiGoogleAccount .esi-account-copy,#esiGoogleAccount .esi-field label,#esiGoogleAccount .esi-account-status{color:#5f6368}
      #esiGoogleAccount .esi-tabs{background:#f1f3f4;border:1px solid #dadce0}
      #esiGoogleAccount .esi-tab{color:#5f6368}
      #esiGoogleAccount .esi-tab.active{background:#e8f0fe;color:#174ea6}
      #esiGoogleAccount .esi-input-wrap{background:#fff;border:1px solid #dadce0}
      #esiGoogleAccount .esi-input-wrap:focus-within{border-color:#1a73e8;box-shadow:0 0 0 2px #1a73e822}
      #esiGoogleAccount .esi-input-wrap input{color:#202124}
      #esiGoogleAccount .esi-input-wrap input::placeholder{color:#80868b}
      #esiGoogleAccount .esi-eye{color:#1a73e8}
      #esiGoogleAccount .esi-account-action{background:#1a73e8;color:#fff;border-radius:999px}
      #esiGoogleAccount .esi-account-action.secondary{background:#fff;color:#1a73e8;border-color:#dadce0}
      #esiGoogleAccount .esi-text-link,#esiGoogleAccount .esi-mode-switch-link{color:#1a73e8}
      #esiGoogleAccount .esi-mode-switch{color:#5f6368}
      #esiGoogleAccount .esi-google-signin{background:#fff;color:#202124;border:1px solid #dadce0;border-radius:999px}
      #esiGoogleAccount .esi-auth-divider{color:#80868b}
      #esiGoogleAccount .esi-auth-divider:before,#esiGoogleAccount .esi-auth-divider:after{background:#dadce0}
      #esiResetPanel{background:rgba(248,250,253,.94)}
      #esiResetPanel .esi-reset-card{background:#fff;border:1px solid #dadce0;box-shadow:0 12px 40px rgba(60,64,67,.18)}
      #esiResetPanel h3{color:#202124}#esiResetPanel p,#esiResetPanel .esi-reset-status{color:#5f6368}
      #esiResetPanel input{background:#fff;color:#202124;border-color:#dadce0}
      #esiResetPanel button{background:#1a73e8;color:#fff;border-radius:999px}
      #esiResetPanel .esi-reset-close{background:#fff;color:#1a73e8;border-color:#dadce0}
    `;
    document.head.appendChild(style);

    const inputReadabilityStyle = document.createElement('style');
    inputReadabilityStyle.id = 'esi-account-input-readability';
    inputReadabilityStyle.textContent = `
      #esiGoogleAccount .esi-input-wrap input,
      #esiGoogleAccount .esi-input-wrap input:-webkit-autofill,
      #esiGoogleAccount .esi-input-wrap input:-webkit-autofill:hover,
      #esiGoogleAccount .esi-input-wrap input:-webkit-autofill:focus,
      #esiGoogleAccount .esi-input-wrap input:-webkit-autofill:active {
        color:#202124!important;-webkit-text-fill-color:#202124!important;
        caret-color:#202124!important;-webkit-box-shadow:0 0 0 1000px #fff inset!important;
        box-shadow:0 0 0 1000px #fff inset!important;background-color:#fff!important;border-radius:9px!important;
      }
      #esiGoogleAccount .esi-input-wrap input::selection{background:#cfe2ff!important;color:#10233d!important}
      #esiGoogleAccount .esi-input-wrap:focus-within{border-color:#1a73e8!important;box-shadow:0 0 0 2px rgba(26,115,232,.16)!important}
    `;
    document.head.appendChild(inputReadabilityStyle);

    const themeReadabilityStyle = document.createElement('style');
    themeReadabilityStyle.id = 'esi-account-theme-readability';
    themeReadabilityStyle.textContent = `
      html[data-theme="dark"] #esiGoogleAccount{background:rgba(2,9,22,.88)!important;color:#f4f7fb!important}
      html[data-theme="dark"] #esiGoogleAccount .esi-account-panel{background:linear-gradient(155deg,#10284a,#04142f 72%)!important;border-color:#c9a43a!important;color:#f4f7fb!important}
      html[data-theme="dark"] #esiGoogleAccount .esi-account-title{color:#fff!important}
      html[data-theme="dark"] #esiGoogleAccount .esi-account-copy,html[data-theme="dark"] #esiGoogleAccount .esi-field label,html[data-theme="dark"] #esiGoogleAccount .esi-account-status,html[data-theme="dark"] #esiGoogleAccount .esi-mode-switch{color:#c5d2e8!important}
      html[data-theme="dark"] #esiGoogleAccount .esi-tabs{background:#06152b!important;border-color:#526681!important}
      html[data-theme="dark"] #esiGoogleAccount .esi-tab{color:#c5d2e8!important}
      html[data-theme="dark"] #esiGoogleAccount .esi-tab.active{background:#d2ad54!important;color:#07162e!important}
      html[data-theme="dark"] #esiGoogleAccount .esi-input-wrap{background:#071a34!important;border-color:#526681!important}
      html[data-theme="dark"] #esiGoogleAccount .esi-input-wrap input,html[data-theme="dark"] #esiGoogleAccount .esi-input-wrap input:-webkit-autofill,html[data-theme="dark"] #esiGoogleAccount .esi-input-wrap input:-webkit-autofill:hover,html[data-theme="dark"] #esiGoogleAccount .esi-input-wrap input:-webkit-autofill:focus,html[data-theme="dark"] #esiGoogleAccount .esi-input-wrap input:-webkit-autofill:active{color:#fff!important;-webkit-text-fill-color:#fff!important;caret-color:#f5d778!important;background:#071a34!important;-webkit-box-shadow:0 0 0 1000px #071a34 inset!important;box-shadow:0 0 0 1000px #071a34 inset!important}
      html[data-theme="dark"] #esiGoogleAccount .esi-input-wrap input::placeholder{color:#8193ad!important}
      html[data-theme="dark"] #esiGoogleAccount .esi-eye{color:#d2ad54!important}
      html[data-theme="dark"] #esiGoogleAccount .esi-text-link,html[data-theme="dark"] #esiGoogleAccount .esi-mode-switch-link{color:#e5c46e!important}
      html[data-theme="dark"] #esiGoogleAccount .esi-account-action.secondary{background:transparent!important;color:#c5d2e8!important;border-color:#526681!important}
      html[data-theme="dark"] #esiResetPanel{background:rgba(2,9,22,.9)!important}
      html[data-theme="dark"] #esiResetPanel .esi-reset-card{background:linear-gradient(155deg,#10284a,#04142f 72%)!important;border-color:#c9a43a!important}
      html[data-theme="dark"] #esiResetPanel h3{color:#fff!important}
      html[data-theme="dark"] #esiResetPanel p,html[data-theme="dark"] #esiResetPanel .esi-reset-status{color:#c5d2e8!important}
      html[data-theme="dark"] #esiResetPanel input{background:#071a34!important;color:#fff!important;border-color:#526681!important}
      html[data-theme="dark"] #esiResetPanel .esi-reset-close{background:transparent!important;color:#c5d2e8!important;border-color:#526681!important}
      html[data-theme="light"] #esiGoogleAccount .esi-input-wrap input,html[data-theme="light"] #esiGoogleAccount .esi-input-wrap input:-webkit-autofill,html[data-theme="light"] #esiGoogleAccount .esi-input-wrap input:-webkit-autofill:hover,html[data-theme="light"] #esiGoogleAccount .esi-input-wrap input:-webkit-autofill:focus,html[data-theme="light"] #esiGoogleAccount .esi-input-wrap input:-webkit-autofill:active{color:#202124!important;-webkit-text-fill-color:#202124!important;caret-color:#202124!important;-webkit-box-shadow:0 0 0 1000px #fff inset!important;box-shadow:0 0 0 1000px #fff inset!important;background:#fff!important}
    `;
    document.head.appendChild(themeReadabilityStyle);


    const root = document.createElement('div');
    root.id = 'esiGoogleAccount';
    root.innerHTML = `
      <div class="esi-account-panel" role="dialog" aria-modal="true" aria-labelledby="esiAccountTitle">
        <img class="esi-account-mark" src="./logo.jpg" alt="Elite Scholar Institute logo" width="82" height="82">
        <h2 class="esi-account-title" id="esiAccountTitle">ELITE SCHOLAR INSTITUTE</h2>
        <p class="esi-account-copy">Create one secure ESI account to keep your learning progress, scores and profile synced across the website and app.</p>
        <div class="esi-tabs" role="tablist">
          <button type="button" class="esi-tab active" data-mode="register">CREATE ACCOUNT</button>
          <button type="button" class="esi-tab" data-mode="login">SIGN IN</button>
        </div>
        <form class="esi-email-form" novalidate>
          <div class="esi-field">
            <label for="esiEmail">Email address</label>
            <div class="esi-input-wrap"><input id="esiEmail" name="email" type="email" autocomplete="email" inputmode="email" placeholder="Enter your email address" required></div>
          </div>
          <div class="esi-field">
            <label for="esiPassword">Password (6+ characters)</label>
            <div class="esi-input-wrap"><input id="esiPassword" name="password" type="password" autocomplete="new-password" inputmode="text" minlength="6" maxlength="128" placeholder="At least 6 characters" required><button type="button" class="esi-eye" data-eye="esiPassword" aria-label="Show password"><svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button></div>
          </div>
          <div class="esi-field esi-confirm-field">
            <label for="esiConfirmPassword">Confirm password</label>
            <div class="esi-input-wrap"><input id="esiConfirmPassword" name="confirmPassword" type="password" autocomplete="new-password" inputmode="text" minlength="6" maxlength="128" placeholder="Re-enter your password"><button type="button" class="esi-eye" data-eye="esiConfirmPassword" aria-label="Show confirm password"><svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button></div>
          </div>
          <button type="button" class="esi-text-link esi-forgot" hidden>Forgot password?</button>
          <button type="submit" class="esi-account-action esi-email-submit">CREATE MY ESI ACCOUNT</button>
        </form>
        <p class="esi-mode-switch"><span class="esi-mode-switch-copy">Already have an account?</span> <button type="button" class="esi-mode-switch-link">Sign in</button></p>
        
        <div class="esi-account-status" aria-live="polite">Preparing ESI secure sign-in…</div>
        <div class="esi-auth-divider">OR</div>
        <button class="esi-account-action esi-google-signin" type="button">
          <svg class="esi-google-g" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.91c-.58 2.96-2.26 5.48-4.73 7.18l7.66 5.94c4.47-4.13 7.14-10.2 7.14-17.59Z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.55 2.56 10.78l7.97-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.86l-7.66-5.94c-2.13 1.43-4.86 2.28-8.25 2.28-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 43.62 14.62 48 24 48Z"/></svg>
          <span class="esi-google-label">Continue with Google</span>
        </button>
        <button class="esi-account-action secondary esi-continue" type="button">Continue without signing in</button>
      </div>`;
    document.body.appendChild(root);
    const resetPanel = document.createElement('div');
    resetPanel.id = 'esiResetPanel';
    resetPanel.hidden = true;
    resetPanel.innerHTML = `
      <section class="esi-reset-card" role="dialog" aria-modal="true" aria-labelledby="esiResetTitle">
        <h3 id="esiResetTitle">RESET YOUR PASSWORD</h3>
        <p>Enter the email address linked to your ESI account. We'll send you a password-reset link.</p>
        <form id="esiResetForm" novalidate>
          <input id="esiResetEmail" type="email" inputmode="email" autocomplete="email" placeholder="Enter your email address" aria-label="Email address" required>
          <button id="esiResetSend" type="submit">SEND PASSWORD RESET LINK TO EMAIL</button>
        </form>
        <button type="button" class="esi-reset-close" id="esiResetClose">BACK TO SIGN IN</button>
        <p class="esi-reset-status" id="esiResetStatus" role="status" aria-live="polite"></p>
      </section>`;
    document.body.appendChild(resetPanel);
    installPageScrollGuards();
    lockPageScroll(true);
    root.querySelectorAll('.esi-tab').forEach(tab => tab.addEventListener('click', () => setAccountMode(tab.dataset.mode)));
    root.querySelector('.esi-email-form').addEventListener('submit', event => { event.preventDefault(); submitEmailForm(); });
    root.querySelector('.esi-mode-switch-link').addEventListener('click', () => setAccountMode(accountMode === 'register' ? 'login' : 'register'));
    root.querySelector('.esi-forgot').addEventListener('click', openForgotPasswordPanel);
    resetPanel.querySelector('#esiResetClose').addEventListener('click', closeForgotPasswordPanel);
    resetPanel.querySelector('#esiResetForm').addEventListener('submit', sendResetEmailFromPanel);
    const googleButton = root.querySelector('.esi-google-signin');
    if (googleButton) googleButton.addEventListener('click', signIn);
    window.addEventListener('focus', checkEmailVerificationAutomatically);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') checkEmailVerificationAutomatically();
    });
    root.querySelector('.esi-continue').addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      void continueAsGuest();
    });
    root.querySelectorAll('.esi-eye').forEach(button => button.addEventListener('click', () => {
      const field = root.querySelector('#' + button.dataset.eye);
      if (!field) return;
      field.type = field.type === 'password' ? 'text' : 'password';
      button.setAttribute('aria-label', field.type === 'password' ? 'Show password' : 'Hide password');
    }));
    root.querySelector('#esiPassword').addEventListener('input', event => { event.target.value = event.target.value.slice(0,128); });
    root.querySelector('#esiConfirmPassword').addEventListener('input', event => { event.target.value = event.target.value.slice(0,128); });
    setAccountMode('register');
  }

  let accountMode = 'register';
  // Hold a Google credential only during explicit account-linking recovery.
  let pendingGoogleCredential = null;
  function setAccountMode(mode) {
    accountMode = mode === 'login' ? 'login' : 'register';
    const root = document.getElementById('esiGoogleAccount');
    if (!root) return;
    root.querySelectorAll('.esi-tab').forEach(tab => tab.classList.toggle('active', tab.dataset.mode === accountMode));
    root.querySelector('.esi-confirm-field').hidden = accountMode !== 'register';
    root.querySelector('.esi-mode-switch-copy').textContent = accountMode === 'register' ? 'Already have an account?' : 'New to ESI?';
    root.querySelector('.esi-mode-switch-link').textContent = accountMode === 'register' ? 'Sign in' : 'Create account';
    const googleButton = root.querySelector('.esi-google-signin');
    const googleDivider = root.querySelector('.esi-auth-divider');
    if (googleButton) googleButton.hidden = false;
    if (googleDivider) googleDivider.hidden = false;
    root.querySelector('.esi-forgot').hidden = accountMode !== 'login';
    root.querySelector('.esi-email-submit').textContent = accountMode === 'login' ? 'SIGN IN TO ESI' : 'CREATE MY ESI ACCOUNT';
    root.querySelector('#esiPassword').autocomplete = accountMode === 'login' ? 'current-password' : 'new-password';
    root.querySelector('#esiConfirmPassword').required = accountMode === 'register';
  }

  function emailErrorMessage(error, mode = accountMode) {
    const code = error && error.code || '';
    const registering = mode === 'register';
    const messages = {
      'auth/email-already-in-use':registering
        ? 'This email already has an ESI account. Please choose Sign In.'
        : 'The email or password is incorrect.',
      'auth/invalid-email':'Enter a valid email address.',
      'auth/weak-password':'Choose a password with at least 6 characters.',
      'auth/wrong-password':'The email or password is incorrect.',
      'auth/invalid-credential':'The email or password is incorrect.',
      'auth/user-not-found':registering
        ? 'We could not find an account to connect. Please check the email or choose Create Account.'
        : 'This email does not have an ESI account. Please choose Create Account.',
      'auth/user-disabled':'This account is unavailable. Please contact ESI support.',
      'auth/too-many-requests':'Too many attempts. Please wait a while and try again.',
      'auth/network-request-failed':'Network error. Check your internet connection and try again.',
      'auth/operation-not-allowed':'We could not complete sign-in. Please check your details and try again.',
      'auth/invalid-api-key':'Sign-in is temporarily unavailable. Please try again later.',
      'esi/secondary-identity-not-linked':'Your ESI account is signed in, but Single Player leaderboard access is not linked to this Gmail. Sign in again with the same ESI Gmail and its current password or Google account. Your saved quiz history is safe.'
    };
    return messages[code] || "We couldn't complete that request. Please check your details and try again.";
  }

  async function offerGooglePasswordManagerSave(email, password) {
    // Offer the successfully verified ESI email/password credential to the
    // browser's password manager (for example, Google Password Manager in Chrome).
    // OAuth/Continue with Google has no separate ESI password to save.
    try {
      if (!navigator.credentials || typeof window.PasswordCredential !== 'function') return;
      const credential = new window.PasswordCredential({
        id: String(email || '').trim().toLowerCase(),
        password: String(password || ''),
        name: 'Elite Scholar Institute'
      });
      await navigator.credentials.store(credential);
    } catch (error) {
      // Password-manager support varies by browser; never block sign-in.
      console.info('[ESI Account] browser password-manager save was unavailable:', error);
    }
  }

  async function submitEmailForm() {
    const root = document.getElementById('esiGoogleAccount');
    const email = String(root.querySelector('#esiEmail').value || '').trim().toLowerCase();
    const password = String(root.querySelector('#esiPassword').value || '');
    const confirm = String(root.querySelector('#esiConfirmPassword').value || '');
    const submit = root.querySelector('.esi-email-submit');
    const existingAuth = getCentralAuth();
    const pendingUser = existingAuth && existingAuth.currentUser;
    if (accountMode === 'register' && pendingUser && !pendingUser.isAnonymous && !pendingUser.emailVerified &&
        pendingUser.email && pendingUser.email.toLowerCase() === email && password.length >= 6) {
      try {
        await pendingUser.sendEmailVerification();
        setStatus('A fresh verification link has been sent. Open the email and tap Verify. When you return to ESI, your email will be checked automatically.');
      } catch (error) { setStatus(emailErrorMessage(error)); }
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setStatus('Enter a valid email address.');
    if (password.length < 6) return setStatus('Your password must be at least 6 characters.');
    if (accountMode === 'register' && password !== confirm) return setStatus('The two passwords do not match.');
    if (accountMode === 'register' && password === email) return setStatus('Choose a password that is different from your email.');
    submit.disabled = true;
    accountTransitionBusy = true;
    try { localStorage.removeItem(OFFLINE_GUEST_MODE_KEY); } catch (_) {}
    submit.textContent = accountMode === 'login' ? 'SIGNING IN…' : 'CREATING ACCOUNT…';
    let centralAuth = null;
    try {
      await ensureFirebaseSDK();
      centralAuth = getCentralAuth();
      if (!centralAuth) throw new Error('The central ESI account service is unavailable.');
      await centralAuth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
      const credential = firebase.auth.EmailAuthProvider.credential(email, password);
      let user;
      if (accountMode === 'register') {
        const current = centralAuth.currentUser;
        if (current && !current.isAnonymous) {
          const currentEmail = String(current.email || '').toLowerCase();
          if (currentEmail !== email) {
            throw new Error('You are already signed in with a different email. Sign out first, then create or connect the intended account.');
          }
          const hasPasswordProvider = Array.isArray(current.providerData) &&
            current.providerData.some(item => item && item.providerId === 'password');
          if (hasPasswordProvider) {
            const alreadyLinked = Object.assign(new Error('This ESI account already has an email password. Choose Sign In instead.'), { code: 'auth/email-already-in-use' });
            throw alreadyLinked;
          }
          // Add an email/password login to the existing Google UID; never create a second account.
          user = (await current.linkWithCredential(credential)).user;
        } else if (current && current.isAnonymous) {
          await centralAuth.signOut();
          user = (await centralAuth.createUserWithEmailAndPassword(email, password)).user;
        } else {
          user = (await centralAuth.createUserWithEmailAndPassword(email, password)).user;
        }
      } else {
        // Use Firebase's dedicated password sign-in operation for login.
        // This avoids routing a password login through the generic credential
        // bridge, while keeping registration/linking behavior unchanged.
        const signedIn = await centralAuth.signInWithEmailAndPassword(email, password);
        user = signedIn.user;
      }
      // Confirm the authenticated session with Firebase before opening the site.
      await user.reload();
      user = centralAuth.currentUser || user;
      if (!user || !user.uid || !user.email ||
          user.email.toLowerCase() !== email) {
        throw new Error('We could not confirm your account. Please try signing in again.');
      }
      if (!user.emailVerified && accountMode === 'register') {
        await user.sendEmailVerification();
        setStatus("We've sent a verification link to your email. Open it to verify your address. When you return, ESI will check automatically. Check Spam/Junk too.");
        root.querySelector('.esi-email-submit').disabled = false;
        root.querySelector('.esi-email-submit').textContent = 'RESEND VERIFICATION EMAIL';
        return;
      }
      let identityCredential = credential;
      if (pendingGoogleCredential) {
        try {
          const linked = await user.linkWithCredential(pendingGoogleCredential);
          user = linked.user;
          identityCredential = pendingGoogleCredential;
          pendingGoogleCredential = null;
          setStatus('Google sign-in and email/password are now linked to the same ESI account.');
        } catch (linkError) {
          if (linkError && linkError.code === 'auth/provider-already-linked') pendingGoogleCredential = null;
          else throw linkError;
        }
      }
      await activateCentralIdentity(identityCredential, centralAuth, { email, password });
      // Final access gate: only dismiss the sign-in screen after Firebase has
      // refreshed and confirmed the same email identity and verified status.
      const confirmedAuth = getCentralAuth();
      const activeUser = confirmedAuth && confirmedAuth.currentUser;
      if (!activeUser) {
        throw new Error('Your sign-in could not be confirmed. Please try again.');
      }
      await activeUser.reload();
      const confirmedUser = confirmedAuth.currentUser;
      if (!confirmedUser || !confirmedUser.uid ||
          !confirmedUser.email ||
          confirmedUser.email.toLowerCase() !== email) {
        throw new Error('Your verified account is not ready yet. Please verify your email and sign in again.');
      }

      dismissedThisPage = true;
      try { localStorage.removeItem(OFFLINE_GUEST_MODE_KEY); } catch (_) {}
      try { sessionStorage.setItem(PROMPT_SESSION_KEY, '1'); } catch (_) {}
      refreshUI(confirmedUser);
      lockPageScroll(false);
      await offerGooglePasswordManagerSave(email, password);
      setStatus('Your ESI account is now signed in.');
    } catch (error) {
      const code = error && error.code || 'unknown';
      const projectId = centralAuth && centralAuth.app && centralAuth.app.options && centralAuth.app.options.projectId || CENTRAL_CONFIG.projectId;
      console.error('[ESI Account] email/password authentication failed', {
        code,
        message: error && error.message || String(error),
        projectId,
        authDomain: centralAuth && centralAuth.app && centralAuth.app.options && centralAuth.app.options.authDomain
      });
      setStatus(emailErrorMessage(error, accountMode));
    } finally {
      accountTransitionBusy = false;
      submit.disabled = false;
      if (!submit.onclick) submit.textContent = accountMode === 'login' ? 'SIGN IN TO ESI' : 'CREATE MY ESI ACCOUNT';
    }
  }


  let verificationCheckRunning = false;
  async function checkEmailVerificationAutomatically() {
    const auth = getCentralAuth();
    const user = auth && auth.currentUser;
    if (!user || user.isAnonymous || user.emailVerified || verificationCheckRunning) return;
    verificationCheckRunning = true;
    try {
      await user.reload();
      const refreshedUser = auth.currentUser;
      if (refreshedUser && refreshedUser.emailVerified) {
        const root = document.getElementById('esiGoogleAccount');
        if (root) {
          root.querySelector('#esiEmail').value = refreshedUser.email || '';
          setAccountMode('login');
          setStatus('Email verified successfully. Sign in with your password to finish connecting your ESI account.');
          root.hidden = false;
          dismissedThisPage = false;
          lockPageScroll(true);
        }
      }
    } catch (error) {
      console.warn('[ESI Account] automatic email verification check failed', error);
    } finally {
      verificationCheckRunning = false;
    }
  }

  function openForgotPasswordPanel() {
    const root = document.getElementById('esiGoogleAccount');
    const panel = document.getElementById('esiResetPanel');
    if (!root || !panel) return;
    const emailInput = panel.querySelector('#esiResetEmail');
    emailInput.value = String(root.querySelector('#esiEmail').value || '').trim();
    panel.querySelector('#esiResetStatus').textContent = '';
    panel.querySelector('#esiResetStatus').className = 'esi-reset-status';
    panel.hidden = false;
    window.setTimeout(() => emailInput.focus(), 0);
  }

  function closeForgotPasswordPanel() {
    const panel = document.getElementById('esiResetPanel');
    if (panel) panel.hidden = true;
  }

  async function sendResetEmailFromPanel(event) {
    event.preventDefault();
    const panel = document.getElementById('esiResetPanel');
    const emailInput = panel.querySelector('#esiResetEmail');
    const button = panel.querySelector('#esiResetSend');
    const status = panel.querySelector('#esiResetStatus');
    const email = String(emailInput.value || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      status.textContent = 'Enter a valid email address.';
      status.className = 'esi-reset-status error';
      emailInput.focus();
      return;
    }
    button.disabled = true;
    button.textContent = 'SENDING RESET LINK…';
    status.textContent = 'Please wait while we send your reset email.';
    status.className = 'esi-reset-status';
    try {
      // Use the already-initialized compat Auth instance for the canonical ESI
      // account project. Avoid creating a second modular Auth instance: sign-in,
      // provider state and password recovery must target the same project/session.
      const centralAuth = getCentralAuth();
      if (!centralAuth) throw new Error('The ESI password-reset service is unavailable. Please refresh and try again.');
      await centralAuth.sendPasswordResetEmail(email);
      status.textContent = 'If an ESI account uses this email, a reset link has been sent. Check Inbox and Spam/Junk.';
      status.className = 'esi-reset-status success';
      button.textContent = 'RESET LINK SENT';
    } catch (error) {
      status.textContent = emailErrorMessage(error);
      status.className = 'esi-reset-status error';
      button.disabled = false;
      button.textContent = 'SEND PASSWORD RESET LINK TO EMAIL';
    }
  }


  function getCentralAuth() {
    if (!window.firebase || !firebase.auth) return null;
    let app = firebase.apps.find(item => item.name === 'esiCentralAccount');
    if (!app) app = firebase.initializeApp(CENTRAL_CONFIG, 'esiCentralAccount');
    return app.auth();
  }

  function getSoloAuth() {
    if (!window.firebase || !firebase.auth) return null;
    let app = firebase.apps.find(item => item.name === 'esiLeaderboardAccount');
    if (!app) app = firebase.initializeApp(SOLO_CONFIG, 'esiLeaderboardAccount');
    return app.auth();
  }

  async function pageUsesCentralIdentity(centralUser) {
    const pageAuth = readyAuth || getAuth();
    if (!pageAuth || !centralUser || !centralUser.email) return false;
    const pageUser = await waitForAuthReady(pageAuth);
    return !!(pageUser && !pageUser.isAnonymous && pageUser.email &&
      String(pageUser.email).trim().toLowerCase() === String(centralUser.email).trim().toLowerCase());
  }

  // One permanent username is shared by Single Player and Multiplayer.
  // The central ESI account database is authoritative; the Single Player
  // leaderboard keeps its own UID-scoped reservation as a compatibility index.
  async function getPermanentUsername() {
    const auth = getCentralAuth();
    if (!auth) return '';
    const user = await waitForAuthReady(auth);
    if (!user || user.isAnonymous || !await pageUsesCentralIdentity(user)) return '';
    const snap = await auth.app.database().ref('mp_users/' + user.uid + '/username').get();
    return String(snap.val() || '').trim();
  }


  // Ensure every permanent ESI account has a zero-score Single Player leaderboard
  // identity immediately. Existing statistics are always preserved.
  async function ensureLeaderboardRegistration() {
    const centralAuth = getCentralAuth();
    if (!centralAuth) return false;
    const centralUser = await waitForAuthReady(centralAuth);
    if (!centralUser || centralUser.isAnonymous || !await pageUsesCentralIdentity(centralUser)) return false;
    const nameSnap = await centralAuth.app.database().ref('mp_users/' + centralUser.uid + '/username').get();
    const name = String(nameSnap.val() || '').trim();
    if (!/^[A-Za-z0-9_]{3,20}$/.test(name)) return false;
    const soloAuth = getSoloAuth();
    const soloUser = soloAuth ? await waitForAuthReady(soloAuth) : null;
    if (!soloUser || soloUser.isAnonymous || String(soloUser.email || '').trim().toLowerCase() !== String(centralUser.email || '').trim().toLowerCase()) return false;
    const soloDb = soloAuth.app.database();
    const lower = name.toLowerCase();
    const reservation = await soloDb.ref('leaderboard_names/' + lower).transaction(current => {
      const owner = current && typeof current === 'object' ? current.uid : current;
      if (owner && owner !== soloUser.uid) return;
      return { uid: soloUser.uid, name };
    }, undefined, false);
    if (!reservation.committed) throw new Error('That username is already reserved in Single Player.');
    const month = new Date().toISOString().slice(0, 7);
    const rowRef = soloDb.ref('leaderboard/' + month + '/' + soloUser.uid);
    const row = await rowRef.transaction(current => ({
      name, quizCount: 0, totalScore: 0, totalSpeed: 0, totalOps: 0,
      avgScore: 0, avgSpeed: 0, rankScore: 0, lastSeen: Date.now(),
      ...(current && typeof current === 'object' ? current : {}), name
    }), undefined, false);
    return !!row.committed;
  }

  async function setPermanentUsername(value) {
    const cleaned = String(value || '').trim();
    if (!/^[A-Za-z0-9_]{3,20}$/.test(cleaned)) throw new Error('Use 3–20 letters, numbers or underscores for your permanent username.');
    const centralAuth = getCentralAuth();
    if (!centralAuth) throw new Error('The ESI account service is unavailable.');
    const centralUser = await waitForAuthReady(centralAuth);
    if (!centralUser || centralUser.isAnonymous) throw new Error('Sign in to your ESI account first.');
    if (!await pageUsesCentralIdentity(centralUser)) throw new Error('The current page is not linked to your signed-in ESI account.');

    // Multiplayer Firebase owns the permanent username. Single Player keeps
    // its own database, UID reservations and score rows, with the same name.
    const soloAuth = getSoloAuth();
    const soloUser = soloAuth ? await waitForAuthReady(soloAuth) : null;
    const centralEmail = String(centralUser.email || '').trim().toLowerCase();
    const soloEmail = String(soloUser && soloUser.email || '').trim().toLowerCase();
    if (!soloUser || soloUser.isAnonymous || !centralEmail || soloEmail !== centralEmail) {
      throw new Error('The Single Player Firebase account link is not ready for this ESI Gmail. Sign in again and retry.');
    }

    const centralUid = centralUser.uid;
    const soloUid = soloUser.uid;
    const lower = cleaned.toLowerCase();
    const centralDb = centralAuth.app.database();
    const soloDb = soloAuth.app.database();
    const profileRef = centralDb.ref('mp_users/' + centralUid);
    const before = await profileRef.get();
    const existing = before.val() || {};
    const previousCentralName = String(existing.username || '').trim();
    const centralNameRef = centralDb.ref('mp_usernames/' + lower);
    const soloNameRef = soloDb.ref('leaderboard_names/' + lower);
    let newCentralReservation = false;
    let newSoloReservation = false;

    const centralReservation = await centralNameRef.transaction(current => {
      if (current && current !== centralUid) return;
      if (!current) newCentralReservation = true;
      return centralUid;
    }, undefined, false);
    if (!centralReservation.committed) throw new Error('That username is already taken in Multiplayer.');

    try {
      const soloReservation = await soloNameRef.transaction(current => {
        const owner = current && typeof current === 'object' ? current.uid : current;
        if (owner && owner !== soloUid) return;
        if (!current) newSoloReservation = true;
        return { uid: soloUid, name: cleaned };
      }, undefined, false);
      if (!soloReservation.committed) throw new Error('That username is already taken in Single Player.');

      // Preserve every leaderboard row and its UID/statistics; mirror only
      // the display name for the most recent 24 monthly leaderboard periods.
      const monthKeys = [];
      const monthCursor = new Date();
      monthCursor.setUTCDate(1);
      for (let i = 0; i < 24; i++) {
        monthKeys.push(monthCursor.toISOString().slice(0, 7));
        monthCursor.setUTCMonth(monthCursor.getUTCMonth() - 1);
      }
      const [rowSnapshots, mpRowSnapshots] = await Promise.all([
        Promise.all(monthKeys.map(month => soloDb.ref('leaderboard/' + month + '/' + soloUid).get())),
        Promise.all(monthKeys.map(month => centralDb.ref('mp_global_lb/' + month + '/' + centralUid).get()))
      ]);
      const rowsToRename = [];
      let previousSoloName = '';
      rowSnapshots.forEach((snapshot, index) => {
        if (!snapshot.exists()) return;
        const row = snapshot.val() || {};
        const rowName = String(row.name || '').trim();
        if (!previousSoloName && rowName) previousSoloName = rowName;
        if (rowName !== cleaned) {
          rowsToRename.push({ ref: soloDb.ref('leaderboard/' + monthKeys[index] + '/' + soloUid), previousName: rowName });
        }
      });
      // Keep every existing Multiplayer monthly leaderboard entry on the same
      // permanent name too; old results retain their UID and ranking statistics.
      mpRowSnapshots.forEach((snapshot, index) => {
        if (!snapshot.exists()) return;
        const row = snapshot.val() || {};
        const rowName = String(row.name || '').trim();
        if (rowName !== cleaned) {
          rowsToRename.push({ ref: centralDb.ref('mp_global_lb/' + monthKeys[index] + '/' + centralUid), previousName: rowName });
        }
      });

      let renamedRows = 0;
      try {
        for (const row of rowsToRename) {
          await row.ref.update({ name: cleaned });
          renamedRows++;
        }
        const profile = await profileRef.transaction(current => {
          const next = current || {};
          return {
            elo: 0, wins: 0, losses: 0, draws: 0, totalMatches: 0,
            bestStreak: 0, xp: 0, level: 1, coins: 0, avatarEmoji: '🎓',
            achievements: {}, favoriteSubject: null, createdAt: Date.now(),
            ...next, uid: centralUid, username: cleaned, usernameLower: lower
          };
        }, undefined, false);
        if (!profile.committed) throw new Error('Your Multiplayer profile changed on another device. Refresh and retry.');
      } catch (writeError) {
        for (let i = renamedRows - 1; i >= 0; i--) {
          const row = rowsToRename[i];
          await row.ref.update({ name: row.previousName }).catch(() => {});
        }
        throw writeError;
      }

      const oldSoloName = previousCentralName || previousSoloName ||
        (() => {
          try {
            const saved = JSON.parse(localStorage.getItem('elite_lb_user_v55') || 'null');
            return saved && saved.uid === soloUid ? String(saved.name || '').trim() : '';
          } catch (_) { return ''; }
        })();

      // Keep old aliases locked if current Firebase rules reject deletes;
      // never risk freeing a name owned by another student.
      if (previousCentralName && previousCentralName.toLowerCase() !== lower) {
        await centralDb.ref('mp_usernames/' + previousCentralName.toLowerCase())
          .transaction(current => current === centralUid ? null : undefined, undefined, false)
          .catch(error => console.warn('[ESI Account] old Multiplayer username reservation cleanup failed:', error && error.message));
      }
      if (oldSoloName && oldSoloName.toLowerCase() !== lower) {
        await soloDb.ref('leaderboard_names/' + oldSoloName.toLowerCase())
          .transaction(current => {
            const owner = current && typeof current === 'object' ? current.uid : current;
            return owner === soloUid ? null : undefined;
          }, undefined, false)
          .catch(error => console.warn('[ESI Account] old Single Player username reservation cleanup failed:', error && error.message));
      }

      try {
        localStorage.setItem('esi_shared_username_v1',
          JSON.stringify({ uid: centralUid, username: cleaned, updatedAt: Date.now() }));
      } catch (_) {}
      await ensureLeaderboardRegistration().catch(error => console.warn('[ESI Account] initial Single Player leaderboard registration deferred:', error && error.message));
      window.dispatchEvent(new CustomEvent('esi:permanent-username-changed', {
        detail: { uid: centralUid, soloUid, username: cleaned, previousUsername: previousCentralName }
      }));
      return cleaned;
    } catch (error) {
      if (newSoloReservation) {
        await soloNameRef.transaction(current => {
          const owner = current && typeof current === 'object' ? current.uid : current;
          return owner === soloUid ? null : undefined;
        }, undefined, false).catch(() => {});
      }
      if (newCentralReservation) {
        await centralNameRef.transaction(current => current === centralUid ? null : undefined, undefined, false).catch(() => {});
      }
      throw error;
    }
  }

  function mergeSavedValue(localValue, cloudValue) {
    if (Array.isArray(localValue) && Array.isArray(cloudValue)) {
      const seen = new Set();
      return [...localValue, ...cloudValue].filter(item => {
        const key = JSON.stringify(item);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }
    if (localValue && cloudValue && typeof localValue === 'object' && typeof cloudValue === 'object' &&
        !Array.isArray(localValue) && !Array.isArray(cloudValue)) {
      const merged = { ...cloudValue };
      Object.keys(localValue).forEach(key => {
        merged[key] = Object.prototype.hasOwnProperty.call(cloudValue, key)
          ? mergeSavedValue(localValue[key], cloudValue[key]) : localValue[key];
      });
      return merged;
    }
    return cloudValue !== null && cloudValue !== undefined ? cloudValue : localValue;
  }

  const LOCAL_ACCOUNT_UID_KEY = 'esi_local_account_uid_v1';
  const LOCAL_ACCOUNT_SNAPSHOT_PREFIX = 'esi_local_snapshot_v1_';

  async function syncSinglePlayerData(centralAuth, options = {}) {
    // Use the same Firebase app instance that singleplay.js uses for
    // leaderboard reads/writes. Older duplicate app instances are not canonical.
    let soloApp = firebase.apps.find(item => item.name === 'esiLeaderboardAccount') ||
      firebase.apps.find(item => item.options &&
        item.options.projectId === 'leadersboard-7dacc' && item.auth().currentUser && !item.auth().currentUser.isAnonymous) ||
      firebase.apps.find(item => item.options && item.options.projectId === 'leadersboard-7dacc' && item.name === '[DEFAULT]');
    if (!soloApp) {
      soloApp = firebase.initializeApp({
        apiKey: 'AIzaSyD4JwzZUn5RFMWaj1IP5r2cNWFupaeYWV0',
        authDomain: 'leadersboard-7dacc.firebaseapp.com',
        databaseURL: 'https://leadersboard-7dacc-default-rtdb.firebaseio.com',
        projectId: 'leadersboard-7dacc',
        storageBucket: 'leadersboard-7dacc.firebasestorage.app',
        messagingSenderId: '855741214857',
        appId: '1:855741214857:web:d943c7c24d78ec581d5658'
      }, 'esiLeaderboardAccount');
    }
    if (!soloApp.options || soloApp.options.projectId !== 'leadersboard-7dacc') return;
    if (!firebase.database || !centralAuth || !centralAuth.currentUser) return;

    const uid = centralAuth.currentUser.uid;
    const allowed = key => {
      if (!/^(elite_|esi_|mp_)/i.test(key)) return false;
      if (/^(elite_fb_cache_|elite_q_cache_)/i.test(key)) return false;
      if (key === LOCAL_ACCOUNT_UID_KEY || key.startsWith(LOCAL_ACCOUNT_SNAPSHOT_PREFIX)) return false;
      return true;
    };
    const collectLocal = () => {
      const values = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && allowed(key)) values[key] = localStorage.getItem(key);
      }
      return values;
    };

    // A browser's localStorage is shared by every Gmail used on that device.
    // Never merge one person's local quiz history into another person's cloud account.
    const previousUid = localStorage.getItem(LOCAL_ACCOUNT_UID_KEY);
    const switchedAccount = !!previousUid && previousUid !== uid;
    let local = collectLocal();
    if (switchedAccount) {
      try {
        localStorage.setItem(LOCAL_ACCOUNT_SNAPSHOT_PREFIX + previousUid, JSON.stringify(local));
      } catch (error) {
        console.warn('[ESI Account] previous account local snapshot could not be saved', error);
      }
      try {
        const sourceUid = options.sourceLocalUid || uid;
        const saved = JSON.parse(localStorage.getItem(LOCAL_ACCOUNT_SNAPSHOT_PREFIX + sourceUid) || '{}');
        local = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
      } catch (_) {
        local = {};
      }
    }

    const ref = centralAuth.app.database().ref('esi_account_data/' + uid + '/singlePlayer');
    // Merge inside a Firebase transaction so two devices signing in or saving
    // history at nearly the same time cannot overwrite each other's snapshots.
    // If the private database rule is missing, this fails before local data changes.
    const transaction = await ref.transaction(current => {
      const cloud = current && typeof current === 'object' && !Array.isArray(current) ? current : {};
      const next = {};
      const keys = new Set([...Object.keys(local), ...Object.keys(cloud)]);
      keys.forEach(key => {
        if (!allowed(key)) return;
        let localValue = null, cloudValue = null;
        try { if (local[key] != null) localValue = JSON.parse(local[key]); } catch (_) { localValue = local[key]; }
        try { if (cloud[key] != null) cloudValue = JSON.parse(cloud[key]); } catch (_) { cloudValue = cloud[key]; }
        // The globally reserved solo username belongs to the Google account,
        // not to whichever browser happens to be signing in.
        const value = key === 'elite_lb_user_v55' && cloudValue != null
          ? cloudValue : mergeSavedValue(localValue, cloudValue);
        const serialized = typeof value === 'string' ? value : JSON.stringify(value);
        if (serialized != null) next[key] = serialized;
      });
      return next;
    }, undefined, false);
    if (!transaction.committed) throw new Error('Single Player cloud merge was not committed.');
    const merged = transaction.snapshot.val() || {};

    if (switchedAccount) {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && allowed(key)) localStorage.removeItem(key);
      }
    }
    Object.entries(merged).forEach(([key, value]) => localStorage.setItem(key, value));
    localStorage.setItem(LOCAL_ACCOUNT_UID_KEY, uid);
    try {
      localStorage.setItem(LOCAL_ACCOUNT_SNAPSHOT_PREFIX + uid, JSON.stringify(merged));
    } catch (error) {
      console.warn('[ESI Account] current account local snapshot could not be saved', error);
    }

    if (!window.__esiSoloStorageSyncInstalled) {
      window.__esiSoloStorageSyncInstalled = true;
      const originalGetItem = Storage.prototype.getItem;
      const originalSetItem = Storage.prototype.setItem;
      const originalRemoveItem = Storage.prototype.removeItem;
      Storage.prototype.setItem = function (key, value) {
        const result = originalSetItem.call(this, key, value);
        if (this === window.localStorage && allowed(String(key)) && centralAuth.currentUser && localStorage.getItem(OFFLINE_GUEST_MODE_KEY) !== '1') {
          const activeUid = centralAuth.currentUser.uid;
          // Keep the offline account snapshot in lockstep with edits, so a deleted
          // quiz cannot return when the user switches accounts and comes back.
          try {
            const snapshotKey = LOCAL_ACCOUNT_SNAPSHOT_PREFIX + activeUid;
            const snapshot = JSON.parse(originalGetItem.call(this, snapshotKey) || '{}');
            snapshot[String(key)] = String(value);
            originalSetItem.call(this, snapshotKey, JSON.stringify(snapshot));
          } catch (error) {
            console.warn('[ESI Account] local snapshot update failed', error);
          }
          const target = centralAuth.app.database().ref('esi_account_data/' + activeUid + '/singlePlayer/' + key);
          target.set(String(value)).catch(error => console.warn('[ESI Account] solo data sync failed', error));
        }
        return result;
      };
      Storage.prototype.removeItem = function (key) {
        const result = originalRemoveItem.call(this, key);
        if (this === window.localStorage && allowed(String(key)) && centralAuth.currentUser && localStorage.getItem(OFFLINE_GUEST_MODE_KEY) !== '1') {
          const activeUid = centralAuth.currentUser.uid;
          // A removal is a tombstone in the local snapshot too; never merge the
          // deleted value back from an older device snapshot.
          try {
            const snapshotKey = LOCAL_ACCOUNT_SNAPSHOT_PREFIX + activeUid;
            const snapshot = JSON.parse(originalGetItem.call(this, snapshotKey) || '{}');
            delete snapshot[String(key)];
            originalSetItem.call(this, snapshotKey, JSON.stringify(snapshot));
          } catch (error) {
            console.warn('[ESI Account] local snapshot removal failed', error);
          }
          const target = centralAuth.app.database().ref('esi_account_data/' + activeUid + '/singlePlayer/' + key);
          target.remove().catch(error => console.warn('[ESI Account] solo data removal sync failed', error));
        }
        return result;
      };
    }

    // Refresh Single Player immediately after its local/cloud snapshot has been
    // restored. The optional monthly leaderboard backup below must not delay the
    // history/performance panels or prevent them from rendering if that backup
    // encounters a Firebase rules/network error.
    const notifySinglePlayerRestored = () => {
      window.__esiSinglePlayerRestorePending = true;
      window.__esiSinglePlayerRestoreAt = Date.now();
      window.dispatchEvent(new CustomEvent('esi:singleplayer-restored', {
        detail: { restoredKeys: Object.keys(merged).length }
      }));
      if (typeof window.refreshSinglePlayerHistoryPerformance === 'function') {
        window.refreshSinglePlayerHistoryPerformance();
      }
    };
    notifySinglePlayerRestored();

    // Back up the actual Single Player Firebase leaderboard records as well as
    // localStorage. This includes monthly results/aggregates used by the leaderboard
    // and performance views, so a fresh browser or APK can recover them.
    const soloUserForBackup = soloApp.auth().currentUser;
    if (soloUserForBackup && !soloUserForBackup.isAnonymous &&
        soloUserForBackup.email && soloUserForBackup.email.toLowerCase() ===
        centralAuth.currentUser.email.toLowerCase()) {
      try {
      const soloDb = soloApp.database();
      const backupRef = centralAuth.app.database().ref('esi_account_data/' + uid + '/singlePlayerFirebase');
      const monthKeys = [];
      const cursor = new Date();
      cursor.setUTCDate(1);
      for (let offset = 0; offset < 36; offset++) {
        monthKeys.push(cursor.toISOString().slice(0, 7));
        cursor.setUTCMonth(cursor.getUTCMonth() - 1);
      }
      const liveRows = {};
      const rowSnapshots = await Promise.all(monthKeys.map(async monthKey => ({
        monthKey,
        row: (await soloDb.ref('leaderboard/' + monthKey + '/' + soloUserForBackup.uid).get()).val()
      })));
      rowSnapshots.forEach(({monthKey,row}) => { if (row && typeof row === 'object') liveRows[monthKey] = row; });
      let saved = {};
      try { saved = (await backupRef.get()).val() || {}; } catch (error) {
        console.warn('[ESI Account] leaderboard backup read blocked by Firebase rules', error);
      }
      const mergedRows = { ...(saved.leaderboards || {}) };
      Object.entries(liveRows).forEach(([monthKey,row]) => {
        const previous = mergedRows[monthKey] || {};
        const merged = { ...previous, ...row };
        ['quizCount','totalScore','totalSpeed','totalOps'].forEach(key => {
          merged[key] = Math.max(Number(previous[key] || 0), Number(row[key] || 0));
        });
        if (merged.quizCount) {
          merged.avgScore = +(merged.totalScore / merged.quizCount).toFixed(1);
          merged.avgSpeed = +(merged.totalSpeed / merged.quizCount).toFixed(1);
        }
        merged.uid = soloUserForBackup.uid;
        mergedRows[monthKey] = merged;
      });
      const nameRecord = (() => { try { return JSON.parse(localStorage.getItem('elite_lb_user_v55') || 'null'); } catch (_) { return null; } })();
      const nameLower = nameRecord && nameRecord.name ? String(nameRecord.name).trim().toLowerCase() : '';
      let nameReservation = saved.nameReservation || null;
      if (nameLower) {
        const reservation = (await soloDb.ref('leaderboard_names/' + nameLower).get()).val();
        if (reservation && reservation.uid === soloUserForBackup.uid) {
          nameReservation = { lower: nameLower, value: reservation };
        }
      }
      await backupRef.set({
        schemaVersion: 2,
        firebaseProject: 'leadersboard-7dacc',
        sourceUid: soloUserForBackup.uid,
        leaderboards: mergedRows,
        nameReservation,
        updatedAt: firebase.database.ServerValue.TIMESTAMP
      });
      // Restore only missing rows from the Gmail-owned backup. Never replace a
      // newer live row or a username reservation belonging to another account.
      const restoreUpdates = {};
      for (const [monthKey,row] of Object.entries(mergedRows)) {
        const live = liveRows[monthKey] || {};
        const merged = { ...row, ...live };
        ['quizCount','totalScore','totalSpeed','totalOps'].forEach(key => {
          merged[key] = Math.max(Number(row[key] || 0), Number(live[key] || 0));
        });
        if (merged.quizCount) {
          merged.avgScore = +(merged.totalScore / merged.quizCount).toFixed(1);
          merged.avgSpeed = +(merged.totalSpeed / merged.quizCount).toFixed(1);
        }
        merged.uid = soloUserForBackup.uid;
        if (!liveRows[monthKey] || JSON.stringify(merged) !== JSON.stringify(liveRows[monthKey])) {
          restoreUpdates['leaderboard/' + monthKey + '/' + soloUserForBackup.uid] = merged;
        }
      }
      if (saved.nameReservation && saved.nameReservation.lower) {
        const reservationRef = soloDb.ref('leaderboard_names/' + saved.nameReservation.lower);
        const reservationNow = (await reservationRef.get()).val();
        if (!reservationNow || reservationNow.uid === soloUserForBackup.uid) {
          restoreUpdates['leaderboard_names/' + saved.nameReservation.lower] = {
            ...saved.nameReservation.value, uid: soloUserForBackup.uid
          };
        }
      }
      if (Object.keys(restoreUpdates).length) await soloDb.ref().update(restoreUpdates);
      } catch (error) {
        // The Gmail-owned localStorage snapshot is already committed above.
        // An optional monthly leaderboard backup failure must not block the
        // Single Player history/performance restore or mark the account sync failed.
        console.warn('[ESI Account] optional leaderboard backup deferred:', error);
      }
    }

    // singleplay.js may have observed its auth change before this cloud restore.
    // Re-run UID-based name recovery now that the correct account's local data is loaded.
    const soloUser = soloApp.auth().currentUser;
    if (soloUser && !soloUser.isAnonymous && typeof window.restoreLeaderboardIdentity === 'function') {
      await window.restoreLeaderboardIdentity(soloUser).catch(error =>
        console.warn('[ESI Account] leaderboard identity recovery deferred', error)
      );
    }

    window.ESIAccount.syncWarning = false;
    // Notify Single Player after localStorage and Firebase leaderboard rows have
    // been restored. Its history/performance panels render once on page load,
    // so they must refresh after this later sign-in restore as well.
    notifySinglePlayerRestored();
    setStatus('Google account connected. Your ESI identity and available progress are synced.');
    return true;
  }

  // Walk account-owned multiplayer structures without changing unrelated players.
  function containsLegacyUid(value, uid) {
    if (value === uid) return true;
    if (Array.isArray(value)) return value.some(item => containsLegacyUid(item, uid));
    if (value && typeof value === 'object') {
      return Object.keys(value).some(key => key === uid || containsLegacyUid(value[key], uid));
    }
    return false;
  }

  function mergeMatchHistory(oldHistory, currentHistory) {
    const combined = { ...(oldHistory || {}), ...(currentHistory || {}) };
    const byMatch = new Map();
    Object.entries(combined).forEach(([key, entry]) => {
      if (!entry || typeof entry !== 'object') { byMatch.set(key, entry); return; }
      const identity = entry.matchId ? 'match:' + entry.matchId :
        (entry.ts != null && entry.opponentUid ? 'fallback:' + entry.opponentUid + ':' + entry.ts : 'key:' + key);
      const previous = byMatch.get(identity);
      // Current Google-account copy wins field conflicts; old-only details survive.
      byMatch.set(identity, previous ? { ...previous, ...entry } : entry);
    });
    const result = {};
    byMatch.forEach((entry, identity) => {
      const key = identity.startsWith('key:') ? identity.slice(4) :
        (entry && entry.matchId ? entry.matchId : identity.replace(/^fallback:/, ''));
      result[key] = entry;
    });
    return result;
  }

  function collectMatchIds(value, output) {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) {
      value.forEach(item => collectMatchIds(item, output));
      return;
    }
    Object.keys(value).forEach(key => {
      if (key === 'matchId' && typeof value[key] === 'string' && value[key]) output.add(value[key]);
      else collectMatchIds(value[key], output);
    });
  }

  function remapLegacyUid(value, oldUid, newUid) {
    if (Array.isArray(value)) return value.map(item => remapLegacyUid(item, oldUid, newUid));
    if (!value || typeof value !== 'object') return value === oldUid ? newUid : value;
    const out = {};
    Object.keys(value).forEach(key => {
      const nextKey = key === oldUid ? newUid : key;
      const nextValue = remapLegacyUid(value[key], oldUid, newUid);
      if (Object.prototype.hasOwnProperty.call(out, nextKey) && out[nextKey] && nextValue &&
          typeof out[nextKey] === 'object' && typeof nextValue === 'object') {
        out[nextKey] = mergeSavedValue(out[nextKey], nextValue);
      } else {
        out[nextKey] = nextValue;
      }
    });
    return out;
  }

  // Capture a device's temporary anonymous profile BEFORE switching to an
  // already-existing Google account. Firebase rules can still authorize reads
  // while auth.currentUser is the anonymous owner of these UID-keyed records.
  async function captureLegacyProfile(auth) {
    const user = auth && auth.currentUser;
    const projectId = auth && auth.app && auth.app.options && auth.app.options.projectId;
    if (!user || !user.isAnonymous || !auth.app.database) return null;
    const uid = user.uid;
    const db = auth.app.database();
    const month = new Date().toISOString().slice(0, 7);
    const out = { projectId, uid, capturedAt: Date.now(), captureWarnings: [] };
    const read = async path => {
      try { const snap = await db.ref(path).get(); return snap.exists() ? snap.val() : null; }
      catch (error) {
        out.captureWarnings.push(path);
        console.warn('[ESI Account] legacy read unavailable:', path, error && error.message);
        return null;
      }
    };
    if (projectId === 'project-76067') {
      out.mpUser = await read('mp_users/' + uid);
      out.mpHistory = await read('mp_match_history/' + uid);
      out.mpFriends = await read('mp_friends/' + uid);
      out.mpFriendRequests = await read('mp_friend_requests/' + uid);
      out.mpFriendRequestsSent = await read('mp_friend_requests_sent/' + uid);
      out.mpNotifications = await read('mp_notifications/' + uid);
      // Preserve tournament, room and challenge participation tied to this temporary UID.
      const allTournaments = await read('mp_tournaments') || {};
      out.mpTournaments = {};
      Object.keys(allTournaments).forEach(id => {
        const item = allTournaments[id];
        if (containsLegacyUid(item, uid)) out.mpTournaments[id] = item;
      });
      const allRooms = await read('mp_rooms') || {};
      out.mpRooms = {};
      Object.keys(allRooms).forEach(id => {
        const item = allRooms[id];
        if (containsLegacyUid(item, uid)) out.mpRooms[id] = item;
      });
      const allChallenges = await read('mp_challenges') || {};
      out.mpChallenges = {};
      Object.keys(allChallenges).forEach(id => {
        const item = allChallenges[id];
        if (containsLegacyUid(item, uid)) out.mpChallenges[id] = item;
      });
      // Keep match state reachable from rooms, tournament brackets and challenges.
      out.mpMatches = {};
      const referencedMatchIds = new Set();
      collectMatchIds(out.mpRooms, referencedMatchIds);
      collectMatchIds(out.mpTournaments, referencedMatchIds);
      collectMatchIds(out.mpChallenges, referencedMatchIds);
      for (const matchId of referencedMatchIds) {
        const match = await read('mp_matches/' + matchId);
        if (match && containsLegacyUid(match, uid)) out.mpMatches[matchId] = match;
      }
      // Read only this player's room-prediction branches; root-wide access is
      // intentionally not required by the private room-prediction rules.
      out.mpRoomPredictions = {};
      for (const roomId of Object.keys(out.mpRooms)) {
        const item = await read('mp_room_predictions/' + roomId);
        if (item && containsLegacyUid(item, uid)) out.mpRoomPredictions[roomId] = item;
      }
      // Friend conversations are stored under a deterministic pair of UIDs.
      // Read only conversations with known friends rather than the entire chat tree.
      out.mpChats = {};
      for (const friendUid of Object.keys(out.mpFriends || {})) {
        const chatId = [uid, friendUid].sort().join('_');
        const chat = await read('mp_chats/' + chatId);
        if (chat) out.mpChats[chatId] = chat;
      }
      // Preserve every monthly leaderboard row, not just the current month.
      const allMpMonths = await read('mp_global_lb') || {};
      out.mpLeaderboards = {};
      Object.keys(allMpMonths).forEach(monthKey => {
        if (allMpMonths[monthKey] && allMpMonths[monthKey][uid]) {
          out.mpLeaderboards[monthKey] = allMpMonths[monthKey][uid];
        }
      });
      out.mpLeaderboard = out.mpLeaderboards[month] || null;
      const lower = out.mpUser && out.mpUser.usernameLower;
      if (lower) {
        const registry = await read('mp_usernames/' + lower);
        if (registry === uid) out.mpUsername = lower;
      }
    } else if (projectId === 'leadersboard-7dacc') {
      // Leaderboard security rules allow a player to read their own UID row,
      // not necessarily the entire public leaderboard root. Read monthly rows
      // by UID instead of requesting /leaderboard (which can be denied and
      // silently lose the old profile during credential-already-in-use migration).
      out.soloLeaderboards = {};
      const monthKeys = [];
      const cursor = new Date();
      cursor.setUTCDate(1);
      for (let offset = 0; offset < 36; offset++) {
        const key = cursor.toISOString().slice(0, 7);
        monthKeys.push(key);
        cursor.setUTCMonth(cursor.getUTCMonth() - 1);
      }
      const soloRows = await Promise.all(monthKeys.map(async monthKey => ({
        monthKey,
        row: await read('leaderboard/' + monthKey + '/' + uid)
      })));
      soloRows.forEach(({ monthKey, row }) => {
        if (row && typeof row === 'object') out.soloLeaderboards[monthKey] = row;
      });
      out.soloLeaderboard = out.soloLeaderboards[month] || null;
      let soloName = null;
      try { soloName = JSON.parse(localStorage.getItem('elite_lb_user_v55') || 'null'); } catch (_) {}
      const lower = soloName && soloName.name ? String(soloName.name).trim().toLowerCase() : '';
      if (lower) {
        const registry = await read('leaderboard_names/' + lower);
        if (registry && registry.uid === uid) out.soloName = { lower, value: registry };
      }
    }
    return out;
  }

  // Restore only into the newly authenticated Google UID. Existing Google
  // profile values win; missing fields and history rows are recovered from
  // the old anonymous profile without deleting the source record.
  async function restoreLegacyProfile(auth, legacy) {
    const user = auth && auth.currentUser;
    if (!legacy || !user || user.isAnonymous || legacy.uid === user.uid) return;
    const projectId = auth.app && auth.app.options && auth.app.options.projectId;
    if (legacy.projectId !== projectId) return;
    const db = auth.app.database();
    const uid = user.uid;
    const read = async path => {
      try { const snap = await db.ref(path).get(); return snap.exists() ? snap.val() : null; }
      catch (_) { return null; }
    };
    const writes = {};
    if (projectId === 'project-76067') {
      // A fresh Google profile may already exist with default zero values.
      // Those defaults must not erase the old anonymous player's progress.
      const markerRef = db.ref('mp_users/' + uid + '/accountMigrations/' + legacy.uid);
      const markerSnap = await markerRef.get().catch(() => null);
      const alreadyMigrated = !!(markerSnap && markerSnap.exists());
      const current = await read('mp_users/' + uid);
      if (legacy.mpUser && !alreadyMigrated) {
        const oldProfile = legacy.mpUser || {};
        const newProfile = current || {};
        const profile = { ...oldProfile, ...newProfile, uid };
        // Keep the established anonymous profile identity and merge nested
        // progress collections instead of letting a freshly-created empty
        // Google profile replace achievements, owned items or flagged questions.
        ['username','usernameLower','avatarEmoji','favoriteSubject','equippedNameColor','equippedTitle','equippedEffect','equippedFrame'].forEach(key => {
          if (oldProfile[key] != null && oldProfile[key] !== '') profile[key] = oldProfile[key];
        });
        ['achievements','shopOwned','flaggedQuestions','activeRooms','hiddenTournaments','dailyMissions'].forEach(key => {
          profile[key] = mergeSavedValue(oldProfile[key] || {}, newProfile[key] || {});
        });
        ['elo','wins','losses','draws','totalMatches','bestStreak','currentWinStreak','xp','level','coins','teamContribSum','teamContribCount','perfectCount','loginStreak'].forEach(key => {
          const oldValue = Number(oldProfile[key] || 0);
          const newValue = Number(newProfile[key] || 0);
          if (Number.isFinite(oldValue) && Number.isFinite(newValue)) {
            profile[key] = (key === 'elo' || key === 'level' || key === 'bestStreak' || key === 'currentWinStreak' || key === 'loginStreak')
              ? Math.max(oldValue, newValue) : oldValue + newValue;
          }
        });
        profile.createdAt = Math.min(Number(oldProfile.createdAt) || Date.now(), Number(newProfile.createdAt) || Date.now());
        if (oldProfile.firstEverMatchAt || newProfile.firstEverMatchAt) {
          profile.firstEverMatchAt = Math.min(Number(oldProfile.firstEverMatchAt) || Infinity, Number(newProfile.firstEverMatchAt) || Infinity);
        }
        profile.lastLoginDate = [oldProfile.lastLoginDate, newProfile.lastLoginDate].filter(Boolean).sort().pop() || null;
        profile.uid = uid;
        writes['mp_users/' + uid] = profile;
      }
      if (legacy.mpHistory) {
        const currentHistory = await read('mp_match_history/' + uid) || {};
        writes['mp_match_history/' + uid] = mergeMatchHistory(
          remapLegacyUid(legacy.mpHistory, legacy.uid, uid), currentHistory
        );
      }
      if (legacy.mpFriends) {
        const currentFriends = await read('mp_friends/' + uid) || {};
        writes['mp_friends/' + uid] = { ...legacy.mpFriends, ...currentFriends };
      }
      if (legacy.mpFriendRequests) {
        const currentRequests = await read('mp_friend_requests/' + uid) || {};
        writes['mp_friend_requests/' + uid] = { ...legacy.mpFriendRequests, ...currentRequests };
      }
      if (legacy.mpFriendRequestsSent) {
        const currentSent = await read('mp_friend_requests_sent/' + uid) || {};
        writes['mp_friend_requests_sent/' + uid] = { ...legacy.mpFriendRequestsSent, ...currentSent };
      }
      if (legacy.mpNotifications) {
        const currentNotifications = await read('mp_notifications/' + uid) || {};
        writes['mp_notifications/' + uid] = mergeSavedValue(
          remapLegacyUid(legacy.mpNotifications, legacy.uid, uid), currentNotifications
        );
      }
      // Restore event records under the Google UID, merging existing account data.
      // Source records are deliberately retained as a recovery copy.
      if (!alreadyMigrated) {
        for (const [id, oldTournament] of Object.entries(legacy.mpTournaments || {})) {
          const target = 'mp_tournaments/' + id;
          const currentTournament = await read(target) || {};
          writes[target] = mergeSavedValue(remapLegacyUid(oldTournament, legacy.uid, uid), currentTournament);
        }
        for (const [id, oldRoom] of Object.entries(legacy.mpRooms || {})) {
          const target = 'mp_rooms/' + id;
          const currentRoom = await read(target) || {};
          writes[target] = mergeSavedValue(remapLegacyUid(oldRoom, legacy.uid, uid), currentRoom);
        }
        for (const [id, oldMatch] of Object.entries(legacy.mpMatches || {})) {
          const target = 'mp_matches/' + id;
          const currentMatch = await read(target) || {};
          writes[target] = mergeSavedValue(remapLegacyUid(oldMatch, legacy.uid, uid), currentMatch);
        }
        for (const [id, oldChallenge] of Object.entries(legacy.mpChallenges || {})) {
          const target = 'mp_challenges/' + id;
          const currentChallenge = await read(target) || {};
          writes[target] = mergeSavedValue(remapLegacyUid(oldChallenge, legacy.uid, uid), currentChallenge);
        }
        for (const [id, oldPrediction] of Object.entries(legacy.mpRoomPredictions || {})) {
          const target = 'mp_room_predictions/' + id;
          const currentPrediction = await read(target) || {};
          writes[target] = mergeSavedValue(remapLegacyUid(oldPrediction, legacy.uid, uid), currentPrediction);
        }
        for (const [oldChatId, oldChat] of Object.entries(legacy.mpChats || {})) {
          const participants = oldChatId.split('_');
          if (participants.length !== 2 || !participants.includes(legacy.uid)) continue;
          const newChatId = participants.map(participant => participant === legacy.uid ? uid : participant).sort().join('_');
          const target = 'mp_chats/' + newChatId;
          const currentChat = await read(target) || {};
          writes[target] = mergeSavedValue(remapLegacyUid(oldChat, legacy.uid, uid), currentChat);
        }
        // Keep the reciprocal side of each friendship pointing at the canonical UID.
        Object.keys(legacy.mpFriends || {}).forEach(friendUid => {
          writes['mp_friends/' + friendUid + '/' + uid] = true;
          writes['mp_friends/' + friendUid + '/' + legacy.uid] = null;
        });
        // Rebuild the counterpart indexes for requests involving the old identity.
        Object.entries(legacy.mpFriendRequestsSent || {}).forEach(([friendUid, request]) => {
          writes['mp_friend_requests/' + friendUid + '/' + uid] = remapLegacyUid(request, legacy.uid, uid);
          writes['mp_friend_requests/' + friendUid + '/' + legacy.uid] = null;
        });
        Object.entries(legacy.mpFriendRequests || {}).forEach(([friendUid, request]) => {
          writes['mp_friend_requests_sent/' + friendUid + '/' + uid] = remapLegacyUid(request, legacy.uid, uid);
          writes['mp_friend_requests_sent/' + friendUid + '/' + legacy.uid] = null;
        });
      }
      if (!alreadyMigrated) {
        const rows = legacy.mpLeaderboards || (legacy.mpLeaderboard ? { [new Date().toISOString().slice(0,7)]: legacy.mpLeaderboard } : {});
        for (const monthKey of Object.keys(rows)) {
          const path = 'mp_global_lb/' + monthKey + '/' + uid;
          const oldRow = rows[monthKey] || {};
          const newRow = await read(path) || {};
          const canonicalName = (writes['mp_users/' + uid] && writes['mp_users/' + uid].username) || (current && current.username) || oldRow.name || newRow.name || '';
          const mergedRow = { ...oldRow, ...newRow, uid, name: canonicalName };
          mergedRow.elo = Math.max(Number(oldRow.elo || 0), Number(newRow.elo || 0));
          ['wins','losses','draws','totalMatches'].forEach(key => {
            mergedRow[key] = Number(oldRow[key] || 0) + Number(newRow[key] || 0);
          });
          writes[path] = mergedRow;
          // Remove the old UID's public leaderboard row in the same atomic
          // migration so one person cannot appear twice in monthly rankings.
          writes['mp_global_lb/' + monthKey + '/' + legacy.uid] = null;
        }
      }
      if (legacy.mpUsername && !alreadyMigrated) {
        const existingNameOwner = await read('mp_usernames/' + legacy.mpUsername);
        const profile = writes['mp_users/' + uid] || current;
        if (existingNameOwner === legacy.uid || existingNameOwner === uid) {
          // The old globally-reserved username is the established multiplayer
          // identity. Move its reservation to the Google UID and release only
          // the target profile's previous reservation if it belongs to that UID.
          if (current && current.usernameLower && current.usernameLower !== legacy.mpUsername) {
            const previousOwner = await read('mp_usernames/' + current.usernameLower);
            if (previousOwner === uid) writes['mp_usernames/' + current.usernameLower] = null;
          }
          writes['mp_usernames/' + legacy.mpUsername] = uid;
          if (profile) {
            profile.usernameLower = legacy.mpUsername;
            profile.username = legacy.mpUser && legacy.mpUser.username || profile.username;
          }
          if (writes['mp_users/' + uid]) writes['mp_users/' + uid] = profile;
        }
      }
      if (!alreadyMigrated) writes['mp_users/' + uid + '/accountMigrations/' + legacy.uid] = { migratedAt: Date.now(), sourceUid: legacy.uid };
    } else if (projectId === 'leadersboard-7dacc') {
      const alreadyMigrated = !!(await read('esi_account_migrations/' + uid + '/' + legacy.uid));
      if (!alreadyMigrated) {
        const rows = legacy.soloLeaderboards || (legacy.soloLeaderboard ? { [new Date().toISOString().slice(0,7)]: legacy.soloLeaderboard } : {});
        for (const monthKey of Object.keys(rows)) {
          const path = 'leaderboard/' + monthKey + '/' + uid;
          const oldRow = rows[monthKey] || {};
          const newRow = await read(path) || {};
          const mergedRow = { ...oldRow, ...newRow, uid, name: oldRow.name || newRow.name };
          ['quizCount','totalScore','totalSpeed','totalOps'].forEach(key => {
            mergedRow[key] = Number(oldRow[key] || 0) + Number(newRow[key] || 0);
          });
          if (mergedRow.quizCount) {
            mergedRow.avgScore = +(mergedRow.totalScore / mergedRow.quizCount).toFixed(1);
            mergedRow.avgSpeed = +(mergedRow.totalSpeed / mergedRow.quizCount).toFixed(1);
          }
          writes[path] = mergedRow;
          // Keep the migrated account as the sole active leaderboard identity.
          writes['leaderboard/' + monthKey + '/' + legacy.uid] = null;
        }
        if (legacy.soloName) {
          const currentName = await read('leaderboard_names/' + legacy.soloName.lower);
          if (!currentName || currentName.uid === legacy.uid || currentName.uid === uid) {
            writes['leaderboard_names/' + legacy.soloName.lower] = { ...legacy.soloName.value, uid };
          }
        }
      }
    }
    if (Object.keys(writes).length) await db.ref().update(writes);
    console.info('[ESI Account] legacy profile migration completed for', projectId);
  }

  async function connectCredentialToProject(auth, credential, accountDetails = null) {
    if (!auth || !credential) return null;
    let current = auth.currentUser;
    const targetEmail = String(accountDetails && accountDetails.email || credential.email || '').trim().toLowerCase();
    // Guest identities are replaced, never linked to permanent accounts.
    if (current && current.isAnonymous) {
      await auth.signOut();
      current = null;
    }
    if (current && !current.isAnonymous && targetEmail &&
        String(current.email || '').trim().toLowerCase() === targetEmail) {
      const hasProvider = Array.isArray(current.providerData) &&
        current.providerData.some(item => item && item.providerId === credential.providerId);
      if (hasProvider) return current;
      // Linking two permanent providers for the same verified email is allowed;
      // this does not link an anonymous guest to the permanent account.
      const linked = await current.linkWithCredential(credential);
      return linked.user;
    }
    try {
      const signed = await auth.signInWithCredential(credential);
      return signed.user;
    } catch (error) {
      // The central ESI project has already validated this email/password.
      // Provision a missing secondary identity; if it already exists with an
      // older password, request a reset from that project instead of failing
      // the otherwise-valid primary sign-in with a misleading duplicate error.
      if (accountDetails && credential.providerId === 'password' &&
          (error && (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential'))) {
        try {
          const created = await auth.createUserWithEmailAndPassword(accountDetails.email, accountDetails.password);
          return created.user;
        } catch (createError) {
          if (createError && createError.code === 'auth/email-already-in-use') {
            // Primary ESI credentials are already valid. A legacy secondary
            // password mismatch must not block access or trigger reset emails.
            return null;
          }
          throw createError;
        }
      }
      throw error;
    }
  }

  // The secondary leaderboard project may contain legacy accounts whose
  // passwords differ from the current central ESI password. Never ask the
  // student to sign in twice: a trusted server verifies the central ID token,
  // resolves the existing secondary UID by the same verified email, and
  // returns a short-lived Firebase custom token for that exact account.
  async function connectSoloIdentityThroughBridge(soloAuth, centralAuth) {
    const centralUser = await waitForAuthReady(centralAuth);
    if (!centralUser || centralUser.isAnonymous || !centralUser.email || !centralUser.emailVerified) {
      throw new Error('A verified permanent ESI account is required to connect the Single Player leaderboard.');
    }
    const idToken = await centralUser.getIdToken();
    const response = await fetch('https://us-central1-project-76067.cloudfunctions.net/linkSoloLeaderboardIdentity', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + idToken,
        'Content-Type': 'application/json'
      },
      body: '{}'
    });
    let payload = {};
    try { payload = await response.json(); } catch (_) {}
    if (!response.ok || !payload.customToken) {
      throw new Error(payload.error || 'The secure Single Player account link is not available yet.');
    }
    const signed = await soloAuth.signInWithCustomToken(payload.customToken);
    const soloUser = signed && signed.user;
    const expectedEmail = String(centralUser.email).trim().toLowerCase();
    if (!soloUser || soloUser.isAnonymous ||
        String(soloUser.email || '').trim().toLowerCase() !== expectedEmail) {
      await soloAuth.signOut().catch(() => {});
      throw new Error('The Single Player account link did not match your signed-in ESI email.');
    }
    return soloUser;
  }

  async function activateCentralIdentity(credential, sourceAuth, accountDetails = null) {
    const centralAuth = getCentralAuth();
    if (!centralAuth || !credential) return;
    const centralApps = firebase.apps.filter(item =>
      item.options && item.options.projectId === CENTRAL_CONFIG.projectId
    );
    const previousGuest = centralAuth.currentUser && centralAuth.currentUser.isAnonymous
      ? centralAuth.currentUser.uid
      : localStorage.getItem(LOCAL_ACCOUNT_UID_KEY) === OFFLINE_GUEST_LOCAL_UID
        ? OFFLINE_GUEST_LOCAL_UID : null;
    if (previousGuest) clearGuestLocalData(previousGuest);
    if (!centralApps.includes(centralAuth.app)) centralApps.push(centralAuth.app);
    if (sourceAuth && sourceAuth.app && sourceAuth.app.options &&
        sourceAuth.app.options.projectId === CENTRAL_CONFIG.projectId &&
        !centralApps.includes(sourceAuth.app)) centralApps.push(sourceAuth.app);
    for (const centralApp of centralApps) {
      await connectCredentialToProject(centralApp.auth(), credential, accountDetails);
    }
    const soloAuth = getSoloAuth();
    const identityDetails = {
      ...(accountDetails || {}),
      email: String(accountDetails && accountDetails.email || centralAuth.currentUser && centralAuth.currentUser.email || '').trim().toLowerCase()
    };
    window.ESIAccount.secondaryIdentityReady = false;
    if (soloAuth) {
      try {
        const directUser = await connectCredentialToProject(soloAuth, credential, identityDetails);
        const directMatches = directUser && !directUser.isAnonymous && directUser.emailVerified === true &&
          String(directUser.email || '').trim().toLowerCase() === identityDetails.email;
        if (!directMatches) await connectSoloIdentityThroughBridge(soloAuth, centralAuth);
        window.ESIAccount.secondaryIdentityReady = !!(soloAuth.currentUser &&
          !soloAuth.currentUser.isAnonymous && soloAuth.currentUser.emailVerified === true &&
          String(soloAuth.currentUser.email || '').trim().toLowerCase() === identityDetails.email);
        if (!window.ESIAccount.secondaryIdentityReady) {
          throw new Error('The secondary Firebase session did not resolve to the signed-in ESI account.');
        }
      } catch (secondaryError) {
        // Retry through the verified server bridge when a legacy password or
        // provider mismatch prevents direct credential reuse.
        try {
          await connectSoloIdentityThroughBridge(soloAuth, centralAuth);
          window.ESIAccount.secondaryIdentityReady = true;
        } catch (bridgeError) {
          window.ESIAccount.secondaryIdentityReady = false;
          window.ESIAccount.leaderboardLinkError = String(bridgeError && bridgeError.message || bridgeError);
          console.warn('[ESI Account] secure Single Player account link failed:', bridgeError && bridgeError.message || bridgeError, secondaryError && secondaryError.code || secondaryError);
        }
      }
    }
    // Keep the capability explicit: Single Player must not claim permanent
    // leaderboard access until its own project has authenticated the linked UID.
    window.ESIAccount.leaderboardLinkWarning = !window.ESIAccount.secondaryIdentityReady;
    if (centralAuth.currentUser && centralAuth.currentUser.email) {
      try { await syncSinglePlayerData(centralAuth); }
      catch (error) {
        console.warn('[ESI Account] solo cloud backup needs database permission', error);
        window.ESIAccount.syncWarning = true;
      }
    }
  }

  function setGoogleButtonLabel(button, message) {
    const label = button && button.querySelector('.esi-google-label');
    if (label) label.textContent = message;
  }

  function setStatus(message) {
    const el = document.querySelector('#esiGoogleAccount .esi-account-status');
    if (el) el.textContent = message;
  }

  function refreshUI(user) {
    const root = document.getElementById('esiGoogleAccount');
    if (!root) return;
    if (!isHomePage()) { root.hidden = true; lockPageScroll(false); return; }
    // Firebase LOCAL persistence is the sign-in memory for this device.
    // A verified permanent account must pass the Home entrance automatically
    // on every reload/navigation; only an explicit sign-out returns to the gate.
    if (user && !user.isAnonymous && user.email && user.emailVerified) {
      dismissedThisPage = true;
      root.hidden = true;
      lockPageScroll(false);
      return;
    }
    if (dismissedThisPage) { root.hidden = true; lockPageScroll(false); return; }
    const signInButton = root.querySelector('.esi-google-signin');
    if ((!user || user.isAnonymous) && dismissedThisPage) {
      root.hidden = true;
      lockPageScroll(false);
      return;
    }
    if (user && !user.isAnonymous && user.emailVerified) {
      const profileNameField = document.getElementById('lbName') || document.getElementById('mpNameInput');
      if (profileNameField && !profileNameField.value && user.displayName) {
        profileNameField.value = user.displayName.replace(/[^A-Za-z0-9_ ]/g, '').replace(/\s+/g, ' ').trim().slice(0, profileNameField.maxLength || 10);
      }
      const label = user.displayName || user.email || 'Google account';
      // A verified session is automatically accepted. No second confirmation
      // or sign-in is required unless the user explicitly signs out.
      root.hidden = true;
      lockPageScroll(false);
      setStatus((user.email || label) + ' is securely connected.');
      setGoogleButtonLabel(signInButton, 'Continue with Google');
      signInButton.disabled = !readyAuth;
    } else if (user && user.isAnonymous) {
      root.hidden = false;
      lockPageScroll(true);
      setStatus('');
      setGoogleButtonLabel(signInButton, 'Continue with Google');
      signInButton.disabled = !readyAuth;
    } else {
      root.hidden = false;
      lockPageScroll(true);
      setStatus(user && !user.isAnonymous ? 'Please verify your email address to finish securing your ESI account.' : 'Create an ESI account or sign in with your email and password.');
      setGoogleButtonLabel(signInButton, 'Continue with Google');
      signInButton.disabled = !readyAuth;
    }
  }

  async function waitForAuth() {
    await ensureFirebaseSDK();
    if (isHomePage()) return getCentralAuth();
    for (let i = 0; i < 100; i++) {
      const auth = getAuth();
      if (auth) return auth;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    throw new Error('ESI account service is still loading. Please refresh and try again.');
  }

  async function waitForAuthReady(auth) {
    const firstUser = await new Promise(resolve => {
      let unsubscribe = () => {};
      unsubscribe = auth.onAuthStateChanged(user => {
        unsubscribe();
        resolve(user || null);
      }, () => {
        unsubscribe();
        resolve(null);
      });
    });
    if (firstUser || isHomePage()) return firstUser;
    for (let i = 0; i < 30; i++) {
      if (auth.currentUser) return auth.currentUser;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    return auth.currentUser || null;
  }

  async function signIn() {
    const button = document.querySelector('#esiGoogleAccount .esi-google-signin');
    if (!button || button.disabled) return;
    // Google always authenticates against the central ESI account project.
    // Single Player and Multiplayer are connected to this identity afterwards.
    const auth = getCentralAuth();
    if (!auth) {
      setStatus('Secure sign-in is still loading. Please wait a moment and try again.');
      return;
    }
    dismissedThisPage = false;
    const root = document.getElementById('esiGoogleAccount');
    if (root) root.hidden = false;
    button.disabled = true;
    setGoogleButtonLabel(button, 'Connecting…');
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const current = auth.currentUser;
    accountTransitionBusy = true;
    try {
      // Guests use normal sign-in; linking is reserved for adding Google to an
      // already permanent password account.
      try { localStorage.removeItem(OFFLINE_GUEST_MODE_KEY); } catch (_) {}
      const currentHasPassword = !!(current && Array.isArray(current.providerData) &&
        current.providerData.some(item => item && item.providerId === 'password'));
      const currentHasGoogle = !!(current && Array.isArray(current.providerData) &&
        current.providerData.some(item => item && item.providerId === 'google.com'));
      const shouldLinkGoogle = !!(current && !current.isAnonymous &&
        current.email && currentHasPassword && !currentHasGoogle);
      const operation = shouldLinkGoogle
        ? current.linkWithPopup(provider)
        : auth.signInWithPopup(provider);
      let credential = null;
      try {
        const result = await operation;
        credential = firebase.auth.GoogleAuthProvider.credentialFromResult(result);
      } catch (error) {
        if (error && (error.code === 'auth/popup-blocked' ||
                      error.code === 'auth/operation-not-supported-in-this-environment')) {
          // Redirect is the reliable fallback where popups are unsupported.
          if (shouldLinkGoogle) await current.linkWithRedirect(provider);
          else await auth.signInWithRedirect(provider);
          return;
        }
        if (error && error.code === 'auth/credential-already-in-use' &&
            current && !current.isAnonymous) {
          throw error;
        } else if (error && error.code === 'auth/account-exists-with-different-credential') {
          // This Gmail already belongs to an ESI password account. Verify that
          // account first, then attach Google sign-in to the same Firebase UID.
          pendingGoogleCredential = firebase.auth.GoogleAuthProvider.credentialFromError(error);
          if (!pendingGoogleCredential) throw error;
          const existingEmail = String(error.email || '').trim().toLowerCase();
          setAccountMode('login');
          const emailField = document.querySelector('#esiGoogleAccount #esiEmail');
          if (emailField && existingEmail) emailField.value = existingEmail;
          setStatus('This Gmail already has an ESI password account. Sign in with that same email and password once to link Google sign-in securely. Your existing ESI data will remain on the same account.');
          return;
        } else {
          throw error;
        }
      }
      if (credential) await activateCentralIdentity(credential, auth);
      // Verify the final central ESI session before granting access.
      const confirmedAuth = getCentralAuth();
      let confirmedUser = confirmedAuth && confirmedAuth.currentUser;
      if (!confirmedUser || confirmedUser.isAnonymous) {
        throw new Error('Your account session could not be confirmed. Please try again.');
      }
      await confirmedUser.reload();
      confirmedUser = confirmedAuth.currentUser;
      if (!confirmedUser || confirmedUser.isAnonymous || !confirmedUser.uid || !confirmedUser.email) {
        throw new Error('Your account session could not be confirmed. Please try signing in again.');
      }
      // index.html resets this visit flag on every homepage load, so a refresh
      // always presents the sign-in gate even when Firebase remembers the user.
      dismissedThisPage = true;
      try { localStorage.removeItem(OFFLINE_GUEST_MODE_KEY); } catch (_) {}
      try { sessionStorage.setItem(PROMPT_SESSION_KEY, '1'); } catch (_) {}
      refreshUI(confirmedUser);
      lockPageScroll(false);
      setStatus(window.ESIAccount.syncWarning
        ? 'Google account connected, but single-player cloud sync was blocked. Your local records have not been deleted.'
        : window.ESIAccount.legacyMigrationWarning
          ? 'Google account connected. Some older profile records could not be migrated; they remain in the previous profile.'
          : 'Google account connected. Your saved ESI account data has been restored where available.');
    } catch (error) {
      console.error('[ESI Account] Google sign-in failed', {
        code: error && error.code || 'unknown',
        message: error && error.message || String(error),
        authDomain: auth && auth.app && auth.app.options && auth.app.options.authDomain,
        projectId: auth && auth.app && auth.app.options && auth.app.options.projectId
      });
      const code = error && error.code || '';
      const friendly = code === 'auth/unauthorized-domain'
        ? 'This website address is not authorized for sign-in. Please contact ESI support.'
        : code === 'auth/popup-closed-by-user'
          ? 'The sign-in window was closed before authentication finished.'
          : code === 'auth/operation-not-allowed' || code === 'auth/invalid-api-key'
            ? 'Sign-in is temporarily unavailable. Please try again later.'
            : (error && error.code === 'esi/secondary-identity-not-linked' ? error.message : 'Google sign-in could not be completed. Please try again.');
      setStatus(friendly);
      button.disabled = false;
      setGoogleButtonLabel(button, 'Continue with Google');
    } finally {
      accountTransitionBusy = false;
    }
  }

  const OFFLINE_GUEST_MODE_KEY = 'esi_offline_guest_mode_v1';
  const OFFLINE_GUEST_LOCAL_UID = 'offline-guest';

  function accountScopedLocalKey(key) {
    return /^(elite_|esi_|mp_)/i.test(key) &&
      !/^(elite_fb_cache_|elite_q_cache_)/i.test(key) &&
      key !== LOCAL_ACCOUNT_UID_KEY &&
      !key.startsWith(LOCAL_ACCOUNT_SNAPSHOT_PREFIX);
  }

  function switchLocalAccountScope(uid) {
    const previousUid = localStorage.getItem(LOCAL_ACCOUNT_UID_KEY);
    if (previousUid === uid) return;
    const collect = () => {
      const values = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && accountScopedLocalKey(key)) values[key] = localStorage.getItem(key);
      }
      return values;
    };
    let next = collect();
    if (previousUid) {
      try { localStorage.setItem(LOCAL_ACCOUNT_SNAPSHOT_PREFIX + previousUid, JSON.stringify(next)); } catch (_) {}
      try {
        const saved = JSON.parse(localStorage.getItem(LOCAL_ACCOUNT_SNAPSHOT_PREFIX + uid) || '{}');
        next = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
      } catch (_) { next = {}; }
    } else {
      try {
        const saved = JSON.parse(localStorage.getItem(LOCAL_ACCOUNT_SNAPSHOT_PREFIX + uid) || '{}');
        next = { ...(saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {}), ...next };
      } catch (_) {}
    }
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && accountScopedLocalKey(key)) localStorage.removeItem(key);
    }
    Object.entries(next).forEach(([key, value]) => localStorage.setItem(key, value));
    localStorage.setItem(LOCAL_ACCOUNT_UID_KEY, uid);
    try { localStorage.setItem(LOCAL_ACCOUNT_SNAPSHOT_PREFIX + uid, JSON.stringify(next)); } catch (_) {}
  }

  function migrateOfflineGuestQuestionIds(uid) {
    if (!uid) return;
    try {
      const guest = readLocalAnsweredIds(OFFLINE_GUEST_LOCAL_UID);
      const target = new Set(readLocalAnsweredIds(uid));
      guest.forEach(id => target.add(id));
      localStorage.setItem(localAnsweredKey(uid), JSON.stringify([...target]));
    } catch (error) {
      console.warn('[ESI Account] offline guest question history remains local:', error);
    }
  }

  function guestDisplayName() {
    try {
      let name = sessionStorage.getItem(GUEST_NAME_SESSION_KEY) || '';
      if (!/^Scholar\d{4}$/.test(name)) {
        name = 'Scholar' + String(1000 + Math.floor(Math.random() * 9000));
        sessionStorage.setItem(GUEST_NAME_SESSION_KEY, name);
      }
      window.ESIGuestName = name;
      return name;
    } catch (_) {
      if (!/^Scholar\d{4}$/.test(fallbackGuestName || '')) {
        fallbackGuestName = 'Scholar' + String(1000 + Math.floor(Math.random() * 9000));
      }
      window.ESIGuestName = fallbackGuestName;
      return fallbackGuestName;
    }
  }

  function isPageReload() {
    try {
      const entry = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
      if (entry && entry.type) return entry.type === 'reload';
      return !!(performance.navigation && performance.navigation.type === 1);
    } catch (_) { return false; }
  }

  function clearGuestLocalData(...uids) {
    const ids = new Set(uids.filter(Boolean));
    try {
      const activeUid = localStorage.getItem(LOCAL_ACCOUNT_UID_KEY);
      const guestScope = !activeUid || activeUid === OFFLINE_GUEST_LOCAL_UID || ids.has(activeUid);
      if (guestScope) {
        if (activeUid) ids.add(activeUid);
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const key = localStorage.key(i);
          if (key && accountScopedLocalKey(key)) localStorage.removeItem(key);
        }
        localStorage.removeItem(LOCAL_ACCOUNT_UID_KEY);
      }
      ids.forEach(uid => localStorage.removeItem(LOCAL_ACCOUNT_SNAPSHOT_PREFIX + uid));
      localStorage.removeItem(OFFLINE_GUEST_MODE_KEY);
    } catch (error) {
      console.warn('[ESI Account] temporary guest data cleanup was incomplete:', error);
    }
    try { sessionStorage.removeItem(GUEST_NAME_SESSION_KEY); } catch (_) {}
    try { delete window.ESIGuestName; } catch (_) {}
  }

  async function establishGuestFirebaseSessions() {
    await ensureFirebaseSDK();
    const centralAuth = getCentralAuth();
    const soloAuth = getSoloAuth();
    if (!centralAuth || !soloAuth) throw new Error('The ESI guest account service is unavailable.');
    const projectIds = new Set([CENTRAL_CONFIG.projectId, SOLO_CONFIG.projectId]);
    const allAuths = firebase.apps
      .filter(app => app.options && projectIds.has(app.options.projectId))
      .map(app => app.auth());
    for (const auth of [...new Set([...allAuths, centralAuth, soloAuth])]) {
      if (auth.currentUser && !auth.currentUser.isAnonymous) await auth.signOut();
    }
    const displayName = guestDisplayName();
    for (const auth of [centralAuth, soloAuth]) {
      if (!auth.currentUser) await auth.signInAnonymously();
      if (!auth.currentUser || !auth.currentUser.isAnonymous) {
        throw new Error('Could not establish the temporary ESI guest session.');
      }
      if (auth.currentUser.displayName !== displayName) {
        await auth.currentUser.updateProfile({ displayName }).catch(error =>
          console.warn('[ESI Account] temporary display name could not be set:', error));
      }
    }
    // Anonymous data stays under this Firebase UID; it is not automatically
    // merged into a permanent Google account.
    if (localStorage.getItem(LOCAL_ACCOUNT_UID_KEY) === OFFLINE_GUEST_LOCAL_UID) {
      localStorage.setItem(LOCAL_ACCOUNT_UID_KEY, centralAuth.currentUser.uid);
    } else {
      switchLocalAccountScope(centralAuth.currentUser.uid);
    }
    return true;
  }

  window.addEventListener('online', () => {
    if (localStorage.getItem(OFFLINE_GUEST_MODE_KEY) !== '1' || accountTransitionBusy) return;
    accountTransitionBusy = true;
    establishGuestFirebaseSessions().then(() => {
      localStorage.removeItem(OFFLINE_GUEST_MODE_KEY);
      setStatus('')
    }).catch(error => {
      console.warn('[ESI Account] offline guest sync will retry:', error);
    }).finally(() => { accountTransitionBusy = false; });
  });

  async function continueAsGuest() {
    const root = document.getElementById('esiGoogleAccount');
    const button = root && root.querySelector('.esi-continue');
    if (button) { button.disabled = true; button.textContent = 'Starting temporary visit…'; }
    accountTransitionBusy = true;
    try {
      await ensureFirebaseSDK();
      const centralAuth = getCentralAuth();
      const soloAuth = getSoloAuth();
      const projectIds = new Set([CENTRAL_CONFIG.projectId, SOLO_CONFIG.projectId]);
      const allAuths = firebase.apps
        .filter(app => app.options && projectIds.has(app.options.projectId))
        .map(app => app.auth());
      // Every guest choice starts a clean temporary visit; never reuse an
      // anonymous UID or carry a previous guest's performance forward.
      clearGuestLocalData(
        centralAuth && centralAuth.currentUser && centralAuth.currentUser.isAnonymous ? centralAuth.currentUser.uid : null,
        soloAuth && soloAuth.currentUser && soloAuth.currentUser.isAnonymous ? soloAuth.currentUser.uid : null
      );
      for (const auth of [...new Set([...allAuths, centralAuth, soloAuth].filter(Boolean))]) {
        if (auth.currentUser) await auth.signOut();
      }
      if (!navigator.onLine) {
        switchLocalAccountScope(OFFLINE_GUEST_LOCAL_UID);
        localStorage.setItem(OFFLINE_GUEST_MODE_KEY, '1');
        sessionStorage.setItem(GUEST_VISIT_SESSION_KEY, '1');
        guestDisplayName();
        dismissedThisPage = true;
        if (root) root.hidden = true;
        lockPageScroll(false);
        setStatus('You are continuing in a temporary offline visit. This visit is not saved to an account.');
        finishIdentityReady({ ready: true, offline: true, anonymous: true });
        return true;
      }
      await establishGuestFirebaseSessions();
      localStorage.removeItem(OFFLINE_GUEST_MODE_KEY);
      sessionStorage.setItem(GUEST_VISIT_SESSION_KEY, '1');
      dismissedThisPage = true;
      if (root) root.hidden = true;
      lockPageScroll(false);
      setStatus('')
      finishIdentityReady({ ready: true, anonymous: true });
      return true;
    } catch (error) {
      console.error('[ESI Account] temporary visit setup failed:', error);
      const message = String(error && (error.code || error.message) || '').toLowerCase();
      const networkFailure = !navigator.onLine ||
        /network-request-failed|network error|offline|timeout|unavailable|failed to fetch|internet/.test(message);
      if (networkFailure) {
        try { switchLocalAccountScope(OFFLINE_GUEST_LOCAL_UID); } catch (_) {}
        try { localStorage.setItem(OFFLINE_GUEST_MODE_KEY, '1'); } catch (_) {}
        try { sessionStorage.setItem(GUEST_VISIT_SESSION_KEY, '1'); guestDisplayName(); } catch (_) {}
        dismissedThisPage = true;
        if (root) root.hidden = true;
        lockPageScroll(false);
        setStatus('You are continuing in a temporary offline visit. This visit is not saved to an account.');
        finishIdentityReady({ ready: true, offline: true, anonymous: true });
        return true;
      }
      if (root) root.hidden = false;
      lockPageScroll(true);
      setStatus('Could not start your visit. Please check your connection and try again.');
      return false;
    } finally {
      accountTransitionBusy = false;
      if (button) { button.disabled = false; button.textContent = 'Continue without signing in'; }
    }
  }

  async function signOut() {
    if (accountTransitionBusy) return false;
    accountTransitionBusy = true;
    try {
      await ensureFirebaseSDK();
      const centralAuth = getCentralAuth();
      const soloAuth = getSoloAuth();
      const accountAuths = [...new Set([centralAuth, soloAuth].filter(Boolean))];
      await Promise.all(accountAuths.map(auth => auth.signOut()));
      try { sessionStorage.removeItem(GUEST_VISIT_SESSION_KEY); } catch (_) {}
      try { sessionStorage.removeItem(GUEST_NAME_SESSION_KEY); } catch (_) {}
      try { localStorage.removeItem(OFFLINE_GUEST_MODE_KEY); } catch (_) {}
      return true;
    } catch (error) {
      console.error('[ESI Account] sign-out failed', error);
      setStatus('Could not sign out. Please try again.');
      return false;
    } finally {
      accountTransitionBusy = false;
    }
  }

  async function init() {
    const showAccountGate = isHomePage();
    if (showAccountGate) {
      ensureUI();
      const entryRoot = document.getElementById('esiGoogleAccount');
      if (entryRoot) entryRoot.hidden = true;
    }
    lockPageScroll(false);
    try {
      await ensureFirebaseSDK();
      const centralAuth = getCentralAuth();
      const soloAuth = getSoloAuth();
      if (!centralAuth || !soloAuth) throw new Error('The ESI account service is unavailable.');
      readyAuth = centralAuth;
      await Promise.all([
        centralAuth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(error =>
          console.warn('[ESI Account] central persistence setting unavailable:', error)),
        soloAuth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(error =>
          console.warn('[ESI Account] Single Player persistence setting unavailable:', error))
      ]);

      if (showAccountGate) {
        const result = await centralAuth.getRedirectResult().catch(error => {
          console.error('[ESI Account] redirect result failed', {
            code: error && error.code || 'unknown',
            message: error && error.message || String(error),
            authDomain: centralAuth.app && centralAuth.app.options && centralAuth.app.options.authDomain,
            projectId: centralAuth.app && centralAuth.app.options && centralAuth.app.options.projectId
          });
          const code = error && error.code || '';
          setStatus(code === 'auth/unauthorized-domain' ? 'This website address is not authorized for sign-in. Please contact ESI support.' : 'Google sign-in did not finish. Please try again.');
          return null;
        });
        if (result && result.user) {
          const redirectCredential = firebase.auth.GoogleAuthProvider.credentialFromResult(result);
          if (redirectCredential) await activateCentralIdentity(redirectCredential, centralAuth);
        }
      }

      let centralUser = await waitForAuthReady(centralAuth);
      let soloUser = await waitForAuthReady(soloAuth);
      readyAuth = centralUser && !centralUser.isAnonymous ? centralAuth : (showAccountGate ? centralAuth : soloAuth);
      const guestVisitActive = sessionStorage.getItem(GUEST_VISIT_SESSION_KEY) === '1' && !isPageReload();
      if (isPageReload()) {
        try { sessionStorage.removeItem(GUEST_VISIT_SESSION_KEY); } catch (_) {}
        // Anonymous access is a visit, not an account. Discard its local
        // performance records and Firebase guest sessions on every refresh.
        if ((centralUser && centralUser.isAnonymous) || (soloUser && soloUser.isAnonymous)) {
          clearGuestLocalData(
            centralUser && centralUser.isAnonymous ? centralUser.uid : null,
            soloUser && soloUser.isAnonymous ? soloUser.uid : null
          );
          await Promise.all([centralAuth, soloAuth].map(async auth => {
            if (auth.currentUser && auth.currentUser.isAnonymous) await auth.signOut();
          }));
          centralUser = centralAuth.currentUser;
          soloUser = soloAuth.currentUser;
        }
      }
      const offlineGuestMode = localStorage.getItem(OFFLINE_GUEST_MODE_KEY) === '1';
      const refreshGuestVisit = offlineGuestMode && guestVisitActive && isPageReload();
      const abandonedGuestVisit = offlineGuestMode && !guestVisitActive;
      if (refreshGuestVisit || abandonedGuestVisit) {
        const previousGuestLocalUid = localStorage.getItem(LOCAL_ACCOUNT_UID_KEY);
        clearGuestLocalData(centralUser && centralUser.isAnonymous ? centralUser.uid : null,
          soloUser && soloUser.isAnonymous ? soloUser.uid : null,
          (refreshGuestVisit || abandonedGuestVisit) ? previousGuestLocalUid : null);
        for (const auth of [centralAuth, soloAuth]) {
          if (auth.currentUser && auth.currentUser.isAnonymous) await auth.signOut();
        }
        centralUser = centralAuth.currentUser;
        soloUser = soloAuth.currentUser;
        if (refreshGuestVisit) {
          if (navigator.onLine) {
            await establishGuestFirebaseSessions();
            localStorage.removeItem(OFFLINE_GUEST_MODE_KEY);
          } else {
            switchLocalAccountScope(OFFLINE_GUEST_LOCAL_UID);
            localStorage.setItem(OFFLINE_GUEST_MODE_KEY, '1');
            guestDisplayName();
          }
          centralUser = await waitForAuthReady(centralAuth);
          soloUser = await waitForAuthReady(soloAuth);
        } else {
          try { sessionStorage.removeItem(GUEST_VISIT_SESSION_KEY); } catch (_) {}
        }
      }
      if (localStorage.getItem(OFFLINE_GUEST_MODE_KEY) === '1' && navigator.onLine) {
        accountTransitionBusy = true;
        try {
          await establishGuestFirebaseSessions();
          localStorage.removeItem(OFFLINE_GUEST_MODE_KEY);
        } catch (error) {
          console.warn('[ESI Account] reconnecting offline guest session will retry:', error);
        } finally {
          accountTransitionBusy = false;
        }
        centralUser = await waitForAuthReady(centralAuth);
        soloUser = await waitForAuthReady(soloAuth);
      }
      if (localStorage.getItem(OFFLINE_GUEST_MODE_KEY) === '1') {
        if (centralUser && !centralUser.isAnonymous) await centralAuth.signOut();
        if (soloUser && !soloUser.isAnonymous) await soloAuth.signOut();
        centralUser = centralAuth.currentUser;
        soloUser = soloAuth.currentUser;
      }

      // Reconnect the legacy Single Player identity automatically on every
      // visit. A previous bridge outage must not strand a valid central ESI
      // session or require the student to sign in a second time. The server
      // bridge resolves the existing secondary UID by verified email, so old
      // leaderboard rows remain attached to their original owner.
      if (centralUser && !centralUser.isAnonymous && centralUser.email && centralUser.emailVerified) {
        const soloEmailBeforeReconnect = String(soloUser && soloUser.email || '').trim().toLowerCase();
        const centralEmailBeforeReconnect = String(centralUser.email || '').trim().toLowerCase();
        if (!soloUser || soloUser.isAnonymous || soloEmailBeforeReconnect !== centralEmailBeforeReconnect || soloUser.emailVerified !== true) {
          try {
            await connectSoloIdentityThroughBridge(soloAuth, centralAuth);
            soloUser = await waitForAuthReady(soloAuth);
            window.ESIAccount.secondaryIdentityReady = !!(soloUser && !soloUser.isAnonymous &&
              soloUser.emailVerified === true &&
              String(soloUser.email || '').trim().toLowerCase() === centralEmailBeforeReconnect);
            window.ESIAccount.leaderboardLinkError = '';
          } catch (reconnectError) {
            window.ESIAccount.secondaryIdentityReady = false;
            window.ESIAccount.leaderboardLinkError = String(reconnectError && reconnectError.message || reconnectError);
            console.warn('[ESI Account] automatic Single Player identity reconnect deferred:', reconnectError && reconnectError.message || reconnectError);
          }
        }
      }

      // Single Player permanent access requires both Firebase projects to be
      // authenticated as the same Gmail; central-only sessions silently skipped scores.
      const centralEmail = String(centralUser && centralUser.email || '').trim().toLowerCase();
      const soloEmail = String(soloUser && soloUser.email || '').trim().toLowerCase();
      const centralPermanentAccount = !!(centralUser && !centralUser.isAnonymous &&
        centralUser.uid && centralEmail);
      const samePermanentAccount = !!(centralPermanentAccount && soloUser && !soloUser.isAnonymous &&
        soloUser.uid && soloEmail && soloEmail === centralEmail);
      const sameGuestAccount = !!(centralUser && soloUser &&
        centralUser.isAnonymous && soloUser.isAnonymous);
      const offlineGuest = localStorage.getItem(OFFLINE_GUEST_MODE_KEY) === '1';
      // Home is the only account entrance. A valid central ESI account can
      // use the rest of the platform while its optional Solo leaderboard
      // project session is reconnecting.
      const identityReady = centralPermanentAccount || (!showAccountGate && (sameGuestAccount || offlineGuest) && guestVisitActive);

      if (identityReady) {
        if (sameGuestAccount || offlineGuest) guestDisplayName();
        dismissedThisPage = true;
        if (showAccountGate) {
          const entryRoot = document.getElementById('esiGoogleAccount');
          if (entryRoot) entryRoot.hidden = true;
        }
        lockPageScroll(false);
        if (centralUser && !offlineGuest) {
          await syncSinglePlayerData(centralAuth).catch(error => {
            console.warn('[ESI Account] account data restore deferred:', error);
            window.ESIAccount.syncWarning = true;
          });
        }
        window.ESIAccount.secondaryIdentityReady = !!samePermanentAccount;
        window.ESIAccount.leaderboardLinkWarning = !!(centralPermanentAccount && !samePermanentAccount);
        finishIdentityReady({
          ready: true,
          anonymous: !!(sameGuestAccount || offlineGuest),
          offline: offlineGuest,
          user: centralUser || null
        });
      } else {
        dismissedThisPage = false;
        if (showAccountGate) {
          const entryRoot = document.getElementById('esiGoogleAccount');
          if (entryRoot) entryRoot.hidden = false;
          lockPageScroll(true);
          refreshUI(centralUser);
          if (centralUser && !centralUser.isAnonymous && centralUser.email) {
            setStatus('Your ESI account is remembered, but Single Player is not connected to the same Gmail on this device. Sign in once to finish restoring your account.');
          } else {
            setStatus('Create an ESI account, sign in with Google or email and password, or continue without signing in.');
          }
        } else {
          finishIdentityReady({ ready: false, needsSignIn: true });
          location.replace('/');
          return;
        }
        finishIdentityReady({ ready: false, needsSignIn: true });
      }
      if (showAccountGate) centralAuth.onAuthStateChanged(refreshUI);
      if (window.ESIAccount.syncWarning) {
        setStatus('Your ESI account is connected, but some Single Player cloud backup could not be restored. Your local records have not been deleted.');
      }
    } catch (error) {
      const code = error && error.code || '';
      console.warn('[ESI Account] initialization failed', {
        code: code || 'unknown',
        message: error && error.message || String(error)
      });
      // An explicit offline guest choice remains valid even when the Firebase
      // SDK itself cannot be fetched. Single Player can continue from local data.
      if (localStorage.getItem(OFFLINE_GUEST_MODE_KEY) === '1') {
        // The Firebase SDK itself may be unavailable offline. Still treat an
        // explicitly chosen guest visit as a fresh incognito visit on reload:
        // clear only the offline-guest scope, rotate its Scholar label, and
        // never touch a permanent account's local snapshot.
        clearGuestLocalData(OFFLINE_GUEST_LOCAL_UID);
        switchLocalAccountScope(OFFLINE_GUEST_LOCAL_UID);
        localStorage.setItem(OFFLINE_GUEST_MODE_KEY, '1');
        try { sessionStorage.setItem(GUEST_VISIT_SESSION_KEY, '1'); } catch (_) {}
        guestDisplayName();
        dismissedThisPage = true;
        const entryRoot = showAccountGate && document.getElementById('esiGoogleAccount');
        if (entryRoot) entryRoot.hidden = true;
        lockPageScroll(false);
        finishIdentityReady({ ready: true, anonymous: true, offline: true });
        return;
      }
      if (showAccountGate) {
        const entryRoot = document.getElementById('esiGoogleAccount');
        if (entryRoot) entryRoot.hidden = false;
        lockPageScroll(true);
        setStatus('Your account could not be loaded. Please refresh the page and try again.');
      } else {
        finishIdentityReady({ ready: false, needsSignIn: true });
        location.replace('/');
        return;
      }
      finishIdentityReady({ ready: false, error });
    }
  }

  async function syncSinglePlayerNow() {
    const centralAuth = getCentralAuth();
    if (!centralAuth) return false;
    const user = await waitForAuthReady(centralAuth);
    if (!user || localStorage.getItem(OFFLINE_GUEST_MODE_KEY) === '1') return false;
    return syncSinglePlayerData(centralAuth);
  }

  // Shared Firebase question bank + one per-identity answered ledger.
  // Anonymous Firebase users get a persistent UID on this installation; Google
  // users get the same UID across the website and APK after identity linking.
  const ANSWERED_QUESTION_LOCAL_KEY = 'esi_answered_question_ids_v1';
  const ANSWERED_QUESTION_OWNER_KEY = 'esi_answered_question_owner_v1';
  const ANSWERED_QUESTION_CLOUD_PATH = 'answeredQuestionIds';
  function localAnsweredKey(uid) {
    return uid ? ANSWERED_QUESTION_LOCAL_KEY + '_' + uid : ANSWERED_QUESTION_LOCAL_KEY + '_device';
  }
  function readLocalAnsweredIds(uid) {
    try {
      const scopedKey = localAnsweredKey(uid);
      let value = JSON.parse(localStorage.getItem(scopedKey) || 'null');
      // One-time migration of the pre-account local ledger. Bind it to the first
      // Firebase identity that claims it; never leak it to a later account.
      if (!Array.isArray(value)) {
        const owner = localStorage.getItem(ANSWERED_QUESTION_OWNER_KEY);
        if (!owner || owner === uid) {
          const legacy = JSON.parse(localStorage.getItem(ANSWERED_QUESTION_LOCAL_KEY) || '[]');
          value = Array.isArray(legacy) ? legacy : [];
          try {
            localStorage.setItem(scopedKey, JSON.stringify(value));
            if (uid) localStorage.setItem(ANSWERED_QUESTION_OWNER_KEY, uid);
          } catch (_) {}
        } else value = [];
      }
      return Array.isArray(value) ? value.filter(id => typeof id === 'string' && id) : [];
    } catch (_) { return []; }
  }
  async function migrateAnsweredQuestionIdentity(fromUid, toUid) {
    if (!fromUid || !toUid || fromUid === toUid) return;
    const auth = getCentralAuth();
    if (!auth) return;
    const db = auth.app.database();
    const [oldSnap, newSnap] = await Promise.all([
      db.ref('esi_account_data/' + fromUid + '/' + ANSWERED_QUESTION_CLOUD_PATH).get(),
      db.ref('esi_account_data/' + toUid + '/' + ANSWERED_QUESTION_CLOUD_PATH).get()
    ]);
    const ids = new Set([...readLocalAnsweredIds(fromUid), ...readLocalAnsweredIds(toUid)]);
    const addCloud = value => {
      if (Array.isArray(value)) value.forEach(id => { if (typeof id === 'string' && id) ids.add(id); });
      else if (value && typeof value === 'object') Object.keys(value).forEach(id => { if (value[id]) ids.add(id); });
    };
    addCloud(oldSnap.val());
    addCloud(newSnap.val());
    if (ids.size) {
      const ref = db.ref('esi_account_data/' + toUid + '/' + ANSWERED_QUESTION_CLOUD_PATH);
      const result = await ref.transaction(current => {
        const next = current && typeof current === 'object' && !Array.isArray(current) ? { ...current } : {};
        ids.forEach(id => { next[id] = true; });
        return next;
      }, undefined, false);
      if (!result.committed) throw new Error('Could not migrate anonymous answered-question history to the Google account.');
      try {
        localStorage.setItem(localAnsweredKey(toUid), JSON.stringify([...ids]));
        localStorage.setItem(ANSWERED_QUESTION_OWNER_KEY, toUid);
      } catch (_) {}
    }
  }
  function getQuestionStorageUid(user) {
    if (user && user.uid) return user.uid;
    return localStorage.getItem(OFFLINE_GUEST_MODE_KEY) === '1' ? OFFLINE_GUEST_LOCAL_UID : null;
  }
  function getAnsweredQuestionStorageKey() {
    const auth = getCentralAuth();
    const user = auth && auth.currentUser;
    return localAnsweredKey(getQuestionStorageUid(user));
  }
  async function ensureCentralQuestionIdentity(auth) {
    if (!auth) return null;
    // The Home-page account choice owns identity creation. Game pages only restore.
    return await waitForAuthReady(auth) || auth.currentUser || null;
  }
  async function getAnsweredQuestionIds(options = {}) {
    const auth = getCentralAuth();
    if (!auth) return readLocalAnsweredIds(null);
    const user = await ensureCentralQuestionIdentity(auth);
    const storageUid = getQuestionStorageUid(user);
    const localIds = readLocalAnsweredIds(storageUid);
    const ids = new Set(localIds);
    if (!user || localStorage.getItem(OFFLINE_GUEST_MODE_KEY) === '1') return [...ids];
    try {
      const ref = auth.app.database().ref('esi_account_data/' + user.uid + '/' + ANSWERED_QUESTION_CLOUD_PATH);
      const snap = await ref.get();
      const cloud = snap.val() || {};
      const cloudIds = new Set();
      if (Array.isArray(cloud)) cloud.forEach(id => { if (typeof id === 'string' && id) cloudIds.add(id); });
      else if (cloud && typeof cloud === 'object') Object.keys(cloud).forEach(id => { if (cloud[id]) cloudIds.add(id); });
      cloudIds.forEach(id => ids.add(id));

      // Only upload records that exist locally but are missing in the shared cloud ledger.
      // Do not rewrite a large, already-synchronized history on every Quick Match startup.
      const localOnlyIds = localIds.filter(id => !cloudIds.has(id));
      if (localOnlyIds.length) {
        await recordAnsweredQuestionIds(localOnlyIds, { syncQueue: false });
      }
      const allIds = [...ids];
      try { localStorage.setItem(localAnsweredKey(user.uid), JSON.stringify(allIds)); } catch (_) {}
      // Preserve the existing live-search ledger refresh for ordinary callers.
      // Quick Match preflight opts out because its ticket has not been published yet.
      if (options.syncQueue !== false) {
        const ticketRef = auth.app.database().ref('mp_matchmaking_queue/' + user.uid);
        const status = await ticketRef.child('status').get();
        if (status.val() === 'searching') await ticketRef.child('answeredQuestionIds').set(allIds);
      }
      return allIds;
    } catch (error) {
      if (!user.isAnonymous) throw error;
      console.warn('[ESI Account] anonymous cloud history unavailable; using device-local history:', error);
      return [...ids];
    }
  }
  async function recordAnsweredQuestionIds(questionIds, options = {}) {
    const ids = [...new Set((Array.isArray(questionIds) ? questionIds : [questionIds])
      .filter(id => typeof id === 'string' && id))];
    if (!ids.length) return true;
    const auth = getCentralAuth();
    const user = auth ? await ensureCentralQuestionIdentity(auth) : null;
    const storageUid = getQuestionStorageUid(user);
    const scopedKey = localAnsweredKey(storageUid);
    const local = new Set(readLocalAnsweredIds(storageUid));
    ids.forEach(id => local.add(id));
    try { localStorage.setItem(scopedKey, JSON.stringify([...local])); } catch (_) {}
    if (!auth || !user || localStorage.getItem(OFFLINE_GUEST_MODE_KEY) === '1') return true; // offline temporary guest history remains visit-only
    try {
      const ref = auth.app.database().ref('esi_account_data/' + user.uid + '/' + ANSWERED_QUESTION_CLOUD_PATH);
      const transaction = await ref.transaction(current => {
        const next = current && typeof current === 'object' && !Array.isArray(current) ? { ...current } : {};
        ids.forEach(id => { next[id] = true; });
        return next;
      }, undefined, false);
      if (!transaction.committed) throw new Error('Answered-question history could not be saved.');
      // Queue synchronization is unnecessary during Quick Match preflight because
      // its ticket is published only after this shared history has been loaded.
      if (options.syncQueue !== false) {
        const ticketRef = auth.app.database().ref('mp_matchmaking_queue/' + user.uid);
        const status = await ticketRef.child('status').get();
        if (status.val() === 'searching') await ticketRef.child('answeredQuestionIds').set([...local]);
      }
      return true;
    } catch (error) {
      if (!user.isAnonymous) throw error; // Google account must never silently lose cross-device protection
      console.warn('[ESI Account] anonymous cloud history unavailable; kept locally:', error);
      return true;
    }
  }

  async function persistSinglePlayerHistory(modeName, historyRows, performanceStore) {
    const mode = ['spak', 'speed', 'cbt', 'read'].includes(String(modeName)) ? String(modeName) : '';
    if (!mode) throw new Error('Invalid Single Player history mode.');
    const centralAuth = getCentralAuth();
    const user = centralAuth ? await waitForAuthReady(centralAuth) : null;
    const updates = {
      ['elite_qs_history_v56_' + mode]: JSON.stringify(Array.isArray(historyRows) ? historyRows : [])
    };
    if (performanceStore && typeof performanceStore === 'object' && !Array.isArray(performanceStore)) {
      updates.elite_store_v56 = JSON.stringify(performanceStore);
    }
    // Anonymous performance is temporary and local to this visit. It must
    // never be written to the permanent cloud account record.
    if ((user && user.isAnonymous) || localStorage.getItem(OFFLINE_GUEST_MODE_KEY) === '1') {
      Object.entries(updates).forEach(([key,value]) => localStorage.setItem(key, value));
      return true;
    }
    if (!user || !centralAuth) return false;
    // Save locally first so an interrupted network write can be reconciled on refresh.
    Object.entries(updates).forEach(([key,value]) => localStorage.setItem(key, value));
    const root = centralAuth.app.database().ref('esi_account_data/' + user.uid + '/singlePlayer');
    // Await both the detailed record list and its matching performance summary.
    await Promise.all(Object.entries(updates).map(([key,value])=>root.child(key).set(value)));
    try {
      const snapshotKey = LOCAL_ACCOUNT_SNAPSHOT_PREFIX + user.uid;
      const snapshot = JSON.parse(localStorage.getItem(snapshotKey) || '{}');
      Object.assign(snapshot, updates);
      localStorage.setItem(snapshotKey, JSON.stringify(snapshot));
    } catch (error) {
      console.warn('[ESI Account] history snapshot write failed', error);
    }
    return true;
  }

  async function clearSinglePlayerHistory() {
    const centralAuth = getCentralAuth();
    const user = centralAuth ? await waitForAuthReady(centralAuth) : null;
    const historyKeys = [
      'elite_store_v56',
      'elite_flagged_v55',
      'elite_seen_qs_v55',
      'elite_qs_history_v56_spak',
      'elite_qs_history_v56_speed',
      'elite_qs_history_v56_cbt',
      'elite_qs_history_v56_read'
    ];
    if (localStorage.getItem(OFFLINE_GUEST_MODE_KEY) === '1') {
      historyKeys.forEach(key => localStorage.removeItem(key));
      window.dispatchEvent(new CustomEvent('esi:singleplayer-history-cleared', { detail: { uid: user && user.uid || OFFLINE_GUEST_LOCAL_UID } }));
      return true;
    }
    if (!centralAuth || !user) return false;
    const accountRoot = centralAuth.app.database().ref('esi_account_data/' + user.uid);
    const singlePlayerRef = accountRoot.child('singlePlayer');
    // Remove history and performance at the source, not just from the visible device.
    await Promise.all([
      ...historyKeys.map(key => singlePlayerRef.child(key).remove()),
      accountRoot.child('singlePlayerFirebase/leaderboards').remove(),
      centralAuth.app.database().ref('mp_users/' + user.uid + '/flaggedQuestions').remove()
    ]);

    // Remove the corresponding live monthly leaderboard rows as well; otherwise
    // the account backup could be rebuilt from those rows on the next sign-in.
    if (!user.isAnonymous && user.email) {
      const soloApp = firebase.apps.find(item => item.name === 'esiLeaderboardAccount') ||
        firebase.apps.find(item => item.options && item.options.projectId === 'leadersboard-7dacc' &&
          item.auth().currentUser && item.auth().currentUser.email &&
          item.auth().currentUser.email.toLowerCase() === user.email.toLowerCase());
      const soloUser = soloApp && soloApp.auth().currentUser;
      if (soloApp && soloUser && !soloUser.isAnonymous &&
          soloUser.email && soloUser.email.toLowerCase() === user.email.toLowerCase()) {
        const cursor = new Date();
        cursor.setUTCDate(1);
        const removals = [];
        for (let offset = 0; offset < 36; offset++) {
          const month = cursor.toISOString().slice(0, 7);
          removals.push(soloApp.database().ref('leaderboard/' + month + '/' + soloUser.uid).remove());
          cursor.setUTCMonth(cursor.getUTCMonth() - 1);
        }
        await Promise.all(removals);
      }
    }

    // Keep the local account snapshot consistent with the cloud deletion.
    try {
      const snapshotKey = LOCAL_ACCOUNT_SNAPSHOT_PREFIX + user.uid;
      const snapshot = JSON.parse(localStorage.getItem(snapshotKey) || '{}');
      historyKeys.forEach(key => delete snapshot[key]);
      localStorage.setItem(snapshotKey, JSON.stringify(snapshot));
    } catch (error) {
      console.warn('[ESI Account] history snapshot cleanup failed', error);
    }
    window.dispatchEvent(new CustomEvent('esi:singleplayer-history-cleared', { detail: { uid: user.uid } }));
    return true;
  }

  async function clearFlaggedQuestionHistory() {
    const centralAuth = getCentralAuth();
    // Clear the local shared bank immediately, even if the user is temporarily offline.
    try { localStorage.removeItem('elite_flagged_v55'); } catch (_) {}
    if (!centralAuth) return false;
    const user = await waitForAuthReady(centralAuth);
    if (!user || user.isAnonymous) return false;
    const uid = user.uid;
    const db = centralAuth.app.database();
    // Multiplayer stores a dedicated per-user flag collection; Single Player also
    // backs up the shared review bank in the account snapshot. Remove both atomically
    // from the user's perspective, and do not run a merge that could resurrect flags.
    await Promise.all([
      db.ref('mp_users/' + uid + '/flaggedQuestions').remove(),
      db.ref('esi_account_data/' + uid + '/singlePlayer/elite_flagged_v55').remove()
    ]);
    // Keep the per-account offline snapshot consistent so switching accounts later
    // cannot restore a cleared flag bank.
    try {
      const key = LOCAL_ACCOUNT_SNAPSHOT_PREFIX + uid;
      const snapshot = JSON.parse(localStorage.getItem(key) || '{}');
      if (snapshot && typeof snapshot === 'object') {
        delete snapshot.elite_flagged_v55;
        localStorage.setItem(key, JSON.stringify(snapshot));
      }
    } catch (_) {}
    window.dispatchEvent(new CustomEvent('esi:flagged-questions-cleared', { detail: { uid } }));
    return true;
  }

  window.ESIAccount = { init, signIn, signOut, continueAsGuest, whenIdentityReady: () => identityReadyPromise, getAuth: () => readyAuth, getGuestUsername: guestDisplayName, getPermanentUsername, ensureLeaderboardRegistration, setPermanentUsername, syncSinglePlayerData: syncSinglePlayerNow, getAnsweredQuestionIds, recordAnsweredQuestionIds, getAnsweredQuestionStorageKey, clearFlaggedQuestionHistory, clearSinglePlayerHistory, persistSinglePlayerHistory };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();