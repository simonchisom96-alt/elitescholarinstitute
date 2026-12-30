/* Elite Scholar Institute — application controller 36.2543 */
(() => {
  'use strict';
  if (window.__esiControllerBootstrapped) return;
  window.__esiControllerBootstrapped = true;

  const BUILD = '36.2544';
  // Website-first bell fallback: render a real link immediately, without waiting
  // for Firebase, the service worker, or the standalone V3 script to finish.
  (function mountWebsiteBellFallback(){
    const path=String(location.pathname||'').toLowerCase();
    if(path.endsWith('/notification.html')||path==='notification.html')return;
    const styleId='esi-website-bell-fallback-style';
    if(!document.getElementById(styleId)){
      const st=document.createElement('style');st.id=styleId;
      st.textContent='#esi-notification-bell-v3{position:fixed!important;right:12px!important;top:calc(260px + env(safe-area-inset-top))!important;z-index:2147483647!important;width:52px!important;height:52px!important;min-width:52px!important;display:flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;padding:0!important;margin:0!important;border:2px solid #fff!important;border-radius:50%!important;background:linear-gradient(145deg,#164fbd,#071e58)!important;color:#fff!important;font:normal 24px/1 system-ui,sans-serif!important;text-decoration:none!important;box-shadow:0 8px 24px rgba(0,0,0,.42),0 0 0 4px rgba(29,105,255,.2)!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important;cursor:grab!important;touch-action:none!important;user-select:none!important;-webkit-user-select:none!important}#esi-notification-bell-v3-badge{position:absolute!important;right:-5px!important;top:-5px!important;min-width:19px!important;height:19px!important;box-sizing:border-box!important;padding:0 4px!important;border:2px solid #fff!important;border-radius:20px!important;display:none!important;align-items:center!important;justify-content:center!important;background:#ef233c!important;color:#fff!important;font:800 10px/15px Arial,sans-serif!important}#esi-notification-bell-v3-badge.show{display:flex!important}';
      (document.head||document.documentElement).appendChild(st);
    }
    const mount=()=>{
      if(!document.body||document.getElementById('esi-notification-bell-v3'))return;
      const link=document.createElement('a');link.id='esi-notification-bell-v3';link.href='/notification.html';link.setAttribute('aria-label','Notifications');link.innerHTML='<span aria-hidden="true">🔔</span><span id="esi-notification-bell-v3-badge"></span>';document.body.appendChild(link);
    };
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
  })();

  // Load the independent notification control on every page using the site controller.
  if(!location.pathname.toLowerCase().endsWith('/notification.html')&&!window.__esiBellV3Requested){
    window.__esiBellV3Requested=true;
    const bellScript=document.createElement('script');
    bellScript.src='/esi-notification-bell-v3.js?v=36.2528-home-mount-shake';
    bellScript.async=false;
    bellScript.onerror=()=>console.error('[ESI Bell V3] Website script failed to load:',bellScript.src);
    (document.head||document.documentElement).appendChild(bellScript);
  }

  // Central appearance controller: dark by default, homepage-owned toggle.
  const ESI_THEME_KEY = 'esi_global_theme_v1';
  // Keep the user's selected appearance across refreshes and page navigation.
  function getESITheme(){
    try {
      const saved = localStorage.getItem(ESI_THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (_) {}
    return 'dark'; // First visit always starts dark; only an explicit saved choice may select light.
  }
  function applyESITheme(theme){
    const value=theme==='light'?'light':'dark';
    document.documentElement.setAttribute('data-theme',value);
    document.documentElement.style.colorScheme=value;
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.content=value==='light'?'#f8fafd':'#071426';
    try { localStorage.setItem(ESI_THEME_KEY, value); } catch (_) {}
    const control=document.getElementById('esiGlobalThemeToggle');
    const path=String(location.pathname||'').toLowerCase();
    if(/(?:^|\/)notification\.html$/i.test(path)) return;
    // Password reset is a standalone flow; keep its styling untouched.
    if(path.endsWith('/reset-password.html'))return;
    const isHome=(path==='/'||path.endsWith('/index.html'));
    const head=document.querySelector('.esi-app-head');
    const bell=head&&head.querySelector('.esi-notification-btn');
    if(!document.getElementById('esiGlobalThemeCSS')){
      const style=document.createElement('style');style.id='esiGlobalThemeCSS';
      style.textContent=`
        .esi-app-head{display:grid!important;grid-template-columns:minmax(0,1fr) auto auto!important;align-items:center!important;gap:10px!important}
        #esiGlobalThemeToggle{display:grid;place-items:center;flex:0 0 48px;width:48px;height:48px;min-width:48px;padding:0;border:1px solid rgba(148,163,184,.4);border-radius:50%;background:#142b49;color:#fff;font:normal 25px/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.2);z-index:5}
        html[data-theme="light"] #esiGlobalThemeToggle{background:#e8f0fe;color:#174ea6;border-color:#d2e3fc}
        html[data-theme="dark"] #esiGlobalThemeToggle{background:#142b49;color:#fff;border-color:#38516f}
        @media(max-width:520px){#esiGlobalThemeToggle{flex-basis:44px;width:44px;height:44px;min-width:44px;font-size:24px}}
        .esi-app-head .esi-notification-btn{flex:0 0 auto}
        html[data-theme="light"] body{background:#f8fafd!important;color:#202124!important}
        html[data-theme="light"] .esi-resource-card,html[data-theme="light"] .about-box,html[data-theme="light"] .card{background:#fff!important;color:#202124!important;border:1px solid #dadce0!important;box-shadow:0 2px 12px rgba(60,64,67,.07)!important}
        html[data-theme="light"] .esi-bottom-nav{background:rgba(255,255,255,.97)!important;border-top:1px solid #dadce0!important}
        html[data-theme="light"] .esi-bottom-nav a{color:#5f6368!important}
        html[data-theme="light"] .esi-bottom-nav a.active{color:#1a73e8!important}
        html[data-theme] .esi-bottom-nav a,html[data-theme] .bottom-nav a{ text-transform:uppercase!important; text-shadow:none!important; letter-spacing:.035em; }
        html[data-theme] .esi-bottom-nav a *,html[data-theme] .bottom-nav a *{ text-shadow:none!important; }
        html[data-theme="light"] footer{background:#fff!important;color:#202124!important;border-color:#dadce0!important}
        html[data-theme="light"] input,html[data-theme="light"] select,html[data-theme="light"] textarea{background:#fff!important;color:#202124!important;border-color:#dadce0!important}
        html[data-theme="dark"] body{color-scheme:dark}
        html[data-theme="dark"]{--bg:#071426;--card:#10233d;--card2:#142b49;--border:#29415f;--border2:#38516f;--text:#f4f7fb;--muted:#b3c0d2;--esi-page:#071426;--esi-surface:#10233d;--esi-ink:#f4f7fb;--esi-muted:#b3c0d2;--esi-line:#29415f}
        html[data-theme="light"]{--bg:#f8fafd;--card:#fff;--card2:#f1f3f4;--border:#dadce0;--border2:#c6cbd1;--text:#202124;--muted:#5f6368;--esi-page:#f8fafd;--esi-surface:#fff;--esi-ink:#202124;--esi-muted:#5f6368;--esi-line:#dadce0}
        html[data-theme="dark"] body{background:#071426!important;color:#f4f7fb!important;background-image:none}
        html[data-theme="light"] body{background:#f8fafd!important;color:#202124!important;background-image:none}
        /* Keep every character crisp in both themes; remove decorative text shadows site-wide. */
        html[data-theme] body,html[data-theme] body *{text-shadow:none!important}
        html[data-theme="dark"] .card,html[data-theme="dark"] .mode-card,html[data-theme="dark"] .metric-box,html[data-theme="dark"] .modal-box,html[data-theme="dark"] .history-card,html[data-theme="dark"] .result-card,html[data-theme="dark"] .graph-wrap,html[data-theme="dark"] .esi-resource-card,html[data-theme="dark"] .about-box,html[data-theme="dark"] .book-card,html[data-theme="dark"] .topic-card,html[data-theme="dark"] .question-card,html[data-theme="dark"] .content-card,html[data-theme="dark"] .panel,html[data-theme="dark"] .notification-card,html[data-theme="dark"] .announcement-card,html[data-theme="dark"] .post-card,html[data-theme="dark"] .syllabus-card,html[data-theme="dark"] .university-card{background:#10233d!important;color:#f4f7fb!important;border-color:#29415f!important}
        html[data-theme="light"] .card,html[data-theme="light"] .mode-card,html[data-theme="light"] .metric-box,html[data-theme="light"] .modal-box,html[data-theme="light"] .history-card,html[data-theme="light"] .result-card,html[data-theme="light"] .graph-wrap,html[data-theme="light"] .esi-resource-card,html[data-theme="light"] .about-box,html[data-theme="light"] .book-card,html[data-theme="light"] .topic-card,html[data-theme="light"] .question-card,html[data-theme="light"] .content-card,html[data-theme="light"] .panel,html[data-theme="light"] .notification-card,html[data-theme="light"] .announcement-card,html[data-theme="light"] .post-card,html[data-theme="light"] .syllabus-card,html[data-theme="light"] .university-card{background:#fff!important;color:#202124!important;border-color:#dadce0!important}
        html[data-theme="dark"] input,html[data-theme="dark"] select,html[data-theme="dark"] textarea{background:#0b1b30!important;color:#f4f7fb!important;border-color:#38516f!important}
        html[data-theme="light"] input,html[data-theme="light"] select,html[data-theme="light"] textarea{background:#fff!important;color:#202124!important;border-color:#dadce0!important}
        html[data-theme="dark"] header,html[data-theme="dark"] .bottom-nav,html[data-theme="dark"] .esi-bottom-nav,html[data-theme="dark"] footer{background:#0b1b30!important;color:#f4f7fb!important;border-color:#29415f!important}
        html[data-theme="light"] header,html[data-theme="light"] .bottom-nav,html[data-theme="light"] .esi-bottom-nav,html[data-theme="light"] footer{background:#fff!important;color:#202124!important;border-color:#dadce0!important}
        /* Theme-aware home drawer: override the legacy fixed-light menu rules. */
        html[data-theme="dark"]{color-scheme:dark!important}
        html[data-theme="light"]{color-scheme:light!important}
        html[data-theme="dark"] #sideMenu,html[data-theme="dark"] .side-menu{background:#0b1b30!important;color:#f4f7fb!important;border-left:1px solid #38516f!important;box-shadow:-8px 0 28px rgba(0,0,0,.38)!important}
        html[data-theme="dark"] #sideMenu .menu-top,html[data-theme="dark"] .side-menu .menu-top{background:#10233d!important;color:#f4f7fb!important;border-bottom:1px solid #38516f!important}
        html[data-theme="dark"] #sideMenu .menu-top h2,html[data-theme="dark"] .side-menu .menu-top h2{color:#ffd75e!important}
        html[data-theme="dark"] #sideMenu .close-btn,html[data-theme="dark"] .side-menu .close-btn{color:#f4f7fb!important}
        html[data-theme="dark"] #sideMenu a,html[data-theme="dark"] .side-menu a{display:block!important;background:transparent!important;color:#f4f7fb!important;border-bottom:1px solid #29415f!important;opacity:1!important;visibility:visible!important;text-shadow:none!important}
        html[data-theme="dark"] #sideMenu a:hover,html[data-theme="dark"] .side-menu a:hover{background:#193653!important;color:#ffd75e!important}
        html[data-theme="light"] #sideMenu,html[data-theme="light"] .side-menu{background:#fff!important;color:#202124!important;border-left:1px solid #dadce0!important;box-shadow:-8px 0 28px rgba(60,64,67,.12)!important}
        html[data-theme="light"] #sideMenu .menu-top,html[data-theme="light"] .side-menu .menu-top{background:#fff!important;color:#202124!important;border-bottom:1px solid #dadce0!important}
        html[data-theme="light"] #sideMenu .menu-top h2,html[data-theme="light"] .side-menu .menu-top h2{color:#202124!important}
        html[data-theme="light"] #sideMenu .close-btn,html[data-theme="light"] .side-menu .close-btn{color:#202124!important}
        html[data-theme="light"] #sideMenu a,html[data-theme="light"] .side-menu a{display:block!important;background:transparent!important;color:#202124!important;border-bottom:1px solid #edf0f2!important;opacity:1!important;visibility:visible!important;text-shadow:none!important}
        html[data-theme="light"] #sideMenu a:hover,html[data-theme="light"] .side-menu a:hover{background:#f1f6fe!important;color:#174ea6!important}
        html[data-theme] #sideMenu a,html[data-theme] .side-menu a{text-transform:uppercase!important;letter-spacing:.025em}
        /* Keep dashboard card copy readable; legacy card classes set dark text directly. */
        html[data-theme="dark"] .esi-resource-card h3,html[data-theme="dark"] .esi-resource-card p{color:#f4f7fb!important;opacity:1!important}
        html[data-theme="dark"] .esi-resource-card p{color:#c5d2e3!important}
        html[data-theme="light"] .esi-resource-card h3{color:#202124!important;opacity:1!important}
        html[data-theme="light"] .esi-resource-card p{color:#5f6368!important;opacity:1!important}

        /* Mode selectors and syllabus cards must use the same solid theme surfaces
           as the rest of the page; legacy inline white fills must never leak through. */
        html[data-theme="dark"] #setup .mode-row,html[data-theme="dark"] #setup .mode-card,html[data-theme="dark"] .mode-row,html[data-theme="dark"] .mode-card{background:#10233d!important;color:#f4f7fb!important;border-color:#29415f!important}
        html[data-theme="dark"] #setup .mode-card *,html[data-theme="dark"] .mode-row *,html[data-theme="dark"] .mode-card *{color:#f4f7fb!important;opacity:1!important}
        html[data-theme="light"] #setup .mode-row,html[data-theme="light"] #setup .mode-card,html[data-theme="light"] .mode-row,html[data-theme="light"] .mode-card{background:#fff!important;color:#202124!important;border-color:#dadce0!important}
        html[data-theme="light"] #setup .mode-card *,html[data-theme="light"] .mode-row *,html[data-theme="light"] .mode-card *{color:#202124!important;opacity:1!important}
        html[data-theme="dark"] .syllabus-card{background:#10233d!important;color:#f4f7fb!important;border-color:#29415f!important;opacity:1!important}
        html[data-theme="dark"] .syllabus-card *{background-color:transparent!important;color:#f4f7fb!important;border-color:#29415f!important;opacity:1!important}
        html[data-theme="light"] .syllabus-card{background:#fff!important;color:#202124!important;border-color:#dadce0!important;opacity:1!important}
        html[data-theme="light"] .syllabus-card *{background-color:transparent!important;color:#202124!important;border-color:#dadce0!important;opacity:1!important}
        html[data-theme="dark"] .syllabus-card p,html[data-theme="dark"] .syllabus-card li{color:#cbd5e1!important}
        html[data-theme="light"] .syllabus-card p,html[data-theme="light"] .syllabus-card li{color:#5f6368!important}
        html[data-theme="dark"] .mode-row{background:transparent!important;color:#f4f7fb!important}
        html[data-theme="dark"] .mode-row .mode-card{background:#10233d!important;color:#f4f7fb!important;border-color:#29415f!important}
        html[data-theme="dark"] .mode-row .mode-card *{background:transparent!important;color:#f4f7fb!important;opacity:1!important}
        html[data-theme="light"] .mode-row{background:transparent!important;color:#202124!important}
        html[data-theme="light"] .mode-row .mode-card{background:#fff!important;color:#202124!important;border-color:#dadce0!important}
        html[data-theme="light"] .mode-row .mode-card *{background:transparent!important;color:#202124!important;opacity:1!important}

        /* Final site-wide contrast pass: all resource pages follow the selected theme. */
        html[data-theme="dark"] .hero,html[data-theme="dark"] .hero-box,html[data-theme="dark"] .guide,
        html[data-theme="dark"] .extra-box,html[data-theme="dark"] .card,html[data-theme="dark"] .notice{
          background:#10233d!important;color:#f4f7fb!important;border-color:#29415f!important;
        }
        html[data-theme="dark"] .hero-box *,html[data-theme="dark"] .guide *,html[data-theme="dark"] .extra-box *,
        html[data-theme="dark"] .card *,html[data-theme="dark"] .notice *{opacity:1!important;text-shadow:none!important}
        html[data-theme="dark"] .hero-box h1,html[data-theme="dark"] .hero-box h2,html[data-theme="dark"] .guide h1,
        html[data-theme="dark"] .guide h2,html[data-theme="dark"] .guide h3,html[data-theme="dark"] .extra-box h1,
        html[data-theme="dark"] .extra-box h2,html[data-theme="dark"] .card h1,html[data-theme="dark"] .card h2,
        html[data-theme="dark"] .card h3,html[data-theme="dark"] .section-title,html[data-theme="dark"] .page-title{
          color:#f5d778!important;-webkit-text-fill-color:#f5d778!important;background:none!important;
        }
        html[data-theme="dark"] .hero-box p,html[data-theme="dark"] .guide p,html[data-theme="dark"] .extra-box p,
        html[data-theme="dark"] .card p,html[data-theme="dark"] .notice,html[data-theme="dark"] .notice p{
          color:#d5deeb!important;-webkit-text-fill-color:#d5deeb!important;
        }
        html[data-theme="light"] .hero,html[data-theme="light"] .hero-box,html[data-theme="light"] .guide,
        html[data-theme="light"] .extra-box,html[data-theme="light"] .card,html[data-theme="light"] .notice{
          background:#fff!important;color:#202124!important;border-color:#dadce0!important;
        }
        html[data-theme="light"] .hero-box *,html[data-theme="light"] .guide *,html[data-theme="light"] .extra-box *,
        html[data-theme="light"] .card *,html[data-theme="light"] .notice *{opacity:1!important;text-shadow:none!important}
        html[data-theme="light"] .hero-box h1,html[data-theme="light"] .hero-box h2,html[data-theme="light"] .guide h1,
        html[data-theme="light"] .guide h2,html[data-theme="light"] .guide h3,html[data-theme="light"] .extra-box h1,
        html[data-theme="light"] .extra-box h2,html[data-theme="light"] .card h1,html[data-theme="light"] .card h2,
        html[data-theme="light"] .card h3,html[data-theme="light"] .section-title,html[data-theme="light"] .page-title{
          color:#202124!important;-webkit-text-fill-color:#202124!important;background:none!important;
        }
        html[data-theme="light"] .hero-box p,html[data-theme="light"] .guide p,html[data-theme="light"] .extra-box p,
        html[data-theme="light"] .card p,html[data-theme="light"] .notice,html[data-theme="light"] .notice p{
          color:#4b5563!important;-webkit-text-fill-color:#4b5563!important;
        }
        html[data-theme="dark"] .mode-btn.single,html[data-theme="dark"] .mode-btn.unlock,html[data-theme="dark"] .mode-btn.multi{
          background:#10233d!important;color:#f4f7fb!important;border:1px solid #38516f!important;box-shadow:0 5px 16px rgba(0,0,0,.22)!important;
        }
        html[data-theme="dark"] .mode-btn.single *,html[data-theme="dark"] .mode-btn.unlock *,html[data-theme="dark"] .mode-btn.multi *{color:#f4f7fb!important;opacity:1!important}
        html[data-theme="dark"] .mode-btn .icon{background:#193653!important}
        html[data-theme="light"] .mode-btn.single,html[data-theme="light"] .mode-btn.unlock,html[data-theme="light"] .mode-btn.multi{
          background:#fff!important;color:#202124!important;border:1px solid #dadce0!important;box-shadow:0 3px 12px rgba(60,64,67,.08)!important;
        }
        html[data-theme="light"] .mode-btn.single *,html[data-theme="light"] .mode-btn.unlock *,html[data-theme="light"] .mode-btn.multi *{color:#202124!important;opacity:1!important}
        html[data-theme="light"] .mode-btn .icon{background:#e8f0fe!important}
        html[data-theme] input::selection,html[data-theme] textarea::selection,html[data-theme] select::selection{background:#2563eb!important;color:#fff!important}
        html[data-theme] input::-moz-selection,html[data-theme] textarea::-moz-selection{background:#2563eb!important;color:#fff!important}

        /* Final cross-page contrast layer: no faded text or legacy white cards in dark mode. */
        html[data-theme="dark"] .hero,html[data-theme="dark"] .hero-box,html[data-theme="dark"] .guide,
        html[data-theme="dark"] .extra-box,html[data-theme="dark"] .card,html[data-theme="dark"] .notice,
        html[data-theme="dark"] .syllabus-card,html[data-theme="dark"] .book-card,html[data-theme="dark"] .book-item,
        html[data-theme="dark"] .subject-card,html[data-theme="dark"] .university-card,html[data-theme="dark"] .resource-card,
        html[data-theme="dark"] .section-card,html[data-theme="dark"] .content-card,html[data-theme="dark"] .panel,
        html[data-theme="dark"] .mode-btn,html[data-theme="dark"] .mode-card{
          background:#10233d!important;color:#f4f7fb!important;border-color:#29415f!important;opacity:1!important;
        }
        html[data-theme="dark"] .hero *,html[data-theme="dark"] .hero-box *,html[data-theme="dark"] .guide *,
        html[data-theme="dark"] .extra-box *,html[data-theme="dark"] .card *,html[data-theme="dark"] .notice *,
        html[data-theme="dark"] .syllabus-card *,html[data-theme="dark"] .book-card *,html[data-theme="dark"] .book-item *,
        html[data-theme="dark"] .subject-card *,html[data-theme="dark"] .university-card *,html[data-theme="dark"] .resource-card *,
        html[data-theme="dark"] .section-card *,html[data-theme="dark"] .content-card *,html[data-theme="dark"] .panel *,
        html[data-theme="dark"] .mode-btn *,html[data-theme="dark"] .mode-card *{
          opacity:1!important;text-shadow:none!important;-webkit-text-fill-color:currentColor!important;
        }
        html[data-theme="dark"] .hero h1,html[data-theme="dark"] .hero h2,html[data-theme="dark"] .hero-box h1,
        html[data-theme="dark"] .hero-box h2,html[data-theme="dark"] .guide h1,html[data-theme="dark"] .guide h2,
        html[data-theme="dark"] .guide h3,html[data-theme="dark"] .extra-box h1,html[data-theme="dark"] .extra-box h2,
        html[data-theme="dark"] .card h1,html[data-theme="dark"] .card h2,html[data-theme="dark"] .card h3,
        html[data-theme="dark"] .page-title,html[data-theme="dark"] .section-title{
          color:#f5d778!important;-webkit-text-fill-color:#f5d778!important;background:none!important;
        }
        html[data-theme="dark"] .hero p,html[data-theme="dark"] .hero-box p,html[data-theme="dark"] .guide p,
        html[data-theme="dark"] .extra-box p,html[data-theme="dark"] .card p,html[data-theme="dark"] .notice,
        html[data-theme="dark"] .notice p,html[data-theme="dark"] .syllabus-card p,html[data-theme="dark"] .syllabus-card li,
        html[data-theme="dark"] .book-desc,html[data-theme="dark"] .subject-card p,html[data-theme="dark"] .university-card p{
          color:#cbd5e1!important;-webkit-text-fill-color:#cbd5e1!important;
        }
        html[data-theme="light"] .hero,html[data-theme="light"] .hero-box,html[data-theme="light"] .guide,
        html[data-theme="light"] .extra-box,html[data-theme="light"] .card,html[data-theme="light"] .notice,
        html[data-theme="light"] .syllabus-card,html[data-theme="light"] .book-card,html[data-theme="light"] .book-item,
        html[data-theme="light"] .subject-card,html[data-theme="light"] .university-card,html[data-theme="light"] .resource-card,
        html[data-theme="light"] .section-card,html[data-theme="light"] .content-card,html[data-theme="light"] .panel,
        html[data-theme="light"] .mode-btn,html[data-theme="light"] .mode-card{
          background:#fff!important;color:#202124!important;border-color:#dadce0!important;opacity:1!important;
        }
        html[data-theme="light"] .hero *,html[data-theme="light"] .hero-box *,html[data-theme="light"] .guide *,
        html[data-theme="light"] .extra-box *,html[data-theme="light"] .card *,html[data-theme="light"] .notice *,
        html[data-theme="light"] .syllabus-card *,html[data-theme="light"] .book-card *,html[data-theme="light"] .book-item *,
        html[data-theme="light"] .subject-card *,html[data-theme="light"] .university-card *,html[data-theme="light"] .resource-card *,
        html[data-theme="light"] .section-card *,html[data-theme="light"] .content-card *,html[data-theme="light"] .panel *,
        html[data-theme="light"] .mode-btn *,html[data-theme="light"] .mode-card *{
          opacity:1!important;text-shadow:none!important;-webkit-text-fill-color:currentColor!important;
        }
        html[data-theme="light"] .hero h1,html[data-theme="light"] .hero h2,html[data-theme="light"] .hero-box h1,
        html[data-theme="light"] .hero-box h2,html[data-theme="light"] .guide h1,html[data-theme="light"] .guide h2,
        html[data-theme="light"] .guide h3,html[data-theme="light"] .extra-box h1,html[data-theme="light"] .extra-box h2,
        html[data-theme="light"] .card h1,html[data-theme="light"] .card h2,html[data-theme="light"] .card h3,
        html[data-theme="light"] .page-title,html[data-theme="light"] .section-title{
          color:#202124!important;-webkit-text-fill-color:#202124!important;background:none!important;
        }
        html[data-theme="light"] .hero p,html[data-theme="light"] .hero-box p,html[data-theme="light"] .guide p,
        html[data-theme="light"] .extra-box p,html[data-theme="light"] .card p,html[data-theme="light"] .notice,
        html[data-theme="light"] .notice p,html[data-theme="light"] .syllabus-card p,html[data-theme="light"] .syllabus-card li,
        html[data-theme="light"] .book-desc,html[data-theme="light"] .subject-card p,html[data-theme="light"] .university-card p{
          color:#5f6368!important;-webkit-text-fill-color:#5f6368!important;
        }
        html[data-theme="dark"] input,html[data-theme="dark"] select,html[data-theme="dark"] textarea{background:#0b1b30!important;color:#f4f7fb!important;border-color:#38516f!important;-webkit-text-fill-color:#f4f7fb!important}
        html[data-theme="light"] input,html[data-theme="light"] select,html[data-theme="light"] textarea{background:#fff!important;color:#202124!important;border-color:#c6cbd1!important;-webkit-text-fill-color:#202124!important}
        #historyWrap[hidden]{display:none!important}
        

      `;
      document.head.appendChild(style);
    }
    if(!isHome||!head)return;
    let button=document.getElementById('esiGlobalThemeToggle');
    if(!button){
      button=document.createElement('button');button.id='esiGlobalThemeToggle';button.type='button';button.textContent='🌗';
      if(bell)head.insertBefore(button,bell);else head.appendChild(button);
    }
    if(!button.dataset.esiThemeBound){
      button.dataset.esiThemeBound='1';
      button.addEventListener('click',()=>applyESITheme(getESITheme()==='dark'?'light':'dark'));
    }
    applyESITheme(getESITheme());
  }
  applyESITheme(getESITheme());
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installESIThemeControl,{once:true});else installESIThemeControl();
  window.ESITheme={get:getESITheme,set:applyESITheme};

  const APK_URL = 'https://github.com/simonchisom96-alt/elitescholarinstitute/releases/latest/download/ESI.apk';
  const NOTIF_DB_URL = 'https://elite-notification-default-rtdb.firebaseio.com';
  const SW_URL = '/sw.js?v=' + BUILD;
  let installBox = null;
  let hideTimer = null;
  let installTimer = null;
  let installShowCount = 0;
  let deferredInstall = null;
  let notifications = {};
  let globalNotificationIds = null;
  let globalNotificationAudio = null;
  async function unlockGlobalNotificationAudio(){
    try{
      const AudioCtx=window.AudioContext||window.webkitAudioContext;
      if(!AudioCtx)return;
      if(!globalNotificationAudio)globalNotificationAudio=new AudioCtx();
      if(globalNotificationAudio.state==='suspended')await globalNotificationAudio.resume();
    }catch(error){console.warn('[ESI global bell audio unlock]',error);}
  }
  document.addEventListener('pointerdown',unlockGlobalNotificationAudio,{passive:true});
  document.addEventListener('touchstart',unlockGlobalNotificationAudio,{passive:true});
  document.addEventListener('keydown',unlockGlobalNotificationAudio);
  async function playGlobalNotificationBell(){
    try{
      if(localStorage.getItem('notif_sound_on')==='0')return;
      const AudioCtx=window.AudioContext||window.webkitAudioContext;
      if(!AudioCtx)return;
      if(!globalNotificationAudio)globalNotificationAudio=new AudioCtx();
      if(globalNotificationAudio.state==='suspended')await globalNotificationAudio.resume();
      const ctx=globalNotificationAudio;if(ctx.state!=='running')return;
      const start=ctx.currentTime;
      [[1046.5,0,0.42,0.16],[1568,0.018,0.34,0.075],[2093,0.035,0.25,0.035]].forEach(([frequency,offset,duration,volume])=>{
        const oscillator=ctx.createOscillator(),gain=ctx.createGain();
        oscillator.type='sine';oscillator.frequency.setValueAtTime(frequency,start+offset);
        gain.gain.setValueAtTime(0.0001,start+offset);
        gain.gain.exponentialRampToValueAtTime(volume,start+offset+0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001,start+offset+duration);
        oscillator.connect(gain);gain.connect(ctx.destination);
        oscillator.start(start+offset);oscillator.stop(start+offset+duration+0.02);
      });
    }catch(error){console.warn('[ESI global notification bell]',error);}
  }
  function detectGlobalIncomingNotifications(next){
    const ids=Object.keys(next||{});
    if(globalNotificationIds===null){globalNotificationIds=new Set(ids);return;}
    const previous=globalNotificationIds;
    globalNotificationIds=new Set(ids);
    if(location.pathname.toLowerCase().endsWith('/notification.html'))return;
    if(ids.some(id=>!previous.has(id)))void playGlobalNotificationBell();
  }

  // Native Android: show an approval prompt only when the website manifest
  // reports at least one installed file whose Git blob hash has changed.
  function showNativeUpdatePrompt(count) {
    if (!isNativeAndroid() || !window.ESIAndroid || count < 1) return;
    let overlay = document.getElementById('esiNativeUpdatePrompt');
    if (overlay) {
      const detail = overlay.querySelector('[data-esi-update-count]');
      if (detail) detail.textContent = count + ' changed file' + (count === 1 ? '' : 's') + ' are ready.';
      return;
    }
    overlay = document.createElement('div');
    overlay.id = 'esiNativeUpdatePrompt';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'esiNativeUpdateTitle');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483646;display:flex;align-items:center;justify-content:center;padding:22px;background:rgba(2,8,23,.76);font-family:system-ui,-apple-system,sans-serif';
    const panel = document.createElement('section');
    panel.style.cssText = 'width:min(420px,100%);box-sizing:border-box;padding:24px 20px;border:1px solid rgba(212,175,55,.7);border-radius:18px;background:#04142f;color:#fff;box-shadow:0 18px 55px rgba(0,0,0,.42);text-align:center';
    const title = document.createElement('h2');
    title.id = 'esiNativeUpdateTitle';
    title.textContent = 'ESI website update available';
    title.style.cssText = 'margin:0 0 12px;font-size:20px;font-weight:800;line-height:1.25';
    const detail = document.createElement('p');
    detail.dataset.esiUpdateCount = '1';
    detail.textContent = count + ' changed file' + (count === 1 ? '' : 's') + ' are ready.';
    detail.style.cssText = 'margin:0 0 10px;color:#f5d778;font-size:14px;font-weight:700';
    const note = document.createElement('p');
    note.textContent = 'Update only the files that changed on the website. Your saved progress and profile will remain on this device.';
    note.style.cssText = 'margin:0 0 20px;color:#e5e7eb;font-size:13px;line-height:1.55';
    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap';
    const later = document.createElement('button');
    later.type = 'button';
    later.textContent = 'Not now';
    later.style.cssText = 'min-width:112px;padding:12px 16px;border:1px solid #64748b;border-radius:10px;background:transparent;color:#fff;font:700 13px system-ui';
    const accept = document.createElement('button');
    accept.type = 'button';
    accept.textContent = 'Update ESI';
    accept.style.cssText = 'min-width:132px;padding:12px 18px;border:0;border-radius:10px;background:#d4af37;color:#04142f;font:800 13px system-ui';
    later.addEventListener('click', () => overlay.remove());
    accept.addEventListener('click', () => {
      if (accept.disabled) return;
      if (typeof window.ESIAndroid.checkForUpdates !== 'function') {
        note.textContent = 'The updater is unavailable in this app version. No files were changed.';
        return;
      }
      accept.disabled = true;
      later.disabled = true;
      accept.textContent = 'Updating…';
      note.textContent = 'Downloading and verifying only the changed files. Please keep ESI open.';
      window.ESIAndroid.checkForUpdates();
      const finish = event => {
        window.removeEventListener('esi:files-updated', finish);
        overlay.remove();
      };
      window.addEventListener('esi:files-updated', finish, { once: true });
      setTimeout(() => {
        if (overlay.isConnected) {
          accept.disabled = false;
          later.disabled = false;
          accept.textContent = 'Try again';
          note.textContent = 'The update is taking longer than expected. You can try again; your saved progress remains safe.';
        }
      }, 60000);
    });
    actions.append(later, accept);
    panel.append(title, detail, note, actions);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);
  }

  if (/ESIAndroid\//i.test(navigator.userAgent)) {
    window.addEventListener('esi:update-available', event => {
      const count = Number(event.detail && event.detail.count || 0);
      if (!Number.isFinite(count) || count <= 0 || window.__esiAutoUpdateRunning) return;
      if (!window.ESIAndroid || typeof window.ESIAndroid.checkForUpdates !== 'function') {
        showNativeUpdatePrompt(count);
        return;
      }
      window.__esiAutoUpdateRunning = true;
      toast('Updating '+count+' changed ESI file(s)…', '#12345a');
      const finish = result => {
        window.removeEventListener('esi:files-updated', finish);
        window.__esiAutoUpdateRunning = false;
        const detail = result && result.detail || {};
        if (detail.error) toast('ESI update could not finish. Your existing files and progress are safe.', '#7f1d1d');
        else toast(detail.updated ? 'ESI updated '+detail.updated+' file(s) successfully.' : 'ESI is already up to date.', '#12345a');
      };
      window.addEventListener('esi:files-updated', finish, { once: true });
      try {
        window.ESIAndroid.checkForUpdates();
      } catch (error) {
        window.removeEventListener('esi:files-updated', finish);
        window.__esiAutoUpdateRunning = false;
        console.warn('[ESI automatic file update]', error);
        toast('Automatic update could not start. Use Check ESI updates to retry.', '#7f1d1d');
      }
    });
    // The native floating check button must check first, never download
    // without the same explicit approval prompt.
    document.addEventListener('click', event => {
      const button = event.target && event.target.closest
        ? event.target.closest('#esiNativeUpdateButton') : null;
      if (!button) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (typeof window.ESIAndroid.checkForWebsiteUpdates === 'function') {
        button.disabled = true;
        button.textContent = 'Checking ESI files…';
        window.ESIAndroid.checkForWebsiteUpdates();
        window.addEventListener('esi:update-available', () => {
          button.disabled = false;
          button.textContent = '↻ Check ESI updates';
        }, { once: true });
        setTimeout(() => {
          button.disabled = false;
          button.textContent = '↻ Check ESI updates';
        }, 60000);
      }
    }, true);
  }

  const isAndroid = /Android/i.test(navigator.userAgent);
  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isNativeAndroid = () => /ESIAndroid\//i.test(navigator.userAgent);
  const isInstalled = () => !!window.matchMedia?.('(display-mode: standalone)').matches || !!window.matchMedia?.('(display-mode: window-controls-overlay)').matches || navigator.standalone === true || isNativeAndroid();

  window.__esiAppLoadTime = Date.now();
  window.__esiNotifDbUrl = NOTIF_DB_URL;
  window.__esiBuild = BUILD;

  function toast(message, background = '#111827') {
    document.querySelectorAll('[data-esi-toast]').forEach(n => n.remove());
    const n = document.createElement('div');
    n.dataset.esiToast = '1';
    n.textContent = message;
    n.style.cssText = `position:fixed;left:50%;bottom:max(20px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483647;max-width:92%;padding:12px 18px;border-radius:12px;background:${background};color:#fff;font:600 14px system-ui,sans-serif;box-shadow:0 8px 25px rgba(0,0,0,.28);text-align:center`;
    (document.body || document.documentElement).appendChild(n);
    setTimeout(() => n.remove(), 4500);
  }
  window.showToast = toast;

  function canSafelyApplyNativeUpdate(){
    const path=location.pathname.toLowerCase();
    if(path==='/' || path.endsWith('/index.html')) return true;
    if(path.endsWith('/quiz1.html')){
      const quiz=document.getElementById('quiz');
      const result=document.getElementById('res');
      const quizIdle=!quiz || getComputedStyle(quiz).display==='none';
      const resultHidden=!result || getComputedStyle(result).display==='none';
      return quizIdle && resultHidden;
    }
    // Keep an active Multiplayer arena and any non-idle Single Player quiz intact.
    if(path.endsWith('/quiz.html')) return false;
    return true;
  }
  function applyPendingNativeUpdate(){
    if(!window.__esiNativeUpdatePending || document.visibilityState==='hidden' || !canSafelyApplyNativeUpdate()) return;
    window.__esiNativeUpdatePending=false;
    toast('ESI update downloaded. Loading the latest version…','#16a34a');
    setTimeout(()=>location.reload(),900);
  }
  window.addEventListener('esi:files-updated',event=>{
    if(Number(event.detail&&event.detail.updated||0)<=0) return;
    window.__esiNativeUpdatePending=true;
    applyPendingNativeUpdate();
    const quiz=document.getElementById('quiz');
    if(location.pathname.toLowerCase().endsWith('/quiz1.html') && quiz){
      const observer=new MutationObserver(()=>{
        if(!window.__esiNativeUpdatePending){observer.disconnect();return;}
        applyPendingNativeUpdate();
        if(!window.__esiNativeUpdatePending) observer.disconnect();
      });
      observer.observe(quiz,{attributes:true,attributeFilter:['style','class']});
    }
  });
  document.addEventListener('visibilitychange',applyPendingNativeUpdate);
  window.addEventListener('pageshow',applyPendingNativeUpdate);

  function ensureManifest() {
    let link = document.querySelector('link[rel="manifest"]');
    if (!link) { link = document.createElement('link'); link.rel = 'manifest'; document.head.appendChild(link); }
    link.href = '/manifest.json?v=' + BUILD;
  }

  function repairMobileCompatibilityCSS() {
    let vp = document.querySelector('meta[name="viewport"]');
    if (!vp) { vp = document.createElement('meta'); vp.name = 'viewport'; document.head.appendChild(vp); }
    const content = vp.getAttribute('content') || 'width=device-width, initial-scale=1';
    vp.setAttribute('content', /viewport-fit\s*=\s*cover/i.test(content) ? content : content + ', viewport-fit=cover');

    const setVH = () => {
      document.documentElement.style.setProperty('--app-vh', `${innerHeight * 0.01}px`);
      document.documentElement.style.setProperty('--esi-safe-top', 'env(safe-area-inset-top, 0px)');
      document.documentElement.style.setProperty('--esi-safe-bottom', 'env(safe-area-inset-bottom, 0px)');
    };
    setVH();
    addEventListener('resize', setVH, { passive: true });
    addEventListener('orientationchange', () => setTimeout(setVH, 150), { passive: true });
    if (window.visualViewport) visualViewport.addEventListener('resize', setVH, { passive: true });

    if (!document.getElementById('esiMobileCompatibilityCSS')) {
      const s = document.createElement('style');
      s.id = 'esiMobileCompatibilityCSS';
      s.textContent = `
        html,body{max-width:100%;overflow-x:hidden;touch-action:auto!important}
        img,video,canvas,svg{max-width:100%;height:auto}
        input,textarea,select,button{max-width:100%}
        header,.header,.app-header,#appHeader,[class*="topbar" i],[class*="top-bar" i],[id*="topbar" i],[class*="navbar" i],[class*="nav-bar" i],[class*="appbar" i],[class*="app-bar" i]{box-sizing:border-box!important;max-width:100vw;min-width:0;flex-shrink:0;padding-top:max(8px,env(safe-area-inset-top))!important;padding-left:max(0px,env(safe-area-inset-left))!important;padding-right:max(0px,env(safe-area-inset-right))!important}
        header *,[class*="header" i] *,[id*="header" i] *,[class*="topbar" i] *,[class*="top-bar" i] *,[class*="navbar" i] *,[class*="appbar" i] *,[class*="app-bar" i] *{min-width:0;max-width:100%}
        [class*="logo-box" i],[class*="header-title" i],[class*="header-row" i]{min-width:0;max-width:100%;flex-wrap:nowrap}
        [class*="logo-box" i] img,[class*="logo-badge" i]{flex:0 0 auto;max-width:40px}
        [class*="logo-box" i] h1,[class*="logo-box" i] h2,[class*="header-title" i] h1,[class*="header-title" i] h2{font-size:clamp(12px,4vw,16px)!important;line-height:1.2;overflow-wrap:anywhere}
        [class*="logo-box" i] p,[class*="header-title" i] p{font-size:clamp(9px,2.6vw,11px)!important;line-height:1.25;overflow-wrap:anywhere}
        html,body,*{touch-action:auto!important}
        [class*="filter" i],[id*="filter" i],[class*="tabs" i],[id*="tabs" i],[class*="category" i],[id*="category" i]{touch-action:pan-x pan-y!important;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch;min-width:0}
        [class*="filter" i]>* ,[id*="filter" i]>* ,[class*="tabs" i]>* ,[id*="tabs" i]>* ,[class*="category" i]>* ,[id*="category" i]>*{touch-action:pan-x pan-y!important;flex:0 0 auto}
        .quiz-container,.quiz-content,[class*="quiz-container" i],[class*="quiz-content" i]{min-width:0;max-width:100%;overflow-x:hidden}
        pre,code{max-width:100%;overflow-x:auto;touch-action:pan-x pan-y!important}
        @media(max-width:360px){[class*="logo-box" i] img,[class*="logo-badge" i]{width:34px!important;height:34px!important}}
        @media(max-height:700px){header,.header,.app-header,#appHeader,[class*="topbar" i],[class*="navbar" i]{padding-top:max(6px,env(safe-area-inset-top))!important}}
        [class*="bottom-nav" i],[class*="tab-bar" i],[class*="tabbar" i],[class*="footer-nav" i],[class*="bottombar" i],[class*="bottom-bar" i]{padding-bottom:max(8px,env(safe-area-inset-bottom))!important;box-sizing:border-box!important;flex-shrink:0}
      `;
      document.head.appendChild(s);
    }

    const fixHorizontalTouchTargets = () => {
      document.querySelectorAll('*').forEach(el => {
        if (el === document.documentElement || el === document.body) return;
        if (el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0) {
          const cs = getComputedStyle(el);
          if (cs.overflowX === 'auto' || cs.overflowX === 'scroll') {
            el.style.setProperty('touch-action', 'pan-x pan-y', 'important');
            for (const child of el.children) child.style.setProperty('touch-action', 'pan-x pan-y', 'important');
            el.style.overscrollBehaviorX = 'contain';
            el.style.webkitOverflowScrolling = 'touch';
          }
        }
      });
    };
    requestAnimationFrame(fixHorizontalTouchTargets);
    setTimeout(fixHorizontalTouchTargets, 300);
    setTimeout(fixHorizontalTouchTargets, 1200);
    window.addEventListener('resize', fixHorizontalTouchTargets, { passive: true });
  }

  function ensureCalmMotionStylesheet(){
    const href='/esi-calm-motion.css?v=20261230-3d';
    let link=document.querySelector('link[rel="stylesheet"][href*="esi-calm-motion.css"]');
    if(!link){link=document.createElement('link');link.rel='stylesheet';document.head.appendChild(link);}
    if(link.getAttribute('href')!==href)link.setAttribute('href',href);
  }

  function releaseInitialLoader() { const loader = document.getElementById('loader'); if (loader) loader.classList.add('fade-out'); }
  function scheduleInitialLoaderFallback() { setTimeout(releaseInitialLoader, 6000); }

  function createInstallUI() {
    if (document.getElementById('esiInstallPopup')) { installBox = document.getElementById('esiInstallPopup'); return; }
    const p = document.createElement('section');
    p.id = 'esiInstallPopup';
    p.style.cssText = 'position:fixed;top:calc(12px + env(safe-area-inset-top));left:50%;width:92%;max-width:400px;z-index:2147483647!important;background:#0f172a;color:#fff;border:1px solid #2563eb;border-radius:17px;padding:13px;box-shadow:0 12px 40px rgba(0,0,0,.38);opacity:0;visibility:hidden;pointer-events:none;transform:translate(-50%,-18px);transition:opacity .25s ease,transform .25s ease,visibility .25s ease';
    p.innerHTML = '<button type="button" data-close aria-label="Close" style="position:absolute;right:8px;top:8px;width:27px;height:27px;border:0;border-radius:50%;background:rgba(255,255,255,.08);color:#cbd5e1;font-size:17px">×</button><div style="display:flex;align-items:center;gap:10px;padding-right:30px"><img src="/logo.jpg" alt="Elite Scholar Institute" style="width:40px;height:40px;border-radius:50%;object-fit:cover"><div><strong style="display:block;color:#60a5fa;font-size:13.5px">ELITE SCHOLAR INSTITUTE</strong><span data-install-text style="display:block;margin-top:3px;color:#e5e7eb;font-size:12px;line-height:1.45"></span></div></div><button type="button" data-install style="display:block;width:100%;margin-top:11px;padding:11px;border:0;border-radius:11px;background:#2563eb;color:#fff;cursor:pointer;font-weight:700;font-size:13px"></button>';
    document.body.appendChild(p); installBox = p;
    p.querySelector('[data-close]').onclick = () => hideInstall(true);
    p.querySelector('[data-install]').onclick = installNow;
    updateInstallText();
  }

  function updateInstallText() {
    if (!installBox) return;
    const text = installBox.querySelector('[data-install-text]');
    const button = installBox.querySelector('[data-install]');
    if (isNativeAndroid()) {
      text.textContent = 'Your ESI app is installed. Check for the latest website files without reinstalling the app; your saved progress stays on this device.';
      button.textContent = 'CHECK FOR ESI UPDATES';
    } else if (isInstalled()) {
      text.textContent = 'Elite Scholar Institute is already installed on this device. Check for the latest version or continue using your installed app.';
      button.textContent = 'CHECK FOR UPDATES';
    } else {
      text.textContent = isAndroid ? 'Install ESI once. Future app updates can refresh changed files without reinstalling the whole app.' : isIOS ? 'Add Elite Scholar Institute to your Home Screen.' : 'Add Elite Scholar Institute to your device.';
      button.textContent = isAndroid ? 'INSTALL THE ESI APP' : 'INSTALL THE ELITE SCHOLAR APP';
    }
  }
  let nativeUpdateToken = '';
  const nativeDismissedUpdateKey = 'esi_native_update_dismissed_v1';
  function showInstall() {
    installShowCount++;
    createInstallUI();
    updateInstallText();
    // Put the popup directly under <body> so page-level containers cannot clip it.
    if (installBox.parentElement !== document.body) document.body.appendChild(installBox);
    Object.assign(installBox.style, { position:'fixed', top:'calc(12px + env(safe-area-inset-top))', left:'50%', right:'auto', bottom:'auto', width:'92%', maxWidth:'400px', display:'block', zIndex:'2147483647', opacity:'1', visibility:'visible', pointerEvents:'auto', transform:'translate(-50%,0)', margin:'0', maxHeight:'calc(100vh - 24px)', overflowY:'auto' });
    ['display','position','z-index','opacity','visibility','pointer-events','transform','top','left'].forEach(k=>installBox.style.setProperty(k, installBox.style.getPropertyValue(k), 'important'));
    clearTimeout(hideTimer);
    hideTimer=setTimeout(()=>hideInstall(false),15000);
  }
  function scheduleInstall(delay=15000){
    if (installTimer) clearTimeout(installTimer);
    installTimer=setTimeout(()=>{ installTimer=null; try { showInstall(); } catch(error) { console.error('[ESI install popup] display failed:',error); scheduleInstall(3000); } }, Math.max(0,delay));
  }
  function hideInstall(markDismissed=false){
    if(!installBox) return;
    if(markDismissed&&isNativeAndroid()&&nativeUpdateToken){try{localStorage.setItem(nativeDismissedUpdateKey,nativeUpdateToken);}catch(_){}}
    installBox.style.setProperty('opacity','0','important');
    installBox.style.setProperty('visibility','hidden','important');
    installBox.style.setProperty('pointer-events','none','important');
    installBox.style.setProperty('transform','translate(-50%,-18px)','important');
    clearTimeout(hideTimer);
    scheduleInstall(240000);
  }
  window.addEventListener('esi:update-available',event=>{
    if(!isNativeAndroid()) return;
    const detail=event.detail||{};
    const count=Number(detail.count||0);
    const token=String(detail.token||'');
    if(count<=0||!token){nativeUpdateToken='';updateInstallText();return;}
    nativeUpdateToken=token;
    let dismissed='';
    try{dismissed=localStorage.getItem(nativeDismissedUpdateKey)||'';}catch(_){}
    if(dismissed===token) return;
    const text=installBox&&installBox.querySelector('[data-install-text]');
    const button=installBox&&installBox.querySelector('[data-install]');
    if(text) text.textContent=count===1?'A website update is available. Update ESI to refresh the changed file only. Your saved progress stays on this device.':count+' website files have changed. Update ESI to refresh only those files. Your saved progress stays on this device.';
    if(button) button.textContent='UPDATE ESI NOW';
  });
  async function installNow(){
    hideInstall();
    if(isNativeAndroid()){
      // Android may expose JavascriptInterface objects just after the page starts.
      // Retry briefly instead of failing on the first property lookup.
      const started=Date.now();
      const tryNativeUpdate=()=>{
        const bridge=window.ESIAndroid;
        if(bridge && typeof bridge.checkForUpdates==='function'){
          try{
            bridge.checkForUpdates();
            toast('Checking your installed ESI app for updates…','#2563eb');
            return true;
          }catch(error){
            console.warn('[ESI updater] Native bridge call failed:',error);
          }
        }
        return false;
      };
      if(tryNativeUpdate()) return;
      await new Promise(resolve=>{
        const retry=()=>{
          if(tryNativeUpdate() || Date.now()-started>=3000){resolve();return;}
          setTimeout(retry,150);
        };
        setTimeout(retry,150);
      });
      if(!window.ESIAndroid || typeof window.ESIAndroid.checkForUpdates!=='function'){
        console.error('[ESI updater] Android user-agent detected, but checkForUpdates is not exposed. UA:',navigator.userAgent);
        toast('ESI could not connect to its Android updater. Close and reopen the app, then try again.','#b45309');
      }
      return;
    }
    if(isInstalled()){
      try{
        const registration=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration('/');
        if(registration){await registration.update();toast('ESI update check completed. Any available browser update will be applied automatically.','#12345a');}
        else toast('ESI is already installed. Reopen the app later to receive the latest version.','#12345a');
      }catch(error){console.warn('[ESI installed-app update check]',error);toast('ESI is installed, but the update check could not complete. Try again shortly.','#7f1d1d');}
      return;
    }
    if(isAndroid){window.location.assign(APK_URL);return;}
    if(deferredInstall){const event=deferredInstall;deferredInstall=null;try{event.prompt();await event.userChoice;}catch(_){}return;}
    if(isIOS){toast('Tap Share, then choose Add to Home Screen.','#2563eb');return;}
    toast('Use your browser menu and choose Install app or Add to home screen.','#2563eb');
  }
  window.__ESIInstallNow = installNow;
  window.addEventListener('esi:install-popup-action',()=>{ try { Promise.resolve(installNow()).catch(error=>console.warn('[ESI install action]',error)); } catch(error) { console.warn('[ESI install action]',error); } });
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferredInstall=event;window.__esiInstallAvailable=true;updateInstallPopupV2Text();});
  window.addEventListener('appinstalled',()=>{deferredInstall=null;window.__esiInstallAvailable=false;hideInstall();toast('App installed successfully','#16a34a');});

  // Independent install/update popup V2. This deliberately does not reuse the
  // legacy esiInstallPopup element, its timers, or its dismissal state.
  let esiInstallPopupV2 = null;
  let esiInstallPopupV2ShowTimer = null;
  let esiInstallPopupV2HideTimer = null;
  let esiInstallPopupV2NextTimer = null;
  let esiInstallPopupV2Started = false;
  const ESI_INSTALL_V2_DELAY_MS = 15000;
  const ESI_INSTALL_V2_VISIBLE_MS = 10000;
  const ESI_INSTALL_V2_REPEAT_MS = 240000;

  function createInstallPopupV2() {
    if (esiInstallPopupV2 && esiInstallPopupV2.isConnected) return esiInstallPopupV2;
    const popup = document.createElement('dialog');
    popup.id = 'esiInstallPopupV2';
    popup.setAttribute('aria-label', 'Install or update Elite Scholar Institute');
    popup.setAttribute('aria-modal', 'true');
    popup.style.cssText = [
      'position:fixed','top:calc(14px + env(safe-area-inset-top))','left:50%','margin:0',
      'width:min(410px,calc(100vw - 28px))','max-width:none','max-height:none','box-sizing:border-box','z-index:2147483647',
      'padding:15px','border:1px solid rgba(212,175,55,.85)','border-radius:18px',
      'background:linear-gradient(145deg,#071a38 0%,#04142f 72%,#0b2448 100%)',
      'color:#fff','box-shadow:0 16px 48px rgba(0,0,0,.42)',
      'opacity:0','visibility:hidden','pointer-events:none',
      'transform:translate(-50%,-16px)',
      'transition:opacity .22s ease,transform .22s ease,visibility .22s ease',
      'font-family:system-ui,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif'
    ].join(';');
    popup.innerHTML =
      '<button type="button" data-esi-v2-close aria-label="Close popup" style="position:absolute;right:9px;top:9px;width:28px;height:28px;border:1px solid rgba(255,255,255,.16);border-radius:50%;background:rgba(255,255,255,.08);color:#fff;font-size:18px;line-height:1;cursor:pointer">×</button>'+
      '<div style="display:flex;align-items:center;gap:11px;padding-right:27px">'+
        '<img src="/logo.jpg" alt="" style="width:44px;height:44px;flex:0 0 44px;object-fit:cover;border-radius:12px;border:1px solid rgba(212,175,55,.65)">'+
        '<div style="min-width:0"><strong style="display:block;color:#f5d778;font-size:13px;letter-spacing:.35px">ELITE SCHOLAR INSTITUTE</strong>'+
        '<span data-esi-v2-message style="display:block;margin-top:4px;color:#e5e7eb;font-size:12px;line-height:1.45"></span></div>'+
      '</div>'+
      '<button type="button" data-esi-v2-action style="display:block;width:100%;margin-top:13px;padding:12px 14px;border:0;border-radius:11px;background:linear-gradient(90deg,#d4af37,#f5d778);color:#04142f;font-size:13px;font-weight:850;letter-spacing:.25px;cursor:pointer">INSTALL ESI</button>'+
      '<div style="margin-top:8px;color:#94a3b8;text-align:center;font-size:10px">Premium online tutorials for JAMB, WAEC, NECO & Post-UTME</div>';
    if (!document.getElementById('esiInstallPopupV2TopLayerStyle')) { const topStyle=document.createElement('style'); topStyle.id='esiInstallPopupV2TopLayerStyle'; topStyle.textContent='#esiInstallPopupV2::backdrop{background:transparent!important}'; (document.head||document.documentElement).appendChild(topStyle); }
    document.documentElement.appendChild(popup);
    popup.querySelector('[data-esi-v2-close]').addEventListener('click', hideInstallPopupV2);
    popup.querySelector('[data-esi-v2-action]').addEventListener('click', async () => {
      hideInstallPopupV2();
      await installNow();
    });
    esiInstallPopupV2 = popup;
    updateInstallPopupV2Text();
    return popup;
  }

  function updateInstallPopupV2Text() {
    if (!esiInstallPopupV2) return;
    const message = esiInstallPopupV2.querySelector('[data-esi-v2-message]');
    const action = esiInstallPopupV2.querySelector('[data-esi-v2-action]');
    if (!message || !action) return;
    if (isNativeAndroid()) {
      message.textContent = 'Your installed ESI app can check the website for fresh files without reinstalling the APK.';
      action.textContent = 'CHECK FOR UPDATES';
    } else if (isInstalled()) {
      message.textContent = 'ESI is already on this device. Check for the latest version or continue studying.';
      action.textContent = 'CHECK / OPEN ESI';
    } else if (isAndroid) {
      message.textContent = 'Install ESI for quick access to your tutorials, CBT practice and study resources.';
      action.textContent = 'INSTALL THE ESI APP';
    } else if (isIOS) {
      message.textContent = 'Add Elite Scholar Institute to your Home Screen for quick access to your studies.';
      action.textContent = 'ADD TO HOME SCREEN';
    } else {
      message.textContent = 'Install Elite Scholar Institute for quick access to your tutorials and CBT practice.';
      action.textContent = 'INSTALL ESI';
    }
  }

  function showInstallPopupV2() {
    if (document.visibilityState === 'hidden') {
      scheduleInstallPopupV2(1000);
      return;
    }
    const popup = createInstallPopupV2();
    updateInstallPopupV2Text();
    try { if (!popup.open && typeof popup.showModal === 'function') popup.showModal(); else if (!popup.open) popup.setAttribute('open',''); } catch (_) { popup.setAttribute('open',''); }
    popup.style.setProperty('display','block','important');
    popup.style.setProperty('opacity','1','important');
    popup.style.setProperty('visibility','visible','important');
    popup.style.setProperty('pointer-events','auto','important');
    popup.style.setProperty('transform','translate(-50%,0)','important');
    clearTimeout(esiInstallPopupV2HideTimer);
    esiInstallPopupV2HideTimer = setTimeout(hideInstallPopupV2, ESI_INSTALL_V2_VISIBLE_MS);
  }

  function scheduleInstallPopupV2(delay) {
    clearTimeout(esiInstallPopupV2ShowTimer);
    esiInstallPopupV2ShowTimer = setTimeout(() => {
      esiInstallPopupV2ShowTimer = null;
      showInstallPopupV2();
    }, Math.max(0, Number(delay) || 0));
  }

  function hideInstallPopupV2() {
    if (esiInstallPopupV2) {
      esiInstallPopupV2.style.setProperty('opacity','0','important');
      esiInstallPopupV2.style.setProperty('visibility','hidden','important');
      esiInstallPopupV2.style.setProperty('pointer-events','none','important');
      esiInstallPopupV2.style.setProperty('transform','translate(-50%,-16px)','important');
      try { if (esiInstallPopupV2.open && typeof esiInstallPopupV2.close === 'function') esiInstallPopupV2.close(); else esiInstallPopupV2.removeAttribute('open'); } catch (_) { esiInstallPopupV2.removeAttribute('open'); }
    }
    clearTimeout(esiInstallPopupV2HideTimer);
    clearTimeout(esiInstallPopupV2NextTimer);
    esiInstallPopupV2NextTimer = setTimeout(() => scheduleInstallPopupV2(0), ESI_INSTALL_V2_REPEAT_MS);
  }

  // Retired V2 dialog: the isolated esi-install-popup.js file now owns
  // the site-wide popup, independently of this controller's UI and timers.
  function startInstallPopupV2() { /* Replaced by /esi-install-popup.js. */ }
  window.addEventListener('appinstalled', updateInstallPopupV2Text);

  async function registerServiceWorker(){
    // The native Android WebView has its own verified, per-file disk cache.
    // A browser service-worker cache here could mask an accepted native update.
    if(isNativeAndroid()) return null;
    if(!('serviceWorker' in navigator)) return null;
    // Reload once when a newer worker takes control of an already-controlled
    // page. First-time installation never forces a reload or interrupts entry.
    let initialControllerClaimPending = !navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      // Ignore the first controller takeover on a fresh install. Keep listening
      // afterwards so the very first later app update reloads without requiring
      // the user to close and reopen the app.
      if(initialControllerClaimPending){
        initialControllerClaimPending = false;
        return;
      }
      if(window.__esiSwReloading) return;
      window.__esiSwReloading = true;
      window.location.reload();
    });
    try{
      const registration=await navigator.serviceWorker.register(SW_URL,{scope:'/',updateViaCache:'none'});
      const checkForUpdate=()=>{
        if(document.visibilityState==='hidden') return;
        registration.update().catch(error=>console.warn('[ESI update] Background update check failed:',error));
      };
      await registration.update().catch(error=>console.warn('[ESI update] Initial update check failed:',error));
      if(registration.waiting) registration.waiting.postMessage('SKIP_WAITING');
      registration.addEventListener('updatefound',()=>{
        const installing=registration.installing;
        if(!installing)return;
        installing.addEventListener('statechange',()=>{
          if(installing.state==='installed' && navigator.serviceWorker.controller && registration.waiting){
            registration.waiting.postMessage('SKIP_WAITING');
          }
        });
      });
      // Check immediately on startup, every page return, and whenever the app
      // becomes visible. No five-minute polling delay is used.
      document.addEventListener('visibilitychange',checkForUpdate);
      window.addEventListener('pageshow',checkForUpdate);
      return registration;
    }catch(error){
      console.warn('[ESI update] Service worker update check failed:',error);
      return null;
    }
  }

  function isESINotificationPage(){
    const path=String(location.pathname||'').toLowerCase();
    return path==='notification.html' || path.endsWith('/notification.html');
  }
  // The notification screen is the destination, not a place to show its own bell.
  // Remove only known bell controls; never blanket-hide notification-page elements.
  function excludeNotificationPageBell(){
    if(!isESINotificationPage())return false;
    const bellSelector=[
      '#notifBellBtn',
      '#esiFloatingNotificationBell',
      '#esi-notification-bell-v2',
      '#esi-notification-bell-v3',
      '#esi-notification-bell-v3-badge',
      '#notificationBell',
      '#notifBell',
      '.esi-notification-btn',
      '.notification-bell',
      '.floating-notification-bell',
      '[data-notification-bell]'
    ].join(',');
    const removeExisting=()=>{
      document.querySelectorAll(bellSelector).forEach(node=>node.remove());
    };
    removeExisting();
    if(!window.__esiNotificationPageBellGuard && document.documentElement){
      window.__esiNotificationPageBellGuard=new MutationObserver(records=>{
        if(records.some(record=>record.addedNodes&&record.addedNodes.length))removeExisting();
      });
      window.__esiNotificationPageBellGuard.observe(document.documentElement,{childList:true,subtree:true});
    }
    return true;
  }
  function ensureBell(){
    if(excludeNotificationPageBell())return null;
    let style=document.getElementById('esiOriginalBellCSS');
    if(!style){
      style=document.createElement('style');
      style.id='esiOriginalBellCSS';
      style.textContent='#notifBellBtn{position:fixed;top:calc(260px + env(safe-area-inset-top));right:5px;z-index:9990;background:#0f172a;border:1px solid #2563eb;border-radius:50%;width:42px;height:42px;display:grid;place-items:center;font-size:19px;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer;-webkit-tap-highlight-color:transparent}#globalUnreadBadge{display:none;position:absolute;top:-3px;right:-3px;width:10px;height:10px;border-radius:50%;background:#ff2d55;box-shadow:0 0 8px 2px rgba(255,45,85,.9)}#globalUnreadBadge.show{display:block}';
      (document.head||document.documentElement).appendChild(style);
    }
    let button=document.getElementById('notifBellBtn');
    if(!button){
      button=document.createElement('button');
      button.id='notifBellBtn';
      button.type='button';
      button.setAttribute('aria-label','Notifications');
      button.innerHTML='🔔<span id="globalUnreadBadge"></span>';
      (document.body||document.documentElement).appendChild(button);
    }else{
      let badge=button.querySelector('#globalUnreadBadge');
      if(!badge){badge=document.createElement('span');badge.id='globalUnreadBadge';button.appendChild(badge);}
      if(button.firstChild?.nodeType!==3||button.firstChild.nodeValue!=='🔔'){
        button.insertBefore(document.createTextNode('🔔'),button.firstChild);
      }
    }
    button.onclick=()=>location.assign('/notification.html');
    updateBell();
    return button;
  }

  function updateBell(){
    const badge=document.getElementById('globalUnreadBadge');
    if(!badge)return;
    let read=new Set();
    try{read=new Set(JSON.parse(localStorage.getItem('notif_read_ids')||'[]'));}catch(_){}
    const unread=Object.keys(notifications||{}).filter(id=>!read.has(id)).length;
    badge.classList.toggle('show',unread>0&&!isESINotificationPage());
    const button=document.getElementById('notifBellBtn');
    if(button)button.setAttribute('aria-label',unread>0?'Notifications — unread messages':'Notifications');
  }
  window.esiUpdateBellBadge=updateBell;

  function loadFirebase(done){
    if(window.firebase?.database&&window.firebase?.auth)return done();
    const urls=[
      'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
      'https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js',
      'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js'
    ];
    let i=0;
    const next=()=>{
      if(i>=urls.length)return done();
      const script=document.createElement('script');
      script.src=urls[i++];
      script.onload=next;
      script.onerror=next;
      (document.head||document.documentElement).appendChild(script);
    };
    next();
  }

  function setupFloatingNotificationBell(){
    if(excludeNotificationPageBell())return;
    ensureBell();
    if(!window.__notifBellBtnObserver){
      window.__notifBellBtnObserver=new MutationObserver(()=>{
        const button=document.getElementById('notifBellBtn');
        const style=document.getElementById('esiOriginalBellCSS');
        if(!button||!button.isConnected||!style||!style.isConnected)ensureBell();
      });
      window.__notifBellBtnObserver.observe(document.documentElement,{childList:true,subtree:true});
    }
    if(window.__esiFloatingNotificationFeedStarted)return;
    window.__esiFloatingNotificationFeedStarted=true;
    loadFirebase(()=>{
      if(!window.firebase?.database||!window.firebase?.auth){
        console.error('[ESI notifications] Firebase SDK could not be loaded; floating bell remains available.');
        window.__esiFloatingNotificationFeedStarted=false;
        return;
      }
      let app;
      try{
        const config=window.FIREBASE_CONFIG||{
          apiKey:'AIzaSyDkjELsB4qeaumvsMAIDGIFZgNzl6eoBPM',
          authDomain:'elite-notification.firebaseapp.com',
          databaseURL:NOTIF_DB_URL,
          projectId:'elite-notification',
          storageBucket:'elite-notification.firebasestorage.app',
          messagingSenderId:'359910414254',
          appId:'1:359910414254:web:a1bafd3e23fd554a975a3f'
        };
        app=firebase.apps.find(a=>a.name==='notifications')||firebase.initializeApp(config,'notifications');
      }catch(error){
        console.error('[ESI notifications] Firebase app initialization failed:',error);
        window.__esiFloatingNotificationFeedStarted=false;
        return;
      }
      const auth=app.auth();
      const db=app.database();
      const ready=auth.currentUser?Promise.resolve():auth.signInAnonymously().catch(error=>{
        console.error('[ESI notifications] Anonymous notification session failed:',error);
        return null;
      });
      ready.then(()=>{
        if(!auth.currentUser){
          window.__esiFloatingNotificationFeedStarted=false;
          return;
        }
        const feedRef=db.ref('notifications').orderByChild('timestamp').limitToLast(50);
        const onFeedValue=snap=>{
          const nextNotifications=snap.val()||{};
          detectGlobalIncomingNotifications(nextNotifications);
          notifications=nextNotifications;
          ensureBell();
          updateBell();
          window.dispatchEvent(new CustomEvent('esi:notifications-updated',{detail:notifications}));
        };
        feedRef.on('value',onFeedValue,error=>{
          console.error('[ESI notifications] Live notification feed failed:',error);
          feedRef.off('value',onFeedValue);
          window.__esiFloatingNotificationFeedStarted=false;
        });
      }).catch(error=>{
        console.error('[ESI notifications] Feed startup failed:',error);
        window.__esiFloatingNotificationFeedStarted=false;
      });
    });
  }
  addEventListener('online',()=>{toast('Back Online','#16a34a');if(!window.__esiFloatingNotificationFeedStarted)setupFloatingNotificationBell();}); addEventListener('offline',()=>toast('You are offline','#dc2626')); addEventListener('storage',e=>{if(e.key==='notif_read_ids')updateBell();});
  // Re-assert the floating bell after browser/WebView page restoration. The page-only
  // exclusion above is the sole place where this control is intentionally omitted.
  addEventListener('pageshow',()=>{if(!isESINotificationPage())setupFloatingNotificationBell();});
  function normalizeESIPageHeader(){
    if(location.pathname.toLowerCase().endsWith('/reset-password.html'))return;
    if(!document.getElementById('esiHeaderOrderCSS')){
      const style=document.createElement('style');style.id='esiHeaderOrderCSS';
      style.textContent='header{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important}header>.back-btn,header>.back-textbook-btn{order:0!important;margin-right:auto!important;margin-left:0!important;flex-shrink:0!important}header>.logo,header>.logo-box,header>.left{order:1!important;margin-left:auto!important;margin-right:0!important;display:flex!important;align-items:center!important;gap:10px!important}header>.header-right{order:0!important;margin-right:auto!important;display:flex!important;align-items:center!important;gap:8px!important}header>.logo img,header>.logo-box img,header>.left img{flex-shrink:0!important}';
      document.head.appendChild(style);
    }
    document.querySelectorAll('header').forEach(header=>{
      const back=header.querySelector(':scope > .back-btn, :scope > .back-textbook-btn, :scope > .header-right .back-textbook-btn');
      const brand=header.querySelector(':scope > .logo, :scope > .logo-box, :scope > .left');
      if(back&&brand){header.insertBefore(back,header.firstChild);header.appendChild(brand);}
    });
    // Apply the same left-to-right header sequence to page layouts built with div rows:
    // Back button | other header actions | institute name + logo grouped at the right.
    document.querySelectorAll('.header-row').forEach(row=>{
      const back=row.querySelector(':scope > .home-nav-btn, :scope > .back-btn, :scope > .back-textbook-btn');
      const brand=row.querySelector(':scope > .header-title, :scope > .logo-box, :scope > .logo');
      const actions=row.querySelector(':scope > .header-actions, :scope > .header-right');
      if(!back||!brand)return;
      row.style.display='flex';
      row.style.alignItems='center';
      row.style.justifyContent='space-between';
      row.insertBefore(back,row.firstChild);
      if(actions)row.insertBefore(actions,brand);
      row.appendChild(brand);
      brand.style.marginLeft='auto';
      brand.style.marginRight='0';
      brand.style.display='flex';
      brand.style.alignItems='center';
      brand.style.gap='9px';
      brand.style.flexShrink='0';
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',normalizeESIPageHeader,{once:true});else normalizeESIPageHeader();


  // Shared motion layer: one lightweight interaction/entrance system for every
  // ESI page that loads app.js. It deliberately avoids continuous animations.
  function installESIGlobalMotion(){
    if(document.getElementById('esiGlobalMotionLayer'))return;
    const style=document.createElement('style');
    style.id='esiGlobalMotionLayer';
    style.textContent=`
      @keyframes esiGlobalPageEnter{0%{opacity:0;transform:translate3d(0,12px,0) scale(.992)}100%{opacity:1;transform:translate3d(0,0,0) scale(1)}}
      @keyframes esiGlobalHeaderEnter{0%{opacity:0;transform:translate3d(0,-9px,0)}100%{opacity:1;transform:translate3d(0,0,0)}}
      @keyframes esiGlobalModalEnter{0%{opacity:0;transform:translate3d(0,14px,0) scale(.975)}100%{opacity:1;transform:translate3d(0,0,0) scale(1)}}
      html:not(.esi-motion-reduced) body>header,
      html:not(.esi-motion-reduced) #appHeader{animation:esiGlobalHeaderEnter .48s cubic-bezier(.16,1,.3,1) both}
      html:not(.esi-motion-reduced) body>main,
      html:not(.esi-motion-reduced) body>.page-shell,
      html:not(.esi-motion-reduced) body>.container,
      html:not(.esi-motion-reduced) #setup,
      html:not(.esi-motion-reduced) #feedList,
      html:not(.esi-motion-reduced) #res{animation:esiGlobalPageEnter .55s cubic-bezier(.16,1,.3,1) both}
      html:not(.esi-motion-reduced) .card,
      html:not(.esi-motion-reduced) .panel,
      html:not(.esi-motion-reduced) .hero,
      html:not(.esi-motion-reduced) .hero-box,
      html:not(.esi-motion-reduced) .section-card,
      html:not(.esi-motion-reduced) .content-card,
      html:not(.esi-motion-reduced) .notification-card,
      html:not(.esi-motion-reduced) .announcement-card,
      html:not(.esi-motion-reduced) .book-card,
      html:not(.esi-motion-reduced) .university-card,
      html:not(.esi-motion-reduced) .result-card,
      html:not(.esi-motion-reduced) .mode-card,
      html:not(.esi-motion-reduced) .stat-box,
      html:not(.esi-motion-reduced) .about-box,
      html:not(.esi-motion-reduced) .department-box,
      html:not(.esi-motion-reduced) .why-box{
        transform-style:preserve-3d;
        border-top-color:rgba(255,255,255,.22)!important;
        box-shadow:0 12px 28px rgba(0,0,0,.2),0 3px 7px rgba(0,0,0,.12),inset 0 1px 0 rgba(255,255,255,.12)!important;
        transition:transform .32s cubic-bezier(.16,1,.3,1),box-shadow .3s ease,border-color .25s ease,filter .25s ease!important;
      }
      html:not(.esi-motion-reduced) button,
      html:not(.esi-motion-reduced) [role=button],
      html:not(.esi-motion-reduced) .btn,
      html:not(.esi-motion-reduced) .mode-btn,
      html:not(.esi-motion-reduced) .hero-buttons a{
        transform:translateZ(0);
        box-shadow:0 4px 0 rgba(0,0,0,.2),0 8px 18px rgba(0,0,0,.18),inset 0 1px 0 rgba(255,255,255,.2);
        transition:transform .22s cubic-bezier(.16,1,.3,1),filter .2s ease,box-shadow .22s ease!important;
      }
      html:not(.esi-motion-reduced) button:active,
      html:not(.esi-motion-reduced) a:active,
      html:not(.esi-motion-reduced) [role=button]:active{transform:translateY(2px) scale(.975)!important;box-shadow:0 1px 0 rgba(0,0,0,.22),0 3px 8px rgba(0,0,0,.16)!important;filter:brightness(1.08)}
      @media(hover:hover) and (pointer:fine){
        html:not(.esi-motion-reduced) .card:hover,
        html:not(.esi-motion-reduced) .panel:hover,
        html:not(.esi-motion-reduced) .hero-box:hover,
        html:not(.esi-motion-reduced) .section-card:hover,
        html:not(.esi-motion-reduced) .content-card:hover,
        html:not(.esi-motion-reduced) .notification-card:hover,
        html:not(.esi-motion-reduced) .announcement-card:hover,
        html:not(.esi-motion-reduced) .book-card:hover,
        html:not(.esi-motion-reduced) .university-card:hover,
        html:not(.esi-motion-reduced) .result-card:hover,
        html:not(.esi-motion-reduced) .mode-card:hover,
        html:not(.esi-motion-reduced) .stat-box:hover,
        html:not(.esi-motion-reduced) .about-box:hover,
        html:not(.esi-motion-reduced) .department-box:hover,
        html:not(.esi-motion-reduced) .why-box:hover{transform:perspective(900px) rotateX(1deg) translateY(-5px);box-shadow:0 20px 38px rgba(0,0,0,.25),0 5px 12px rgba(0,0,0,.14),inset 0 1px 0 rgba(255,255,255,.16)!important;filter:saturate(1.06)}
        html:not(.esi-motion-reduced) button:hover,
        html:not(.esi-motion-reduced) [role=button]:hover,
        html:not(.esi-motion-reduced) .btn:hover,
        html:not(.esi-motion-reduced) .mode-btn:hover{transform:translateY(-2px) translateZ(2px);filter:brightness(1.06);}
      }
      /* Site-wide dimensional finish: subtle depth on surfaces, controls and navigation. */
      html:not(.esi-motion-reduced) body :is(.card,.panel,.feature-card,.resource-card,.subject-card,.course-card,.topic-card,.quiz-card,.section-card,.content-card,.book-card,.textbook-card,.university-card,.result-card,.history-card,.history-item,.performance-card,.leaderboard-row,.metric-box,.hub-card,.mode-card,.room-card,.tournament-card,.friend-card,.profile-card,.notification-card,.announcement-card,.post-card,.syllabus-card,.department-box,.why-box,.contact-box,.about-box){
        transform-style:preserve-3d;
        backface-visibility:hidden;
        border-top:1px solid rgba(255,255,255,.2);
        box-shadow:0 5px 0 rgba(0,0,0,.13),0 14px 30px rgba(0,0,0,.19),inset 0 1px 0 rgba(255,255,255,.1);
        transition:transform .34s cubic-bezier(.16,1,.3,1),box-shadow .32s ease,border-color .25s ease,filter .25s ease;
      }
      html:not(.esi-motion-reduced) body button,
      html:not(.esi-motion-reduced) body [role=button],
      html:not(.esi-motion-reduced) body input[type=button],
      html:not(.esi-motion-reduced) body input[type=submit],
      html:not(.esi-motion-reduced) body select,
      html:not(.esi-motion-reduced) body summary{
        transform-style:preserve-3d;
        border-top-color:rgba(255,255,255,.2);
      }
      html:not(.esi-motion-reduced) body input:not([type=checkbox]):not([type=radio]),
      html:not(.esi-motion-reduced) body select,
      html:not(.esi-motion-reduced) body textarea{
        box-shadow:inset 0 2px 5px rgba(0,0,0,.13),0 3px 0 rgba(0,0,0,.1);
        transition:transform .22s ease,box-shadow .22s ease,border-color .22s ease;
      }
      html:not(.esi-motion-reduced) body input:focus,
      html:not(.esi-motion-reduced) body select:focus,
      html:not(.esi-motion-reduced) body textarea:focus{
        transform:translateY(-1px);
        box-shadow:inset 0 2px 5px rgba(0,0,0,.1),0 4px 12px rgba(212,175,55,.12),0 0 0 2px rgba(212,175,55,.16);
      }
      html:not(.esi-motion-reduced) body :is(button,a,[role=button],input,select,textarea,summary):focus-visible{
        outline:2px solid rgba(255,215,0,.82);
        outline-offset:3px;
      }
      @media(hover:hover) and (pointer:fine){
        html:not(.esi-motion-reduced) body :is(.feature-card,.resource-card,.subject-card,.course-card,.topic-card,.quiz-card,.section-card,.content-card,.textbook-card,.history-card,.history-item,.performance-card,.leaderboard-row,.metric-box,.friend-card,.profile-card,.notification-card,.announcement-card,.post-card,.syllabus-card,.department-box,.contact-box):hover{
          transform:perspective(1000px) rotateX(1.2deg) translateY(-5px) scale(1.006);
          box-shadow:0 8px 0 rgba(0,0,0,.12),0 22px 38px rgba(0,0,0,.24),inset 0 1px 0 rgba(255,255,255,.16);
          filter:saturate(1.045);
        }
      }
      html:not(.esi-motion-reduced) .modal-overlay.active .modal-box,
      html:not(.esi-motion-reduced) .modal-overlay.show .modal-box{animation:esiGlobalModalEnter .32s cubic-bezier(.16,1,.3,1) both}
      @media(prefers-reduced-motion:reduce){
        html:not(.esi-motion-reduced) body>header,
        html:not(.esi-motion-reduced) #appHeader,
        html:not(.esi-motion-reduced) body>main,
        html:not(.esi-motion-reduced) body>.page-shell,
        html:not(.esi-motion-reduced) body>.container,
        html:not(.esi-motion-reduced) #setup,
        html:not(.esi-motion-reduced) #feedList,
        html:not(.esi-motion-reduced) #res,
        html:not(.esi-motion-reduced) .modal-overlay.active .modal-box,
        html:not(.esi-motion-reduced) .modal-overlay.show .modal-box{animation:none!important}
        html:not(.esi-motion-reduced) body *,
        html:not(.esi-motion-reduced) body button,
        html:not(.esi-motion-reduced) body a,
        html:not(.esi-motion-reduced) body [role=button]{
          animation:none!important;transition:none!important;scroll-behavior:auto!important;
        }
        html:not(.esi-motion-reduced) body button:active,
        html:not(.esi-motion-reduced) body a:active,
        html:not(.esi-motion-reduced) body [role=button]:active{transform:none!important;filter:none!important}
      }
    `;
    document.head.appendChild(style);
  }
  try{installESIGlobalMotion();}catch(error){console.warn('[ESI motion] shared layer unavailable:',error);}

  async function boot(){
    // Notifications must never depend on the install UI, manifest, or service-worker setup.
    try{setupFloatingNotificationBell();}catch(error){console.error('[ESI bell] initial setup failed:',error);try{ensureBell();}catch(fallbackError){console.error('[ESI bell] direct fallback failed:',fallbackError);}}
    // Load the shared dimensional surface layer on every ESI page, including pages
    // that did not previously link the motion stylesheet directly.
    try{ensureCalmMotionStylesheet();}catch(error){console.warn('[ESI motion layer]',error);}
    // The install/update popup is intentionally enabled on every HTML page,
    // including directly opened textbook, test-book and password-reset pages.
    try{startInstallPopupV2();}catch(error){console.error('[ESI install popup]',error);}
    // Keep the remaining PWA/theme setup away from the standalone reset form.
    if(location.pathname.toLowerCase().endsWith('/reset-password.html'))return;
    try{ensureManifest();}catch(error){console.error('[ESI manifest]',error);}
    try{repairMobileCompatibilityCSS();}catch(error){console.error('[ESI mobile compatibility]',error);}
    try{
      if(isNativeAndroid()&&window.ESIAndroid&&typeof window.ESIAndroid.checkForUpdates==='function') {
        window.ESIAndroid.checkForUpdates();
      }
    }catch(error){console.error('[ESI install UI]',error);}
    try{scheduleInitialLoaderFallback();}catch(error){console.error('[ESI loader]',error);}
    try{await registerServiceWorker();}catch(error){console.error('[ESI service worker]',error);}
  }
  addEventListener('pageshow',()=>{
    repairMobileCompatibilityCSS();
    startInstallPopupV2();
});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
