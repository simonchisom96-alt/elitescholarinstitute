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
  // Keep the same Firebase UID across refreshes: this is the immutable identity
  // used by all one-time interaction records and their database rules.
  const adminIdentity=!!(user&&String(user.email||'').trim().toLowerCase()==='admin@elitescholarinstitute.app');
  const adminUnlocked=adminIdentity&&sessionStorage.getItem('notif_is_admin')==='true';
  isAdmin=adminUnlocked;
  window.__esiAdminUnlockedThisPage=adminUnlocked;

  // Cached cards can render before Firebase restores the persisted session.
  // Re-render as soon as the real UID is available so the original sender's
  // Edit/Delete controls return after a refresh.
  if(user && typeof renderFeed === 'function'){
    requestAnimationFrame(()=>{ try{ renderFeed(); }catch(error){ console.warn('[ESI post ownership refresh]',error); } });
  }
});
// LOCAL persistence prevents anonymous UIDs changing on every refresh and
// keeps an authenticated administrator on the same UID after reload.
const authPersistenceReady=auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).then(()=>{
  return auth.currentUser ? auth.currentUser : auth.signInAnonymously();
}).catch(err=>{
  console.error('[firebase-config] anonymous sign-in failed',err.code,err.message);
  toast('Sign-in error: '+err.code,'orange');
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
let isAdmin = false, soundOn = true, communityOpen = false, adminUnlockInProgress = false;
function isCurrentEsiAdmin(){
  const user=auth.currentUser;
  const email=String(user&&user.email||'').trim().toLowerCase();
  let unlocked=false;
  try{unlocked=sessionStorage.getItem('notif_is_admin')==='true';}catch(_){}
  return !!(user && email===String(ADMIN_EMAIL||'').trim().toLowerCase() &&
    unlocked && window.__esiAdminUnlockedThisPage===true);
}
// Admin mode is session-only: a full page reload requires the password again.
try{sessionStorage.removeItem('notif_is_admin');}catch(_){}
window.__esiAdminUnlockedThisPage=false;
let readIds = new Set();
const responseCache=Object.create(null),responseListeners=new Map();
const quizVotesCache=Object.create(null),quizVoteListeners=new Map();
let responseRenderQueued=false;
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
// Firebase tombstones prevent old offline/local caches from resurrecting deleted broadcasts.
const deletedNotificationIds = new Set();
let lastMaxTimestamp = Number(localStorage.getItem(LAST_BROADCAST_TS_KEY) || 0);
let replayOnReconnect = false;
const announcedNotificationIds = new Set();
let dbRefHandle = null, dbRefCb = null;
let observer = null;

const ALL_REACTIONS = ['😴','🙇','😂','🥳','📚','😭','🤓','😄','👀', '🧠', '🎓', '⚡', '🏆','🥺','🥶','🥵','👍','❤️', '🔥', '😘', '🎉', '😮', '👏', '💯', '🚀', '💡', '🤔', '🎯', '🙌','💪','📌','🌚','🤭','😁','☺️'];
// Multi-select polls are staged locally, then submitted as one immutable vote.
const pendingPollSelections = Object.create(null);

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
  // Only process images added by a newly rendered/updated card.
  const images = Array.from(document.querySelectorAll('img[data-notification-image-url]:not([data-image-hydration-checked])'));
  if(!images.length) return;
  await Promise.all(images.map(async img=>{
    const source = img.dataset.notificationImageUrl;
    img.dataset.imageHydrationChecked='1';
    if(!source) return;
    const cachedUrl = await getCachedNotificationImageUrl(source);
    if(cachedUrl && img.isConnected) img.src = cachedUrl;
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
function hasCurrentUserRecord(records,uid){
  if(!records||typeof records!=='object')return false;
  if(uid&&records[uid])return true;
  return Object.values(records).some(record=>record&&typeof record==='object'&&record.deviceId&&record.deviceId===deviceId);
}
function recordForCurrentUser(records,uid){
  if(!records||typeof records!=='object')return null;
  if(uid&&records[uid])return records[uid];
  return Object.values(records).find(record=>record&&typeof record==='object'&&record.deviceId&&record.deviceId===deviceId)||null;
}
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
  const message = String(msg == null ? '' : msg);
  // Never expose raw Firebase permission diagnostics in the member-facing UI.
  // Keep the detail in the console for troubleshooting instead.
  if(/permission_denied|permission denied|client.{0,40}(doesn't|does not) have permission/i.test(message)){
    console.warn('[ESI Firebase permission diagnostic]', message);
    return;
  }
  const t = document.createElement('div');
  t.className = 'toast ' + (color==='orange' ? 'toast-orange' : 'toast-blue');
  t.textContent = message;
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

  const rawSavedFont = localStorage.getItem('notif_font') || '1';
  const savedFont = rawSavedFont === '11px' ? '0.9' : rawSavedFont === '20px' || rawSavedFont === '16px' || rawSavedFont === '33px' ? (rawSavedFont === '33px' ? '1.12' : '1') : rawSavedFont;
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
  const root=document.documentElement;
  root.style.setProperty('--accent-color', color);
  // Keep text readable on both bright and dark accent colours.
  let hex=String(color||'').trim();
  if(/^#[0-9a-f]{3}$/i.test(hex))hex='#'+hex.slice(1).split('').map(ch=>ch+ch).join('');
  let luminance=0;
  if(/^#[0-9a-f]{6}$/i.test(hex)){
    const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2));
    luminance=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
  }
  const contrast=luminance>0.42?'#111827':'#ffffff';
  root.style.setProperty('--accent-contrast',contrast);
  // Update the live room arrow immediately; it is injected dynamically.
  const roomSend=document.getElementById('esiRoomSend');
  if(roomSend){
    roomSend.style.setProperty('background-color',color,'important');
    roomSend.style.setProperty('background-image','none','important');
    roomSend.style.setProperty('color',contrast,'important');
  }
  window.dispatchEvent(new CustomEvent('esi-accent-change',{detail:{color,contrast}}));
  if(save) localStorage.setItem('notif_theme', color);
}
function changeFontSize(size, save=true){
  const legacy={'11px':'0.9','16px':'1','20px':'1','33px':'1.12'};
  const scale=legacy[String(size)]||String(size);
  const parsed=Math.min(1.2,Math.max(0.85,Number(scale)||1));
  // CSS zoom scales the whole notification interface, including controls and cards,
  // rather than changing only the body text while fixed-size elements stay unchanged.
  document.documentElement.style.zoom=String(parsed);
  if(save) localStorage.setItem('notif_font', String(parsed));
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

async function reconcileCachedNotificationsWithFirebase(){
  // Local storage is an offline convenience, not the source of truth.
  const ids=Object.keys(cache);
  if(!ids.length || !navigator.onLine)return;
  const results=await Promise.all(ids.map(async id=>{
    try{const snap=await db.ref('notifications/'+id).once('value');return [id,snap.exists()];}
    catch(error){console.warn('[ESI cache verification]',id,error.code||error.message);return [id,true];}
  }));
  let changed=false;
  results.forEach(([id,exists])=>{if(!exists && cache[id]){delete cache[id];changed=true;}});
  if(changed){saveNotificationCache(cache);renderFeed();updateUnreadBadge();}
}

function restoreNotificationCache(){
  try{
    const raw = localStorage.getItem(NOTIFICATION_CACHE_KEY);
    if(!raw) return false;
    const list = JSON.parse(raw);
    if(!Array.isArray(list) || !list.length) return false;
    const restored = {};
    list.forEach(item=>{
      if(item && item.id && !deletedNotificationIds.has(String(item.id))) restored[item.id] = item;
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

function removeDeletedNotificationFromThisDevice(snapshot){
  const id=String(snapshot && snapshot.key || '');
  if(!id)return;
  // A child_removed event is emitted by Firebase on every connected device
  // when an admin removes the canonical notification record.
  deletedNotificationIds.add(id);
  const existed=!!cache[id];
  if(existed)delete cache[id];
  try{
    const raw=JSON.parse(localStorage.getItem(NOTIFICATION_CACHE_KEY)||'[]');
    const filtered=Array.isArray(raw)?raw.filter(item=>String(item&&item.id||'')!==id):[];
    localStorage.setItem(NOTIFICATION_CACHE_KEY,JSON.stringify(filtered));
  }catch(error){console.warn('[ESI deleted notification cache cleanup]',error);}
  if(existed){
    renderFeed();
    updateUnreadBadge();
  }
}
function finishInitialFeedLoading(){
  const skeleton=$('skeletonWrap');
  if(skeleton)skeleton.style.display='none';
}
function subscribe(){
  if(dbRefHandle && dbRefCb) dbRefHandle.off('value', dbRefCb);
  const ref = db.ref('notifications').orderByChild('timestamp').limitToLast(pageLimit);
  dbRefCb = ref.on('value', snap=>{
    try{processSnapshot(snap);}
    catch(error){
      console.error('[ESI notification render]',error);
      finishInitialFeedLoading();
      toast('Notifications could not be displayed. Tap refresh to try again.', 'orange');
    }
  }, err=>{
    console.warn('[ESI notification feed]',err.code||'',err.message||String(err));
    finishInitialFeedLoading();
    const denied=err.code==='PERMISSION_DENIED' || /permission_denied|permission denied/i.test(err.message||'');
    toast(denied?'Notification access was denied. Please sign in again or contact ESI support.':'Connection error while loading notifications. Please check your connection and tap refresh.', 'orange');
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
      if(Number(item.timestamp || 0) > since && !deletedNotificationIds.has(String(item.id))) missed.push(item);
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
  Object.keys(mergedCache).forEach(id=>{ if(deletedNotificationIds.has(String(id))) delete mergedCache[id]; });
  const mergedItems = Object.values(mergedCache).sort((a,b)=>Number(b.timestamp||0)-Number(a.timestamp||0)).slice(0, Math.max(50, pageLimit));
  cache = {};
  mergedItems.forEach(item=>{ if(item && item.id) cache[item.id] = item; });
  saveNotificationCache(cache);
  hasMore = ids.length >= pageLimit;
  $('loadMoreBtn').style.display = hasMore ? 'block' : 'none';
  finishInitialFeedLoading();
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
let notificationRefreshInProgress = false;
function manualRefresh(){
  // Reload this exact Notifications link, retaining deep-link parameters and
  // hash while giving the navigation a fresh URL so WebViews/SW caches re-fetch it.
  if(notificationRefreshInProgress) return;
  notificationRefreshInProgress = true;
  const button = $('refreshBtn');
  if(button){
    button.disabled = true;
    button.textContent = '↻';
    button.setAttribute('aria-busy','true');
  }
  try{
    const freshUrl = new URL(window.location.href);
    freshUrl.searchParams.set('_esi_refresh', String(Date.now()));
    window.location.replace(freshUrl.href);
  }catch(error){
    window.location.href = window.location.href.split('#')[0] + '?_esi_refresh=' + Date.now() + window.location.hash;
  }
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

let esiNotificationAudioContext=null;
async function unlockNotificationAudio(){
  try{
    const AudioCtx=window.AudioContext||window.webkitAudioContext;
    if(!AudioCtx)return;
    if(!esiNotificationAudioContext)esiNotificationAudioContext=new AudioCtx();
    if(esiNotificationAudioContext.state==='suspended')await esiNotificationAudioContext.resume();
  }catch(error){console.warn('[ESI bell audio unlock]',error);}
}
document.addEventListener('pointerdown',unlockNotificationAudio,{passive:true});
document.addEventListener('touchstart',unlockNotificationAudio,{passive:true});
document.addEventListener('keydown',unlockNotificationAudio);
let notificationSoundStyle=localStorage.getItem('notif_sound_style')||'grand-bell';
const notificationSoundProfiles={
 'grand-bell':[[880,0,.42,.18],[1320,.055,.58,.13],[1760,.11,.72,.075]],
 'soft-chime':[[1046.5,0,.22,.11],[1568,.12,.34,.075],[2093,.25,.48,.045]],
 'double-bell':[[740,0,.28,.16],[1110,.025,.42,.11],[740,.34,.28,.16],[1110,.365,.42,.11]],
 'warm-ding':[[659.25,0,.3,.16],[987.77,.06,.42,.11],[1318.5,.12,.52,.06]],
 'crystal-chime':[[1174.66,0,.24,.13],[1567.98,.09,.34,.095],[2349.32,.19,.5,.045]]
};
async function playBeep(forcePreview=false){
 if(!soundOn&&!forcePreview)return;
 try{
  const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;
  if(!esiNotificationAudioContext)esiNotificationAudioContext=new AudioCtx();
  const ctx=esiNotificationAudioContext;if(ctx.state==='suspended')await ctx.resume();if(ctx.state!=='running')return;
  const start=ctx.currentTime,profile=notificationSoundProfiles[notificationSoundStyle]||notificationSoundProfiles['grand-bell'];
  profile.forEach(([frequency,offset,duration,volume])=>{
   const oscillator=ctx.createOscillator(),gain=ctx.createGain();oscillator.type='sine';
   oscillator.frequency.setValueAtTime(frequency,start+offset);gain.gain.setValueAtTime(.0001,start+offset);
   gain.gain.exponentialRampToValueAtTime(volume,start+offset+.014);gain.gain.exponentialRampToValueAtTime(.0001,start+offset+duration);
   oscillator.connect(gain);gain.connect(ctx.destination);oscillator.start(start+offset);oscillator.stop(start+offset+duration+.025);
  });
 }catch(error){console.warn('[ESI notification bell]',error);}
}
function changeNotificationSound(value){
 notificationSoundStyle=notificationSoundProfiles[value]?value:'grand-bell';
 try{localStorage.setItem('notif_sound_style',notificationSoundStyle);}catch(_){}
 void playBeep(true);
}
function previewNotificationSound(){void playBeep(true);}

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
function effectivePostData(it){
  const edit=it&&it.memberEdits&&it.uid&&it.memberEdits[it.uid]||{};
  return {text:typeof edit.text==='string'?edit.text:(it&&it.text)||'',poll:it&&it.poll?{...it.poll,...(edit.poll||{})}:null,quiz:it&&it.quiz?{...it.quiz,...(edit.quiz||{})}:null};
}
function effectiveMessageText(it){const post=effectivePostData(it);return post.text||(post.poll&&post.poll.question)||(post.quiz&&post.quiz.question)||'';}
function matchesSearch(it, q){
  const hay = [effectiveMessageText(it), it.authorName, it.poll && it.poll.question, it.quiz && it.quiz.question, it.poll && it.poll.options && it.poll.options.join(' ')]
    .filter(Boolean).join(' ').toLowerCase();
  return hay.includes(q);
}
function renderFeed(){
  // Use only the current response cache/listener pair; no legacy private-response references.
  Object.values(cache).forEach(item=>{ensureResponseListener(item);if(item&&item.type==='quiz')ensureQuizVoteListener(item);});
  let items = Object.values(cache);
  const q = searchQuery.trim().toLowerCase();
  if(q) items = items.filter(it=>matchesSearch(it,q));
  if(activeTab==='unread') items = items.filter(it=>!readIds.has(it.id));
  else if(activeTab==='urgent') items = items.filter(it=>it.priority==='urgent');
  else if(activeTab==='poll') items = items.filter(it=>it.type==='poll');
  else if(activeTab==='quiz') items = items.filter(it=>it.type==='quiz');
  else if(activeTab==='image') items = items.filter(it=>it.type==='image');
  else if(activeTab==='saved') items = items.filter(it=>savedIds.has(it.id));

  items.sort((a,b)=>{
    const pa = a.pinned?1:0, pb = b.pinned?1:0;
    if(pa!==pb) return pb-pa;
    return (b.timestamp||0)-(a.timestamp||0);
  });

  const listEl=$('feedList');
  const emptyState=$('emptyState');
  if(!items.length){
    if(listEl.children.length){
      if(observer)Array.from(listEl.children).forEach(node=>observer.unobserve(node));
      listEl.replaceChildren();
    }
    emptyState.style.display='block';
    $('emptyMsg').textContent=(q||activeTab!=='all')?'Nothing matches this filter':'No notifications yet';
    return;
  }
  emptyState.style.display='none';

  // Keep unchanged notification cards alive. Firebase sends a full feed snapshot
  // for a single reaction, view, vote, edit or response; rebuilding every card
  // made unrelated controls lag and interrupted active interactions.
  const active=document.activeElement;
  const restoreInput=active&&active.tagName==='INPUT'&&active.id&&active.id.startsWith('respInput-')
    ? {id:active.id,value:active.value,start:active.selectionStart,end:active.selectionEnd}:null;
  const openPicker=document.querySelector('.emoji-picker.show');
  const restorePickerId=openPicker?openPicker.id:null;
  const renderState=[!!communityOpen,!!isAdmin,!!isCurrentEsiAdmin()];
  const existing=new Map(Array.from(listEl.children).map(node=>[String(node.dataset.cardId||''),node]));
  const wanted=new Set(items.map(it=>String(it.id)));

  existing.forEach((node,id)=>{
    if(!wanted.has(id)){
      if(observer)observer.unobserve(node);
      node.remove();
    }
  });

  items.forEach((it,index)=>{
    const id=String(it.id);
    const signature=JSON.stringify([it,readIds.has(id),savedIds.has(id),JSON.stringify(responseCache[id]||{}),renderState]);
    let card=existing.get(id);
    if(!card||card.dataset.renderKey!==signature){
      const template=document.createElement('template');
      template.innerHTML=renderCard(it).trim();
      const fresh=template.content.firstElementChild;
      if(!fresh)return;
      fresh.dataset.renderKey=signature;
      if(card){
        if(observer)observer.unobserve(card);
        card.replaceWith(fresh);
      }else{
        card=fresh;
      }
      card=fresh;
      if(observer)observer.observe(card);
      existing.set(id,card);
    }
    const current=listEl.children[index];
    if(current!==card)listEl.insertBefore(card,current||null);
  });

  if(restoreInput){
    const input=$(restoreInput.id);
    if(input){
      input.value=restoreInput.value;
      try{input.focus();input.setSelectionRange(restoreInput.start,restoreInput.end);}catch(_){}
    }
  }
  if(restorePickerId){
    const picker=$(restorePickerId);
    if(picker)picker.classList.add('show');
  }
  hydrateNotificationImages();
}

function renderCard(it){
  const urgent = it.priority==='urgent';
  const unread = !readIds.has(it.id);
  const isSaved = savedIds.has(it.id);
  const canSeeMemberActivity = true;
  // Written responses on every post type (including quizzes) are visible to all signed-in members.
  // Quiz option votes remain private through the separate quizVotes listener/rules.
  const canViewResponses = !!firebase.auth().currentUser;
  const canWriteCommunity = communityOpen || isAdmin || isCurrentEsiAdmin();
  const canRespond = !!firebase.auth().currentUser && (communityOpen || isCurrentEsiAdmin());
  const memberEdited=it.memberEdits&&it.uid&&it.memberEdits[it.uid];
  const postData=effectivePostData(it);
  const messageText=postData.text;
  let bodyHtml = '';
  if(it.type==='message'){
    bodyHtml = `<div class="card-body">${esc(messageText)}</div>`;
  } else if(it.type==='image'){
    bodyHtml = (messageText ? `<div class="card-body">${esc(messageText)}</div>` : '') +
      `<img class="card-img" src="${esc(it.imageUrl)}" loading="lazy" data-notification-image-url="${esc(it.imageUrl)}" data-action="lightbox" data-url="${esc(it.imageUrl)}" alt="broadcast image">`;
  } else if(it.type==='poll' && postData.poll){
    const votes = postData.poll.votes || {};
    const voterEntries = Object.keys(votes).map(dId=>({dId, ...normalizeVote(votes[dId])})).filter(e=>e.choices.length);
    const total = voterEntries.length;
    const myVoteRecord=recordForCurrentUser(votes,myUid());
    const myVote = normalizeVote(myVoteRecord).choices;
    const hasVoted = hasCurrentUserRecord(votes,myUid());
    const isMultiple = !!postData.poll.allowMultiple;
    const pollImg = postData.poll.imageUrl ? `<img class="card-img" src="${esc(postData.poll.imageUrl)}" loading="lazy" data-notification-image-url="${esc(postData.poll.imageUrl)}" data-action="lightbox" data-url="${esc(postData.poll.imageUrl)}" alt="poll image">` : '';
    
    bodyHtml = pollImg + `<div class="poll-q" style="margin-top:${pollImg?'8px':'0'}">${esc(messageText||postData.poll.question)}</div>` +
      postData.poll.options.map((opt,idx)=>{
        const count = voterEntries.filter(e=>e.choices.includes(idx)).length;
        const pct = total>0 ? Math.round(count/total*100) : 0;
        const mine = myVote.includes(idx);
        const canVote=!!firebase.auth().currentUser;
        const action=!canVote?'':(isMultiple?'poll-select':'vote');
        return `<div class="poll-opt ${mine?'mine':''}" ${action?`data-action="${action}"`:''} data-id="${it.id}" data-opt="${idx}" >
          <div class="poll-fill ${mine?'mine':''}" style="width:${pct}%"></div>
          <div class="poll-opt-label"><span>${mine?'✓ ':''}${esc(opt)}</span><span>${pct}% · ${count}</span></div>
        </div>`;
      }).join('') +
      `<div class="poll-total">${total} vote${total===1?'':'s'} total${hasVoted?' · You voted':''}${(total>0 && canViewResponses)?` · <span class="view-responses-link" role="button" tabindex="0" onclick="event.stopPropagation();openVoteViewer('${it.id}','poll')">View responses</span>`:''}</div>`;
  } else if(it.type==='quiz' && postData.quiz){
    const quizVotes = quizVotesCache[it.id] || {};
    const quizRevision=Number(postData.quiz.revision)||0;
    const quizVoterEntries = Object.keys(quizVotes).filter(uid=>Number(quizVotes[uid]&&quizVotes[uid].revision||0)===quizRevision).map(dId=>({dId, ...normalizeVote(quizVotes[dId])})).filter(e=>e.choices.length);
    const myQuizRecord=recordForCurrentUser(quizVotes,myUid());
    const myQuizAns = normalizeVote(myQuizRecord).choices[0];
    const hasAnswered=!!myQuizRecord&&Number(myQuizRecord.revision||0)===quizRevision;
    const quizImg = postData.quiz.imageUrl ? `<img class="card-img" src="${esc(postData.quiz.imageUrl)}" loading="lazy" data-notification-image-url="${esc(postData.quiz.imageUrl)}" data-action="lightbox" data-url="${esc(postData.quiz.imageUrl)}" alt="quiz image">` : '';

    bodyHtml = quizImg + `<div class="poll-q" style="margin-top:${quizImg?'8px':'0'}">💡 Quiz: ${esc(messageText||postData.quiz.question)}</div>` +
      postData.quiz.options.map((opt, idx) => {
        let optClass = 'quiz-opt';
        let mark = '';
        if(hasAnswered){
          if(idx === postData.quiz.correctIndex){
            optClass += ' correct';
            mark = ' ✓ (Correct)';
          } else if(myQuizAns === idx){
            optClass += ' incorrect';
            mark = ' ✗ (Your Answer)';
          }
        }
        return `<div class="${optClass}" ${hasAnswered||!firebase.auth().currentUser ? '' : 'data-action="quiz-ans"'} data-id="${it.id}" data-opt="${idx}" style="${hasAnswered||!firebase.auth().currentUser ? 'pointer-events: none; opacity: 0.72;' : ''}">            
          <span>${String.fromCharCode(65+idx)}. ${esc(opt)}${mark}</span>
        </div>`;
      }).join('') +
      (hasAnswered ? `<div class="quiz-explanation"><strong>Explanation:</strong> ${esc(postData.quiz.explanation)}</div>` : '') +
      ((isCurrentEsiAdmin() || (it.uid && myUid()===it.uid)) ? (quizVoterEntries.length ? `<div class="poll-total">${quizVoterEntries.length} answer${quizVoterEntries.length===1?'':'s'} so far · <span class="view-responses-link" role="button" tabindex="0" onclick="event.stopPropagation();openVoteViewer('${it.id}','quiz')">View votes</span></div>` : '') : (hasAnswered ? '<div class="poll-total">Your answer has been recorded.</div>' : ''));
  }

  // Reactions & admin tooltips
  const reactions = it.reactions || {};
  const counts = {};
  const namesMap = {}; // emoji -> [names]
  Object.keys(reactions).forEach(dId => {
    const entry = reactions[dId];
    if(!entry) return;
    const emoji = typeof entry === 'string' ? entry : entry.emoji;
    if(!emoji) return;
    const name = typeof entry === 'string' ? 'Scholar' : (entry.name || 'Scholar');
    counts[emoji] = (counts[emoji] || 0) + 1;
    if(!namesMap[emoji]) namesMap[emoji] = [];
    namesMap[emoji].push({ text: name, mine: String(dId)===String(myUid()) || (entry&&entry.deviceId===deviceId) });
  });
  const myReactionObj = recordForCurrentUser(reactions,myUid());
  const myReaction = typeof myReactionObj === 'string' ? myReactionObj : (myReactionObj && myReactionObj.emoji);

  const reactionChips = Object.keys(counts).map(e => {
    const reactedNamesStr = (namesMap[e] || []).map(n => n.mine ? `${esc(n.text)} (you)` : esc(n.text)).join(' · ');
    const namesTooltipHtml = canSeeMemberActivity ? `<div class="reaction-names-tooltip">Reacted by: ${reactedNamesStr || 'No names available'}</div>` : '';
    const mine=myReaction===e;
    return `<button class="reaction-chip ${mine?'mine':''}" ${mine&&canWriteCommunity?`onclick="event.stopPropagation();toggleReaction('${it.id}','${e}')"`:'disabled'} aria-label="${e}, ${counts[e]} reactions${mine?' — tap to remove':''}">
      ${e} ${counts[e]}${namesTooltipHtml}
    </button>`;
  }).join('');
  const reactionNamesSummary = canSeeMemberActivity ? Object.keys(namesMap).map(e=>{
    const list=namesMap[e]||[];
    const shown=list.slice(0,5).map(n=>n.mine?`${esc(n.text)} (you)`:esc(n.text)).join(', ');
    return `<span style="white-space:normal"><strong>${e}</strong> ${shown}${list.length>5?` +${list.length-5} more`:''}</span>`;
  }).join(' <span aria-hidden="true">·</span> ') : '';

  const hasReacted=!!myReaction;
  const emojiPickerBtns = canWriteCommunity?ALL_REACTIONS.map(e=>`<button data-action="react" data-id="${it.id}" data-emoji="${e}" aria-label="React with ${e}">${e}</button>`).join(''):'';

  // WhatsApp-style responses
  const responses = responseCache[it.id] || {};
  const responseIds = canViewResponses ? Object.keys(responses) : [];
  const responseListHtml = responseIds.map(rId => {
    const r = responses[rId];
    return `<div class="response-item">
      <div class="response-author">${esc(r.authorName)}${r.deviceId===deviceId?' (you)':''} ${r.replyTo ? '↩ replied to '+esc(r.replyTo) : ''}</div>
      <div class="response-text">${esc(r.text)}</div>
      ${canRespond?`<button class="tool-btn" style="margin-top:4px" onclick="replyToResponse('${it.id}','${esc(r.authorName)}')">💬 Reply to this</button>`:''}
    </div>`;
  }).join('');

  const responsesSectionHtml = `<div class="responses-section">
    <div class="response-list">${canViewResponses ? (responseListHtml || '<div style="font-size:10px;color:var(--muted2)">No responses yet. Be the first to reply!</div>') : '<div style="font-size:10px;color:var(--muted2)">Responses are visible only to the message author and admin.</div>'}</div>
    <div class="response-reply-bar">
      <input type="text" class="response-input" id="respInput-${it.id}" placeholder="${canRespond?'Type a response...':'Group is locked'}" ${canRespond?'':'disabled'} onkeydown="if(event.key==='Enter'){event.preventDefault();sendResponse('${it.id}')}">
      <button class="response-send-btn" ${canRespond?'':'disabled'} onclick="sendResponse('${it.id}')">Send</button>
    </div>
  </div>`;

  // Views counter (Admin only)
  const viewsObj = it.views || {};
  const viewCount = Object.keys(viewsObj).length;
  const viewsHtml = isAdmin ? `<div class="card-views-counter" style="cursor:pointer" onclick="openViewsViewer('${it.id}')">${viewCount} 👁️ Views, Click to see viewers</div>` : '';

  const adminMode=isCurrentEsiAdmin();
  const ownMessage=!!it.uid&&myUid()===it.uid;
  const adminRow = (adminMode || ownMessage) ? `<div class="admin-row ${ownMessage&&!adminMode?'member-message-actions':' '}">
      ${adminMode ? `<button class="admin-btn" data-action="pin" data-id="${it.id}">${it.pinned?'📌 Unpin':'📌 Pin'}</button>` : ''}
      <button class="admin-btn" data-action="edit" data-id="${it.id}">✏️ Edit</button>
      <button class="admin-btn danger" data-action="delete" data-id="${it.id}">🗑️ Delete</button>
    </div>` : '';

  return `<div class="notif-card ${urgent?'urgent':''} ${it.pinned?'pinned':''} ${unread?'unread':''}" data-card-id="${it.id}">
    <div class="card-top">
      <div class="card-author">
        <div class="author-avatar"><img src="./logo.jpg" alt="ESI"></div>
        <div>
          <div style="display:flex;align-items:center;gap:6px">
            <span class="author-name">${esc(it.authorName||'Elite Scholar Institute')}</span>
            <span class="chip-mini chip-admin">${it.authorRole==='admin'?'ADMIN':'MEMBER'}</span>
          </div>
          <div class="card-meta">${relTime(it.timestamp)} ${(it.edited||memberEdited)?'<span class="chip-mini chip-edited">Edited</span>':''}</div>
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
        ${canWriteCommunity?`<button class="reaction-add" onclick="event.stopPropagation();toggleEmojiPicker('${it.id}')" title="Add or change reaction">👍+</button><div class="emoji-picker" id="picker-${it.id}">${emojiPickerBtns}</div>`:''}
      </div>
    </div>
    ${reactionNamesSummary?`<div class="reaction-names-summary" style="display:flex;flex-wrap:wrap;gap:5px 9px;margin:2px 0 8px;padding:6px 9px;border-radius:8px;background:var(--card2);color:var(--muted);font-size:10px;line-height:1.5">${reactionNamesSummary}</div>`:''}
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

function communityWriteAllowed(){return !!(communityOpen||isAdmin||isCurrentEsiAdmin());}
async function vote(notifId, optIdx){
  const it=cache[notifId],post=it&&effectivePostData(it);
  if(!it||!post||!post.poll||post.poll.allowMultiple)return;
  try{
    const uid=await getUid();if(!uid)return;
    const ref=db.ref(`notifications/${notifId}/poll/votes/${uid}`);
    // Single-choice polls are always editable: selecting another option replaces
    // the previous choice, and tapping the selected option keeps that choice.
    const record={opt:optIdx,name:displayName||('Scholar'+deviceId.slice(-4)),uid,ts:firebase.database.ServerValue.TIMESTAMP,deviceId};await ref.set(record);it.poll=it.poll||{};it.poll.votes=it.poll.votes||{};it.poll.votes[uid]=record;renderFeed();
  }catch(err){console.warn('[ESI poll vote]',err.code||err.message||err);toast('Your vote could not be saved. Please try again.','orange');}
}
async function toggleMultiplePollChoice(notifId,optIdx){
  const it=cache[notifId],poll=it&&effectivePostData(it).poll;
  if(!poll||!poll.allowMultiple)return;
  try{
    const uid=await getUid();if(!uid)return;
    const ref=db.ref(`notifications/${notifId}/poll/votes/${uid}`);
    const result=await ref.transaction(current=>{
      const choices=normalizeVote(current).choices.filter(Number.isInteger);
      const next=choices.includes(optIdx)?choices.filter(choice=>choice!==optIdx):[...choices,optIdx].sort((a,b)=>a-b);
      if(!next.length)return null;
      return {opts:next,name:displayName||('Scholar'+deviceId.slice(-4)),uid,ts:firebase.database.ServerValue.TIMESTAMP,deviceId};
    },undefined,false);
    if(!result.committed)toast('Your poll selection could not be updated. Please try again.','orange');else{it.poll=it.poll||{};it.poll.votes=it.poll.votes||{};if(result.snapshot.exists())it.poll.votes[uid]=result.snapshot.val();else delete it.poll.votes[uid];}
  }catch(err){console.warn('[ESI multi poll vote]',err.code||err.message||err);toast('Your poll selection could not be saved. Please try again.','orange');}
  renderFeed();
}
async function answerQuiz(notifId,optIdx){
  const it=cache[notifId];
    if(!it||!effectivePostData(it).quiz)return;
  const quizData=effectivePostData(it).quiz,existingAnswer=recordForCurrentUser(quizData.votes,myUid()),revision=Number(quizData.revision)||0;
  if(existingAnswer&&Number(existingAnswer.revision||0)===revision){toast('Your quiz answer has already been submitted.','orange');return;}
  try{
    const uid=await getUid();if(!uid)return;
    const ref=db.ref(`quizVotes/${notifId}/${uid}`);
    const quiz=effectivePostData(it).quiz||{},revision=Number(quiz.revision)||0;const result=await ref.transaction(current=>!current||Number(current.revision||0)!==revision?{opt:optIdx,name:displayName||('Scholar'+deviceId.slice(-4)),uid,ts:firebase.database.ServerValue.TIMESTAMP,deviceId,revision}:undefined,undefined,false);
    if(!result.committed)toast('Your quiz answer has already been submitted.','orange');
    else{quizVotesCache[notifId]=quizVotesCache[notifId]||{};quizVotesCache[notifId][uid]=result.snapshot.val();}
  }catch(err){console.warn('[ESI quiz answer]',err.code||err.message||err);toast('Your answer could not be saved. Please try again.','orange');}
  finally{renderFeed();}
}

// WhatsApp-style "View responses" — lists every option with who picked it and when,
// newest first. Works for both polls and quizzes off the same normalized vote shape.
function openVoteViewer(itemId, kind){
  const it = cache[itemId];
  if(!it) return;
  
  const effective=effectivePostData(it);const data=kind==='poll'?effective.poll:effective.quiz;
  if(!data) return;
  const votesRaw = data.votes || {};
  const activeRevision=kind==='quiz'?(Number(data.revision)||0):null;
  const entries = Object.keys(votesRaw).filter(uid=>kind!=='quiz'||Number(votesRaw[uid]&&votesRaw[uid].revision||0)===activeRevision).map(dId=>({dId, ...normalizeVote(votesRaw[dId])})).filter(e=>e.choices.length);
  const correctIdx = kind==='quiz' && (isAdmin||isCurrentEsiAdmin()) ? data.correctIndex : null;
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

async function toggleReaction(notifId, emoji){
  if(!communityWriteAllowed())return;
  document.querySelectorAll('.emoji-picker').forEach(p=>p.classList.remove('show'));
  try{
    const uid=await getUid();if(!uid)return;
    const ref=db.ref(`notifications/${notifId}/reactions/${uid}`);
    const result=await ref.transaction(current=>{
      const currentEmoji=typeof current==='string'?current:(current&&current.emoji);
      if(current&&currentEmoji===emoji)return null;
      return {emoji,name:displayName||('Scholar'+deviceId.slice(-4)),uid,deviceId};
    },undefined,false);
    if(!result.committed)toast('Your reaction could not be updated. Please try again.','orange');
  }catch(err){console.warn('[ESI reaction]',err.code||err.message||err);toast('Your reaction could not be saved. Please try again.','orange');}
}

async function sendResponse(notifId){
  const item=cache[String(notifId)];
  if(!communityOpen && !isCurrentEsiAdmin()){toast('Group is locked.','orange');return;}
  if(!firebase.auth().currentUser){toast('Sign in to send a response.','orange');return;}
  const inputEl=$(`respInput-${notifId}`);if(!inputEl)return;
  const text=inputEl.value.trim();if(!text)return;
  const sendBtn=inputEl.parentElement&&inputEl.parentElement.querySelector('.response-send-btn');
  if(sendBtn){if(sendBtn.disabled)return;sendBtn.disabled=true;sendBtn.textContent='Sending…';}
  try{
    const uid=await getUid();if(!uid)return;
    if(!item)throw new Error('Message not found');
    const path=item.type==='quiz'?'quizResponses/'+notifId:'notifications/'+notifId+'/responses';
    const ref=db.ref(path).push();
    await ref.set({authorName:displayName||('Scholar'+deviceId.slice(-4)),text,timestamp:firebase.database.ServerValue.TIMESTAMP,deviceId,uid,...(replyTargetName?{replyTo:replyTargetName}:{})});
    replyTargetName='';inputEl.value='';toast('Response sent ✓','blue');
  }catch(error){console.warn('[ESI response]',error.code||error.message||error);toast('Your response could not be saved. Please try again.','orange');}
  finally{if(sendBtn&&sendBtn.isConnected){sendBtn.disabled=false;sendBtn.textContent='Send';}}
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
function ensureResponseListener(item){
 if(!item||!item.id||!firebase.auth().currentUser)return;
 const id=String(item.id),isQuiz=item.type==='quiz';
 // Written quiz responses are public to all authenticated community members.
 if(responseListeners.has(id))return;
 const path=isQuiz?'quizResponses/'+id:'notifications/'+id+'/responses';
 const ref=db.ref(path);let firstSnapshot=true;
 const queueRender=()=>{
  if(responseRenderQueued)return;
  responseRenderQueued=true;
  requestAnimationFrame(()=>{
   responseRenderQueued=false;
   renderFeed();
  });
 };
 const callback=snap=>{
  const next=snap.val()||{};
  if(!firstSnapshot){
   const previous=responseCache[id]||{};
   Object.keys(next).forEach(responseId=>{
    if(!previous[responseId]&&next[responseId]&&next[responseId].uid!==myUid()){
     playBeep();toast('💬 New response to your ESI message','blue');
    }
   });
  }
  firstSnapshot=false;
  responseCache[id]=next;
  // Firebase may deliver its first cached value immediately from .on().
  // Register the listener before attaching it and defer rendering, otherwise
  // renderFeed() re-enters this function before the listener is registered.
  queueRender();
 };
 // Register first: .on('value') can invoke the initial callback synchronously.
 responseListeners.set(id,{ref,callback});
 try{
  ref.on('value',callback,error=>console.warn('[ESI responses]',id,error.code||error.message||error));
 }catch(error){
  responseListeners.delete(id);
  console.warn('[ESI responses attach]',id,error.code||error.message||error);
 }
}
function ensureQuizVoteListener(item){
  if(!item||!item.id||!firebase.auth().currentUser)return;
  const id=String(item.id),uid=myUid();
  const privileged=!!(isCurrentEsiAdmin()||(item.uid&&uid===item.uid));
  const path=privileged?'quizVotes/'+id:'quizVotes/'+id+'/'+uid;
  const existing=quizVoteListeners.get(id);
  if(existing&&existing.path===path)return;
  if(existing){existing.ref.off('value',existing.callback);quizVoteListeners.delete(id);}
  const ref=db.ref(path);
  const callback=snap=>{
    if(privileged)quizVotesCache[id]=snap.val()||{};
    else{
      quizVotesCache[id]=quizVotesCache[id]||{};
      if(snap.exists())quizVotesCache[id][uid]=snap.val();
      else delete quizVotesCache[id][uid];
    }
    renderFeed();
  };
  quizVoteListeners.set(id,{ref,callback,path});
  ref.on('value',callback,error=>console.warn('[ESI private quiz answers]',id,error.code||error.message||error));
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
  const post=effectivePostData(it);
  const txt = post.text || (post.poll && post.poll.question) || (post.quiz && post.quiz.question) || 'Notification';
  navigator.clipboard.writeText(txt).then(()=>toast('Copied to clipboard ✓', 'blue'));
}
function shareCard(id){
  const it = cache[id];
  if(!it) return;
  const post=effectivePostData(it);
  const txt = post.text || (post.poll && post.poll.question) || (post.quiz && post.quiz.question) || 'Elite Scholar Institute Notification';
  if(navigator.share){
    navigator.share({ title: 'Elite Scholar Institute', text: txt, url: window.location.href }).catch(()=>{});
  } else {
    copyCardText(id);
  }
}
async function deleteNotif(id){
  const it=cache[id],user=auth.currentUser,adminMode=isCurrentEsiAdmin();
  const ownMessage=!!(it&&user&&it.uid===user.uid);
  if(!adminMode&&!ownMessage){toast('You can only delete your own message.','orange');return;}
  if(!id){toast('This notification could not be identified. Refresh and try again.','orange');return;}
  if(!confirm(adminMode?'Delete this notification for everyone?':'Delete your message for everyone?'))return;
  const btn=document.querySelector('[data-action="delete"][data-id="'+CSS.escape(String(id))+'"]');
  if(btn){btn.disabled=true;btn.textContent='Deleting…';}
  const recordRef=db.ref('notifications/'+id);
  try{
    if(adminMode){const current=auth.currentUser;if(!current||String(current.email||'').trim().toLowerCase()!==String(ADMIN_EMAIL).trim().toLowerCase())throw new Error('admin-session');}
    else{const current=auth.currentUser;if(!current||!ownMessage||current.uid!==it.uid)throw new Error('owner-session');}
    // The local feed already contains the post. Avoid an extra Firebase read
    // before deletion; the remove operation is the authoritative server check.
    const item=it;
    const attachmentUrls=Array.isArray(item&&item.attachments)?item.attachments.map(file=>file&&file.url).filter(url=>/^https:\/\//i.test(String(url||''))):[];
    deletedNotificationIds.add(String(id));
    await recordRef.remove();
    delete cache[id];removeNotificationFromLocalCache(id);renderFeed();updateUnreadBadge();
    toast(adminMode?'Notification deleted for everyone ✓':'Your message was deleted for everyone ✓','blue');
    // Attachment cleanup is secondary; never keep the Delete button busy waiting
    // for Storage round-trips after the database has confirmed deletion.
    if(attachmentUrls.length){
      Promise.allSettled(attachmentUrls.map(url=>storage.refFromURL(url).delete()))
        .then(results=>results.forEach(result=>{if(result.status==='rejected')console.warn('[ESI attachment cleanup]',result.reason);}));
    }
  }catch(error){
    deletedNotificationIds.delete(String(id));console.error('[ESI delete notification]',{code:error.code||'',message:error.message||String(error)});
    if(String(error.code||'')==='PERMISSION_DENIED'||/permission_denied|permission denied/i.test(error.message||''))console.warn('[ESI delete] Firebase rejected the delete; verify the published database rules and owner UID.');
    toast('Could not delete this post right now. Please try again.','orange');
  }finally{if(btn&&btn.isConnected){btn.disabled=false;btn.textContent='🗑️ Delete';}}
}
function removeNotificationFromLocalCache(id){
  const key=String(id);
  delete cache[key];
  try{
    const raw=JSON.parse(localStorage.getItem(NOTIFICATION_CACHE_KEY)||'[]');
    const list=Array.isArray(raw)?raw.filter(item=>String(item&&item.id||'')!==key):[];
    localStorage.setItem(NOTIFICATION_CACHE_KEY,JSON.stringify(list));
  }catch(error){console.warn('[ESI local notification cleanup]',error);}
}
function togglePin(id){
  if(!isCurrentEsiAdmin()) return;
  const cur = !!(cache[id] && cache[id].pinned);
  db.ref('notifications/'+id+'/pinned').set(!cur).catch(e=>toast('Pin failed: '+e.message,'orange'));
}
let editingOwnMessage=false,editingNotificationType='message';
function canEditOwnMessage(it){return !!(it&&it.uid&&myUid()===it.uid);}
function editEsc(v){return esc(v==null?'':String(v));}
function editField(label,id,value,area=false){return '<div class="field"><label>'+editEsc(label)+'</label>'+(area?'<textarea id="'+id+'">'+editEsc(value)+'</textarea>':'<input id="'+id+'" type="text" value="'+editEsc(value)+'">')+'</div>';}
function editFormMessage(message){const el=$('editValidationMessage');if(!el)return;el.textContent=message||'';el.style.display=message?'block':'none';}
function editCorrectControl(index,correct){return '<label class="edit-correct-wrap"><input class="edit-correct-radio" type="radio" name="editCorrectAnswer" value="'+index+'" '+(correct?'checked':'')+'><span>Correct answer</span></label>';}
function editOptionsMarkup(options,quiz,correctIndex){return '<div class="field edit-options-field"><label>Options</label>'+(quiz?'<p class="edit-help">Select one radio button to mark the correct answer. Use ↑ and ↓ to reorder options; the answer selection moves with its option.</p>':'<p class="edit-help">Add, remove, and reorder poll options.</p>')+'<div id="editOptionsContainer">'+(options||[]).map((v,i)=>'<div class="poll-opt-row edit-option-row" data-edit-row><span class="edit-option-index">'+(i+1)+'</span><input class="edit-option-input" type="text" value="'+editEsc(v)+'" placeholder="Option '+(i+1)+'" aria-label="Option '+(i+1)+' text">'+(quiz?editCorrectControl(i,i===Number(correctIndex)):'')+'<button type="button" class="opt-move" aria-label="Move option '+(i+1)+' up" onclick="moveEditOption(this,-1)">↑</button><button type="button" class="opt-move" aria-label="Move option '+(i+1)+' down" onclick="moveEditOption(this,1)">↓</button><button type="button" class="opt-remove" aria-label="Remove option '+(i+1)+'" onclick="removeEditOption(this)">✕</button></div>').join('')+'</div><button type="button" class="small-btn" onclick="addEditOption()">+ Add option</button></div>';}
function refreshEditOptionRows(){
 const wrap=$('editOptionsContainer');if(!wrap)return;
 Array.from(wrap.querySelectorAll('[data-edit-row]')).forEach((row,i)=>{
  const n=i+1,b=row.querySelector('.edit-option-index'),input=row.querySelector('.edit-option-input'),radio=row.querySelector('.edit-correct-radio');
  if(b)b.textContent=n;if(input){input.placeholder='Option '+n;input.setAttribute('aria-label','Option '+n+' text');}
  if(radio){radio.value=String(i);radio.setAttribute('aria-label','Mark option '+n+' as correct');}
  const moves=row.querySelectorAll('.opt-move');if(moves[0]){moves[0].disabled=i===0;moves[0].setAttribute('aria-label','Move option '+n+' up');}if(moves[1]){moves[1].disabled=i===wrap.children.length-1;moves[1].setAttribute('aria-label','Move option '+n+' down');}
 });
}
function removeEditOption(button){
 const wrap=$('editOptionsContainer'),row=button&&button.closest('[data-edit-row]');if(!wrap||!row)return;
 row.remove();
 refreshEditOptionRows();editFormMessage('');
}
function moveEditOption(button,direction){
 const wrap=$('editOptionsContainer'),row=button&&button.closest('[data-edit-row]');if(!wrap||!row)return;
 const rows=Array.from(wrap.querySelectorAll('[data-edit-row]')),next=rows[rows.indexOf(row)+direction];if(!next)return;
 if(direction<0)wrap.insertBefore(row,next);else wrap.insertBefore(next,row);
 refreshEditOptionRows();editFormMessage('');
}
function addEditOption(){
 const wrap=$('editOptionsContainer');if(!wrap)return;if(wrap.children.length>=6){editFormMessage('A poll or quiz can have at most 6 options.');return;}
 const i=wrap.children.length,row=document.createElement('div');row.className='poll-opt-row edit-option-row';row.setAttribute('data-edit-row','');
 const badge=document.createElement('span');badge.className='edit-option-index';badge.textContent=String(i+1);row.appendChild(badge);
 const input=document.createElement('input');input.type='text';input.className='edit-option-input';input.placeholder='Option '+(i+1);input.setAttribute('aria-label','Option '+(i+1)+' text');row.appendChild(input);
 if(editingNotificationType==='quiz'){const holder=document.createElement('label');holder.className='edit-correct-wrap';const radio=document.createElement('input');radio.type='radio';radio.name='editCorrectAnswer';radio.className='edit-correct-radio';radio.value=String(i);const label=document.createElement('span');label.textContent='Correct answer';holder.append(radio,label);row.appendChild(holder);}
 const up=document.createElement('button');up.type='button';up.className='opt-move';up.textContent='↑';up.onclick=()=>moveEditOption(up,-1);row.appendChild(up);
 const down=document.createElement('button');down.type='button';down.className='opt-move';down.textContent='↓';down.onclick=()=>moveEditOption(down,1);row.appendChild(down);
 const rm=document.createElement('button');rm.type='button';rm.className='opt-remove';rm.textContent='✕';rm.onclick=()=>removeEditOption(rm);row.appendChild(rm);
 wrap.appendChild(row);refreshEditOptionRows();editFormMessage('');
}
async function openEditModal(id){try{await getUid();}catch(error){console.warn('[ESI edit auth]',error);return;}const it=cache[id];if(!it)return;const admin=isCurrentEsiAdmin();editingOwnMessage=!admin&&canEditOwnMessage(it);if(!admin&&!editingOwnMessage)return;editingNotificationType=it.type||'message';const post=effectivePostData(it),host=$('editStructuredFields'),textField=$('editTextContent');$('editNotifId').value=id;host.innerHTML='';editFormMessage('');const save=$('editModal').querySelector('.btn-send');if(save){save.disabled=false;save.textContent='Save Changes';}if(editingNotificationType==='poll'&&post.poll){textField.style.display='none';host.innerHTML=editField('Poll question','editQuestion',post.poll.question)+editOptionsMarkup(post.poll.options,false,-1)+'<label class="edit-multiple-wrap"><input id="editAllowMultiple" type="checkbox" '+(post.poll.allowMultiple?'checked':'')+'> Allow multiple selections</label>';}else if(editingNotificationType==='quiz'&&post.quiz){textField.style.display='none';host.innerHTML=editField('Quiz question','editQuestion',post.quiz.question)+editOptionsMarkup(post.quiz.options,true,post.quiz.correctIndex)+editField('Explanation','editExplanation',post.quiz.explanation,true);}else{textField.style.display='block';textField.value=post.text;textField.placeholder=editingNotificationType==='image'?'Edit image caption...':'Edit message...';}$('editModal').classList.add('show');}
function closeEditModal(){$('editModal').classList.remove('show');$('editNotifId').value='';$('editTextContent').value='';$('editStructuredFields').innerHTML='';$('editTextContent').style.display='block';editFormMessage('');const save=$('editModal').querySelector('.btn-send');if(save){save.disabled=false;save.textContent='Save Changes';}editingOwnMessage=false;editingNotificationType='message';}
async function saveEditedNotification(){
  const id=$('editNotifId').value,it=cache[id];
  if(!id||!it)return;
  const admin=isCurrentEsiAdmin(),own=editingOwnMessage;
  if(!admin&&!own)return;
  const saveButton=$('editModal').querySelector('.btn-send');
  if(saveButton){if(saveButton.disabled)return;saveButton.disabled=true;saveButton.textContent='Saving…';}
  editFormMessage('');
  const overlay={editedAt:firebase.database.ServerValue.TIMESTAMP},payload={edited:true};
  try{
    const uid=await getUid();if(!uid)throw new Error('Authentication is not ready.');
    if(editingNotificationType==='poll'||editingNotificationType==='quiz'){
      const question=$('editQuestion').value.trim();
      const rows=Array.from(document.querySelectorAll('#editOptionsContainer [data-edit-row]'));
      const options=rows.map(row=>row.querySelector('.edit-option-input').value.trim());
      if(!question||rows.length<2||rows.length>6||options.some(option=>!option)){
        editFormMessage('Enter the question and complete every option. Use 2–6 options.');return;
      }
      if(editingNotificationType==='poll'){
        const data={question,options,allowMultiple:$('editAllowMultiple').checked};
        if(own)overlay.poll=data;
        else{payload['poll/question']=question;payload['poll/options']=options;payload['poll/allowMultiple']=data.allowMultiple;}
      }else{
        const correctRows=rows.filter(row=>row.querySelector('.edit-correct-radio')&&row.querySelector('.edit-correct-radio').checked);
        if(correctRows.length!==1){editFormMessage('Choose exactly one option as the correct answer.');return;}
        const correctIndex=rows.indexOf(correctRows[0]),explanation=$('editExplanation').value.trim();
        if(!explanation){editFormMessage('Add an explanation for the correct answer.');return;}
        const currentQuiz=effectivePostData(it).quiz||{};const data={question,options,correctIndex,explanation,revision:(Number(currentQuiz.revision)||0)+1};
        if(own)overlay.quiz=data;
        else{payload['quiz/question']=question;payload['quiz/options']=options;payload['quiz/correctIndex']=correctIndex;payload['quiz/explanation']=explanation;payload['quiz/revision']=data.revision;}
      }
    }else{
      const text=$('editTextContent').value.trim();
      if(!text){editFormMessage('Enter the updated text or image caption.');return;}
      if(own)overlay.text=text;else payload.text=text;
    }
    const recordRef=db.ref('notifications/'+id);
    if(own){
      if(!uid||!canEditOwnMessage(it))return;
      // Update the existing post's shared owner-edit overlay; do not create a duplicate post.
      await recordRef.child('memberEdits').child(uid).set(overlay);
    }else{
      if(!admin)return;
      // Apply the admin edit and clear old member overlays in one atomic update.
      payload.memberEdits=null;
      await recordRef.update(payload);
    }
    // The successful Firebase write is the confirmation. Avoid a second full
    // record read; update this device's cached card immediately and let the
    // realtime listener reconcile the canonical record.
    if(own){
      const memberEdits={...(it.memberEdits||{}),[uid]:{...(it.memberEdits&&it.memberEdits[uid]||{}),...overlay}};
      cache[id]={...it,memberEdits,edited:true};
    }else{
      const next={...it,edited:true,memberEdits:null};
      if(Object.prototype.hasOwnProperty.call(payload,'text'))next.text=payload.text;
      if(payload['poll/question']!==undefined)next.poll={...(it.poll||{}),question:payload['poll/question'],options:payload['poll/options'],allowMultiple:payload['poll/allowMultiple']};
      if(payload['quiz/question']!==undefined)next.quiz={...(it.quiz||{}),question:payload['quiz/question'],options:payload['quiz/options'],correctIndex:payload['quiz/correctIndex'],explanation:payload['quiz/explanation'],revision:payload['quiz/revision']};
      cache[id]=next;
    }
    closeEditModal();
    renderFeed();
  }catch(e){
    console.error('[ESI edit notification]',{code:e.code||'',message:e.message||String(e)});
    const code=String(e&&e.code||'');
    editFormMessage(code==='PERMISSION_DENIED'||code==='permission_denied'?'Firebase rejected this edit. The original post has been kept unchanged.':code==='NETWORK_ERROR'||!navigator.onLine?'Connection was lost before the edit was saved. The original post has been kept unchanged.':'The edit was not saved ('+(code||'unknown error')+'). The original post has been kept unchanged.');
  }finally{
    if(saveButton&&saveButton.isConnected){saveButton.disabled=false;saveButton.textContent='Save Changes';}
  }
}

document.addEventListener('DOMContentLoaded', ()=>{
  const feedEl = document.getElementById('feedList');
  feedEl.addEventListener('click', e=>{
    const target = e.target.closest('[data-action]');
    if(!target) return;
    const action = target.dataset.action;
    const id = target.dataset.id;
    if(action==='vote') vote(id, parseInt(target.dataset.opt,10));
    else if(action==='poll-select') toggleMultiplePollChoice(id,parseInt(target.dataset.opt,10));
    else if(action==='quiz-ans') {
      const it = cache[id];
      if (it && it.quiz && it.quiz.votes && it.quiz.votes[myUid()] !== undefined && Number(it.quiz.votes[myUid()].revision||0)===(Number(effectivePostData(it).quiz&&effectivePostData(it).quiz.revision)||0)) {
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
  const setValue=(id,value='')=>{const el=$(id);if(el)el.value=value;};
  const setChecked=(id,value)=>{const el=$(id);if(el)el.checked=!!value;};
  ['composeText','composeImgCaption','composeImgUrl','composeImgFile','composePollQ','composePollImgFile','composePollImgUrl','composeQuizQ','composeQuizImgFile','composeQuizImgUrl','composeQuizExplanation'].forEach(id=>setValue(id));
  setChecked('composePollMultiple',false);
  const pollOptions=$('pollOptionsContainer');
  if(pollOptions)pollOptions.innerHTML='<div class="poll-opt-row"><input type="text" class="pollOptionInput" placeholder="Option 1"></div><div class="poll-opt-row"><input type="text" class="pollOptionInput" placeholder="Option 2"></div>';
  const quizOptions=$('quizOptionsContainer');
  if(quizOptions)quizOptions.innerHTML='<div class="poll-opt-row"><input type="text" class="quizOptionInput" placeholder="Option A"><select class="quizCorrectSelect"><option value="correct">Correct</option><option value="wrong" selected>Wrong</option></select></div><div class="poll-opt-row"><input type="text" class="quizOptionInput" placeholder="Option B"><select class="quizCorrectSelect"><option value="correct">Correct</option><option value="wrong" selected>Wrong</option></select></div>';
  const progress=$('uploadProgressWrap');if(progress)progress.style.display='none';
  if($('composePriority'))$('composePriority').value='normal';
  const section=$('composeSection-message');
  if(section)document.querySelectorAll('.compose-section').forEach(el=>el.classList.toggle('active',el===section));
  document.querySelectorAll('.compose-tab-btn').forEach(el=>el.classList.toggle('active',el.dataset.ct==='message'));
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
    if(!isCurrentEsiAdmin()){
      const modeSnap=await db.ref('notificationSettings/communityOpen').once('value');
      communityOpen=modeSnap.val()===true;
      if(!communityOpen)throw new Error('The admin has locked community posting.');
    }
    const replyTarget=window.ESI_REPLY_TARGET||null;
    const authorIsAdmin=isCurrentEsiAdmin();
    const payload={...data,...(!data.replyTo&&replyTarget?{replyTo:replyTarget}:{}),uid:user.uid,authorRole:authorIsAdmin?'admin':'member'};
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
      if(!keepComposeOpen)closeCompose();
      renderFeed();
      const feedEl=$('feedList');
      if(feedEl)feedEl.scrollTop=0;
      updateUnreadBadge();
    }catch(uiError){console.error('[ESI immediate message render]',uiError);}
    toast('Message sent ✓','blue');
    // Any new post can notify subscribed users; the server verifies ownership of this exact record.
    if(typeof window.sendESIPush==='function'){
      const pushText=(payload.poll&&payload.poll.question)||(payload.quiz&&payload.quiz.question)||payload.text||'A new announcement has been posted.';
      const pushTitle=payload.type==='poll'?'New ESI poll':payload.type==='quiz'?'New ESI quiz':payload.type==='image'?'New ESI image':'Elite Scholar Institute';
      void window.sendESIPush({title:pushTitle,message:String(pushText).slice(0,4000),imageUrl:pushImageUrl||'',url:'/notification.html?open='+encodeURIComponent(savedId),notificationId:savedId,deliveryId:'esi-'+savedId})
        .then(result=>console.info('[ESI phone push] accepted',result&&result.recipients))
        .catch(pushError=>console.warn('[ESI phone push] announcement saved; push delivery failed',pushError));
    }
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
    if(/admin has locked community posting/i.test(error.message||'')){communityOpen=false;updateAdminUI();return false;}
    toast('Send failed. Please check your connection and try again.','orange');
    return false;
  }
}

async function fileToBase64Payload(file){
  return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=()=>reject(new Error('Could not read '+file.name));reader.onload=()=>{const value=String(reader.result||'');const comma=value.indexOf(',');if(comma<0)return reject(new Error('Invalid file data: '+file.name));resolve({filename:file.name,mimeType:file.type||'application/octet-stream',contentBase64:value.slice(comma+1)});};reader.readAsDataURL(file);});
}
async function sendMessage(){
  const field=$('composeText');
  const text=field?field.value.trim():'';
  if(!text){toast('Write a message first.','orange');return;}
  const button=document.querySelector('#composeSection-message .btn-send');
  if(button){button.disabled=true;button.textContent='Sending…';}
  try{
    await pushNotif({type:'message',text,priority:($('composePriority')&&$('composePriority').value)||'normal',pinned:false,authorName:displayName||'Elite Scholar Institute',timestamp:firebase.database.ServerValue.TIMESTAMP,reactions:{},views:{}});
  }finally{if(button){button.disabled=false;button.textContent='Broadcast Message';}}
}

async function sendImage(){
  const caption=$('composeImgCaption').value.trim();
  const priority=$('composeImgPriority').value;
  const mode=document.querySelector('input[name=imgMode]:checked').value;
  if(mode==='url'){
    const url=$('composeImgUrl').value.trim();
    if(!url){toast('Paste an image URL','orange');return;}
    if(!/^https:\/\//i.test(url)){toast('Use a valid HTTPS image URL','orange');return;}
    await pushNotif({type:'image',imageUrl:url,text:caption,priority,pinned:false,authorName:displayName||'Elite Scholar Institute',timestamp:firebase.database.ServerValue.TIMESTAMP,reactions:{},views:{}});
    return;
  }
  const file=$('composeImgFile').files[0];
  if(!file){toast('Choose an image file','orange');return;}
  $('uploadProgressWrap').style.display='block';
  $('uploadProgressBar').style.width='0%';
  $('uploadProgressLabel').textContent='Processing image...';
  try{
    const dataUrl=await fileToDataUrl(file);
    await pushNotif({type:'image',imageUrl:dataUrl,text:caption,priority,pinned:false,authorName:displayName||'Elite Scholar Institute',timestamp:firebase.database.ServerValue.TIMESTAMP,reactions:{},views:{}});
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
  const finalize=imgUrl=>pushNotif({type:'poll',poll:{question,options,allowMultiple,imageUrl:imgUrl||'',votes:{}},priority,pinned:false,authorName:displayName||'Elite Scholar Institute',timestamp:firebase.database.ServerValue.TIMESTAMP,reactions:{},views:{}});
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
  const file=$('composeQuizImgFile').files[0];
  const urlInput=$('composeQuizImgUrl').value.trim();
  const finalize=imgUrl=>pushNotif({type:'quiz',quiz:{question,options,correctIndex,explanation:explanation||'',imageUrl:imgUrl||''},priority,pinned:false,authorName:displayName||'Elite Scholar Institute',timestamp:firebase.database.ServerValue.TIMESTAMP,reactions:{},views:{}});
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
async function trySettingsAdminLogin(){
  const input=$('settingsAdminPw');
  await attemptAdminSignIn(input ? input.value : '', ()=>{
    if(input) input.value='';
  });
}
async function migrateLegacyQuizVotes(){
  try{
    const snap=await db.ref('notifications').once('value');
    const updates={};
    snap.forEach(child=>{
      const item=child.val()||{};
      const votes=item.quiz&&item.quiz.votes;
      if(item.type==='quiz'&&votes&&typeof votes==='object'&&Object.keys(votes).length){
        Object.keys(votes).forEach(uid=>{
          const record=votes[uid];
          if(record&&typeof record==='object')updates['quizVotes/'+child.key+'/'+uid]=record;
        });
        updates['notifications/'+child.key+'/quiz/votes']=null;
      }
    });
    if(Object.keys(updates).length)await db.ref().update(updates);
  }catch(error){console.warn('[ESI legacy quiz answer privacy migration]',error.code||error.message||error);}
}
async function attemptAdminSignIn(pw, onSuccessClose){
  if(isAdminBanned())return;
  if(!pw){toast('Enter the admin password','orange');return;}
  adminUnlockInProgress=true;
  try{
    await authPersistenceReady;
    await auth.signInWithEmailAndPassword(ADMIN_EMAIL,pw);
    const adminUser=auth.currentUser;
    if(!adminUser)throw new Error('Admin authentication is not ready.');
    await db.ref('notificationSettings/adminSessions/'+adminUser.uid).set(true);
    window.__esiAdminUnlockedThisPage=true;
    isAdmin=true;
    sessionStorage.setItem('notif_is_admin','true');
    adminUnlockInProgress=false;
    if(onSuccessClose)onSuccessClose();
    toast('Admin access granted ✓', 'blue');
    await migrateLegacyQuizVotes();

    updateAdminUI();
    renderFeed();
  }catch(err){
    adminUnlockInProgress=false;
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
async function adminLogout(){
  // Lock admin mode without signing out of Firebase, preserving the post-owner UID.
  const user=auth.currentUser;
  window.__esiAdminUnlockedThisPage=false;
  isAdmin=false;
  sessionStorage.removeItem('notif_is_admin');
  updateAdminUI();
  renderFeed();
  if(user&&String(user.email||'').trim().toLowerCase()===String(ADMIN_EMAIL||'').trim().toLowerCase()){
    try{await db.ref('notificationSettings/adminSessions/'+user.uid).remove();}
    catch(error){console.warn('[ESI admin lock] Could not clear Firebase admin session:',error);}
  }
  toast('Admin controls locked. Your own messages remain editable and deletable.','blue');
}
// Firebase Auth sessions persist across reloads on their own. If this device
// previously proved it was the admin, re-sync isAdmin with what Firebase
// actually thinks on every load, rather than trusting the old sessionStorage
// flag blindly forever (e.g. after a manual sign-out from another tab).
auth.onAuthStateChanged(user=>{
  // Keep the authenticated owner UID, but restore elevated UI controls only
  // when this browser session explicitly unlocked them.
  const adminIdentity=!!(user&&String(user.email||'').trim().toLowerCase()===String(ADMIN_EMAIL||'').trim().toLowerCase());
  // A reload never restores admin mode. The password must be entered again.
  const adminUnlocked=adminIdentity&&sessionStorage.getItem('notif_is_admin')==='true'&&window.__esiAdminUnlockedThisPage===true;
  window.__esiAdminUnlockedThisPage=adminUnlocked;
  if(adminUnlocked!==isAdmin){isAdmin=adminUnlocked;updateAdminUI();renderFeed();}
  if(!adminUnlocked&&!adminUnlockInProgress){
    sessionStorage.removeItem('notif_is_admin');
    if(adminIdentity)db.ref('notificationSettings/adminSessions/'+user.uid).remove().catch(error=>console.warn('[ESI admin lock] Could not clear stale Firebase admin session:',error));
  }
});
function updateAdminUI(){
  refreshSettingsAdminSection();
  if(typeof window.ESI_UPDATE_ROOM_COMPOSER==='function')window.ESI_UPDATE_ROOM_COMPOSER();
}
async function setCommunityMode(enabled){
  if(!isCurrentEsiAdmin()){toast('Only an unlocked ESI admin can change community access.','orange');refreshSettingsAdminSection();return;}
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
function toggleSettingsAdminPasswordVisibility(button){
  const input=$('settingsAdminPw');
  if(!input||!button)return;
  const reveal=input.type==='password';
  input.type=reveal?'text':'password';
  button.textContent=reveal?'🙈':'👁';
  button.setAttribute('aria-label',reveal?'Hide password':'Show password');
  button.title=reveal?'Hide password':'Show password';
}

async function refreshSettingsAdminSection(){
  const el=$('settingsAdminArea');
  if(!el)return;
  if(!isAdmin){
    if($('settingsAdminPw'))return;
    el.innerHTML='<div class="admin-panel-title">ADMIN ACCESS</div><div class="field"><label for="settingsAdminPw">ESI administrator password</label><div style="position:relative"><input id="settingsAdminPw" type="password" autocomplete="current-password" placeholder="Enter admin password" style="padding-right:52px"><button type="button" aria-label="Show password" title="Show password" onclick="toggleSettingsAdminPasswordVisibility(this)" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);border:0;background:transparent;color:var(--text);font-size:19px;line-height:1;padding:8px;cursor:pointer">👁</button></div></div><button type="button" class="admin-control admin-full admin-confirm-btn" onclick="trySettingsAdminLogin()"><strong>Confirm Password & Unlock</strong><span>Tap here after entering the administrator password.</span></button><p class="admin-hint">Admin access remains active until you lock it.</p>';
    return;
  }
  el.innerHTML='<div class="admin-panel-title">COMMUNITY & ADMIN CONTROLS</div><div class="admin-status"><span class="admin-dot"></span><div class="admin-status-text"><strong>Administrator unlocked on this device</strong><span>Group is currently '+(communityOpen?'OPEN':'LOCKED')+'. This shared state survives refreshes for everyone.</span></div></div><div class="settings-row"><span><strong>Open Group</strong><br><small>When off, only authenticated admins can send. Members cannot post or reply. This setting is saved for everyone.</small></span><label class="switch"><input type="checkbox" '+(communityOpen?'checked':'')+' onchange="setCommunityMode(this.checked)"><span class="slider-tog"></span></label></div><div class="admin-status"><span class="admin-dot"></span><div class="admin-status-text"><strong>Official ESI Gmail delivery</strong><span>Administrator announcements use the official ESI sender when delivery is enabled.</span></div></div><div class="admin-grid"><button class="admin-control admin-danger admin-full" onclick="adminLogout()"><strong>Lock Admin Controls</strong><span>End admin access on this device without changing the group setting.</span></button></div>';
}
function openSettings(){const sound=$('soundToggle'),modal=$('settingsModal');if(sound)sound.checked=soundOn;const tone=$('notificationSoundStyle');if(tone)tone.value=notificationSoundStyle;refreshSettingsAdminSection();if(modal)modal.classList.add('show');void refreshPhoneNotificationSetting();}
function closeSettings(){const input=$('settingsAdminPw');if(input)input.value='';const modal=$('settingsModal');if(modal)modal.classList.remove('show');}
function toggleSound(e){
  soundOn=!!(e&&e.target&&e.target.checked);
  try{localStorage.setItem('notif_sound_on',soundOn?'1':'0');}catch(_){}
}
function dismissPushWelcome(){
  try{localStorage.setItem('esi_push_welcome_seen_v1','1');}catch(_){}
  const modal=$('pushWelcomeModal');if(modal)modal.classList.remove('show');
}
function maybeShowPushWelcome(){
  let seen=false;try{seen=localStorage.getItem('esi_push_welcome_seen_v1')==='1';}catch(_){}
  const modal=$('pushWelcomeModal');if(!modal)return;
  const permission=('Notification' in window)?Notification.permission:'unsupported';
  if(permission!=='default'){
    try{localStorage.setItem('esi_push_welcome_seen_v1','1');}catch(_){}
    modal.classList.remove('show');
    return;
  }
  if(seen)return;
  modal.classList.add('show');
}
async function refreshPhoneNotificationSetting(){
  const button=$('enablePushBtn');if(!button)return;
  try{
    if(typeof window.getESIPushSubscription!=='function'){button.textContent='Enable';return;}
    const status=await window.getESIPushSubscription();
    if(status.optedIn){button.textContent='Turn off';button.dataset.enabled='true';}
    else if(status.permission==='denied'){button.textContent='Blocked in browser';button.dataset.enabled='false';}
    else{button.textContent='Enable';button.dataset.enabled='false';}
  }catch(_){button.textContent='Enable';button.dataset.enabled='false';}
}
async function enablePhoneNotifications(){
  const button=$('pushWelcomeEnable');
  if(button){button.disabled=true;button.textContent='Connecting…';}
  try{
    if(typeof window.setESIPushEnabled!=='function')throw new Error('Phone notification service is still loading. Please wait a moment and try again.');
    const result=await window.setESIPushEnabled(true);
    if(result===true){
      dismissPushWelcome();
      toast('Phone notifications enabled on this device.','blue');
    }else if(result==='denied'){
      const message=$('pushWelcomeMessage');
      if(message)message.textContent='Your browser has blocked notifications for ESI. Open your browser’s site settings, change Notifications to Allow, then return to ESI Settings.';
      dismissPushWelcome();
      toast('Notifications are blocked by your browser. Change the ESI site permission in browser settings.','orange');
    }else{
      toast('Notification permission was not granted. You can enable it later in Settings.','orange');
    }
  }catch(error){
    console.error('[ESI phone notifications]',error);
    toast(error&&error.message?error.message:'Could not enable phone notifications.','orange');
  }finally{
    if(button){button.disabled=false;button.textContent='Enable Notifications';}
    await refreshPhoneNotificationSetting();
  }
}
async function togglePhoneNotifications(){
  const button=$('enablePushBtn');if(button){button.disabled=true;button.textContent='Please wait…';}
  try{
    const status=typeof window.getESIPushSubscription==='function'?await window.getESIPushSubscription():{optedIn:false,permission:'default'};
    if(status.optedIn){
      if(typeof window.setESIPushEnabled!=='function')throw new Error('Phone notification service is still loading.');
      await window.setESIPushEnabled(false);
      toast('Phone notifications turned off for this device.','blue');
    }else{
      if(status.permission==='denied'){
        toast('Notifications are blocked by your browser. Change ESI’s notification permission in browser site settings, then return here.','orange');
      }else{
        await enablePhoneNotifications();
      }
    }
  }catch(error){
    console.error('[ESI phone notification setting]',error);
    toast(error&&error.message?error.message:'Could not update phone notification settings.','orange');
  }finally{
    if(button)button.disabled=false;
    await refreshPhoneNotificationSetting();
  }
}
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
  maybeShowPushWelcome();
  // Firebase rules require an authenticated visitor. Wait for anonymous
  // sign-in to finish BEFORE attaching any notification/database listeners;
  // starting them together can produce a permanent first-load permission error.
  try{
    await authPersistenceReady;
  }catch(error){
    console.error('[ESI notification auth readiness]',error);
  }
  if(!auth.currentUser){
    const skeleton = $('skeletonWrap');
    if(skeleton) skeleton.style.display='none';
    toast('Secure connection could not be established. Please try again.', 'orange');
    return;
  }

  initIdentity();
  // Keep the authenticated UID and admin state restored by Firebase Auth.
  isAdmin=!!(auth.currentUser&&String(auth.currentUser.email||'').trim().toLowerCase()===ADMIN_EMAIL&&sessionStorage.getItem('notif_is_admin')==='true');
  window.__esiAdminUnlockedThisPage=isAdmin;
  soundOn = localStorage.getItem('notif_sound_on') !== '0';
  notificationSoundStyle=localStorage.getItem('notif_sound_style')||'grand-bell';

  void refreshPhoneNotificationSetting();
  updateAdminUI();
  setupObserver();

  // Firebase notification records are the source of truth. No separate
  // deletion-marker write or extra Realtime Database rule is needed.

  // Listen for canonical record removals. Firebase broadcasts child_removed to
  // every connected client, so an admin deletion also clears each device's
  // in-memory and offline notification cache.
  db.ref('notifications').on('child_removed',removeDeletedNotificationFromThisDevice,error=>{
    console.warn('[ESI notification removal listener]',error.code||'',error.message||String(error));
  });

  // Restore the last Firebase snapshot immediately so previously loaded
  // messages/images remain visible if the device is offline or Firebase reconnects.
  restoreNotificationCache();
  warmNotificationImageCache(cache);
  void reconcileCachedNotificationsWithFirebase();

  // The admin-controlled community switch is live across all connected clients.
  db.ref('notificationSettings/communityOpen').on('value',snap=>{
    communityOpen=snap.val()===true;
    updateAdminUI();renderFeed();
    if(typeof window.ESI_UPDATE_ROOM_COMPOSER==='function')window.ESI_UPDATE_ROOM_COMPOSER();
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

}
window.addEventListener('DOMContentLoaded', init);