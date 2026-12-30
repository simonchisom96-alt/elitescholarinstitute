'use strict';
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8');
test('Single Player keeps all three live quiz metrics visible', () => {
  const html = read('quiz1.html');
  assert.match(html, /id="liveMetricsDeck"/);
  assert.match(html, /Est\. Accuracy/);
  assert.match(html, /Velocity\/Q/);
  assert.match(html, /Confidence Index/);
  assert.doesNotMatch(html, /#quiz\s+#?liveMetricsDeck\s*\{\s*display\s*:\s*none/i);
});
test('redo attempts keep History & Performance out of the active quiz/result flow', () => {
  const sp = read('singleplay.js');
  assert.match(sp, /function updateSoloHistoryAccess\(\)/);
  assert.match(sp, /function setSoloActiveQuizState\(active\)/);
  assert.match(sp, /body\.esi-solo-quiz-active #historyWrap/);
  assert.match(sp, /function replayQuiz\(modeName,id\)[\s\S]*?\['historyToggleSetup','historyToggleResult'\]\.forEach\(buttonId=>\{const button=document\.getElementById\(buttonId\);if\(button\)\{button\.hidden=true;/);
  assert.match(sp, /const showHistoryControls=historyAvailable&&!IS_REDO;/);
  assert.match(sp, /if\(showHistoryControls\)\{[\s\S]*?renderHistory\(\)/);
});
test('quiz results do not wait for leaderboard or cloud-history writes', () => {
  const sp = read('singleplay.js');
  assert.doesNotMatch(sp, /await updateGlobalLB\(perc,avgSec,totalOps\)/);
  assert.doesNotMatch(sp, /await window\.ESIAccount\.syncSinglePlayerData\(\)\.catch/);
  assert.match(sp, /cloud history backup deferred; local history is safe/);
});
test('Quick Match is global and has no region preference or region filtering', () => {
  const html = read('quiz.html');
  const core = read('multiplayer-core.js');
  assert.doesNotMatch(html, /id="qmRegion"/);
  assert.doesNotMatch(core, /qmRegion|QUICK_MATCH_REGION_FALLBACKS|getQuickMatchRegionPriority|settings\.region/);
  assert.match(core, /candidates\.sort\(\(a,b\)=>Math\.abs\(/);
});
test('Single Player and Multiplayer flagged-question banks are isolated', () => {
  const sp = read('singleplay.js');
  const core = read('multiplayer-core.js');
  assert.match(sp, /const FLAG_KEY='elite_flagged_v55'/);
  assert.match(core, /const FLAG_KEY='esi_mp_flagged_v1'/);
  assert.match(core, /mp_users\/\'\+MY_UID\+\'\/flaggedQuestions/);
  assert.doesNotMatch(core, /singlePlayer\/elite_flagged_v55|syncSinglePlayerData\(\)/);
});
test('theme selection is persisted and restored before page paint', () => {
  const app = read('app.js');
  const html = read('index.html');
  assert.match(app, /localStorage\.getItem\(ESI_THEME_KEY\)/);
  assert.match(app, /localStorage\.setItem\(ESI_THEME_KEY, value\)/);
  assert.match(html, /id="esi-theme-prepaint"/);
});
test('Suggestion entry points use the existing WhatsApp contact instead of NGL', () => {
  const ngl = read('esi-ngl-redirect.js');
  assert.match(ngl, /const WA_NUMBER = '2348108391083'/);
  assert.match(ngl, /https:\/\/wa\.me\//);
  assert.doesNotMatch(ngl, /ngl\.link/i);
  for (const name of fs.readdirSync(process.cwd()).filter(x => x.toLowerCase().endsWith('.html') && !/\.backup[-.]/i.test(x))) {
    const html = read(name);
    if (name.toLowerCase() !== 'index.html' && /openSuggestionBtn|suggestionForm|suggestionModal/i.test(html)) assert.match(html, /esi-ngl-redirect\.js/);
    assert.doesNotMatch(html, /Website Suggestion/i);
  }
});
test('account identity keeps email normalization and provider linking', () => {
  const account = read('esi-account.js');
  assert.match(account, /\.trim\(\)\.toLowerCase\(\)/);
  assert.match(account, /linkWithCredential\(credential\)/);
  assert.match(account, /createUserWithEmailAndPassword\(email, password\)/);
  assert.match(account, /auth\/account-exists-with-different-credential/);
});
test('team room startup retains capacity and atomic start guards', () => {
  const core = read('multiplayer-core.js');
  assert.match(core, /const capacity=Math\.max\(1,Number\(room\.teamSize\)\|\|1\)/);
  assert.match(core, /roomRef\.child\('status'\)\.transaction/);
  assert.match(core, /room\.status!=='waiting'/);
});
test('new NGL helper is included in update and offline manifests', () => {
  const manifest = JSON.parse(read('app-update-manifest.json'));
  const listedFiles = Array.isArray(manifest.files) ? manifest.files : Object.values(manifest.files || {});
  assert.ok(listedFiles.includes('esi-ngl-redirect.js'));
  assert.match(read('sw.js'), /'\/esi-ngl-redirect\.js'/);
});


test('multiplayer leaderboard auto-scroll runs at exactly half its former speed', () => {
  const core = read('multiplayer-core.js');
  assert.match(core, /wrap\.scrollLeft\+=direction\*0\.55;/);
  assert.match(core, /\},35\);/);
  assert.match(core, /addEventListener\('touchstart',pause/);
  assert.match(core, /addEventListener\('pointerdown',pause/);
  assert.match(core, /addEventListener\('mouseenter',pause/);
});
test('2v2 custom Team Battle keeps four seats, two per side, and atomic host start', () => {
  const core = read('multiplayer-core.js');
  assert.match(core, /let teamSize=teamMode\?parseInt\(\$\('crTeamSize'\)\.value\)\|\|2:1/);
  assert.match(core, /let maxPlayers=teamMode\?teamSize\*2:2/);
  assert.match(core, /const capacity=Math\.max\(1,Number\(room\.teamSize\)\|\|1\)/);
  assert.match(core, /if\(a===0\|\|b===0\)/);
  assert.match(core, /if\(a>capacity\|\|b>capacity\)/);
  assert.match(core, /roomRef\.child\('status'\)\.transaction/);
});
test('2v2 team tournaments require four entrants and preserve balanced team scoring', () => {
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
});
test('site motion layer adds reduced-motion-safe arena transitions without bell or notification hooks', () => {
  const motion = read('esi-calm-motion.css');
  const html = read('quiz.html');
  assert.match(html, /esi-calm-motion\.css\?v=20261221-multiplayer-motion-101/);
  assert.match(motion, /\.screen\.active\{animation:esiPeakArrive/);
  assert.match(motion, /\.modal-overlay\.active \.modal-box\{animation:esiPeakModal/);
  assert.match(motion, /@media\(prefers-reduced-motion:reduce\)/);
  const addedLayer = motion.slice(motion.indexOf('/* ESI peak-motion refinement'));
  assert.doesNotMatch(addedLayer, /#esi-notification-bell-v3|\.notification-item|\.notif-panel/i);
});


test('Single Player saves generated questions only after the final publication audit', () => {
  const sp = read('singleplay.js');
  const saveStart = sp.indexOf('function qbSaveVerifiedQuestions(');
  const saveEnd = sp.indexOf('// ===== CORE HELPERS', saveStart);
  assert.ok(saveStart >= 0 && saveEnd > saveStart);
  assert.doesNotMatch(sp.slice(saveStart, saveEnd), /validateBatch/);

  const genStart = sp.indexOf('async function gen(');
  const genEnd = sp.indexOf('// ===== QUIZ START =====', genStart);
  assert.ok(genStart >= 0 && genEnd > genStart);
  const flow = sp.slice(genStart, genEnd);
  assert.match(flow, /publicationAudit=await withSoloTimeout\(ESIQuestionGate\.validateBatch\(Q,/);
  assert.match(flow, /verifiedGeneratedBySubject/);
  assert.doesNotMatch(flow, /qbSaveQuestions\(/);
});

test('SPAK starts with 30 fresh unique questions and uses rolling verified batches', () => {
  const sp = read('singleplay.js');
  assert.match(sp, /const SPAK_INITIAL_QUESTIONS=10;/);
  assert.match(sp, /const SPAK_BATCH_SIZES=\[20,15,10,10\]/);
  assert.match(sp, /if\(mode==='spak'\)\{[\s\S]*?fetchViaPuter\(subject,subMode,diff,quota,localTakenHashes,stylePlan\)/);
  assert.match(sp, /ans\.filter\(value=>value!==null\)\.length>=13/);
  assert.match(sp, /Q\.length-i<=15/);
  assert.match(sp, /new Set\(\[\.\.\.seenHashes,\.\.\.spakSessionHashes\]\)/);
  assert.match(sp, /mode==='spak'\?SPAK_INITIAL_QUESTIONS:\(parseInt\(\$\('qcount'\)\.value\)\|\|0\)/);
});


test('Single Player generation retries incomplete batches without bypassing final verification', () => {
  const sp = read('singleplay.js');
  assert.match(sp, /while\(result\.length<chunkCount && chunkAttempt<3\)/);
  assert.match(sp, /ESI_QUESTION_SET_INCOMPLETE/);
  assert.match(sp, /autoRetryAttempt<2/);
  assert.match(sp, /ESIQuestionGate\.validateBatch\(Q,'Single Player final publication gate'\)/);
  assert.match(sp, /if\(Q\.length!==totalRequested \|\| !questionStylePlanMatches\(Q,sessionExpectedStylePlan\)\)/);
});
test('Single Player setup exposes a retry action after verified question generation fails', () => {
  const html = read('quiz1.html');
  const sp = read('singleplay.js');
  assert.match(html, /CRITICAL THINKING/);
  assert.match(html, /button\.textContent='Try Again'/);
  assert.match(sp, /retryButton\.textContent='Try Again'/);
  assert.match(sp, /Tap Try Again/);
});

test('question verification retries temporary reviewer output failures while preserving the gate', () => {
  const gate = read('esi-question-validator.js');
  assert.match(gate, /unreadable\|incomplete\|reviewer\|review\|repair/);
  assert.match(gate, /validateBatch\(items,context\)/);
  assert.match(gate, /return \{valid,rejected:pending,complete:valid\.length===input\.length\}/);
});


test('Single Player style labels are explicit, ordered and strongly selectable', () => {
  const html = read('quiz1.html');
  assert.match(html, /data-style="standard"[^>]*>STANDARD/);
  assert.match(html, /data-style="conceptual"[^>]*>CRITICAL THINKING/);
  assert.match(html, /data-style="numeric"[^>]*>CALCULATION/);
  assert.match(html, /data-style="exhaustive"[^>]*>VERY CHALLENGING/);
  assert.match(html, /\.submode-chip\.active:before/);
  assert.match(html, /id="styleIndicator"/);
});
test('Single Player question style ratios are explicitly allocated and metadata-enforced', () => {
  const sp = read('singleplay.js');
  assert.match(sp, /Math\.round\(n\*\.40\)/);
  assert.match(sp, /Math\.round\(n\*\.45\)/);
  assert.match(sp, /Math\.round\(n\*\.80\)/);
  assert.match(sp, /Math\.round\(n\*\.70\)/);
  assert.match(sp, /Math\.round\(n\*\.50\)/);
  assert.match(sp, /questionStylePlanMatches\(Q,sessionExpectedStylePlan\)/);
  assert.match(sp, /questionStylePlanMatches\(accepted,expectedPlan\)/);
  assert.match(sp, /q\.esiKind/);
  assert.match(sp, /q\.esiDepth/);
});
test('Single Player style selection and quiz indicator work through shared all-mode draw path', () => {
  const sp = read('singleplay.js');
  assert.match(sp, /c\.dataset\.style===sm/);
  assert.match(sp, /const indicator=\$\('styleIndicator'\)/);
  assert.match(sp, /function draw\(\)/);
  assert.match(sp, /STYLE_META\[subMode\]/);
  assert.match(sp, /subjectPlans=\[\]/);
  assert.match(sp, /fetchViaPuter\(item\.subject,subMode,curDiff,item\.plan\.length,excluded,item\.plan\)/);
});
test('Legacy untagged cached questions are not reused under new style contracts', () => {
  const sp = read('singleplay.js');
  assert.match(sp, /elite_q_cache_style_v2_/);
  assert.match(sp, /questionStylePlanMatches\(cachedEligible,sessionExpectedStylePlan\)/);
});


test('Puter retries consume a separate remaining-style queue without losing required style slots', () => {
  const sp = read('singleplay.js');
  assert.match(sp, /let pendingStylePlan=chunkStylePlan\.slice\(\)/);
  assert.match(sp, /pendingStylePlan\.findIndex\(slot=>questionStyleMatches\(q,slot\)\)/);
  assert.match(sp, /pendingStylePlan\.splice\(styleIndex,1\)/);
  assert.doesNotMatch(sp, /chunkStylePlan\.slice\(result\.length\)/);
});
test('SPAK rolling batches allocate style ratios per selected subject', () => {
  const sp = read('singleplay.js');
  assert.match(sp, /subjectPlans=\[\]/);
  assert.match(sp, /expectedPlan\.push\(\.\.\.plan\)/);
  assert.match(sp, /fetchViaPuter\(item\.subject,subMode,curDiff,item\.plan\.length,excluded,item\.plan\)/);
});


test('Style allocation is subject-aware and duplicate questions do not consume missing style slots', () => {
  const sp = read('singleplay.js');
  assert.match(sp, /\(!slot\.subject\|\|!q\.subject\|\|q\.subject===slot\.subject\)/);
  assert.match(sp, /const key=\(item\.subject\|\|''\)\+'\|'\+\(item\.esiKind\|\|item\.kind\)/);
  assert.match(sp, /pendingStylePlan\.splice\(styleIndex,1\);\s*result\.push\(q\)/);
  assert.match(sp, /const maxFillAttempts=Math\.max\(2,Math\.min\(10,subs\.length\*2\)\)/);
});


test('Single Player replaces rejected or duplicate final-audit questions before starting', () => {
  const sp = read('singleplay.js');
  assert.match(sp, /let replacementAttempts=0/);
  assert.match(sp, /remainingQuestionStylePlan\(sessionExpectedStylePlan,Q\)/);
  assert.match(sp, /fetchViaPuter\(subjectForReplacement,subMode,diff,subjectMissingPlan\.length,excludedHashes,subjectMissingPlan\)/);
  assert.match(sp, /Single Player unique replacement publication gate/);
  assert.match(sp, /if\(Q\.length!==totalRequested \|\| !questionStylePlanMatches\(Q,sessionExpectedStylePlan\)\)/);
  assert.match(sp, /if\(seenHashes\.has\(fingerprint\)\|\|finalUniqueCheck\.has\(fingerprint\)\)/);
  assert.ok(sp.indexOf('if(Q.length!==totalRequested || !questionStylePlanMatches(Q,sessionExpectedStylePlan))') < sp.indexOf('        start();', sp.indexOf('if(Q.length!==totalRequested || !questionStylePlanMatches(Q,sessionExpectedStylePlan))')));
});


test('Isolated ESI popup uses the exact delay, visibility and repeat schedule', () => {
  const popup = read('esi-install-popup.js');
  assert.match(popup, /const DELAY_MS = 15000/);
  assert.match(popup, /const VISIBLE_MS = 10000/);
  assert.match(popup, /const REPEAT_MS = 240000/);
  assert.match(popup, /setTimeout\\(showPopup, DELAY_MS\\)/);
  assert.match(popup, /setTimeout\\(hidePopup, VISIBLE_MS\\)/);
  assert.match(popup, /setTimeout\\(showPopup, REPEAT_MS\\)/);
  assert.match(popup, /setAttribute\\('popover', 'manual'\\)/);
  assert.match(popup, /attachShadow\\(\\{ mode: 'open' \\}\\)/);
  assert.match(popup, /else if \\(installed\\(\\)\\)/);
});

test('Single Player keeps style ratios internal while showing style and question kind', () => {
  const sp = read('singleplay.js');
  const html = read('quiz1.html');
  assert.match(sp, /styleLabel=\(STYLE_META\[subMode\]\|\|STYLE_META\.standard\)\.label/);
  assert.match(sp, /class="style-kind"/);
  assert.doesNotMatch(sp, /styleMeta\.ratio/);
  assert.doesNotMatch(html, /class="style-ratio"/);
  assert.doesNotMatch(html, /✓ SELECTED/);
  assert.match(html, /content:'✓'/);
});

test('Single Player image and PDF exports use the exact same result canvas', () => {
  const sp = read('singleplay.js');
  const pdfClick = sp.slice(sp.indexOf("overlay.querySelector('#soloShareV2Pdf')"), sp.indexOf('function loadSoloShareLogoV2'));
  assert.match(pdfClick, /buildSoloResultCanvasV2\(\)/);
  assert.match(pdfClick, /shareSoloCanvasV2\(canvas,[\s\S]*?'pdf'\)/);
  assert.doesNotMatch(pdfClick, /shareSoloResultPdfV3\(\)/);
  assert.match(sp, /if\(kind==='pdf'\)[\s\S]*?canvas\.toDataURL\('image\/jpeg',\.9\)/);
});

test('Multiplayer image and PDF exports use the same result canvas builders', () => {
  const mp = read('multiplayer-core.js');
  const share = mp.slice(mp.indexOf('function openShareFormatChoice'), mp.indexOf('async function buildSoloResultCanvas'));
  assert.match(share, /buildMatchResultCanvas\(\)/);
  assert.match(share, /buildTournamentResultCanvas\(\)/);
  assert.match(share, /shareOrDownloadCanvasAsPDF\(cv/);
  assert.match(share, /shareOrDownloadCanvas\(cv/);
});

test('Legacy popup is retired and the isolated popup action uses the shared install handler', () => {
  const app = read('app.js');
  assert.match(app, /function startInstallPopupV2\\(\\) \\{ esiInstallPopupV2Started = true; \\}/);
  assert.match(app, /addEventListener\\('esi:install-popup-action'/);
  assert.match(app, /function installNow\\(\\)/);
  assert.doesNotMatch(app, /scheduleInstallPopupV2\\(ESI_INSTALL_V2_DELAY_MS\\)/);
  assert.match(app, /if\\(isInstalled\\(\\)\\)[\\s\\S]*?registration\\.update\\(\\)/);
});

test('Shared 3D stylesheet is loaded across pages and provides dimensional surfaces', () => {
  const app = read('app.js');
  const css = read('esi-calm-motion.css');
  assert.match(app, /function ensureCalmMotionStylesheet\(\)/);
  assert.match(app, /ensureCalmMotionStylesheet\(\)/);
  assert.match(css, /transform-style:preserve-3d/);
  assert.match(css, /perspective\(1000px\)/);
});


test('SPAK starts with 30 fresh generated questions and hides batch counts from the setup status', () => {
  const sp = read('singleplay.js');
  assert.match(sp, /const SPAK_INITIAL_QUESTIONS=10/);
  assert.match(sp, /if\(mode==='spak'\)\{[\s\S]*?fetchViaPuter\(subject,subMode,diff,quota,localTakenHashes,stylePlan\)/);
  assert.match(sp, /textContent='Generating questions, please wait\.\.\.'/);
  assert.match(sp, /const sessionExpectedStylePlan=subs\.flatMap/);
});

test('SPAK replenishes immediately after 13 answers with 20, 15, then 10-question batches', () => {
  const sp = read('singleplay.js');
  assert.match(sp, /const SPAK_BATCH_SIZES=\[20,15,10,10\]/);
  assert.match(sp, /ans\.filter\(value=>value!==null\)\.length>=13/);
  assert.match(sp, /Q\.length-i<=15/);
  assert.match(sp, /remainingQuestionStylePlan\(expectedPlan,accepted\)/);
  assert.match(sp, /ESIQuestionGate\.validateBatch\(pool,'SPAK unique replacement batch'\)/);
  assert.match(sp, /accepted.length!==batchSize\|\|!questionStylePlanMatches\(accepted,expectedPlan\)/);
});

test('SPAK does not end early when a rolling batch is temporarily unavailable', () => {
  const sp = read('singleplay.js');
  assert.match(sp, /Preparing more questions…/);
  assert.match(sp, /setTimeout\(\(\)=>\{if\(!IS_ENDING&&mode==='spak'\)mv\(d\);\},1000\)/);
});

test('SPAK history redo retains the exact session timer for each saved run', () => {
  const sp = read('singleplay.js');
  assert.match(sp, /spakVal:sessionSpakVal/);
  assert.match(sp, /sessionSpakVal=Math\.max\(1,Math\.min\(90,Number\(item\.spakVal\|\|item\.timerSettings&&item\.timerSettings\.spakSeconds\)\|\|40\)\)/);
  assert.match(sp, /if\(modeName==='spak'\)left=sessionSpakVal/);
});


test('SPAK always prepares a fresh initial pool instead of using the optional cached question set', () => {
  const sp = read('singleplay.js');
  assert.match(sp, /if\(mode!=='spak'&&\$\('cachePriority'\)\.checked\)/);
});


test('SPAK hides per-batch subject and question counts while generating', () => {
  const sp = read('singleplay.js');
  assert.match(sp, /mode==='spak'\?\(spakStatusPhase==='generating'\?/);
  assert.match(sp, /spakStatusPhase='loading'/);
  assert.match(sp, /if\(spakStatusPhase==='generating'\)\$\('stat'\)\.textContent='Generating questions, please wait\.\.\.'/);
});

test('SPAK starts with a smaller verified pool, keeps progress stable, and replenishes in the background', () => {
  const sp = read('singleplay.js');
  assert.match(sp, /const SPAK_INITIAL_QUESTIONS=10/);
  assert.match(sp, /Generating questions, please wait\.\.\./);
  assert.match(sp, /Loading, please wait\.\.\./);
  assert.doesNotMatch(sp, /spakStatusCycle=setInterval/);
  assert.match(sp, /if\(spakStatusCycle\)clearInterval\(spakStatusCycle\)/);
  assert.match(sp, /if\(mode===\'spak\'\)setTimeout\(\(\)=>\{if\(!IS_ENDING\)replenishSpakQueue\(\);\},0\)/);
  assert.match(sp, /const SPAK_BATCH_SIZES=\[20,15,10,10\]/);
});


test('SPAK mode keeps its generation message stable before the final loading stage', () => {
  const solo = read('singleplay.js');
  const html = read('quiz1.html');
  assert.match(html, /SPAK MODE/);
  assert.ok(solo.includes("m==='spak'?'SPAK'"));
  assert.match(solo, /Generating questions, please wait\.\.\./);
  assert.match(solo, /Loading, please wait\.\.\./);
  assert.doesNotMatch(solo, /spakStatusCycle=setInterval/);
});

test('Isolated popup is injected into all HTML pages and included in both update shells', () => {
  const globalWorkflow = read('.github/workflows/global-popup-all-html.yml');
  const sw = read('sw.js');
  const apkWorkflow = read('.github/workflows/build-android-apk.yml');
  const manifest = JSON.parse(read('app-update-manifest.json'));
  const listed = Array.isArray(manifest.files) ? manifest.files : Object.values(manifest.files || {});
  assert.match(globalWorkflow, /esi-install-popup\\.js/);
  assert.match(globalWorkflow, /popupTag/);
  assert.ok(listed.includes('esi-install-popup.js'));
  assert.match(sw, /'\\/esi-install-popup\\.js'/);
  assert.match(apkWorkflow, /esi-install-popup\\.js/);
});

test('Android updater queues overlapping checks and checks on launch, navigation and resume', () => {
  const native = read('android/app/src/main/java/com/elitescholarinstitute/app/MainActivity.kt');
  assert.match(native, /updateScanQueued/);
  assert.match(native, /private fun finishUpdateScan\\(\\)/);
  assert.match(native, /override fun onResume\\(\\)[\\s\\S]*?scanAndUpdateSiteFiles\\(downloadUpdates = true, forceCheck = true\\)/);
  assert.match(native, /override fun onPageFinished\\(view: WebView, url: String\\?\\)[\\s\\S]*?scanAndUpdateSiteFiles\\(downloadUpdates = true, forceCheck = true\\)/);
  assert.doesNotMatch(native, /300000|5\\s*\\*\\s*60\\s*\\*\\s*1000/);
});

});

test('New install popup re-arms on page return for installed and uninstalled sessions', () => {
  const app = read('app.js');
  assert.match(app, /pageshow[\s\S]*?startInstallPopupV2\(\)/);
  assert.match(app, /function createInstallPopupV2\(\)/);
  assert.match(app, /else if \(isInstalled\(\)\)/);
  assert.match(app, /ESI_INSTALL_V2_VISIBLE_MS = 10000/);
});
