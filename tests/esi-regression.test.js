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
test('redo and free practice omit History & Performance controls', () => {
  const sp = read('singleplay.js');
  assert.match(sp, /historySetup\.style\.display=m==='free'\?'none':''/);
  assert.match(sp, /if\(IS_REDO \|\| mode==='free'\)\{const historyButton=\$\('historyToggleResult'\);if\(historyButton\)historyButton\.remove\(\);\}/);
  assert.match(sp, /if\(!IS_REDO && mode!=='free'\)renderHistory\(\)/);
});
test('quiz results do not wait for leaderboard or cloud-history writes', () => {
  const sp = read('singleplay.js');
  assert.doesNotMatch(sp, /await updateGlobalLB\(perc,avgSec,totalOps\)/);
  assert.doesNotMatch(sp, /await window\.ESIAccount\.syncSinglePlayerData\(\)\.catch/);
  assert.match(sp, /completed quiz history\/performance cloud sync deferred/);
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
test('NGL replaces the suggestion entry points on all active pages', () => {
  const ngl = read('esi-ngl-redirect.js');
  assert.match(ngl, /https:\/\/ngl\.link\/simon14919/);
  for (const name of fs.readdirSync(process.cwd()).filter(x => x.toLowerCase().endsWith('.html') && !/\.backup[-.]/i.test(x))) {
    const html = read(name);
    if (/openSuggestionBtn|suggestionForm|suggestionModal/i.test(html)) assert.match(html, /esi-ngl-redirect\.js/);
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
  assert.ok(manifest.files.includes('esi-ngl-redirect.js'));
  assert.match(read('sw.js'), /'\/esi-ngl-redirect\.js'/);
});
