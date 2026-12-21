'use strict';
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8');

test('leaderboard auto-scroll is exactly half speed and remains user-pausable', () => {
  const core = read('multiplayer-core.js');
  assert.match(core, /wrap\.scrollLeft\+=direction\*0\.55;/);
  assert.match(core, /\},35\);/);
  assert.match(core, /addEventListener\('touchstart',pause/);
  assert.match(core, /addEventListener\('pointerdown',pause/);
  assert.match(core, /addEventListener\('mouseenter',pause/);
});

test('2v2 custom Team Battle allocates four players and enforces two players per team', () => {
  const core = read('multiplayer-core.js');
  assert.match(core, /let teamSize=teamMode\?parseInt\(\$\('crTeamSize'\)\.value\)\|\|2:1/);
  assert.match(core, /let maxPlayers=teamMode\?teamSize\*2:2/);
  assert.match(core, /const capacity=Math\.max\(1,Number\(room\.teamSize\)\|\|1\)/);
  assert.match(core, /if\(a===0\|\|b===0\)/);
  assert.match(core, /if\(a>capacity\|\|b>capacity\)/);
  assert.match(core, /roomRef\.child\('status'\)\.transaction/);
});

test('2v2 team tournaments require four entrants, balance sides, and use team scoring', () => {
  const core = read('multiplayer-core.js');
  assert.match(core, /const maxPlayers=teamMode\?teamSize\*2/);
  assert.match(core, /const requiredPlayers=fresh\.teamMode\?Math\.max\(2,Number\(fresh\.teamSize\|\|3\)\*2\):2/);
  assert.match(core, /const requiredPlayers=Math\.max\(2,Number\(t\.teamSize\|\|3\)\*2\)/);
  assert.match(core, /const capacity=Math\.max\(1,Number\(current\.teamSize\)\|\|3\)/);
  assert.match(core, /players\.filter\(p=>p\.team==='A'\)/);
  assert.match(core, /players\.filter\(p=>p\.team==='B'\)/);
  assert.match(core, /let a=players\.filter\(p=>p\.team==='A'\)\.reduce/);
  assert.match(core, /let b=players\.filter\(p=>p\.team==='B'\)\.reduce/);
  assert.match(core, /async function checkTeamTournamentEnd/);
  assert.match(core, /if\(t\.status==='active' && t\.teamMode && t\.teamMatchId\) checkTeamTournamentEnd\(tid, t\)/);
});

test('team waiting room requires all players ready and host-controlled start', () => {
  const core = read('multiplayer-core.js');
  const html = read('quiz.html');
  assert.match(core, /if\(!uids\.every\(u=>ready\[u\]\)\)/);
  assert.match(core, /async function hostStartTeamWaitingMatch/);
  assert.match(core, /value==='waiting'\?'generating':undefined/);
  assert.match(html, /onclick="hostStartTeamWaitingMatch\(currentMatchId, lastMatchSnapshot\)"/);
});

test('multiplayer animation layer is reduced-motion-safe and does not target notification controls', () => {
  const motion = read('esi-calm-motion.css');
  const html = read('quiz.html');
  assert.match(html, /esi-calm-motion\.css\?v=20261221-multiplayer-motion-101/);
  assert.match(motion, /\.screen\.active\{animation:esiPeakArrive/);
  assert.match(motion, /\.modal-overlay\.active \.modal-box\{animation:esiPeakModal/);
  assert.match(motion, /@media\(prefers-reduced-motion:reduce\)/);
  const addedLayer = motion.slice(motion.indexOf('/* ESI peak-motion refinement'));
  assert.doesNotMatch(addedLayer, /#esi-notification-bell-v3|\.notification-item|\.notif-panel/i);
});
