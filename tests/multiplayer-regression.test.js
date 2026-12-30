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


test('Quick Match does not run a duplicate AI audit while saving generated questions', () => {
  const core = read('multiplayer-core.js');
  const saveStart = core.indexOf('function qbSaveVerifiedQuestions(');
  const saveEnd = core.indexOf('\n    /* ===== GATE', saveStart);
  assert.ok(saveStart >= 0 && saveEnd > saveStart);
  const saveFn = core.slice(saveStart, saveEnd);
  assert.doesNotMatch(saveFn, /validateBatch/);

  const matchStart = core.indexOf('async function fetchQuestionsForMatchOnce(');
  const matchEnd = core.indexOf('\nasync function fetchQuestionsForMatch(', matchStart);
  assert.ok(matchStart >= 0 && matchEnd > matchStart);
  const flow = core.slice(matchStart, matchEnd);
  assert.match(flow, /const publicationAudit=await ESIQuestionGate\.validateBatch\(Q,/);
  assert.match(flow, /const replacementAudit=await ESIQuestionGate\.validateBatch\(replacements,/);
  assert.match(flow, /verifiedGeneratedBySubject/);
  assert.doesNotMatch(flow, /qbSaveQuestions\(/);
  assert.doesNotMatch(core, /mpValidateQuestionsWithTimeout|timeoutMs=60000/);
});

test('Temporary Multiplayer guests receive visit-only ELO without permanent history or leaderboard writes', () => {
  const core = read('multiplayer-core.js');
  const start = core.indexOf('async function applyMyResultToProfile(');
  const end = core.indexOf("    let ranked = m.settings.mode!=='free'", start);
  assert.ok(start >= 0 && end > start);
  const guestBranch = core.slice(start, end);
  assert.match(guestBranch, /const guestRanked=/);
  assert.match(guestBranch, /guestEloDelta=Math\.round\(32\*\(actual-expected\)\)/);
  assert.match(guestBranch, /ME\.elo=Math\.max\(0,previousGuestElo\+guestEloDelta\)/);
  assert.match(guestBranch, /Temporary ELO/);
  assert.match(guestBranch, /mdb\.ref\('mp_users\/'\+MY_UID\)\.update/);
  assert.match(guestBranch, /isTemporary:true/);
  assert.doesNotMatch(guestBranch, /mp_match_history|MP_LB_PREFIX|updateMPLeaderboard/);
});

test('Multiplayer uses a shared rolling pool for Quick Match, rooms, duels and tournaments', () => {
  const core = read('multiplayer-core.js');
  const html = read('quiz.html');
  assert.match(core, /MP_INITIAL_QUESTION_POOL=30/);
  assert.match(core, /MP_ROLLING_BATCHES=\[20,15,10,10,10\]/);
  assert.match(core, /async function ensureMatchQuestionQueue/);
  assert.match(core, /fetchQuestionsForMatch\(\{\.\.\.fresh\.settings,qcount:batchSize,forceFresh:true/);
  assert.match(core, /ensureMatchQuestionQueue\(matchId,m\)/);
  assert.match(core, /questionTargetCount/);
  assert.match(html, /id="qmCount"[^>]*max="200"/);
  assert.match(html, /id="crCount"[^>]*max="200"/);
  assert.match(html, /id="ctCount"[^>]*max="200"/);
});
test('Multiplayer waits for appended questions instead of ending at the temporary pool boundary', () => {
  const core = read('multiplayer-core.js');
  assert.match(core, /if\(loaded<target\)\{/);
  assert.match(core, /setTimeout\(\(\)=>attemptAdvanceQuestion\(matchId,fromQIdx,loaded\),900\)/);
});
test('Multiplayer question append rules are restricted to authenticated match participants', () => {
  const rules = JSON.parse(read('database.rules.json')).rules;
  assert.match(rules.mp_matches.$matchId.questions.$qIdx['.write'], /players/);
  assert.match(rules.mp_matches.$matchId.questionGeneration['.write'], /players/);
  assert.match(rules.mp_matches.$matchId.questionTargetCount['.write'], /!data\.exists/);
  assert.match(rules.mp_matches.$matchId.answerKey.$qIdx['.write'], /players/);
});
test('Single Player and Multiplayer export PDF from the same canvas used by their result image', () => {
  const sp = read('singleplay.js');
  const mp = read('multiplayer-core.js');
  assert.match(sp, /buildSoloResultCanvasV2\(\);if\(canvas\)await shareSoloCanvasV2\(canvas/);
  assert.match(mp, /buildMatchResultCanvas\(\).*shareOrDownloadCanvas\(cv/);
  assert.match(mp, /buildMatchResultCanvas\(\).*shareOrDownloadCanvasAsPDF\(cv/);
});

test('Single Player reference-style receipt shows subject, difficulty and mode without duplicated labels', () => {
  const sp = read('singleplay.js');
  assert.match(sp, /SOLO_SHARE_DIFF\[d\.diff\].*SOLO_SHARE_MODE\[d\.mode\]/);
  assert.doesNotMatch(sp, /SOLO_SHARE_MODE\[d\.mode\]\|\|d\.mode\|\|'Practice'\)\+' MODE'/);
});


test('round-robin tournament standings use match points and score difference, and preserve exact ties', () => {
  const core = read('multiplayer-core.js');
  assert.match(core, /function calculateRoundRobinStandings\(matches\)/);
  assert.match(core, /a\.points\+\+;b\.points\+\+/);
  assert.match(core, /row\.diff=row\.scored-row\.conceded/);
  assert.match(core, /sameRoundRobinStanding\(row,top\)/);
  assert.match(core, /tiedChampionUids:tiedLeaders\.length>1/);
  assert.match(core, /p1score,p2score/);
});
