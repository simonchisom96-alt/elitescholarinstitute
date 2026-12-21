'use strict';
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8');

test('Single Player asks for a permanent username only after a completed result and only for signed-in accounts', () => {
  const solo = read('singleplay.js');
  assert.match(solo, /lastSoloLeaderboardPayload=\(mode!=='free'&&!IS_REDO\)/);
  assert.match(solo, /if\(lastSoloLeaderboardPayload&&auth\.currentUser&&!auth\.currentUser\.isAnonymous\)/);
  assert.match(solo, /if\(!payload\|\|!auth\.currentUser\|\|auth\.currentUser\.isAnonymous\)return false/);
  assert.match(solo, /if\(!u \|\| !myUid \|\| !auth\.currentUser \|\| auth\.currentUser\.isAnonymous\)return false/);
});

test('Single Player and Multiplayer use the same central permanent username', () => {
  const solo = read('singleplay.js');
  const account = read('esi-account.js');
  const multiplayer = read('multiplayer-core.js');
  const html = read('quiz1.html');
  assert.match(solo, /ESIAccount\.getPermanentUsername\(\)/);
  assert.match(solo, /ESIAccount\.setPermanentUsername\(cleaned\)/);
  assert.match(account, /mp_users\/\' \+ user\.uid/);
  assert.match(account, /mp_usernames\/' \+ lower/);
  assert.match(account, /pageUsesCentralIdentity\(user\)/);
  assert.match(multiplayer, /mauth\.currentUser\.isAnonymous/);
  assert.match(html, /maxlength="20"/);
  assert.match(html, /same username will identify you in Single Player and Multiplayer/);
});
