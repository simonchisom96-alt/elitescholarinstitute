'use strict';
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8');

test('Single Player withholds results until a signed-in user has a permanent username', () => {
  const solo = read('singleplay.js');
  assert.match(solo, /\$\('res'\)\.style\.display='none'/);
  assert.match(solo, /pendingSoloResultReveal=true/);
  assert.match(solo, /ensureSoloLeaderboardIdentity\(lastSoloLeaderboardPayload\)/);
  assert.match(solo, /if\(!restored\)[\s\S]*?pendingSoloResultReveal=true[\s\S]*?nameModal/);
  assert.match(solo, /if\(pendingSoloResultReveal\)[\s\S]*?\$\('res'\)\.style\.display='block'/);
});

test('Anonymous Single Player sees the result but cannot save history, performance, or leaderboard rows', () => {
  const solo = read('singleplay.js');
  assert.match(solo, /const signedInSoloAttempt=isSoloSignedIn\(\);[\s\S]*?if\(signedInSoloAttempt\)\{/);
  assert.match(solo, /if\(signedInSoloAttempt\)[\s\S]*?persistSinglePlayerHistory/);
  assert.match(solo, /else\{\s*lastSoloLeaderboardPayload=null;\s*pendingSoloLeaderboardResult=null;/);
  assert.match(solo, /if\(!isSoloSignedIn\(\)\)\{toast\('Sign in to save and view History & Performance\.'/);
  assert.match(solo, /if\(!u \|\| !myUid \|\| !auth\.currentUser \|\| auth\.currentUser\.isAnonymous\)return false/);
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
  assert.match(multiplayer, /ME=\{uid,username:'Anonymous',isAnonymous:true/);
  assert.match(multiplayer, /ME\.isAnonymous\|\|!MY_UID\|\|!mauth\.currentUser/);
  assert.match(multiplayer, /fromName:ME\.username/);
  assert.match(soloHtml, /maxlength="20"/);
  assert.match(mpHtml, /maxlength="20"/);
});
