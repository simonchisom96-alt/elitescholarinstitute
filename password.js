/* ============================================================
   password.js — Firebase config, admin auth, AND all app logic
   (feed rendering, polls, quizzes, reactions, comments, everything).
   The name is kept as requested; despite it, this is the one and only
   script notification.html loads — there's nothing left in the HTML
   itself and no other JS file to keep in sync with it.

   On the API key below: a Firebase Web API key is not a secret the way
   a server API key is — it's designed to be shipped to every browser
   that loads the page, and Google's own docs say so. What actually
   protects this project's data is the Firebase Security Rules (see the
   separate rules file), which run on Google's servers and enforce what
   any given request may do, regardless of who can see this key.
============================================================ */
const firebaseConfig = {
  apiKey: "AIzaSyDkjELsB4qeaumvsMAIDGIFZgNzl6eoBPM",
  authDomain: "elite-notification.firebaseapp.com",
  databaseURL: "https://elite-notification-default-rtdb.firebaseio.com",
  projectId: "elite-notification",
  storageBucket: "elite-notification.firebasestorage.app",
  messagingSenderId: "359910414254",
  appId: "1:359910414254:web:a1bafd3e23fd554a975a3f"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const auth = firebase.auth();
// Expose the authenticated Firebase session to the notification page's admin controls.
window.auth = auth;
const storage = firebase.storage();

// Every visitor (admin or not) signs in anonymously the moment the page
// loads. This gives Firebase Rules something real to check (auth != null)
// instead of trusting every request unconditionally. It does NOT by itself
// make someone an admin — that's the email/password sign-in in the ADMIN
// AUTHENTICATION section below, checked against a specific email in the
// rules, not against anything guessable from this file.
//
// authReady resolves with the real uid the FIRST time Firebase confirms a
// signed-in user (anonymous or admin). Reaction/vote/response functions now
// wait on this instead of racing a synchronous check — so a slow network on
// first load no longer produces "still connecting" false negatives. If sign-in
// itself is actually failing (wrong config, disabled provider, blocked
// network, etc.) that will now show as a visible toast with the real Firebase
// error code, instead of failing silently.
let authReadyResolve;
const authReady = new Promise(res => { authReadyResolve = res; });
let authResolved = false;
auth.onAuthStateChanged(user => {
  if (user && !authResolved) { authResolved = true; authReadyResolve(user.uid); }
});
auth.signInAnonymously().catch(err=>{
  console.error('[firebase-config] anonymous sign-in failed', err.code, err.message);
  toast('Sign-in error: ' + err.code, 'orange');
});

// The security rules require every reactions/views/poll/quiz write path to be
// keyed by the REAL Firebase auth uid (rule: auth.uid === $uid). deviceId is a
// separate, locally-generated id used only for display/history purposes — it is
// NOT the same value as auth.currentUser.uid, so any write path built from
// deviceId was being silently rejected by the rules for every non-admin user.
// This helper is the single correct key to use for those paths and lookups.
function myUid(){ return auth.currentUser ? auth.currentUser.uid : null; }

// Always resolves with whoever is CURRENTLY signed in. If sign-in has already
// completed (the common case — anonymous on load, or admin logged in later),
// resolves immediately with the live uid. Only actually waits on the very
// first load, before signInAnonymously() above has finished.
function getUid(){
  return auth.currentUser ? Promise.resolve(auth.currentUser.uid) : authReady.then(() => auth.currentUser && auth.currentUser.uid);
}

/* ============================================================
   STATE VARIABLES
============================================================ */
const $ = id => document.getElementById(id);
let deviceId = null, displayName = null;
let isAdmin = false, soundOn = true, communityOpen = false;
let readIds = new Set();
let viewedIds = new Set();
let savedIds = new Set();
let cache = {};
let activeTab = 'all';
let searchQuery = '';
let pageLimit = 20;
let hasMore = false;
let initialLoadDone = false;
const LAST_BROADCAST_TS_KEY = 'esi_last_broadcast_ts_v1';
const OFFLINE_CHECKPOINT_KEY = 'esi_offline_checkpoint_v1';
const NOTIFICATION_CACHE_KEY = 'esi_notification_cache_v1';
let lastMaxTimestamp = Number(localStorage.getItem(LAST_BROADCAST_TS_KEY) || 0);
let replayOnReconnect = false;
const announcedNotificationIds = new Set();
let dbRefHandle = null, dbRefCb = null;
let observer = null;

const ALL_REACTIONS = ['😴','🙇','😂','🥳','📚','😭','🤓','😄','👀', '🧠', '🎓', '⚡', '🏆','🥺','🥶','🥵','👍','❤️', '🔥', '😘', '🎉', '😮', '👏', '💯', '🚀', '💡', '🤔', '🎯', '🙌','💪','📌','🌚','🤭','😁','☺️'];

/* ============================================================
   NOTIFICATION IMAGE CACHE
   Firebase Storage remains the online source of truth. A local
   Cache API copy is also kept for every notification image so
   previously loaded images survive reloads and offline use.
============================================================ */
const NOTIFICATION_IMAGE_CACHE = 'esi-notification-images-v1';
const notificationImageObjectUrls = new Map();

async function cacheNotificationImageUrl(url){
  url = String(url || '');
  if(!/^https?:\/\//i.test(url) || !('caches' in window)) return false;
  try{
    const cache = await caches.open(NOTIFICATION_IMAGE_CACHE);
    if(await cache.match(url)) return true;
    let response;
    try{
      response = await fetch(url, {cache:'force-cache'});
    }catch(_){
      response = await fetch(url, {mode:'no-cors', cache:'force-cache'});
    }
    if(response && (response.ok || response.type === 'opaque')){
      await cache.put(url, response.clone());
      return true;
    }
  }catch(err){
    console.warn('[ESI image cache]', err);
  }
  return false;
}

async function cacheNotificationImageBlob(url, blob){
  url = String(url || '');
  if(!url || !blob || !('caches' in window)) return false;
  try{
    const cache = await caches.open(NOTIFICATION_IMAGE_CACHE);
    await cache.put(url, new Response(blob, {
      headers:{'Content-Type': blob.type || 'image/jpeg', 'Cache-Control':'public,max-age=31536000,immutable'}
    }));
    return true;
  }catch(err){
    console.warn('[ESI image blob cache]', err);
    return false;
  }
}

async function getCachedNotificationImageUrl(url){
  url = String(url || '');
  if(!/^https?:\/\//i.test(url) || !('caches' in window)) return '';
  if(notificationImageObjectUrls.has(url)) return notificationImageObjectUrls.get(url);
  try{
    const cache = await caches.open(NOTIFICATION_IMAGE_CACHE);
    const response = await cache.match(url);
    if(!response) return '';
    const blob = await response.blob();
    if(!blob.size) return '';
    const objectUrl = URL.createObjectURL(blob);
    notificationImageObjectUrls.set(url, objectUrl);
    return objectUrl;
  }catch(err){
    console.warn('[ESI cached image restore]', err);
    return '';
  }
}

async function hydrateNotificationImages(){
  const images = Array.from(document.querySelectorAll('img[data-notification-image-url]'));
  if(!images.length) return;
  await Promise.all(images.map(async img=>{
    const source = img.dataset.notificationImageUrl;
    if(!source) return;
    const cachedUrl = await getCachedNotificationImageUrl(source);
    if(cachedUrl) img.src = cachedUrl;
  }));
}

function warmNotificationImageCache(items){
  const urls = [];
  Object.values(items || {}).forEach(it=>{
    if(it?.type === 'image' && it.imageUrl) urls.push(it.imageUrl);
    if(it?.type === 'poll' && it.poll?.imageUrl) urls.push(it.poll.imageUrl);
    if(it?.type === 'quiz' && it.quiz?.imageUrl) urls.push(it.quiz.imageUrl);
  });
  [...new Set(urls)].slice(0,50).forEach(url=>{ cacheNotificationImageUrl(url); });
}

/* ============================================================
   UTIL & HELPERS
============================================================ */
function esc(str){
  return String(str==null?'':str).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
// Normalizes a vote/answer record into {choices:[indices], name, ts} — handles the OLD
// formats (a bare number, or a bare array for multi-select) that already exist in the
// database from before votes carried a name, as well as the current {opt/opts, name, ts}
// shape, so nothing written before this upgrade breaks.
function normalizeVote(v){
  if(v==null) return {choices:[], name:null, ts:null, deviceId:null};
  if(typeof v==='number') return {choices:[v], name:null, ts:null, deviceId:null};
  if(Array.isArray(v)) return {choices:v, name:null, ts:null, deviceId:null};
  if(typeof v==='object'){
    if(Array.isArray(v.opts)) return {choices:v.opts, name:v.name||null, ts:v.ts||null, deviceId:v.deviceId||null};
    if(typeof v.opt==='number') return {choices:[v.opt], name:v.name||null, ts:v.ts||null, deviceId:v.deviceId||null};
  }
  return {choices:[], name:null, ts:null, deviceId:null};
}
function relTime(ts){
  if(!ts) return 'just now';
  const diff = Math.max(0, Date.now()-ts);
  const s = Math.floor(diff/1000);
  if(s<60) return 'just now';
  const m = Math.floor(s/60);
  if(m<60) return m+'m ago';
  const h = Math.floor(m/60);
  if(h<24) return h+'h ago';
  const d = Math.floor(h/24);
  if(d<7) return d+'d ago';
  return new Date(ts).toLocaleDateString();
}
function toast(msg, color){
  const t = document.createElement('div');
  t.className = 'toast ' + (color==='orange' ? 'toast-orange' : 'toast-blue');
  t.textContent = String(msg == null ? '' : msg);
  let host = $('toastContainer');
  if(!host){
    host = document.createElement('div');
    host.id = 'toastContainer';
    (document.body || document.documentElement).appendChild(host);
  }
  host.appendChild(t);
  requestAnimationFrame(()=>t.classList.add('show'));
  setTimeout(()=>{ t.classList.remove('show'); setTimeout(()=>t.remove(), 300); }, 3500);
}

// Reading progress bar calculation
window.addEventListener('scroll', ()=>{
  const totalHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const progress = (window.scrollY / totalHeight) * 100;
  $('readingProgress').style.width = progress + '%';
});

// Offline detection
window.addEventListener('online', ()=>{
  $('offlineBanner').classList.remove('show');
  replayOnReconnect = true;
  void replayMissedBroadcasts();
  subscribe();
});
window.addEventListener('pageshow', ()=>{
  if(navigator.onLine){ replayOnReconnect = true; void replayMissedBroadcasts(); }
});
document.addEventListener('visibilitychange', ()=>{
  if(!document.hidden && navigator.onLine){ replayOnReconnect = true; void replayMissedBroadcasts(); }
});
window.addEventListener('offline', ()=>{
  $('offlineBanner').classList.add('show');
  if(localStorage.getItem(OFFLINE_CHECKPOINT_KEY) === null){
    localStorage.setItem(OFFLINE_CHECKPOINT_KEY, String(Number(localStorage.getItem(LAST_BROADCAST_TS_KEY) || 0)));
  }
});

/* ============================================================
   IDENTITY & LOCALSTORAGE
============================================================ */
function initIdentity(){
  deviceId = localStorage.getItem('notif_device_id');
  if(!deviceId){
    deviceId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : ('g-'+Math.random().toString(36).slice(2)+Date.now());
    localStorage.setItem('notif_device_id', deviceId);
  }
  displayName = localStorage.getItem('notif_display_name');
  if(!displayName){
    $('nameModal').classList.add('show');
  } else {
    $('settingsNameInput').value = displayName;
  }

  const savedTheme = localStorage.getItem('notif_theme') || '#1565ff';
  changeTheme(savedTheme, false);
  $('themeSelector').value = savedTheme;

  const savedFont = localStorage.getItem('notif_font') || '16px';
  changeFontSize(savedFont, false);
  $('fontSelector').value = savedFont;
}
function saveName(){
  const val = $('nameInput').value.trim();
  displayName = val || ('Scholar'+deviceId.slice(-4));
  localStorage.setItem('notif_display_name', displayName);
  $('settingsNameInput').value = displayName;
  $('nameModal').classList.remove('show');
  toast('Welcome, ' + displayName + '!', 'blue');
}
function updateDisplayName(val){
  val = val.trim();
  displayName = val || displayName || ('Scholar'+deviceId.slice(-4));
  localStorage.setItem('notif_display_name', displayName);
  toast('Display name updated', 'blue');
}
function changeTheme(color, save=true){
  document.documentElement.style.setProperty('--accent-color', color);
  if(save) localStorage.setItem('notif_theme', color);
}
function changeFontSize(size, save=true){
  document.body.style.fontSize = size;
  if(save) localStorage.setItem('notif_font', size);
}

/* ============================================================
   REALTIME SUBSCRIPTION
============================================================ */
function saveNotificationCache(items){
  try{
    const list = Object.values(items)
      .sort((a,b)=>Number(b.timestamp||0)-Number(a.timestamp||0))
      .slice(0,50);
    localStorage.setItem(NOTIFICATION_CACHE_KEY, JSON.stringify(list));
    warmNotificationImageCache(items);
  }catch(err){
    console.warn('[ESI notification cache save]', err);
  }
}

function restoreNotificationCache(){
  try{
    const raw = localStorage.getItem(NOTIFICATION_CACHE_KEY);
    if(!raw) return false;
    const list = JSON.parse(raw);
    if(!Array.isArray(list) || !list.length) return false;
    const restored = {};
    list.forEach(item=>{
      if(item && item.id) restored[item.id] = item;
    });
    if(!Object.keys(restored).length) return false;
    cache = restored;
    const maxTs = Math.max(...Object.values(restored).map(x=>Number(x.timestamp||0)));
    if(maxTs > lastMaxTimestamp){
      lastMaxTimestamp = maxTs;
      localStorage.setItem(LAST_BROADCAST_TS_KEY, String(maxTs));
    }
    $('skeletonWrap').style.display='none';
    renderFeed();
    warmNotificationImageCache(restored);
    updateUnreadBadge();
    return true;
  }catch(err){
    console.warn('[ESI notification cache restore]', err);
    return false;
  }
}

function subscribe(){
  if(dbRefHandle && dbRefCb) dbRefHandle.off('value', dbRefCb);
  const ref = db.ref('notifications').orderByChild('timestamp').limitToLast(pageLimit);
  dbRefCb = ref.on('value', processSnapshot, err=>{
    toast('Connection error: '+err.message, 'orange');
    $('skeletonWrap').style.display='none';
  });
  dbRefHandle = ref;
}

async function replayMissedBroadcasts(){
  const offlineCheckpoint = localStorage.getItem(OFFLINE_CHECKPOINT_KEY);
  const since = offlineCheckpoint !== null ? Number(offlineCheckpoint || 0) : Number(localStorage.getItem(LAST_BROADCAST_TS_KEY) || 0);
  if(!since && offlineCheckpoint === null){
    // First-ever visit has no historical baseline. Persist the newest snapshot
    // only after the initial snapshot has been rendered, so later reconnects
    // have a durable cursor.
    if(lastMaxTimestamp > 0){
      localStorage.setItem(LAST_BROADCAST_TS_KEY, String(lastMaxTimestamp));
    }
    return;
  }
  try{
    const snap = await db.ref('notifications')
      .orderByChild('timestamp')
      .startAt(since + 1)
      .once('value');
    const missed = [];
    snap.forEach(child=>{
      const raw = child.val();
      const item = raw && typeof raw === 'object' ? { ...raw, id: child.key } : { id: child.key, text: String(raw || '') };
      if(Number(item.timestamp || 0) > since) missed.push(item);
    });
    missed.sort((a,b)=>Number(a.timestamp||0)-Number(b.timestamp||0));
    if(!missed.length){
      const checkpoint = Math.max(since, lastMaxTimestamp);
      if(checkpoint > 0){
        lastMaxTimestamp = checkpoint;
        localStorage.setItem(LAST_BROADCAST_TS_KEY, String(checkpoint));
      }
      localStorage.removeItem(OFFLINE_CHECKPOINT_KEY);
      return;
    }

    // IMPORTANT: replaying only the toast/alert loses the actual missed items
    // from the feed, especially when the realtime query is limited to the last
    // 20 items. Merge them into the local feed cache before advancing checkpoint.
    const merged = { ...cache };
    missed.forEach(item=>{ merged[item.id] = item; });
    cache = merged;
    saveNotificationCache(cache);
    renderFeed();
    updateUnreadBadge();
    missed.forEach(item=>{
      handleNewItem(item);
    });

    const newest = Math.max(...missed.map(x=>Number(x.timestamp||0)));
    const checkpoint = Math.max(since, newest, lastMaxTimestamp);
    lastMaxTimestamp = checkpoint;
    localStorage.setItem(LAST_BROADCAST_TS_KEY, String(checkpoint));
    localStorage.removeItem(OFFLINE_CHECKPOINT_KEY);
  }catch(err){
    console.warn('[ESI missed broadcast replay]', err);
    // Leave the saved checkpoint unchanged so the next reconnect can retry.
  }
}
function firebaseConnectionStateHandler(snap){
  const connected = snap.val() === true;
  if(!connected){
    if(localStorage.getItem(OFFLINE_CHECKPOINT_KEY) === null){
      localStorage.setItem(OFFLINE_CHECKPOINT_KEY, String(Number(localStorage.getItem(LAST_BROADCAST_TS_KEY)||0)));
    }
    return;
  }
  replayOnReconnect = true;
  // Let the Firebase value listener settle first, then perform the durable
  // timestamp query. Both paths are idempotent by notification ID.
  setTimeout(()=>{ void replayMissedBroadcasts(); }, 250);
}

function processSnapshot(snap){
  // Critical ordering: on a cold page load after being offline, this first
  // snapshot can already contain messages that arrived while the page was
  // away. Do NOT persist its newest timestamp before the catch-up query reads
  // the previous durable cursor, or those messages become invisible to replay.
  const isFirstSnapshot = !initialLoadDone;
  const val = snap.val() || {};
  const ids = Object.keys(val);
  const newCache = {};
  let maxTs = 0;

  ids.forEach(id=>{
    const raw = val[id];
    const item = raw && typeof raw === 'object' ? { ...raw, id } : { id, text:String(raw || '') };
    newCache[id] = item;
    const ts = Number(item.timestamp || 0);
    if(ts > maxTs) maxTs = ts;
    if(item.views && item.views[myUid()]) viewedIds.add(id);
  });

  if(initialLoadDone){
    ids.forEach(id=>{
      const item = newCache[id];
      if(Number(item.timestamp || 0) > lastMaxTimestamp) handleNewItem(item);
    });
  }else if(replayOnReconnect && lastMaxTimestamp > 0){
    // Page was offline before the first fresh snapshot: replay only broadcasts
    // newer than the last timestamp stored on this device.
    ids.forEach(id=>{
      const item = newCache[id];
      if(Number(item.timestamp || 0) > lastMaxTimestamp) handleNewItem(item);
    });
  }

  lastMaxTimestamp = Math.max(lastMaxTimestamp, maxTs);
  // Preserve the previous localStorage cursor until the initial catch-up query
  // has read from it. Normal live snapshots can safely advance it immediately.
  if(!isFirstSnapshot && lastMaxTimestamp > 0){
    localStorage.setItem(LAST_BROADCAST_TS_KEY, String(lastMaxTimestamp));
  }
  replayOnReconnect = false;

  const mergedCache = { ...cache, ...newCache };
  const mergedItems = Object.values(mergedCache).sort((a,b)=>Number(b.timestamp||0)-Number(a.timestamp||0)).slice(0, Math.max(50, pageLimit));
  cache = {};
  mergedItems.forEach(item=>{ if(item && item.id) cache[item.id] = item; });
  saveNotificationCache(cache);
  hasMore = ids.length >= pageLimit;
  $('loadMoreBtn').style.display = hasMore ? 'block' : 'none';
  $('skeletonWrap').style.display = 'none';
  initialLoadDone = true;
  renderFeed();
  updateUnreadBadge();
  void openLinkedNotification();
  // Run catch-up only after the initial snapshot is in the UI, but before its
  // maximum timestamp is allowed to replace the last successfully processed
  // cursor. replayMissedBroadcasts is idempotent by Firebase notification ID.
  if(isFirstSnapshot) void replayMissedBroadcasts();
}
let linkedNotificationRequested = false;
async function openLinkedNotification(){
  if(linkedNotificationRequested) return;
  let id='';
  try{id=new URLSearchParams(window.location.search).get('open')||'';}catch(_){}
  if(!id) return;
  linkedNotificationRequested=true;
  try{
    let item=cache[id];
    if(!item){
      const snap=await db.ref('notifications/'+id).once('value');
      if(!snap.exists()) throw new Error('This announcement is no longer available.');
      const raw=snap.val()||{};
      item={...raw,id};
      cache[id]=item;
    }
    activeTab='all';
    searchQuery='';
    document.querySelectorAll('#filterTabs .tab').forEach(tab=>tab.classList.toggle('active',tab.dataset.tab==='all'));
    renderFeed();
    const card=document.querySelector('[data-card-id="'+CSS.escape(id)+'"]') ||
      document.querySelector('[data-notification-id="'+CSS.escape(id)+'"]');
    if(card){
      card.scrollIntoView({behavior:'smooth',block:'center'});
      card.classList.add('esi-email-deeplink-highlight');
      setTimeout(()=>card.classList.remove('esi-email-deeplink-highlight'),5000);
    }
    try{history.replaceState(null,'',location.pathname+location.hash);}catch(_){}
  }catch(error){
    console.warn('[ESI email deep link]',error);
    toast(error.message||'This announcement could not be opened.','orange');
  }
}
function loadMore(){
  pageLimit += 20;
  subscribe();
}
function manualRefresh(){
  const btn = $('refreshBtn');
  btn.classList.add('spin');
  setTimeout(()=>btn.classList.remove('spin'), 600);
  // Actually refresh the Firebase listener; the previous version only
  // animated the button and showed a toast without requesting new data.
  subscribe();
  replayMissedBroadcasts();
  toast('Refreshing notifications…', 'blue');
}

/* ============================================================
   NOTIFICATIONS & AUDIO ALERTS
============================================================ */
let flashInterval = null;
const originalTitle = document.title;
function startFlash(){
  if(flashInterval) return;
  let on = false;
  flashInterval = setInterval(()=>{
    document.title = on ? originalTitle : '🔔 New Broadcast!';
    on = !on;
  }, 1000);
}
function stopFlash(){
  if(flashInterval){ clearInterval(flashInterval); flashInterval = null; document.title = originalTitle; }
}
window.addEventListener('focus', stopFlash);
document.addEventListener('visibilitychange', ()=>{ if(!document.hidden) stopFlash(); });

function playBeep(){
  if(!soundOn) return;
  try{
    const ctx = new (window.AudioContext||window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type='sine'; o.frequency.value=784;
    o.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(0.2, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime+0.5);
    o.start(); o.stop(ctx.currentTime+0.5);
  }catch(e){}
}
function handleNewItem(item){
  const itemId = String(item && item.id || '');
  if(itemId && announcedNotificationIds.has(itemId)) return;
  if(itemId) announcedNotificationIds.add(itemId);
  const preview = (item.poll && item.poll.question) || (item.quiz && item.quiz.question) || (item.text||'New announcement');
  const label = item.type==='poll' ? '📊 New poll: ' : item.type==='quiz' ? '💡 New quiz: ' : item.type==='image' ? '🖼️ New image: ' : '💬 Announcement: ';
  toast(label + preview.slice(0,40), item.priority==='urgent' ? 'orange' : 'blue');
  playBeep();

  if(document.hidden) startFlash();

}

/* A Gmail link opens and briefly highlights the exact announcement. */
(function installEmailDeepLinkStyle(){
  if(document.getElementById('esiEmailDeepLinkStyle'))return;
  const style=document.createElement('style');style.id='esiEmailDeepLinkStyle';
  style.textContent='.esi-email-deeplink-highlight{outline:3px solid #d4af37!important;box-shadow:0 0 0 7px rgba(212,175,55,.18)!important;transition:box-shadow .2s ease}';
  document.head.appendChild(style);
})();
/* ============================================================
   RENDER FEED
============================================================ */
function matchesSearch(it, q){
  const hay = [it.text, it.authorName, it.poll && it.poll.question, it.quiz && it.quiz.question, it.poll && it.poll.options && it.poll.options.join(' ')]
    .filter(Boolean).join(' ').toLowerCase();
  return hay.includes(q);
}
function renderFeed(){
  let items = Object.values(cache);
  const q = searchQuery.trim().toLowerCase();
  if(q) items = items.filter(it=>matchesSearch(it,q));
  if(activeTab==='unread') items = items.filter(it=>!readIds.has(it.id));
  else if(activeTab==='urgent') items = items.filter(it=>it.priority==='urgent');
  else if(activeTab==='poll') items = items.filter(it=>it.type==='poll');
  else if(activeTab==='quiz') items = items.filter(it=>it.type==='quiz');
  else if(activeTab==='image') items = items.filter(it=>it.type==='image');
  else if(activeTab==='pdf') items = items.filter(it=>it.type==='message' && Array.isArray(it.attachments) && it.attachments.some(file=>file && String(file.mimeType||'').toLowerCase()==='application/pdf'));
  else if(activeTab==='video') items = items.filter(it=>it.type==='message' && Array.isArray(it.attachments) && it.attachments.some(file=>file && String(file.mimeType||'').toLowerCase().startsWith('video/')));
  else if(activeTab==='saved') items = items.filter(it=>savedIds.has(it.id));

  items.sort((a,b)=>{
    const pa = a.pinned?1:0, pb = b.pinned?1:0;
    if(pa!==pb) return pb-pa;
    return (b.timestamp||0)-(a.timestamp||0);
  });

  const listEl = $('feedList');
  // Snapshot whatever's mid-interaction BEFORE tearing the list down — a view/reaction/vote
  // from someone else, anywhere in the feed, triggers this same rebuild, and without this
  // an open reaction picker or a focused input would just get wiped.
  const active = document.activeElement;
  let restoreInput = null;
  if(active && active.tagName==='INPUT' && active.id && active.id.startsWith('respInput-')){
    restoreInput = { id: active.id, value: active.value, selStart: active.selectionStart, selEnd: active.selectionEnd };
  }
  const openPicker = document.querySelector('.emoji-picker.show');
  const restorePickerId = openPicker ? openPicker.id : null;
  const prevScrollTop = listEl.scrollTop;

  if(items.length===0){
    listEl.innerHTML='';
    $('emptyState').style.display='block';
    $('emptyMsg').textContent = (q || activeTab!=='all') ? 'Nothing matches this filter' : 'No notifications yet';
  } else {
    $('emptyState').style.display='none';
    listEl.innerHTML = items.map(renderCard).join('');
  }

  if(restoreInput){
    const el = $(restoreInput.id);
    if(el){
      el.value = restoreInput.value;
      el.focus();
      try{ el.setSelectionRange(restoreInput.selStart, restoreInput.selEnd); }catch(e){}
    }
  }
  if(restorePickerId){
    const p = $(restorePickerId);
    if(p) p.classList.add('show');
  }
  listEl.scrollTop = prevScrollTop;
  // Restore notification images from the local cache as soon as the cards exist.
  hydrateNotificationImages();
  if(observer){
    document.querySelectorAll('.notif-card.unread').forEach(el=>observer.observe(el));
    document.querySelectorAll('.notif-card').forEach(el=>observer.observe(el));
  }
}

function renderCard(it){
  const urgent = it.priority==='urgent';
  const unread = !readIds.has(it.id);
  const isSaved = savedIds.has(it.id);

  let bodyHtml = '';
  if(it.type==='message'){
    const fileLinks = Array.isArray(it.attachments) ? it.attachments.filter(file=>file && /^https:\/\//i.test(file.url||'')).map((file,index)=>{const video=String(file.mimeType||'').startsWith('video/');const filename=esc(file.filename||(video?'Open video':'Open PDF'));const preview=video?'<video class="notification-video-preview" controls playsinline preload="metadata" src="'+esc(file.url)+'">Your browser cannot play this video. <a href="'+esc(file.url)+'">Open video</a></video>':'';return '<div class="notification-attachment">'+preview+'<a class="notification-file-link" href="'+esc(file.url)+'" download="'+esc(file.filename||'')+'" target="_blank" rel="noopener noreferrer">'+(video?'🎬':'📄')+' '+filename+' · ⬇ Open / Download</a>'+(file.caption?'<div class="notification-file-caption">'+esc(file.caption)+'</div>':'')+'<div class="notification-attachment-actions"><button class="tool-btn" data-action="share-attachment" data-id="'+it.id+'" data-url="'+esc(file.url)+'" data-filename="'+filename+'">↗ Share</button>'+(isAdmin?'<button class="tool-btn danger" data-action="delete-attachment" data-id="'+it.id+'" data-index="'+index+'">🗑 Delete file</button>':'')+'</div></div>';}).join('') : '';
    bodyHtml = `<div class="card-body">${esc(it.text)}</div>` + (fileLinks ? `<div class="notification-attachments">${fileLinks}</div>` : '');
  } else if(it.type==='image'){
    bodyHtml = (it.text ? `<div class="card-body">${esc(it.text)}</div>` : '') +
      `<img class="card-img" src="${esc(it.imageUrl)}" loading="lazy" data-notification-image-url="${esc(it.imageUrl)}" data-action="lightbox" data-url="${esc(it.imageUrl)}" alt="broadcast image">`;
  } else if(it.type==='poll' && it.poll){
    const votes = it.poll.votes || {};
    const voterEntries = Object.keys(votes).map(dId=>({dId, ...normalizeVote(votes[dId])})).filter(e=>e.choices.length);
    const total = voterEntries.length;
    const myVote = normalizeVote(votes[myUid()]).choices;
    const isMultiple = !!it.poll.allowMultiple;
    const pollImg = it.poll.imageUrl ? `<img class="card-img" src="${esc(it.poll.imageUrl)}" loading="lazy" data-notification-image-url="${esc(it.poll.imageUrl)}" data-action="lightbox" data-url="${esc(it.poll.imageUrl)}" alt="poll image">` : '';
    
    bodyHtml = pollImg + `<div class="poll-q" style="margin-top:${pollImg?'8px':'0'}">${esc(it.poll.question)}</div>` +
      it.poll.options.map((opt,idx)=>{
        const count = voterEntries.filter(e=>e.choices.includes(idx)).length;
        const pct = total>0 ? Math.round(count/total*100) : 0;
        const mine = myVote.includes(idx);
        return `<div class="poll-opt" data-action="vote" data-id="${it.id}" data-opt="${idx}" data-multiple="${isMultiple}">
          <div class="poll-fill ${mine?'mine':''}" style="width:${pct}%"></div>
          <div class="poll-opt-label"><span>${mine?'✓ ':''}${esc(opt)} ${isMultiple?'':''}</span><span>${pct}% · ${count}</span></div>
        </div>`;
      }).join('') +
      `<div class="poll-total">${total} vote${total===1?'':'s'} total${(total>0 && isAdmin)?` · <span class="view-responses-link" onclick="event.stopPropagation();openVoteViewer('${it.id}','poll')">View responses</span>`:''}</div>`;
  } else if(it.type==='quiz' && it.quiz){
    const quizVotes = it.quiz.votes || {};
    const quizVoterEntries = Object.keys(quizVotes).map(dId=>({dId, ...normalizeVote(quizVotes[dId])})).filter(e=>e.choices.length);
    const myQuizAns = normalizeVote(quizVotes[myUid()]).choices[0]; // index chosen by user
    const hasAnswered = myQuizAns !== undefined;
    const quizImg = it.quiz.imageUrl ? `<img class="card-img" src="${esc(it.quiz.imageUrl)}" loading="lazy" data-notification-image-url="${esc(it.quiz.imageUrl)}" data-action="lightbox" data-url="${esc(it.quiz.imageUrl)}" alt="quiz image">` : '';

    bodyHtml = quizImg + `<div class="poll-q" style="margin-top:${quizImg?'8px':'0'}">💡 Quiz: ${esc(it.quiz.question)}</div>` +
      it.quiz.options.map((opt, idx) => {
        let optClass = 'quiz-opt';
        let mark = '';
        if(hasAnswered){
          if(idx === it.quiz.correctIndex){
            optClass += ' correct';
            mark = ' ✓ (Correct)';
          } else if(myQuizAns === idx){
            optClass += ' incorrect';
            mark = ' ✗ (Your Answer)';
          }
        }
        return `<div class="${optClass}" ${hasAnswered ? '' : 'data-action="quiz-ans"'} data-id="${it.id}" data-opt="${idx}" style="${hasAnswered ? 'pointer-events: none; opacity: 0.9;' : ''}">            
          <span>${String.fromCharCode(65+idx)}. ${esc(opt)}${mark}</span>
        </div>`;
      }).join('') +
      (hasAnswered ? `<div class="quiz-explanation"><strong>Explanation:</strong> ${esc(it.quiz.explanation)}</div>` : '') +
      ((quizVoterEntries.length && isAdmin) ? `<div class="poll-total">${quizVoterEntries.length} answer${quizVoterEntries.length===1?'':'s'} so far · <span class="view-responses-link" onclick="event.stopPropagation();openVoteViewer('${it.id}','quiz')">View responses</span></div>` : '');
  }

  // Reactions & admin tooltips
  const reactions = it.reactions || {};
  const counts = {};
  const namesMap = {}; // emoji -> [names]
  Object.keys(reactions).forEach(dId => {
    const entry = reactions[dId];
    const emoji = typeof entry === 'string' ? entry : entry.emoji;
    const name = typeof entry === 'string' ? 'Scholar' : (entry.name || 'Scholar');
    counts[emoji] = (counts[emoji] || 0) + 1;
    if(!namesMap[emoji]) namesMap[emoji] = [];
    namesMap[emoji].push({ text: name, mine: entry.deviceId === deviceId });
  });
  const myReactionObj = reactions[myUid()];
  const myReaction = typeof myReactionObj === 'string' ? myReactionObj : (myReactionObj && myReactionObj.emoji);

  const reactionChips = Object.keys(counts).map(e => {
    const reactedNamesStr = (namesMap[e] || []).map(n => n.mine ? `${esc(n.text)} (you)` : esc(n.text)).join('');
    const adminTooltipHtml = isAdmin ? `<div class="reaction-names-tooltip">Reacted by: ${esc(reactedNamesStr)}</div>` : '';
    return `<button class="reaction-chip ${myReaction===e?'mine':''}" data-action="react" data-id="${it.id}" data-emoji="${e}">
      ${e} ${counts[e]}${adminTooltipHtml}
    </button>`;
  }).join('');

  const emojiPickerBtns = ALL_REACTIONS.map(e=>`<button data-action="react" data-id="${it.id}" data-emoji="${e}">${e}</button>`).join('');

  // WhatsApp-style responses
  const responses = it.responses || {};
  const responseIds = Object.keys(responses);
  const responseListHtml = responseIds.map(rId => {
    const r = responses[rId];
    return `<div class="response-item">
      <div class="response-author">${esc(r.authorName)}${r.deviceId===deviceId?' (you)':''} ${r.replyTo ? '↩ replied to '+esc(r.replyTo) : ''}</div>
      <div class="response-text">${esc(r.text)}</div>
      <button class="tool-btn" style="margin-top:4px" onclick="replyToResponse('${it.id}','${esc(r.authorName)}')">💬 Reply to this</button>
    </div>`;
  }).join('');

  const responsesSectionHtml = `<div class="responses-section">
    <div class="response-list">${responseListHtml || '<div style="font-size:10px;color:var(--muted2)">No responses yet. Be the first to reply!</div>'}</div>
    <div class="response-reply-bar">
      <input type="text" class="response-input" id="respInput-${it.id}" placeholder="Type a response..." onkeydown="if(event.key==='Enter')sendResponse('${it.id}')">
      <button class="response-send-btn" onclick="sendResponse('${it.id}')">Send</button>
    </div>
  </div>`;

  // Views counter (Admin only)
  const viewsObj = it.views || {};
  const viewCount = Object.keys(viewsObj).length;
  const viewsHtml = isAdmin ? `<div class="card-views-counter" style="cursor:pointer" onclick="openViewsViewer('${it.id}')">${viewCount} 👁️ Views, Click to see viewers</div>` : '';

  const adminRow = isAdmin ? `<div class="admin-row">
      <button class="admin-btn" data-action="pin" data-id="${it.id}">${it.pinned?'📌 Unpin':'📌 Pin'}</button>
      <button class="admin-btn" data-action="edit" data-id="${it.id}">✏️ Edit</button>
      <button class="admin-btn danger" data-action="delete" data-id="${it.id}">🗑️ Delete</button>
    </div>` : '';

  return `<div class="notif-card ${urgent?'urgent':''} ${it.pinned?'pinned':''} ${unread?'unread':''}" data-card-id="${it.id}">
    <div class="card-top">
      <div class="card-author">
        <div class="author-avatar"><img src="logo.jpg" alt="Admin"></div>
        <div>
          <div style="display:flex;align-items:center;gap:6px">
            <span class="author-name">${esc(it.authorName||'Elite Scholar Institute')}</span>
            <span class="chip-mini" style="display:inline-flex;align-items:center;gap:3px;background:rgba(255,178,43,.13);color:#d99a22;border:1px solid rgba(255,178,43,.38)"><img src="logo.jpg" alt="ESI" style="width:12px;height:12px;object-fit:contain;border-radius:50%"> ESI</span>
            <span class="chip-mini chip-admin">${esc(it.authorRole==='member'?'MEMBER':'ADMIN')}</span>
          </div>
          <div class="card-meta">${relTime(it.timestamp)} ${it.edited?'<span class="chip-mini chip-edited">Edited</span>':''}</div>
        </div>
      </div>
      <div style="display:flex;gap:5px;align-items:center">
        ${it.pinned?'<span class="chip-mini chip-pinned">📌 PINNED</span>':''}
        ${urgent?'<span class="chip-mini chip-urgent">URGENT</span>':''}
      </div>
    </div>
    ${bodyHtml}
    <div class="reaction-row">
      ${reactionChips}
      <div style="position:relative">
        <button class="reaction-add" onclick="event.stopPropagation();toggleEmojiPicker('${it.id}')" title="Add reaction">👍+</button>
        <div class="emoji-picker" id="picker-${it.id}">${emojiPickerBtns}</div>
      </div>
    </div>
    ${viewsHtml}
    ${responsesSectionHtml}
    <div class="card-tools">
      <button class="tool-btn" data-action="save" data-id="${it.id}">${isSaved?'⭐ Saved':'☆ Save'}</button>
      <button class="tool-btn" data-action="copy" data-id="${it.id}">📋 Copy Text</button>
      <button class="tool-btn" data-action="share" data-id="${it.id}">🔗 Share</button>
    </div>
    ${adminRow}
  </div>`;
}

/* ============================================================
   READ, SAVE & VIEW TRACKING
============================================================ */
function saveReadIds(){
  localStorage.setItem('notif_read_ids', JSON.stringify(Array.from(readIds).slice(-500)));
}
function saveSavedIds(){
  localStorage.setItem('notif_saved_ids', JSON.stringify(Array.from(savedIds)));
}
function markRead(id){
  if(readIds.has(id)) return;
  readIds.add(id);
  saveReadIds();
  const el = document.querySelector(`[data-card-id="${id}"]`);
  if(el) el.classList.remove('unread');
  updateUnreadBadge();
  if(activeTab==='unread') renderFeed();
}
function markAllRead(){
  Object.keys(cache).forEach(id=>readIds.add(id));
  saveReadIds();
  updateUnreadBadge();
  renderFeed();
  toast('All marked as read', 'blue');
}
function updateUnreadBadge(){
  const count = Object.values(cache).filter(it=>!readIds.has(it.id)).length;
  const badge = $('unreadBadge');
  if(count>0){ badge.textContent = count>99?'99+':count; badge.classList.add('show'); }
  else badge.classList.remove('show');
}
function registerView(id){
  if(!id || viewedIds.has(id)) return;
  viewedIds.add(id);
  getUid().then(uid => {
    const viewsRef = db.ref(`notifications/${id}/views`);
    viewsRef.once('value').then(snap => {
      const all = snap.val() || {};
      const alreadyOnThisDevice = Object.values(all).some(v => v && v.deviceId === deviceId);
      if(alreadyOnThisDevice) return; // this device already has a view here, under ANY identity — stop, permanently
      db.ref(`notifications/${id}/views/${uid}`).set({at: firebase.database.ServerValue.TIMESTAMP, uid: uid, name: displayName, deviceId: deviceId}).catch(err=>console.warn('[views] failed', err.code));
    });
  });
}
function setupObserver(){
  observer = new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        const id = entry.target.dataset.cardId;
        setTimeout(()=>markRead(id), 1200);
        registerView(id);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
}
/* ============================================================
   TABS & SEARCH
============================================================ */
function setTab(tab){
  activeTab = tab;
  document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active', t.dataset.tab===tab));
  renderFeed();
}
function toggleSearch(){
  $('searchWrap').classList.toggle('open');
  if($('searchWrap').classList.contains('open')) $('searchInput').focus();
}
function onSearchInput(v){
  searchQuery = v;
  renderFeed();
}

/* ============================================================
   INTERACTIONS: REACTIONS, VOTES, QUIZ, RESPONSES
============================================================ */
function toggleEmojiPicker(id){
  document.querySelectorAll('.emoji-picker').forEach(p=>{ if(p.id!=='picker-'+id) p.classList.remove('show'); });
  $('picker-'+id).classList.toggle('show');
}
document.addEventListener('click', e=>{
  if(!e.target.closest('.reaction-add') && !e.target.closest('.emoji-picker')){
    document.querySelectorAll('.emoji-picker').forEach(p=>p.classList.remove('show'));
  }
});

function vote(notifId, optIdx){
  const it = cache[notifId];
  if(!it || !it.poll) return;
  const isMultiple = !!it.poll.allowMultiple;
  const myName = displayName || ('Scholar'+deviceId.slice(-4));

  getUid().then(uid => {
    const votesRef = db.ref(`notifications/${notifId}/poll/votes/${uid}`);
    if(isMultiple){
      votesRef.once('value').then(snap => {
        const cur = normalizeVote(snap.val());
        const arr = cur.choices.slice();
        const pos = arr.indexOf(optIdx);
        if(pos >= 0) arr.splice(pos, 1);
        else arr.push(optIdx);
        if(!arr.length){ votesRef.remove().catch(err=>toast('Vote failed: '+err.message,'orange')); return; }
        votesRef.set({opts: arr, name: myName, uid: uid, ts: firebase.database.ServerValue.TIMESTAMP, deviceId: deviceId})
          .catch(err=>toast('Vote failed: '+err.message,'orange'));
      }).catch(err=>toast('Vote failed: '+err.message,'orange'));
    } else {
      votesRef.set({opt: optIdx, name: myName, uid: uid, ts: firebase.database.ServerValue.TIMESTAMP, deviceId: deviceId})
        .catch(err=>toast('Vote failed: '+err.message,'orange'));
    }
  });
}

function answerQuiz(notifId, optIdx){
  const myName = displayName || ('Scholar'+deviceId.slice(-4));
  getUid().then(uid => {
    db.ref(`notifications/${notifId}/quiz/votes/${uid}`)
      .set({opt: optIdx, name: myName, uid: uid, ts: firebase.database.ServerValue.TIMESTAMP, deviceId: deviceId})
      .catch(err=>toast('Quiz answer failed: '+err.message,'orange'));
  });
}

// WhatsApp-style "View responses" — lists every option with who picked it and when,
// newest first. Works for both polls and quizzes off the same normalized vote shape.
function openVoteViewer(itemId, kind){
  if(!isAdmin) return;
  const it = cache[itemId];
  if(!it) return;
  const data = kind==='poll' ? it.poll : it.quiz;
  if(!data) return;
  const votesRaw = data.votes || {};
  const entries = Object.keys(votesRaw).map(dId=>({dId, ...normalizeVote(votesRaw[dId])})).filter(e=>e.choices.length);
  const correctIdx = kind==='quiz' ? data.correctIndex : null;
  $('voteViewerTitle').textContent = kind==='quiz' ? 'Quiz Responses' : 'Poll Responses';
  $('voteViewerQ').innerHTML = esc(data.question);
  $('voteViewerBody').innerHTML = data.options.map((opt,idx)=>{
    const optVoters = entries.filter(e=>e.choices.includes(idx)).sort((a,b)=>(b.ts||0)-(a.ts||0));
    return `<div class="vv-opt">
      <div class="vv-opt-head">${String.fromCharCode(65+idx)}. ${esc(opt)} ${idx===correctIdx?'<span class="vv-correct-badge">✓ Correct</span>':''}<span class="vv-count">${optVoters.length}</span></div>
      ${optVoters.length ? optVoters.map(v=>`
        <div class="vv-row">
          <div class="vv-avatar">${esc((v.name||'?').trim().slice(0,1).toUpperCase()||'?')}</div>
          <div class="vv-meta"><div class="vv-name">${esc(v.name||'Anonymous Scholar')}${v.deviceId===deviceId?' (you)':''}</div><div class="vv-time">${v.ts?relTime(v.ts):'just now'}</div></div>
        </div>`).join('') : '<div class="vv-empty">No one yet</div>'}
    </div>`;
  }).join('');
  $('voteViewerModal').classList.add('show');
}
function closeVoteViewer(){ $('voteViewerModal').classList.remove('show'); }
function openViewsViewer(itemId){
  const it = cache[itemId];
  if(!it) return;
  const viewsObj = it.views || {};
  const entries = Object.keys(viewsObj).map(uid=>({uid, ...viewsObj[uid]})).sort((a,b)=>(b.at||0)-(a.at||0));
  $('viewsViewerBody').innerHTML = entries.length ? entries.map(v=>`
    <div class="vv-row">
      <div class="vv-avatar">${esc((v.name||'?').trim().slice(0,1).toUpperCase()||'?')}</div>
   <div class="vv-meta"><div class="vv-name">${esc(v.name||'Anonymous Scholar')}${v.deviceId===deviceId?' (you)':''}</div><div class="vv-time">${v.at?relTime(v.at):'just now'}</div></div>
    </div>`).join('') : '<div class="vv-empty">No one yet</div>';
  $('viewsViewerModal').classList.add('show');
}
function closeViewsViewer(){ $('viewsViewerModal').classList.remove('show'); }

function toggleReaction(notifId, emoji){
  getUid().then(uid => {
    const path = `notifications/${notifId}/reactions/${uid}`;
    const currentObj = cache[notifId] && cache[notifId].reactions && cache[notifId].reactions[uid];
    const curEmoji = typeof currentObj === 'string' ? currentObj : (currentObj && currentObj.emoji);

    if(curEmoji === emoji){
      db.ref(path).remove().catch(err=>console.warn('[reaction] remove failed', err.code));
    } else {
      db.ref(path).set({ emoji: emoji, name: displayName || ('Scholar'+deviceId.slice(-4)), uid: uid, deviceId: deviceId }).catch(err=>console.warn('[reaction] set failed', err.code));
    }
  });
  document.querySelectorAll('.emoji-picker').forEach(p=>p.classList.remove('show'));
}

function sendResponse(notifId){
  const inputEl = $(`respInput-${notifId}`);
  if(!inputEl) return;
  const text = inputEl.value.trim();
  if(!text) return;

  getUid().then(uid => {
    const respRef = db.ref(`notifications/${notifId}/responses`).push();
    respRef.set({
      authorName: displayName || ('Scholar'+deviceId.slice(-4)),
      text: text,
      timestamp: firebase.database.ServerValue.TIMESTAMP,
      deviceId: deviceId,
      uid: uid,
      ...(replyTargetName ? {replyTo: replyTargetName} : {})
    }).then(()=>{
      replyTargetName = '';
      inputEl.value = '';
      toast('Response sent ✓', 'blue');
    }).catch(e=>toast('Response failed: '+e.message, 'orange'));
  });
}

let replyTargetName = '';
function replyToResponse(notifId, authorName){
  replyTargetName = authorName;
  const inputEl = $(`respInput-${notifId}`);
  if(inputEl){
    inputEl.value = `@${authorName} `;
    inputEl.focus();
  }
}
function toggleSavePost(id){
  if(savedIds.has(id)){
    savedIds.delete(id);
    toast('Removed from saved', 'orange');
  } else {
    savedIds.add(id);
    toast('Saved to favorites ⭐', 'blue');
  }
  saveSavedIds();
  renderFeed();
}
function copyCardText(id){
  const it = cache[id];
  if(!it) return;
  const txt = it.text || (it.poll && it.poll.question) || (it.quiz && it.quiz.question) || 'Notification';
  navigator.clipboard.writeText(txt).then(()=>toast('Copied to clipboard ✓', 'blue'));
}
async function shareAttachment(url,filename){
  if(!/^https:\/\//i.test(String(url||'')))return;
  const title=filename||'ESI attachment';
  try{
    if(navigator.share) await navigator.share({title,text:title,url});
    else if(navigator.clipboard){await navigator.clipboard.writeText(url);toast('File link copied ✓','blue');}
    else window.open(url,'_blank','noopener');
  }catch(error){if(error&&error.name!=='AbortError')toast('Could not share this file.','orange');}
}
async function deleteAttachment(id,index){
  if(!isAdmin){toast('Only an ESI admin can delete an attachment.','orange');return;}
  const item=cache[id];
  if(!item||!Array.isArray(item.attachments)||!Number.isInteger(index)||!item.attachments[index])return;
  if(!confirm('Remove this PDF/video from the announcement for everyone?'))return;
  const removed=item.attachments[index];
  const next=item.attachments.filter((_,i)=>i!==index);
  try{
    await db.ref('notifications/'+id).update({attachments:next});
    item.attachments=next;
    try{
      if(removed.url && storage.refFromURL) await storage.refFromURL(removed.url).delete();
    }catch(storageError){console.warn('[ESI attachment cleanup]',storageError);}
    renderFeed();
    toast('Attachment removed from the announcement ✓','blue');
  }catch(error){toast('Could not remove attachment: '+(error.message||String(error)),'orange');}
}
function shareCard(id){
  const it = cache[id];
  if(!it) return;
  const txt = it.text || (it.poll && it.poll.question) || (it.quiz && it.quiz.question) || 'Elite Scholar Institute Notification';
  if(navigator.share){
    navigator.share({ title: 'Elite Scholar Institute', text: txt, url: window.location.href }).catch(()=>{});
  } else {
    copyCardText(id);
  }
}
async function deleteNotif(id){
  if(!isAdmin){ toast('Delete blocked: sign in with the ESI admin account first.','orange'); return; }
  if(!id || !cache[id]){ toast('Delete failed: this broadcast is no longer in the current feed. Refresh and try again.','orange'); return; }
  if(!confirm('Delete this broadcast for everyone?')) return;
  const btn = document.querySelector('[data-action="delete"][data-id="'+CSS.escape(String(id))+'"]');
  if(btn){ btn.disabled = true; btn.textContent = 'Deleting…'; }
  try{
    if(!auth.currentUser || auth.currentUser.email !== ADMIN_EMAIL){
      throw new Error('Your Firebase admin session has expired. Sign in again and retry.');
    }
    await auth.currentUser.getIdToken(true);
    const attachmentUrls=Array.isArray(cache[id].attachments)
      ? cache[id].attachments.map(file=>file&&file.url).filter(url=>/^https:\/\//i.test(String(url||'')))
      : [];
    await db.ref('notifications/'+id).remove();
    await Promise.allSettled(attachmentUrls.map(url=>storage.refFromURL(url).delete()));
    delete cache[id];
    try{
      const raw = JSON.parse(localStorage.getItem(NOTIFICATION_CACHE_KEY)||'[]');
      localStorage.setItem(NOTIFICATION_CACHE_KEY, JSON.stringify(raw.filter(item=>String(item.id)!==String(id))));
    }catch(_){}
    renderFeed();
    updateUnreadBadge();
    toast('Broadcast deleted for everyone ✓','blue');
  }catch(e){
    console.error('[ESI delete broadcast]', {code:e.code||'', message:e.message||String(e)});
    let message = e.message || String(e);
    if(e.code === 'PERMISSION_DENIED' || /permission_denied|permission denied/i.test(message)){
      message = 'Firebase denied deletion. The Realtime Database rules must allow the authenticated ESI admin to delete /notifications/'+id+'.';
    }
    toast('Delete failed: '+message,'orange');
  }finally{
    if(btn && btn.isConnected){ btn.disabled = false; btn.textContent = '🗑️ Delete'; }
  }
}
function togglePin(id){
  if(!isAdmin) return;
  const cur = !!(cache[id] && cache[id].pinned);
  db.ref('notifications/'+id+'/pinned').set(!cur).catch(e=>toast('Pin failed: '+e.message,'orange'));
}
function openEditModal(id){
  if(!isAdmin) return;
  const it = cache[id];
  if(!it) return;
  $('editNotifId').value = id;
  $('editTextContent').value = it.text || (it.poll && it.poll.question) || (it.quiz && it.quiz.question) || '';
  $('editModal').classList.add('show');
}
function closeEditModal(){
  $('editModal').classList.remove('show');
  $('editNotifId').value = '';
  $('editTextContent').value = '';
}
function saveEditedNotification(){
  const id = $('editNotifId').value;
  const val = $('editTextContent').value.trim();
  if(!id || !val) return;
  const it = cache[id];
  if(!it) return;

  let updatePayload = { edited: true };
  if(it.type==='poll') updatePayload['poll/question'] = val;
  else if(it.type==='quiz') updatePayload['quiz/question'] = val;
  else updatePayload['text'] = val;

  db.ref('notifications/'+id).update(updatePayload)
    .then(()=>{
      closeEditModal();
      toast('Broadcast updated successfully ✓', 'blue');
    })
    .catch(e=>toast('Update failed: '+e.message, 'orange'));
}

document.addEventListener('DOMContentLoaded', ()=>{
  const feedEl = document.getElementById('feedList');
  feedEl.addEventListener('click', e=>{
    const target = e.target.closest('[data-action]');
    if(!target) return;
    const action = target.dataset.action;
    const id = target.dataset.id;
    if(action==='vote') vote(id, parseInt(target.dataset.opt,10));
        else if(action==='quiz-ans') {
      const it = cache[id];
      if (it && it.quiz && it.quiz.votes && it.quiz.votes[myUid()] !== undefined) {
        toast('Your answer is final and cannot be changed!', 'orange');
        return;
      }
      answerQuiz(id, parseInt(target.dataset.opt,10));
    }
    
    else if(action==='react') toggleReaction(id, target.dataset.emoji);
    else if(action==='delete') deleteNotif(id);
    else if(action==='pin') togglePin(id);
    else if(action==='edit') openEditModal(id);
    else if(action==='save') toggleSavePost(id);
    else if(action==='copy') copyCardText(id);
    else if(action==='share') shareCard(id);
    else if(action==='share-attachment') shareAttachment(target.dataset.url,target.dataset.filename);
    else if(action==='delete-attachment') deleteAttachment(id,parseInt(target.dataset.index,10));
    else if(action==='lightbox') openLightbox(target.dataset.url);
  });

  try{
    readIds = new Set(JSON.parse(localStorage.getItem('notif_read_ids')||'[]'));
    savedIds = new Set(JSON.parse(localStorage.getItem('notif_saved_ids')||'[]'));
  }catch(e){ readIds = new Set(); savedIds = new Set(); }
});

/* ============================================================
   COMPOSE & BASE64 IMAGE UPLOAD WORKAROUND
============================================================ */
async function onFabClick(){
  if(isAdminBanned()) return;
  if(!isAdmin){
    try{
      const modeSnap=await db.ref('notificationSettings/communityOpen').once('value');
      communityOpen=modeSnap.val()===true;
      updateAdminUI();
    }catch(error){toast('Could not check group access. Please try again.','orange');return;}
  }
  if(isAdmin || communityOpen){ openCompose(); return; }
  toast('The community is locked. Only the admin can open it in Settings.','orange');
}
function openCompose(){const modal=$('composeModal');if(modal)modal.classList.add('show');}
function closeCompose(){const modal=$('composeModal');if(modal)modal.classList.remove('show');try{resetComposeForm();}catch(error){console.warn('[ESI compose reset]',error);}}
function switchComposeTab(tab){
  document.querySelectorAll('.compose-tab-btn').forEach(b=>b.classList.toggle('active', b.dataset.ct===tab));
  document.querySelectorAll('.compose-section').forEach(s=>s.classList.remove('active'));
  $('composeSection-'+tab).classList.add('active');
}
function toggleImgMode(){
  const mode = document.querySelector('input[name=imgMode]:checked').value;
  $('imgUploadField').style.display = mode==='upload' ? 'block' : 'none';
  $('imgUrlField').style.display = mode==='url' ? 'block' : 'none';
}
function addPollOption(){
  const wrap = $('pollOptionsContainer');
  if(wrap.children.length>=6){ toast('Maximum 6 options','orange'); return; }
  const row = document.createElement('div');
  row.className = 'poll-opt-row';
  const input = document.createElement('input');
  input.type='text'; input.className='pollOptionInput'; input.placeholder='Option '+(wrap.children.length+1);
  const rm = document.createElement('button');
  rm.type='button'; rm.className='opt-remove'; rm.textContent='✕';
  rm.onclick = ()=>row.remove();
  row.appendChild(input); row.appendChild(rm);
  wrap.appendChild(row);
}

function addQuizOption(){
  const wrap = $('quizOptionsContainer');
  if(wrap.children.length>=6){ toast('Maximum 6 options','orange'); return; }
  const row = document.createElement('div');
  row.className = 'poll-opt-row';
  const input = document.createElement('input');
  input.type='text'; input.className='quizOptionInput'; input.placeholder='Option '+(wrap.children.length+1);
  const sel = document.createElement('select');
  sel.className = 'quizCorrectSelect';
  sel.style.cssText = 'width:70px;background:var(--card2);color:var(--text);border:1px solid var(--border);border-radius:9px;font-size:10px';
  sel.innerHTML = '<option value="correct">Correct</option><option value="wrong" selected>Wrong</option>';
  const rm = document.createElement('button');
  rm.type='button'; rm.className='opt-remove'; rm.textContent='✕';
  rm.onclick = ()=>row.remove();
  row.appendChild(input); row.appendChild(sel); row.appendChild(rm);
  wrap.appendChild(row);
}

function resetComposeForm(){
  // Community mode replaces/hides parts of the original broadcast composer.
  // Reset only controls that still exist so a successful post cannot fail
  // after Firebase has saved it but before the feed is refreshed.
  const setValue=(id,value='')=>{const el=$(id);if(el)el.value=value;};
  const setChecked=(id,value)=>{const el=$(id);if(el)el.checked=!!value;};
  [
    'composeText','composeImgCaption','composeImgUrl','composeImgFile',
    'composePdfFiles','composePdfCaption','composeVideoFile','composeVideoCaption',
    'composePollQ','composePollImgFile','composePollImgUrl',
    'composeQuizQ','composeQuizImgFile','composeQuizImgUrl','composeQuizExplanation'
  ].forEach(id=>setValue(id));
  setChecked('composePollMultiple',false);
  const pollOptions=$('pollOptionsContainer');
  if(pollOptions)pollOptions.innerHTML=
    '<div class="poll-opt-row"><input type="text" class="pollOptionInput" placeholder="Option 1"></div>'+
    '<div class="poll-opt-row"><input type="text" class="pollOptionInput" placeholder="Option 2"></div>';
  const quizOptions=$('quizOptionsContainer');
  if(quizOptions)quizOptions.innerHTML=
    '<div class="poll-opt-row"><input type="text" class="quizOptionInput" placeholder="Option A"><select class="quizCorrectSelect" style="width:70px;background:var(--card2);color:var(--text);border:1px solid var(--border);border-radius:9px;font-size:10px"><option value="correct">Correct</option><option value="wrong" selected>Wrong</option></select></div>'+
    '<div class="poll-opt-row"><input type="text" class="quizOptionInput" placeholder="Option B"><select class="quizCorrectSelect" style="width:70px;background:var(--card2);color:var(--text);border:1px solid var(--border);border-radius:9px;font-size:10px"><option value="correct">Correct</option><option value="wrong" selected>Wrong</option></select></div>';
  const progress=$('uploadProgressWrap');if(progress)progress.style.display='none';
  const messageProgress=$('messageUploadProgressWrap');if(messageProgress)messageProgress.style.display='none';
  if($('composePriority'))$('composePriority').value='normal';
  switchComposeTab('message');
}

function fileToDataUrl(file){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onerror=()=>reject(new Error('Could not read the selected image.'));
    reader.onload=()=>{
      const img=new Image();
      img.onerror=()=>reject(new Error('The selected file is not a supported image.'));
      img.onload=()=>{
        try{
          let w=img.naturalWidth||img.width, h=img.naturalHeight||img.height;
          const maxDim=900;
          if(w>h&&w>maxDim){h=Math.round(h*maxDim/w);w=maxDim;}
          else if(h>maxDim){w=Math.round(w*maxDim/h);h=maxDim;}
          const canvas=document.createElement('canvas');
          canvas.width=w;canvas.height=h;
          const ctx=canvas.getContext('2d');
          if(!ctx)throw new Error('Image processing is not supported by this browser.');
          ctx.drawImage(img,0,0,w,h);
          resolve(canvas.toDataURL('image/jpeg',0.8));
        }catch(e){reject(e);}
      };
      img.src=reader.result;
    };
    try{reader.readAsDataURL(file);}catch(e){reject(e);}
  });
}

// Gmail attachments need stable HTTPS image URLs. Mirror uploaded image data
// to Firebase Storage while preserving the original in-feed image.
async function getEmailImageUrl(imageUrl){
  const value = String(imageUrl || '');
  if(/^https:\/\//i.test(value)) return value;
  if(!/^data:image\//i.test(value)) return '';
  try{
    const response = await fetch(value);
    const blob = await response.blob();
    if(!blob.size) throw new Error('Empty image data');
    const extension = (blob.type.split('/')[1] || 'jpg').replace(/[^a-z0-9]/gi,'').toLowerCase() || 'jpg';
    const filePath = 'esi-push-images/' + Date.now() + '-' +
      Math.random().toString(36).slice(2,10) + '.' + extension;
    const snapshot = await storage.ref(filePath).put(blob, {
      contentType: blob.type || 'image/jpeg',
      cacheControl: 'public,max-age=31536000'
    });
    const url = await snapshot.ref.getDownloadURL();
    if(!/^https:\/\//i.test(url)) throw new Error('Storage did not return an HTTPS image URL');
    return url;
  }catch(error){
    console.error('[ESI push image upload] Could not prepare native notification image:', error);
    return '';
  }
}


async function sendEsiEmailBroadcast(data, notificationId, emailAttachments=[]){
  if(!isAdmin || !auth.currentUser || typeof firebase.functions !== 'function') return;
  const type = data.type || 'message';
  let title = data.priority === 'urgent' ? 'ESI Urgent Announcement' : 'Elite Scholar Institute';
  let message = String(data.text || 'A new announcement has been published on ESI.');
  let imageUrl = '';
  if(type === 'image'){
    title = '🖼️ New ESI Image';
    message = String(data.text || 'A new image has been shared by Elite Scholar Institute.');
    imageUrl = data.imageUrl || '';
  }else if(type === 'poll' && data.poll){
    title = '📊 New ESI Poll';
    message = String(data.poll.question || 'A new poll is available.');
    if(Array.isArray(data.poll.options)) message += '\n\n' + data.poll.options.map((v,i)=>String.fromCharCode(65+i)+'. '+v).join('\n');
    imageUrl = data.poll.imageUrl || '';
  }else if(type === 'quiz' && data.quiz){
    title = '💡 New ESI Quiz';
    message = String(data.quiz.question || 'A new quiz is available.');
    if(Array.isArray(data.quiz.options)) message += '\n\n' + data.quiz.options.map((v,i)=>String.fromCharCode(65+i)+'. '+v).join('\n');
    imageUrl = data.quiz.imageUrl || '';
  }
  try{
    if(imageUrl){
      if(/^data:image\//i.test(imageUrl)){
        imageUrl = await getEmailImageUrl(imageUrl);
        if(!imageUrl) throw new Error('The image could not be uploaded to ESI storage, so Gmail delivery was stopped rather than sending a broken image.');
      }else if(!/^https:\/\//i.test(imageUrl)){
        throw new Error('The image link must use HTTPS.');
      }
    }
    const token = await auth.currentUser.getIdToken(true);
    const response = await fetch('https://us-central1-project-76067.cloudfunctions.net/sendEsiAnnouncement', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      credentials: 'omit',
      cache: 'no-store',
      body: JSON.stringify({
        title, message, imageUrl,
        broadcastId: notificationId,
        mediaFiles: Array.isArray(data.attachments) ? data.attachments : [],
        attachments: Array.isArray(emailAttachments) ? emailAttachments : [],
        link: '/notification.html?open=' + encodeURIComponent(notificationId)
      })
    });
    const dataOut = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(dataOut.error || ('Email service returned HTTP ' + response.status));
    if(dataOut.complete !== true || dataOut.ok !== true || Number(dataOut.failed||0)>0 || dataOut.providerLimited || Number(dataOut.inProgress||0)>0){
      console.warn('[ESI email broadcast partial delivery]', dataOut);
      const firstFailure = Array.isArray(dataOut.failureSamples) && dataOut.failureSamples.length
        ? ' First failure: '+String(dataOut.failureSamples[0].email||'recipient')+' — '+String(dataOut.failureSamples[0].error||'delivery rejected').slice(0,110)
        : (dataOut.providerLimited ? ' Gmail reached a sending quota; remaining recipients are pending and should be retried.' : (dataOut.inProgress ? ' Some recipients are still being processed.' : ''));
      toast('Announcement saved; Gmail delivery incomplete ('+(dataOut.sent||0)+' sent, '+(dataOut.failed||0)+' not delivered/confirmed).'+firstFailure, 'orange');
      return false;
    }
    toast('Gmail delivery confirmed by Google: '+(dataOut.sent || 0)+' recipients.', 'blue');
    return true;
  }catch(error){
    console.error('[ESI email broadcast]', error);
    toast('Announcement saved, but Gmail did not confirm delivery: '+(error.message || 'email service unavailable'), 'orange');
    return false;
  }
}

async function pushNotif(data, emailAttachments=[], keepComposeOpen=false){
  let savedId='';
  try{
    const user=auth.currentUser;
    if(!user)throw new Error('Your secure session is not ready. Please refresh and try again.');
    if(!isAdmin){
      const modeSnap=await db.ref('notificationSettings/communityOpen').once('value');
      communityOpen=modeSnap.val()===true;
      if(!communityOpen)throw new Error('The admin has locked community posting.');
    }
    const replyTarget=window.ESI_REPLY_TARGET||null;
    const payload={...data,...(!data.replyTo&&replyTarget?{replyTo:replyTarget}:{}),uid:user.uid,authorRole:isAdmin?'admin':'member'};
    const ref=db.ref('notifications').push();
    await ref.set(payload);
    savedId=ref.key;
    const savedTimestamp=typeof payload.timestamp==='number'?payload.timestamp:Date.now();
    cache[savedId]={...payload,id:savedId,timestamp:savedTimestamp};
    if(replyTarget)window.ESI_REPLY_TARGET=null;
    const pushImageUrl=payload.type==='image'?payload.imageUrl:(payload.type==='poll'?payload.poll?.imageUrl:(payload.type==='quiz'?payload.quiz?.imageUrl:''));
    if(pushImageUrl)void cacheNotificationImageUrl(pushImageUrl);

    // Render the saved post immediately. UI cleanup is deliberately separate
    // from the database write so a missing optional field cannot report a
    // successful Firebase save as a failed message.
    try{
      renderFeed();
      const feedEl=$('feedList');
      if(feedEl)feedEl.scrollTop=0;
      if(typeof window.scrollTo==='function')window.scrollTo({top:0,behavior:'smooth'});
      updateUnreadBadge();
    }catch(uiError){console.error('[ESI immediate message render]',uiError);}
    toast('Message sent ✓','blue');
    if(!keepComposeOpen)closeCompose();
    if(window.ESI_EMAIL_AUTOMATION_ENABLED===true)await sendEsiEmailBroadcast(payload,savedId,emailAttachments);
    if(keepComposeOpen)closeCompose();
    return true;
  }catch(error){
    console.error('[ESI broadcast save]',{id:savedId,code:error.code||'',message:error.message||String(error),serverResponse:error.serverResponse||null});
    if(savedId){
      // Firebase already confirmed the write; never tell the sender it failed.
      try{renderFeed();updateUnreadBadge();}catch(uiError){console.error('[ESI post recovery render]',uiError);}
      if(!keepComposeOpen)closeCompose();
      toast('Message sent ✓','blue');
      return true;
    }
    toast('Send failed ['+(error.code||'unknown')+']: '+(error.message||String(error)),'orange');
    return false;
  }
}

async function fileToBase64Payload(file){
  return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=()=>reject(new Error('Could not read '+file.name));reader.onload=()=>{const value=String(reader.result||'');const comma=value.indexOf(',');if(comma<0)return reject(new Error('Invalid file data: '+file.name));resolve({filename:file.name,mimeType:file.type||'application/octet-stream',contentBase64:value.slice(comma+1)});};reader.readAsDataURL(file);});
}
const ESI_ANNOUNCEMENT_MAX_BYTES=2*1024*1024;
async function compressPdfAnnouncement(file){
  if(!file || file.size<=ESI_ANNOUNCEMENT_MAX_BYTES) return file;
  if(!window.PDFLib) throw new Error('The PDF optimiser is still loading. Refresh the page and try again.');
  try{
    const doc=await window.PDFLib.PDFDocument.load(await file.arrayBuffer(),{ignoreEncryption:false});
    const bytes=await doc.save({useObjectStreams:true,addDefaultPage:false});
    // PDF re-serialisation preserves page content; retain only a smaller result.
    if(bytes.byteLength>=file.size) return file;
    return new File([bytes],file.name,{type:'application/pdf',lastModified:Date.now()});
  }catch(error){
    console.warn('[ESI PDF compression] optimisation failed:',error);
    throw new Error('This PDF could not be safely optimised. No file was uploaded.');
  }
}
async function compressVideoAnnouncement(file){
  if(!file || file.size<=ESI_ANNOUNCEMENT_MAX_BYTES) return file;
  if(!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return file;
  const sourceUrl=URL.createObjectURL(file);
  let video,canvas,ctx,sourceStream,canvasStream,recorder,rafId=0;
  try{
    video=document.createElement('video');
    video.muted=true;video.playsInline=true;video.preload='metadata';video.src=sourceUrl;
    await new Promise((resolve,reject)=>{
      video.onloadedmetadata=resolve;video.onerror=()=>reject(new Error('Could not read the selected video.'));
    });
    if(!Number.isFinite(video.duration)||video.duration<=0||video.duration>900) return file;
    const maxW=854,maxH=480,scale=Math.min(1,maxW/video.videoWidth,maxH/video.videoHeight);
    canvas=document.createElement('canvas');
    canvas.width=Math.max(2,Math.round(video.videoWidth*scale/2)*2);
    canvas.height=Math.max(2,Math.round(video.videoHeight*scale/2)*2);
    ctx=canvas.getContext('2d',{alpha:false});
    if(!ctx)return file;
    canvasStream=canvas.captureStream(24);
    try{sourceStream=video.captureStream?video.captureStream():video.mozCaptureStream?video.mozCaptureStream():null;}catch(_){}
    if(sourceStream) sourceStream.getAudioTracks().forEach(track=>canvasStream.addTrack(track));
    const supported=['video/webm;codecs=vp8,opus','video/webm;codecs=vp8','video/webm'].find(type=>MediaRecorder.isTypeSupported(type));
    if(!supported)return file;
    const duration=Math.max(1,video.duration);
    const videoBits=Math.max(160000,Math.min(900000,Math.floor((ESI_ANNOUNCEMENT_MAX_BYTES*8*0.86/duration)-48000)));
    recorder=new MediaRecorder(canvasStream,{mimeType:supported,videoBitsPerSecond:videoBits,audioBitsPerSecond:48000});
    const chunks=[];
    const recorded=new Promise((resolve,reject)=>{
      recorder.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
      recorder.onerror=()=>reject(new Error('Video compression failed.'));
      recorder.onstop=()=>resolve(new Blob(chunks,{type:recorder.mimeType||'video/webm'}));
    });
    const draw=()=>{
      if(video.ended||video.paused)return;
      ctx.drawImage(video,0,0,canvas.width,canvas.height);
      rafId=requestAnimationFrame(draw);
    };
    await video.play();
    recorder.start(500);
    draw();
    await new Promise(resolve=>{video.onended=resolve;});
    if(recorder.state!=='inactive')recorder.stop();
    const blob=await recorded;
    if(blob.size>=file.size)return file;
    const name=file.name.replace(/\.[^.]+$/,'')+'.webm';
    return new File([blob],name,{type:'video/webm',lastModified:Date.now()});
  }catch(error){
    console.warn('[ESI video compression] keeping original file:',error);
    try{if(recorder&&recorder.state!=='inactive')recorder.stop();}catch(_){}
    return file;
  }finally{
    if(rafId)cancelAnimationFrame(rafId);
    if(sourceStream)sourceStream.getTracks().forEach(track=>track.stop());
    if(canvasStream)canvasStream.getTracks().forEach(track=>track.stop());
    if(video){video.pause();video.removeAttribute('src');video.load();}
    URL.revokeObjectURL(sourceUrl);
  }
}
async function prepareAnnouncementFile(file,kind){
  if(!file)return null;
  let prepared=kind==='pdf'?await compressPdfAnnouncement(file):await compressVideoAnnouncement(file);
  validateAnnouncementFile(prepared,kind);
  return prepared;
}
function validateAnnouncementFile(file,kind){
  if(!file)return;
  if(!file.size)throw new Error(file.name+' is empty.');
  if(file.size>ESI_ANNOUNCEMENT_MAX_BYTES)throw new Error((kind==='pdf'?'PDF':'Video')+' is still larger than 2 MB after compression. This file was rejected before upload.');
  const valid=kind==='pdf'?(file.type==='application/pdf'||/\.pdf$/i.test(file.name)):(/^video\/(mp4|webm|quicktime|3gpp|ogg)$/i.test(file.type||'')||/\.(mp4|webm|mov|m4v|3gp|ogv)$/i.test(file.name));
  if(!valid)throw new Error(kind==='pdf'?'Choose a valid PDF.':'Choose MP4, WebM, MOV, 3GP or OGV video.');
}
function updateMessageUploadProgress(tracker,label){
  const wrap=$('messageUploadProgressWrap'),bar=$('messageUploadProgressBar'),caption=$('messageUploadProgressLabel');
  if(!wrap||!bar||!caption)return;
  wrap.style.display='block';
  const sent=Object.values(tracker.transferred).reduce((sum,value)=>sum+value,0);
  const pct=tracker.totalBytes?Math.min(100,Math.floor(sent/tracker.totalBytes*100)):100;
  const isPublishing=/publishing|gmail|sending/i.test(String(label||''));
  const isPreparing=/preparing/i.test(String(label||''));
  const progressText=isPublishing?'Sending announcement to Gmail…':(isPreparing?'Preparing secure upload…':'Uploading '+pct+'%');
  bar.style.width=pct+'%';
  bar.setAttribute('aria-valuemin','0');
  bar.setAttribute('aria-valuemax','100');
  bar.setAttribute('aria-valuenow',String(pct));
  bar.setAttribute('role','progressbar');
  caption.textContent=label||progressText;
  const sendButton=document.querySelector('#composeSection-message .btn-send');
  if(sendButton&&sendButton.disabled)sendButton.textContent=isPublishing?'Sending to Gmail…':(isPreparing?'Preparing upload…':'Uploading '+pct+'%…');
}
async function uploadAnnouncementFile(file,kind,tracker){
  if(!file)return null;
  validateAnnouncementFile(file,kind);
  const videoTypes=['video/mp4','video/webm','video/quicktime','video/3gpp','video/ogg'];
  const ext=(file.name.split('.').pop()||'').toLowerCase();
  const fallbackVideoType=ext==='webm'?'video/webm':(ext==='mov'?'video/quicktime':(ext==='3gp'?'video/3gpp':(ext==='ogv'?'video/ogg':'video/mp4')));
  const mimeType=kind==='pdf'?'application/pdf':(videoTypes.includes(file.type)?file.type:fallbackVideoType);
  const folder=kind==='pdf'?'pdf':'video';
  const safeName=file.name.replace(/[^a-z0-9._-]/gi,'_');
  const uid=auth.currentUser&&auth.currentUser.uid;
  if(!uid)throw new Error('Secure sign-in is not ready. Please retry the upload.');
  const path='esi-announcement-attachments/'+uid+'/'+folder+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,10)+'-'+safeName;
  const task=storage.ref(path).put(file,{contentType:mimeType,cacheControl:'public,max-age=31536000'});
  const url=await new Promise((resolve,reject)=>{
    task.on(firebase.storage.TaskEvent.STATE_CHANGED,snapshot=>{
      tracker.transferred[kind]=snapshot.bytesTransferred||0;
      const sent=Object.values(tracker.transferred).reduce((sum,value)=>sum+value,0);
      const pct=tracker.totalBytes?Math.min(100,Math.floor(sent/tracker.totalBytes*100)):100;
      updateMessageUploadProgress(tracker,'Uploading '+(kind==='pdf'?'PDF':'video')+' — '+pct+'%');
    },reject,async()=>{
      try{
        tracker.transferred[kind]=file.size;
        updateMessageUploadProgress(tracker,'Uploading files — 100%');
        const downloadUrl=await task.snapshot.ref.getDownloadURL();
        if(!/^https:\/\//i.test(downloadUrl))throw new Error('ESI Storage did not return a secure file link.');
        resolve(downloadUrl);
      }catch(error){reject(error);}
    });
  });
  // Avoid building a second base64 copy in the browser while Gmail automation is deferred.
  const emailFile=window.ESI_EMAIL_AUTOMATION_ENABLED===true
    ? await fileToBase64Payload(new File([file],file.name,{type:mimeType}))
    : null;
  return {emailFile,publicFile:{filename:file.name,mimeType,url,size:file.size,caption:''}};
}
async function sendMessage(){
  const text=($('composeText')&&$('composeText').value.trim())||'',pdfPicker=$('composePdfFiles'),videoPicker=$('composeVideoFile');
  const selectedPdf=pdfPicker&&pdfPicker.files[0],selectedVideo=videoPicker&&videoPicker.files[0];
  if(!text&&!selectedPdf&&!selectedVideo){toast('Write a message or attach a PDF or video first','orange');return;}
  if(!isAdmin){
    const modeSnap=await db.ref('notificationSettings/communityOpen').once('value');
    communityOpen=modeSnap.val()===true;
    if(!communityOpen){toast('The admin has locked the community. Your files were not uploaded.','orange');return;}
  }
  const button=document.querySelector('#composeSection-message .btn-send');
  if(button){button.disabled=true;button.textContent='Preparing files…';}
  const tracker={totalBytes:0,transferred:{}};
  const progressWrap=$('messageUploadProgressWrap');
  try{
    if(progressWrap&&(selectedPdf||selectedVideo))updateMessageUploadProgress(tracker,'Preparing and compressing attachments…');
    const [pdf,video]=await Promise.all([
      prepareAnnouncementFile(selectedPdf,'pdf'),
      prepareAnnouncementFile(selectedVideo,'video')
    ]);
    tracker.totalBytes=(pdf?pdf.size:0)+(video?video.size:0);
    if(button)button.textContent='Uploading 0%…';
    if(tracker.totalBytes)updateMessageUploadProgress(tracker,'Uploading 0%…');
    const [pdfUpload,videoUpload]=await Promise.all([
      uploadAnnouncementFile(pdf,'pdf',tracker),
      uploadAnnouncementFile(video,'video',tracker)
    ]);
    const emailFiles=window.ESI_EMAIL_AUTOMATION_ENABLED===true
      ? [pdfUpload&&pdfUpload.emailFile,videoUpload&&videoUpload.emailFile].filter(Boolean)
      : [];
    const pdfCaption=$('composePdfCaption')?$('composePdfCaption').value.trim():'';
    const videoCaption=$('composeVideoCaption')?$('composeVideoCaption').value.trim():'';
    const publicFiles=[pdfUpload&&{...pdfUpload.publicFile,caption:pdfCaption},videoUpload&&{...videoUpload.publicFile,caption:videoCaption}].filter(Boolean);
    if(tracker.totalBytes)updateMessageUploadProgress(tracker,'Files uploaded 100%. Publishing announcement…');
    const saved=await pushNotif({type:'message',text,attachments:publicFiles,priority:($('composePriority')&&$('composePriority').value)||'normal',pinned:false,authorName:displayName||'Elite Scholar Institute',timestamp:firebase.database.ServerValue.TIMESTAMP,reactions:{},responses:{},views:{}},emailFiles,true);
    if(!saved)throw new Error('The message was not saved. Your selected files are still available to retry.');
    if(pdfPicker)pdfPicker.value='';if(videoPicker)videoPicker.value='';
    if($('composePdfCaption'))$('composePdfCaption').value='';
    if($('composeVideoCaption'))$('composeVideoCaption').value='';
  }catch(error){
    console.error('[ESI file announcement]',error);
    if(tracker.totalBytes)updateMessageUploadProgress(tracker,'Upload failed — '+(error.message||'Please retry.'));
    toast('Announcement failed: '+(error.message||String(error)),'orange');
  }finally{
    if(button){button.disabled=false;button.textContent='Broadcast Message';}
    if(progressWrap&&!document.querySelector('#composeModal.show'))progressWrap.style.display='none';
  }
}

async function sendImage(){
  const caption=$('composeImgCaption').value.trim();
  const priority=$('composeImgPriority').value;
  const mode=document.querySelector('input[name=imgMode]:checked').value;
  if(mode==='url'){
    const url=$('composeImgUrl').value.trim();
    if(!url){toast('Paste an image URL','orange');return;}
    if(!/^https:\/\//i.test(url)){toast('Use a valid HTTPS image URL','orange');return;}
    await pushNotif({type:'image',imageUrl:url,text:caption,priority,pinned:false,authorName:displayName||'Elite Scholar Institute',timestamp:firebase.database.ServerValue.TIMESTAMP,reactions:{},responses:{},views:{}});
    return;
  }
  const file=$('composeImgFile').files[0];
  if(!file){toast('Choose an image file','orange');return;}
  $('uploadProgressWrap').style.display='block';
  $('uploadProgressBar').style.width='0%';
  $('uploadProgressLabel').textContent='Processing image...';
  try{
    const dataUrl=await fileToDataUrl(file);
    await pushNotif({type:'image',imageUrl:dataUrl,text:caption,priority,pinned:false,authorName:displayName||'Elite Scholar Institute',timestamp:firebase.database.ServerValue.TIMESTAMP,reactions:{},responses:{},views:{}});
  }catch(err){console.error('[ESI image]',err);}
  finally{$('uploadProgressWrap').style.display='none';}
}

async function sendPoll(){
  const question=$('composePollQ').value.trim();
  const options=Array.from(document.querySelectorAll('.pollOptionInput')).map(i=>i.value.trim()).filter(Boolean);
  const priority=$('composePollPriority').value;
  const allowMultiple=$('composePollMultiple').checked;
  if(!question){toast('Add a poll question','orange');return;}
  if(options.length<2){toast('Add at least 2 options','orange');return;}
  const file=$('composePollImgFile').files[0];
  const urlInput=$('composePollImgUrl').value.trim();
  const finalize=imgUrl=>pushNotif({type:'poll',poll:{question,options,allowMultiple,imageUrl:imgUrl||'',votes:{}},priority,pinned:false,authorName:displayName||'Elite Scholar Institute',timestamp:firebase.database.ServerValue.TIMESTAMP,reactions:{},responses:{},views:{}});
  if(file){
    $('uploadProgressWrap').style.display='block';
    $('uploadProgressLabel').textContent='Processing poll image...';
    try{await finalize(await fileToDataUrl(file));}catch(err){console.error('[ESI poll image]',err);}
    finally{$('uploadProgressWrap').style.display='none';}
  }else if(urlInput){if(!/^https:\/\//i.test(urlInput)){toast('Use a valid HTTPS image URL','orange');return;}await finalize(urlInput);}
  else await finalize('');
}

async function sendQuiz(){
  const question=$('composeQuizQ').value.trim();
  const explanation=$('composeQuizExplanation').value.trim();
  const rows=Array.from(document.querySelectorAll('#quizOptionsContainer .poll-opt-row'));
  const options=[];
  let correctIndex=-1;
  rows.forEach((row,idx)=>{
    const value=row.querySelector('.quizOptionInput').value.trim();
    if(value){options.push(value);if(row.querySelector('.quizCorrectSelect').value==='correct')correctIndex=options.length-1;}
  });
  const priority=$('composeQuizPriority').value;
  if(!question){toast('Add a quiz question','orange');return;}
  if(options.length<2){toast('Add at least 2 options','orange');return;}
  if(correctIndex===-1){toast('Please mark at least one correct option','orange');return;}
  if(!explanation){toast('Provide an explanation','orange');return;}
  const file=$('composeQuizImgFile').files[0];
  const urlInput=$('composeQuizImgUrl').value.trim();
  const finalize=imgUrl=>pushNotif({type:'quiz',quiz:{question,options,correctIndex,explanation,imageUrl:imgUrl||'',votes:{}},priority,pinned:false,authorName:displayName||'Elite Scholar Institute',timestamp:firebase.database.ServerValue.TIMESTAMP,reactions:{},responses:{},views:{}});
  if(file){
    $('uploadProgressWrap').style.display='block';
    $('uploadProgressLabel').textContent='Processing quiz image...';
    try{await finalize(await fileToDataUrl(file));}catch(err){console.error('[ESI quiz image]',err);}
    finally{$('uploadProgressWrap').style.display='none';}
  }else if(urlInput){if(!/^https?:\/\//i.test(urlInput)){toast('Use a valid HTTPS image URL','orange');return;}await finalize(urlInput);}
  else await finalize('');
}

/* ============================================================
   ADMIN AUTHENTICATION
   Real enforcement is this Firebase sign-in + the security rules (which
   check auth.token.email) — not a password string sitting in this file.
   IMPORTANT ONE-TIME SETUP: this only works once an admin user actually
   exists in this Firebase project — Firebase Console → Authentication →
   Users → Add user → email admin@elitescholarinstitute.app with your
   password. Until that user exists, every password attempt fails with
   "Incorrect password" no matter what's typed, because there's no account
   to sign in to yet — that's almost certainly what's happening right now.
============================================================ */
const ADMIN_EMAIL = "admin@elitescholarinstitute.app";

// Bump BAN_VERSION (e.g. to 'v2') to reset every device's ban/attempt count —
// old records just live under the old version's key and stop being read.
const BAN_VERSION = 'v3';
const BAN_KEY = 'notif_admin_banned_' + BAN_VERSION;
const ATTEMPTS_KEY = 'notif_admin_attempts_' + BAN_VERSION;

function isAdminBanned(){ return localStorage.getItem(BAN_KEY) === '1'; }
function recordFailedAdminAttempt(){
  const n = parseInt(localStorage.getItem(ATTEMPTS_KEY) || '0', 10) + 1;
  localStorage.setItem(ATTEMPTS_KEY, String(n));
  if(n >= 3){
    localStorage.setItem(BAN_KEY, '1');
    updateAdminUI();
    toast('You have been permanently banned from this access', 'orange');
    return true;
  }
  return false;
}
async function tryAdminLogin(){
  const pw = $('adminPwInput').value;
  await attemptAdminSignIn(pw, ()=>{
    closeAdminLogin();
    openCompose();
  });
}
async function trySettingsAdminLogin(){
  const pw = $('settingsAdminPw').value;
  await attemptAdminSignIn(pw, closeSettings);
}
async function attemptAdminSignIn(pw, onSuccessClose){
  if(isAdminBanned()) return;
  if(!pw){ toast('Enter the admin password', 'orange'); return; }
  try{
    await auth.signInWithEmailAndPassword(ADMIN_EMAIL, pw);
    isAdmin = true;
    sessionStorage.setItem('notif_is_admin', 'true');
    if(onSuccessClose) onSuccessClose();
    toast('Admin access granted ✓', 'blue');
    updateAdminUI();
    renderFeed();
  }catch(err){
    console.warn('[admin auth] sign-in failed', err.code);
    if(err.code === 'auth/configuration-not-found' || err.code === 'auth/operation-not-allowed'){
      toast('Email/Password sign-in isn\'t enabled for this project yet — check Firebase Console → Authentication → Sign-in method', 'orange');
    }else if(err.code === 'auth/user-not-found'){
      toast('No admin account exists yet', 'orange');
    }else{
      if(!recordFailedAdminAttempt()) toast('Incorrect password', 'orange');
    }
  }
}
function adminLogout(){
  auth.signOut();
  isAdmin = false;
  sessionStorage.removeItem('notif_is_admin');
  updateAdminUI();
  renderFeed();
  toast('Admin mode logged out','blue');
}
// Firebase Auth sessions persist across reloads on their own. If this device
// previously proved it was the admin, re-sync isAdmin with what Firebase
// actually thinks on every load, rather than trusting the old sessionStorage
// flag blindly forever (e.g. after a manual sign-out from another tab).
auth.onAuthStateChanged(user=>{
  const reallyAdmin = !!(user && user.email === ADMIN_EMAIL);
  if(reallyAdmin !== isAdmin){
    isAdmin = reallyAdmin;
    updateAdminUI();
    renderFeed();
  }
  if(reallyAdmin) sessionStorage.setItem('notif_is_admin','true');
  else sessionStorage.removeItem('notif_is_admin');
});
function openAdminLogin(){ $('adminLoginModal').classList.add('show'); }
function closeAdminLogin(){ $('adminLoginModal').classList.remove('show'); $('adminPwInput').value=''; }
function updateAdminUI(){
  $('fab').style.display = isAdminBanned() ? 'none' : '';
  $('fabIcon').textContent = '＋';
  $('fabLock').classList.toggle('show', !isAdmin&&!communityOpen);
  refreshSettingsAdminSection();
}
async function setCommunityMode(enabled){
  if(!isAdmin){toast('Only an authenticated ESI admin can change community access.','orange');refreshSettingsAdminSection();return;}
  try{
    await db.ref('notificationSettings/communityOpen').set(!!enabled);
    communityOpen=!!enabled;
    updateAdminUI();
    toast(communityOpen?'Community posting is now OPEN.':'Community posting is now LOCKED.','blue');
  }catch(error){
    toast('Could not update community access: '+(error.message||'permission denied'),'orange');
    refreshSettingsAdminSection();
  }
}


/* ============================================================
   SETTINGS MODAL & EXPORT
============================================================ */
/* Gmail-only admin settings. All ESI announcements are delivered by the
   authenticated Firebase Cloud Function using the official ESI Gmail sender. */
async function refreshSettingsAdminSection(){
  const el=$('settingsAdminArea');
  if(!el)return;
  if(!isAdmin){
    el.innerHTML='<div class="admin-panel-title">ADMIN ACCESS</div><button class="admin-control admin-full" onclick="closeSettings();openAdminLogin()"><strong>Unlock Admin Dashboard</strong><span>Sign in with the ESI administrator account to publish announcements.</span></button>';
    return;
  }
  el.innerHTML='<div class="admin-panel-title">COMMUNITY & ADMIN CONTROLS</div><div class="settings-row"><span><strong>Open Group</strong><br><small>Members can send messages, photos, PDFs, videos, polls and quizzes. This setting stays saved after refresh.</small></span><label class="switch"><input type="checkbox" '+(communityOpen?'checked':'')+' onchange="setCommunityMode(this.checked)"><span class="slider-tog"></span></label></div><div class="admin-status"><span class="admin-dot"></span><div class="admin-status-text"><strong>Official ESI Gmail delivery</strong><span>Administrator announcements use the official ESI sender when delivery is enabled.</span></div></div><div class="admin-grid"><button class="admin-control admin-danger admin-full" onclick="adminLogout()"><strong>Sign Out Admin Mode</strong><span>End the Firebase administrator session on this device.</span></button></div>';
}
function openSettings(){const sound=$('soundToggle'),modal=$('settingsModal');if(sound)sound.checked=soundOn;refreshSettingsAdminSection();if(modal)modal.classList.add('show');}
function closeSettings(){$('settingsModal').classList.remove('show');}
function toggleSound(e){soundOn=!!e.target.checked;localStorage.setItem('notif_sound_on',soundOn?'1':'0');}
function clearReadHistory(){
  readIds = new Set();
  saveReadIds();
  updateUnreadBadge();
  renderFeed();
  toast('Read history cleared','blue');
}
function exportSavedPosts(){
  const savedArr = Array.from(savedIds).map(id=>cache[id]).filter(Boolean);
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(savedArr, null, 2));
  const dlAnchor = document.createElement('a');
  dlAnchor.setAttribute("href", dataStr);
  dlAnchor.setAttribute("download", "saved_notifications.json");
  document.body.appendChild(dlAnchor);
  dlAnchor.click();
  dlAnchor.remove();
  toast('Saved posts exported ✓', 'blue');
}

/* ============================================================
   LIGHTBOX VIEWER
============================================================ */
let activeLightboxUrl = '';
async function openLightbox(url){
  activeLightboxUrl = url;
  const cachedUrl = await getCachedNotificationImageUrl(url);
  $('lightboxImg').src = cachedUrl || url;
  $('lightboxModal').classList.add('show');
}
function closeLightbox(){
  $('lightboxModal').classList.remove('show');
  $('lightboxImg').src = '';
  activeLightboxUrl = '';
}
function downloadLightboxImage(){
  if(!activeLightboxUrl) return;
  const a = document.createElement('a');
  a.href = activeLightboxUrl;
  a.download = 'announcement_image.jpg';
  document.body.appendChild(a);
  a.click();
  a.remove();
  toast('Downloading image...', 'blue');
}

/* ============================================================
   INITIALIZATION
============================================================ */
async function init(){
  initIdentity();
  isAdmin = sessionStorage.getItem('notif_is_admin')==='true';
  soundOn = localStorage.getItem('notif_sound_on') !== '0';
  updateAdminUI();
  setupObserver();

  // Restore the last Firebase snapshot immediately so previously loaded
  // messages/images remain visible even if the device is offline or the page
  // is reopened before Firebase reconnects.
  restoreNotificationCache();
  warmNotificationImageCache(cache);

  // The admin-controlled community switch is live across all connected clients.
  db.ref('notificationSettings/communityOpen').on('value',snap=>{
    communityOpen=snap.val()===true;
    updateAdminUI();
  },error=>console.warn('[ESI community mode] setting read failed:',error));
  
  // Track Firebase's actual connection state as well as browser online/offline
  // events. Mobile networks can drop Firebase while navigator.onLine stays true.
  // Capture the checkpoint at the moment Firebase disconnects, then recover on
  // its own reconnect signal even if the browser emits no online event.
  const connectedRef = db.ref('.info/connected');
  connectedRef.off('value', firebaseConnectionStateHandler);
  connectedRef.on('value', firebaseConnectionStateHandler);

  // Start the live Firebase listener immediately. Missed-message recovery
  // must never hold the feed hostage while a one-time read is waiting.
  subscribe();
  void replayMissedBroadcasts();

  // If Firebase never emits a value/error (for example, a stalled connection),
  // release the skeleton and leave the listener active for a later recovery.
  setTimeout(()=>{
    const skeleton = $('skeletonWrap');
    if(skeleton && getComputedStyle(skeleton).display !== 'none'){
      skeleton.style.display = 'none';
      if(!Object.keys(cache).length){
        toast('Notifications are taking too long to load. Check your connection and tap refresh.', 'orange');
      }
    }
  }, 10000);
}
window.addEventListener('DOMContentLoaded', init);