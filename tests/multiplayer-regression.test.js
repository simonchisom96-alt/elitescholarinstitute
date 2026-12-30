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
  assert.match(core, /if\(t\.teamMode&&t\.teamMatchId\)await checkTeamTournamentEnd\(tid,t\)/);
});

test('team waiting room requires all players ready; regular rooms stay host-controlled and tournament matches auto-start', () => {
  const core = read('multiplayer-core.js');
  const html = read('quiz.html');
  assert.match(core, /if\(!uids\.every\(u=>ready\[u\]\)\)/);
  assert.match(core, /async function hostStartTeamWaitingMatch/);
  assert.match(core, /m\.hostUid===MY_UID\|\|!!\(m\.tournamentId&&m\.players&&m\.players\[MY_UID\]\)/);
  assert.match(core, /tournamentMatch&&allReady&&!isSpectating\)hostStartTeamWaitingMatch/);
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
  assert.match(core, /tiedChampionUids:completedMatches\.length&&tiedLeaders\.length>1/);
  assert.match(core, /p1score:Math\.max\(0,Number\(scores\[match\.p1uid\]\)\|\|0\)/);
  assert.match(core, /p2score:Math\.max\(0,Number\(scores\[match\.p2uid\]\)\|\|0\)/);
});


test('Multiplayer mode settings use session SPAK, per-question SPEED, timed CBT and untimed READ', () => {
  const core = read('multiplayer-core.js');
  const html = read('quiz.html');
  assert.match(core, /perQ:mode==='speed'\?timeValue:null/);
  assert.match(core, /totalSeconds:mode==='spak'\?timeValue:null/);
  assert.match(core, /totalMinutes:mode==='cbt'\?timeValue:null/);
  assert.match(core, /totalSeconds:crMode==='spak'\?timeValue:null/);
  assert.match(core, /totalSeconds:ctMode==='spak'\?timeValue:null/);
  assert.match(core, /Number\(s\.totalSeconds\)\|\|Number\(s\.totalMinutes\)\|\|40/);
  assert.match(core, /label:'Session Seconds'/);
  assert.match(core, /cbt:\{label:'Exam Minutes',min:1,max:120,value:15\}/);
  assert.match(core, /const mpModeTimeValues=Object\.create\(null\)/);
  assert.match(core, /time\.dataset\.mpMode=mode/);
  assert.equal((core.match(/!Number\.isInteger\(timeValue\)/g)||[]).length,4);
  assert.ok(core.includes("(['spak','speed'].includes(mode)&&!suddenDeathClock)?'00:'"));
  assert.match(core, /✓ Selected:/);
  assert.match(core, /perQ:crMode==='speed'\?timeValue:null/);
  assert.match(core, /perQ:mode==='speed'\?timeValue:null/);
  assert.match(core, /const perQuestion=mode==='speed'\|\|suddenDeathClock/);
  assert.match(core, /const sessionTimer=!suddenDeathClock&&\(mode==='spak'\|\|mode==='cbt'\)/);
  assert.match(core, /String\(settings&&settings\.mode\|\|'\'\)==='spak'\?1000:200/);
  assert.match(html, /Session Seconds/);
  assert.match(html, /id="qmModeSelected"/);
  assert.match(html, /id="chModeSelected"/);
  assert.match(html, /id="crModeSelected"/);
  assert.match(html, /id="ctModeSelected"/);
  assert.match(html, /\.mode-card\.on::after/);
  assert.match(html, /Timed session • as many questions as possible/);
  assert.match(html, /onchange="setQMMode\(this\.value\)"/);
  assert.match(html, /onchange="setCHMode\(this\.value\)"/);
});

test('Round-robin scheduling gives each player one fixture per round and distributes odd-field byes evenly', () => {
  const core = read('multiplayer-core.js');
  const start = core.indexOf('function buildRoundRobinSchedule(');
  const end = core.indexOf('\nasync function startTournament(', start);
  assert.ok(start >= 0 && end > start);
  const build = new Function(core.slice(start, end) + '; return buildRoundRobinSchedule;')();
  const five = Array.from({length:5}, (_,i)=>({uid:'p'+i,name:'P'+i}));
  const rounds = build(five);
  assert.equal(rounds.length,5);
  const byes = Object.fromEntries(five.map(p=>[p.uid,0]));
  for (const round of rounds) {
    const seen = new Set();
    for (const fixture of round) {
      const ids=[fixture.p1uid,fixture.p2uid].filter(Boolean);
      for (const uid of ids) {
        assert.equal(seen.has(uid),false,'player scheduled more than once in a round');
        seen.add(uid);
      }
      if(ids.length===1)byes[ids[0]]++;
    }
    assert.equal(seen.size,5);
  }
  assert.deepEqual(Object.values(byes),[1,1,1,1,1]);
  const six = build(Array.from({length:6},(_,i)=>({uid:'e'+i,name:'E'+i})));
  assert.equal(six.length,5);
  for(const round of six){
    const ids=round.flatMap(f=>[f.p1uid,f.p2uid].filter(Boolean));
    assert.equal(new Set(ids).size,6);
  }
});

test('Round-robin standings ignore partial scores from disqualified matches', () => {
  const core=read('multiplayer-core.js');
  const start=core.indexOf('function calculateRoundRobinStandings(');
  const end=core.indexOf('\nfunction sameRoundRobinStanding(',start);
  assert.ok(start>=0&&end>start);
  const calculate=new Function(core.slice(start,end)+'; return calculateRoundRobinStandings;')();
  const rows=calculate([
    {p1uid:'a',p1name:'A',p2uid:'b',p2name:'B',status:'disqualified',p1score:900,p2score:50},
    {p1uid:'a',p1name:'A',p2uid:'c',p2name:'C',status:'done',winnerUid:'a',p1score:500,p2score:200}
  ]);
  const a=rows.find(row=>row.uid==='a'),b=rows.find(row=>row.uid==='b');
  assert.equal(a.points,3);
  assert.equal(a.scored,500);
  assert.equal(a.conceded,200);
  assert.equal(b.points,0);
  assert.equal(b.scored,0);
});

test('Round-robin progression creates only the next round and uses stable fixture IDs', () => {
  const core=read('multiplayer-core.js');
  assert.match(core,/rrSchedule=buildRoundRobinSchedule\(players\)/);
  assert.match(core,/rrRoundIndex:0,rrMatches:\[\]/);
  assert.match(core,/rrMatches:matches\.concat\(nextMatches\),rrRoundIndex:nextIndex/);
  assert.match(core,/matchId:pair\.p1uid&&pair\.p2uid\?mdb\.ref\('mp_matches'\)\.push\(\)\.key:null/);
  assert.match(core,/const matchId=stableIds&&stableIds\.matchId\|\|mdb\.ref\('mp_matches'\)\.push\(\)\.key/);
});

test('Active tournaments progress in the background and team events finalize atomically', () => {
  const core=read('multiplayer-core.js');
  const start=core.indexOf('async function scanTournamentLifecycle()');
  const end=core.indexOf('\nfunction startTournamentLifecycleMonitor()',start);
  const scan=core.slice(start,end);
  assert.match(scan,/t\.status==='active'/);
  assert.match(scan,/advanceTournamentIfNeeded\(tid,t\)/);
  assert.match(scan,/checkTeamTournamentEnd\(tid,t\)/);
  assert.match(core,/match\.state==='active'&&Number\(match\.matchStartedAt\)/);
  assert.match(core,/transaction\(current=>\{\s*if\(!current\|\|current\.status!=='active'\)return/);
});

test('Team tournament generation is host-independent and all teammates share the same match question set', () => {
  const core=read('multiplayer-core.js');
  assert.match(core,/tournamentId:tournamentId\|\|null/);
  assert.match(core,/const mayStart=m\.hostUid===MY_UID\|\|!!\(m\.tournamentId&&m\.players&&m\.players\[MY_UID\]\)/);
  assert.match(core,/tournamentMatch&&allReady&&!isSpectating\)hostStartTeamWaitingMatch/);
  assert.match(core,/const claim=await stateRef\.transaction\(value=>value==='waiting'\?'generating':undefined/);
  assert.match(core,/questions:questionsPublic, answerKey/);
});

test('Team timer extensions are shared and bonus awards are deduplicated for every teammate', () => {
  const core=read('multiplayer-core.js');
  assert.match(core,/questionGeneration\/teamTimeBonus/);
  assert.match(core,/remainMs\+=3000/);
  assert.match(core,/applyMatchScoreDeltaOnce\(matchId,uid,'teamBonus:'\+qIdx,150\)/);
  assert.match(core,/teamBonus:'\+qIdx/);
});

test('Tournament draws never get awarded to player one by default', () => {
  const core=read('multiplayer-core.js');
  assert.doesNotMatch(core,/winnerUid=m\.p1uid/);
  assert.match(core,/const matchStatus=winnerUid\?'done':'draw'/);
  assert.match(core,/mayBreakTie=!m\.teamMode&&\(!!m\.tournamentId\|\|mode==='speed'\|\|mode==='cbt'\)/);
  assert.match(core,/suddenDeathActive`\]=true/);
});

test('Single-elimination next-round plans survive interrupted match creation', () => {
  const core=read('multiplayer-core.js');
  assert.match(core,/pendingBracketRound/);
  assert.match(core,/pendingBracketRoundIndex:lastIdx\+1/);
  assert.match(core,/bracket:\[\.\.\.freshBracket,nextRound\],pendingBracketRound:null/);
});

test('Answer scores are recorded once in shared match data and reconciled before results', () => {
  const core=read('multiplayer-core.js');
  assert.match(core,/questionGeneration\/scoreLedger\/\$\{uid\}/);
  assert.match(core,/Object\.prototype\.hasOwnProperty\.call\(entries,entryKey\)/);
  assert.match(core,/async function syncMatchScoreMirror/);
  assert.match(core,/async function applyMatchScoreDeltaOnce/);
  assert.match(core,/await syncMatchScoreMirror\(matchId,uid,ledger\.total\)/);
  assert.doesNotMatch(core,/matchLocalState\.scoredQ\[qIdx\]/);
  assert.match(core,/score ledger reconciliation before result/);
});

test('Power-ups are one-use per match and double/steal effects are scoped to the selected question', () => {
  const core=read('multiplayer-core.js');
  assert.match(core,/const powerRef=mdb\.ref/);
  assert.match(core,/question\[type\]=true;armed\[qIdx\]=question/);
  assert.match(core,/const armed=\(powerups\.armed&&powerups\.armed\[qIdx\]\)\|\|\{\}/);
  assert.match(core,/powerups\.stealTarget\|\|null/);
  assert.match(core,/Every opponent is protected by a shield/);
  assert.match(core,/if\(!shielded\)\{/);
});

test('Question clocks survive refresh and never grant a fresh full timer to an already-started question', () => {
  const core=read('multiplayer-core.js');
  assert.match(core,/qStartedAtForQ:0/);
  assert.match(core,/const clockReady=Number\(m\.qStartedAtForQ\)===Number\(qIdx\)/);
  assert.match(core,/qStartedAtForQ:nextQ/);
  assert.match(core,/qStartedAtForQ.*newIdx/);
  assert.match(core,/questionClockReady=Number\(m\.qStartedAtForQ\)===Number\(qIdx\)/);
});

test('Bot answers cannot arrive late and alter a question after the match has advanced', () => {
  const core=read('multiplayer-core.js');
  assert.match(core,/Number\(liveMatch\.currentQ\)!==Number\(qIdx\)/);
  assert.doesNotMatch(core,/mp_matches\/\$\{matchId\}\/scores\/\$\{botUid\}/);
});

test('Team power-ups apply to opponents consistently and shields block the full steal effect', () => {
  const core=read('multiplayer-core.js');
  assert.match(core,/filter\(\(\[uid,player\]\)=>uid!==MY_UID&&player\.team!==myTeam\)/);
  assert.match(core,/points\+=150;\s*await applyMatchScoreDeltaOnce/);
  assert.match(core,/const shielded=!!\(m\.shields&&m\.shields\[targetUid\]&&m\.shields\[targetUid\]\[qIdx\]\)/);
});
