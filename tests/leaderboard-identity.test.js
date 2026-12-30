'use strict';
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8');

test('Single Player score delivery uses the central ESI identity and never blocks result display on a second sign-in', () => {
  const solo = read('singleplay.js');
  assert.match(solo, /function isSoloSignedIn\(\)\{return isESIPermanentAccount\(\);\}/);
  assert.match(solo, /ensureSoloLeaderboardIdentity\(lastSoloLeaderboardPayload\)/);
  assert.match(solo, /pendingSoloResultReveal=true/);
  assert.match(solo, /if\(pendingSoloResultReveal\)[\s\S]*?\$\('res'\)\.style\.display='block'/);
  assert.match(solo, /window\.ESIAccount\.getAuth\(\)/);
  assert.doesNotMatch(solo, /if\(!restored\)[\s\S]*?nameModal/);
});

test('Anonymous Single Player history is temporary while signed-in history persists', () => {
  const solo = read('singleplay.js');
  const account = read('esi-account.js');
  const soloHtml = read('quiz1.html');
  assert.ok(soloHtml.includes('singleplay.js?v=20261230-mp-rolling-result-4'));
  assert.ok(solo.includes("sessionStorage.getItem('esi_guest_visit_active_v1')==='1'"));
  assert.ok(solo.includes('function isESIPermanentAccount()'));
  assert.ok(solo.includes('const historyAvailable=canUseSoloHistory();'));
  assert.ok(account.includes('Anonymous access is a visit, not an account'));
  assert.ok(account.includes('(user && user.isAnonymous) || localStorage.getItem(OFFLINE_GUEST_MODE_KEY)'));
  assert.ok(account.includes("esi_account_data/' + user.uid + '/singlePlayer"));
});

test('A verified signed-in account automatically passes the Home entrance until explicit sign-out', () => {
  const account = read('esi-account.js');
  const home = read('index.html');
  assert.match(account, /setPersistence\(firebase\.auth\.Auth\.Persistence\.LOCAL\)/);
  assert.match(account, /if \(user && !user\.isAnonymous && user\.email && user\.emailVerified\) \{\s*dismissedThisPage = true;\s*root\.hidden = true;\s*lockPageScroll\(false\);\s*return;/);
  assert.match(account, /async function signOut\(\)[\s\S]*?accountAuths\.map\(auth => auth\.signOut\(\)\)/);
  assert.match(home, /confirmESISignOut\(\)/);
});

test('Forgot Password sends reset mail through the canonical ESI compat Auth project', () => {
  const account = read('esi-account.js');
  assert.match(account, /const centralAuth = getCentralAuth\(\);[\s\S]*?await centralAuth\.sendPasswordResetEmail\(email\);/);
  assert.doesNotMatch(account, /esiResetAuthPromise|esiPasswordResetModular|firebase-auth\.js/);
});

test('Single Player and Multiplayer use the same central permanent username', () => {
  const solo = read('singleplay.js');
  const account = read('esi-account.js');
  const multiplayer = read('multiplayer-core.js');
  const soloHtml = read('quiz1.html');
  const mpHtml = read('quiz.html');
  assert.match(solo, /ESIAccount\.getPermanentUsername\(\)/);
  assert.match(solo, /ESIAccount\.setPermanentUsername\(cleaned\)/);
  assert.match(account, /mp_users\/\' \+ user\.uid/);
  assert.match(account, /mp_usernames\/' \+ lower/);
  assert.match(account, /pageUsesCentralIdentity\(user\)/);
  assert.match(multiplayer, /ME=\{uid,username:guestName,isAnonymous:true/);
  assert.match(multiplayer, /getPermanentUsername\(\)/);
  assert.match(multiplayer, /Reuse a Single Player permanent username/);
  assert.match(multiplayer, /ME\.isAnonymous\|\|!MY_UID\|\|!mauth\.currentUser/);
  assert.match(multiplayer, /fromName:ME\.username/);
  assert.match(soloHtml, /maxlength="20"/);
  assert.match(mpHtml, /maxlength="20"/);
});


test('Continue without signing in switches remembered ESI accounts to anonymous sessions', () => {
  const account = read('esi-account.js');
  const home = read('index.html');
  assert.match(account, /async function signOut\(\)/);
  assert.match(account, /const centralAuth = getCentralAuth\(\);\s*const soloAuth = getSoloAuth\(\);\s*const accountAuths/);
  assert.match(account, /window\.ESIAccount = \{[^}]*signOut/);
  assert.match(account, /const identityReady = centralPermanentAccount/);
  assert.doesNotMatch(account, /Your anonymous ESI identity is active\. Single Player history is saved under this identity and restored on refresh\./);
  assert.match(home, /class="esi-signout-menu-link"/);
  assert.match(home, /onclick="confirmESISignOut\(\)"/);
  assert.match(home, /class="esi-signout-yes"[^>]*>Yes, Sign Out/);
  assert.match(home, /class="esi-signout-no"[^>]*>No, Stay/);
  assert.ok(home.indexOf('class="esi-signout-yes"') < home.indexOf('class="esi-signout-no"'));
  assert.ok(home.includes('<h2 id="esiSignOutTitle">ARE YOU SURE YOU WANT TO SIGN OUT?</h2>'));
  assert.doesNotMatch(home, /esiSignOutDescription|Your permanent account and saved records will remain safe/);
  assert.match(home, /\.esi-signout-yes\{background:linear-gradient\(135deg,#ff626b,#e52f3d\)/);
  assert.match(home, /\.esi-signout-no\{background:linear-gradient\(135deg,#2875ed,#1752bd\)/);
  assert.match(account, /async function continueAsGuest\(\)/);
  assert.match(account, /auth\.signOut\(\)/);
  assert.match(account, /auth\.signInAnonymously\(\)/);
  assert.match(account, /window\.ESIAccount = \{[^}]*continueAsGuest/);
  assert.match(account, /projectId: ["']leadersboard-7dacc["']/);
  assert.match(account, /This email already has an ESI account\. Please choose Sign In\./);
  assert.match(account, /This email does not have an ESI account\. Please choose Create Account\./);
  assert.match(account, /return getCentralAuth\(\)/);
  assert.match(account, /readyAuth = centralAuth/);
  assert.match(account, /samePermanentAccount = !!\(centralPermanentAccount/);
  assert.match(account, /connectCredentialToProject\(soloAuth, credential, identityDetails\)/);
  assert.doesNotMatch(account, /secondary-password-reset-required|complete both resets using the same new password/);
  assert.match(account, /Please wait while we send your reset email/);
  assert.doesNotMatch(account, /If you receive two messages/);
  assert.match(account, /!user\.emailVerified && accountMode === 'register'/);
  assert.match(account, /This email already has an ESI account\. Please choose Sign In\./);
  assert.match(account, /The email or password is incorrect\./);
  assert.match(account, /We could not complete sign-in\. Please check your details and try again\./);
  assert.doesNotMatch(account, /Email and password sign-in is not enabled for this ESI Firebase project|This website address is not authorized for Google sign-in in Firebase Authentication|Firebase rejected this sign-in method for project/);
  assert.match(account, /auth\/invalid-credential/);
  assert.match(account, /auth\/user-not-found/);
  assert.match(account, /setStatus\(emailErrorMessage\(error, accountMode\)\)/);
  assert.doesNotMatch(account, /Firebase rejected this sign-in method for project/);
  assert.match(account, /root\.querySelector\('\.esi-continue'\)\.addEventListener\('click', event => \{/);
});

test('Multiplayer saves its first username through the shared permanent username authority', () => {
  const multiplayer = read('multiplayer-core.js');
  const start = multiplayer.indexOf('async function confirmMPName(){');
  const end = multiplayer.indexOf('\nasync function changeUsername()', start);
  assert.ok(start >= 0 && end > start);
  const fn = multiplayer.slice(start, end);
  assert.match(fn, /ESIAccount\.setPermanentUsername\(cleaned\)/);
  assert.doesNotMatch(fn, /mdb\.ref\('mp_usernames/);
  assert.match(multiplayer, /ME=\{uid,username:guestName,isAnonymous:true/);
  assert.match(multiplayer, /Temporary ELO/);
  assert.match(multiplayer, /Guest progress resets on refresh/);
  assert.match(multiplayer, /if\(!ME\|\|ME\.isAnonymous\|\|!mauth\.currentUser\|\|mauth\.currentUser\.isAnonymous\)/);
});


test('Authentication is decided once by the Home account manager; game engines never create their own anonymous sessions', () => {
  const account = read('esi-account.js');
  const solo = read('singleplay.js');
  const multiplayer = read('multiplayer-core.js');
  assert.match(account, /whenIdentityReady: \(\) => identityReadyPromise/);
  assert.match(account, /samePermanentAccount/);
  assert.match(account, /sameGuestAccount/);
  assert.match(account, /location\.replace\('\/'\)/);
  assert.doesNotMatch(solo, /auth\.signInAnonymously\(\)/);
  assert.doesNotMatch(multiplayer, /mauth\.signInAnonymously\(\)/);
  assert.match(solo, /ESIAccount\.whenIdentityReady\(\)/);
  assert.match(multiplayer, /ESIAccount\.whenIdentityReady\(\)/);
});

test('Guest sessions are replaced, never linked or migrated into permanent sign-in', () => {
  const account = read('esi-account.js');
  const bridgeStart = account.indexOf('async function connectCredentialToProject');
  const bridgeEnd = account.indexOf('async function activateCentralIdentity', bridgeStart);
  const bridge = account.slice(bridgeStart, bridgeEnd);
  assert.match(bridge, /current && current\.isAnonymous\) \{\s*await auth\.signOut\(\)/);
  assert.match(bridge, /current && !current\.isAnonymous[\s\S]*?current\.linkWithCredential\(credential\)/);
  const activationStart = account.indexOf('async function activateCentralIdentity');
  const activationEnd = account.indexOf('function setGoogleButtonLabel', activationStart);
  assert.doesNotMatch(account.slice(activationStart, activationEnd), /migrateAnsweredQuestionIdentity/);
  assert.doesNotMatch(account.slice(activationStart, activationEnd), /restoreLegacyProfile/);
  assert.match(account, /sourceLocalUid/);
  assert.match(account, /OFFLINE_GUEST_LOCAL_UID/);
});

test('Temporary Multiplayer guests have visit-scoped stats, friends, tiers and no permanent leaderboard row', () => {
  const multiplayer = read('multiplayer-core.js');
  assert.match(multiplayer, /getGuestUsername\(\)/);
  assert.match(multiplayer, /ME=\{uid,username:guestName,isAnonymous:true/);
  assert.match(multiplayer, /isTemporary:true/);
  assert.match(multiplayer, /usernameLower:guestName\.toLowerCase\(\)/);
  assert.match(multiplayer, /attachFriendsListener\(\);/);
  assert.match(multiplayer, /async function sendFriendRequest\(\)/);
  assert.doesNotMatch(multiplayer, /if\(!ME\|\|ME\.isAnonymous\|\|!mauth\.currentUser\|\|mauth\.currentUser\.isAnonymous\)\{\s*toast\('Sign in to an ESI account to add permanent friends/);
  assert.match(multiplayer, /Anonymous sessions are temporary display identities and never enter rankings/);
  assert.match(multiplayer, /elo:0,wins:0,losses:0,draws:0/);
  assert.match(multiplayer, /Guest progress resets on refresh/);
  assert.match(multiplayer, /legacy anonymous placeholder rows/);
  assert.match(multiplayer, /if\(!ME\.isAnonymous\)mdb\.ref\('mp_users\/'\+MY_UID\+'\/quickMatchSearching'\)/);
});


test('Offline Multiplayer creates a temporary Scholar identity without cloud presence or profile persistence', () => {
  const account = read('esi-account.js');
  const multiplayer = read('multiplayer-core.js');
  assert.ok(account.includes('let fallbackGuestName = null'));
  assert.ok(account.includes('window.ESIGuestName = fallbackGuestName'));
  assert.ok(account.includes('clearGuestLocalData(OFFLINE_GUEST_LOCAL_UID)'));
  assert.ok(account.includes('guestDisplayName();\n        dismissedThisPage = true;'));
  assert.ok(multiplayer.includes('function initOfflineGuestIdentity()'));
  assert.ok(multiplayer.includes('identity&&identity.offline&&identity.anonymous'));
  assert.ok(multiplayer.includes('isOfflineGuest:true'));
  assert.ok(multiplayer.includes('if(MY_UID || (ME&&ME.isOfflineGuest))'));
});

test('The quiz mode chooser contains only the two mode buttons and no FAQ section', () => {
  const html = read('quiz.html');
  assert.ok(html.includes('SINGLE PLAYER'));
  assert.ok(html.includes('MULTIPLAYER'));
  assert.ok(!html.includes('faqSection'));
  assert.ok(!html.includes('FREQUENTLY ASKED QUESTIONS'));
});

test('Single Player scores use the central ESI identity and trusted server-side Solo writer', () => {
  const account = read('esi-account.js');
  const solo = read('singleplay.js');
  const route = read('functions/api/esi/submit-score.js');
  const backend = read('functions/index.js');
  assert.match(account, /soloEmail === centralEmail/);
  assert.doesNotMatch(account, /throw Object\.assign\(new Error\('Your ESI account signed in/);
  assert.match(account, /const identityReady = centralPermanentAccount/);
  assert.match(solo, /function isSoloSignedIn\(\)\{return isESIPermanentAccount\(\);\}/);
  assert.match(solo, /fetch\('\/api\/esi\/submit-score'/);
  assert.match(solo, /SOLO_SCORE_OUTBOX_KEY='esi_solo_score_outbox_v1'/);
  assert.match(solo, /async function flushSoloScoreOutbox\(\)/);
  assert.doesNotMatch(solo, /await ref\.set\(me\)/);
  assert.match(route, /SCORE_FUNCTION_URL/);
  assert.match(route, /submitSinglePlayerScore/);
  assert.doesNotMatch(route, /X-ESI-Solo-Authorization|leadersboard-7dacc/);
  assert.match(backend, /exports\.submitSinglePlayerScore/);
  assert.match(backend, /getAuth\(\)\.verifyIdToken/);
  assert.match(backend, /soloLeaderboardAdminAuth\.getUserByEmail\(email\)/);
  assert.match(backend, /processedAttempts/);
});

test('Multiplayer username changes immediately update the Single Player display identity', () => {
  const account = read('esi-account.js');
  const solo = read('singleplay.js');
  const multiplayer = read('multiplayer-core.js');
  assert.match(account, /detail: \{ uid: centralUid, soloUid, username: cleaned, previousUsername: previousCentralName \}/);
  assert.match(solo, /window\.addEventListener\('esi:permanent-username-changed',event=>\{/);
  assert.match(solo, /localStorage\.setItem\(LB_USER,JSON\.stringify\(\{name:String\(detail\.username\)\.trim\(\),uid:soloUser\.uid\}\)\)/);
  assert.match(multiplayer, /await window\.ESIAccount\.setPermanentUsername\(cleaned\)/);
});

test('Multiplayer username changes rename both systems monthly leaderboard rows without changing scores', () => {
  const account = read('esi-account.js');
  const multiplayer = read('multiplayer-core.js');
  assert.match(account, /mp_global_lb\/\' \+ month \+ \'\//);
  assert.match(account, /leaderboard\/\' \+ month \+ \'\//);
  assert.match(account, /rowsToRename\.push\(\{ ref: centralDb\.ref\('mp_global_lb\//);
  assert.match(account, /rowsToRename\.push\(\{ ref: soloDb\.ref\('leaderboard\//);
  assert.match(multiplayer, /await updateMPLeaderboard\(\);\s*\$\('profNewName'\)/);
  assert.match(multiplayer, /const leaderboardSaved=await updateMPLeaderboard\(\)/);
});

test('Single Player queued quiz scores retry when either Firebase identity becomes available', () => {
  const solo = read('singleplay.js');
  assert.match(solo, /await flushSoloScoreOutbox\(\);\s*if\(lastSoloLeaderboardPayload\)/);
  assert.match(solo, /auth\.onAuthStateChanged\(user=>\{\s*if\(user&&!user\.isAnonymous\)/);
  assert.match(solo, /ensureSoloLeaderboardIdentity\(lastSoloLeaderboardPayload\)/);
});

test('Single Player result image is crisp PNG and excludes topic and question breakdowns', () => {
  const solo = read('singleplay.js');
  const start = solo.indexOf('async function buildSoloResultCanvasV2');
  const end = solo.indexOf('async function shareSoloCanvasV2', start);
  const image = solo.slice(start, end);
  assert.match(solo, /RESULT DOSSIER/);
  assert.doesNotMatch(image, /Topic intelligence|topicBreakdown|answerReview|question review/i);
  assert.match(image, /scale=3/);
  assert.match(solo, /canvas\.toBlob\(resolve,'image\/png'\)/);
  assert.match(solo, /image\/png/);
  assert.match(image, /ELITE SCHOLAR INSTITUTE/);
  assert.match(image, /SINGLE PLAYER/);
  assert.match(image, /CORRECT/);
  assert.match(image, /ACCURACY/);
  assert.match(image, /AVG TIME/);
  assert.match(image, /SOLO_SHARE_DIFF/);
  assert.match(image, /SOLO_SHARE_MODE/);
});

test('Single Player legacy credentials fall back to a verified central-account custom-token bridge', () => {
  const account = read('esi-account.js');
  const functions = read('functions/index.js');
  assert.match(account, /connectSoloIdentityThroughBridge\(soloAuth, centralAuth\)/);
  assert.match(account, /signInWithCustomToken\(payload\.customToken\)/);
  assert.match(account, /secondaryIdentityReady = !!\(soloAuth\.currentUser/);
  assert.match(functions, /exports\.linkSoloLeaderboardIdentity = onRequest/);
  assert.match(functions, /caller\.aud !== "project-76067"/);
  assert.match(functions, /caller\.email_verified !== true/);
  assert.match(functions, /soloLeaderboardAdminAuth\.getUserByEmail\(email\)/);
  assert.match(functions, /soloLeaderboardAdminAuth\.createCustomToken\(soloUser\.uid/);
  assert.match(functions, /esiCentralUid: caller\.uid/);
  assert.doesNotMatch(functions, /response\.status\(200\)\.json\(\{[^}]*password/);
});

test('Single Player custom-token identity is explicitly permitted by the documented owner-checked rule', () => {
  const rules = read('FIREBASE_ACCOUNT_DATA_RULES.md');
  const bridge = read('docs/singleplayer-identity-bridge.md');
  assert.match(rules, /auth\.token\.esiVerifiedLink === true/);
  assert.match(rules, /auth\.token\.email_verified === true/);
  assert.match(rules, /data\.child\('uid'\)\.val\(\) === auth\.uid/);
  assert.match(bridge, /auth\.token\.esiVerifiedLink === true/);
});


test('A remembered verified ESI account retries the Single Player identity bridge automatically on startup', () => {
  const account = read('esi-account.js');
  const initStart = account.indexOf('async function init()');
  const reconnect = account.indexOf('Reconnect the legacy Single Player identity automatically on every', initStart);
  const identityCheck = account.indexOf('const samePermanentAccount =', reconnect);
  assert.ok(initStart >= 0 && reconnect > initStart && identityCheck > reconnect);
  const startup = account.slice(reconnect, identityCheck);
  assert.match(startup, /centralUser\.emailVerified/);
  assert.match(startup, /connectSoloIdentityThroughBridge\(soloAuth, centralAuth\)/);
  assert.match(startup, /soloUser = await waitForAuthReady\(soloAuth\)/);
  assert.match(startup, /leaderboardLinkError/);
  assert.match(startup, /automatic Single Player identity reconnect deferred/);
});

test('The score endpoint validates the central ESI token and fixes the legacy bridge bearer parser', () => {
  const functions = read('functions/index.js');
  const bridgeStart = functions.indexOf('exports.linkSoloLeaderboardIdentity');
  const bridgeEnd = functions.indexOf('exports.submitSinglePlayerScore', bridgeStart);
  const bridge = functions.slice(bridgeStart, bridgeEnd);
  assert.match(bridge, /authorization\.match\(\/\^Bearer\\s\+\(\.\+\)\$\/i\)/);
  assert.match(functions, /caller\.aud !== "project-76067"/);
  assert.match(functions, /caller\.email_verified !== true/);
  assert.match(functions, /verifyIdToken\(match\[1\], true\)/);
  assert.match(functions, /caller\.firebase && caller\.firebase\.sign_in_provider === "anonymous"/);
  assert.match(functions, /rowRef\.transaction/);
});


test('Single Player score delivery uses only the central ESI sign-in and trusted server writer', () => {
  const solo = read('singleplay.js');
  const route = read('functions/api/esi/submit-score.js');
  const start = solo.indexOf('async function deliverSoloScore(item){');
  const end = solo.indexOf('async function flushSoloScoreOutbox()', start);
  assert.ok(start >= 0 && end > start);
  const delivery = solo.slice(start, end);
  assert.doesNotMatch(delivery, /soloUser|X-ESI-Solo-Authorization/);
  assert.ok(delivery.includes('window.ESIAccount.getAuth()'));
  assert.match(delivery, /Authorization/);
  assert.match(route, /submitSinglePlayerScore/);
  assert.doesNotMatch(route, /X-ESI-Solo-Authorization|leadersboard-7dacc/);
});

test('Multiplayer leaderboard repairs a missing signed-in profile row before reading the table', () => {
  const multiplayer = read('multiplayer-core.js');
  assert.match(multiplayer, /const signedInUser=mauth&&mauth\.currentUser/);
  assert.match(multiplayer, /profileSnap=await mdb\.ref\('mp_users\/'\+uid\)\.get\(\)/);
  assert.match(multiplayer, /await updateMPLeaderboard\(\)\.catch/);
  assert.match(multiplayer, /await openLB\(\)/);
});
