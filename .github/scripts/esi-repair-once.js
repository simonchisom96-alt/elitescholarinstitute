'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const root = process.cwd();
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const write = (file, content) => fs.writeFileSync(path.join(root, file), content, 'utf8');
function mustReplace(content, pattern, replacement, label) {
  const matches = content.match(pattern);
  if (!matches || matches.length !== 1) {
    throw new Error(label + ': expected exactly one match, found ' + (matches ? matches.length : 0));
  }
  return content.replace(pattern, replacement);
}
function mustReplaceText(content, oldText, newText, label) {
  const count = content.split(oldText).length - 1;
  if (count !== 1) throw new Error(label + ': expected exactly one match, found ' + count);
  return content.replace(oldText, newText);
}
function saveIfChanged(file, original, updated) {
  if (original !== updated) write(file, updated);
}

const BUILD = '36.2454';
const ASSET_VERSION = '20261220-esi-restoration-1';
const NGL_URL = 'https://ngl.link/simon14919';
const changedHtml = [];

/* 1. Persist the global appearance choice and restore it before page paint. */
{
  let app = read('app.js');
  app = mustReplaceText(app, "const BUILD = '36.2453';", "const BUILD = '" + BUILD + "';", 'app build');
  app = mustReplaceText(
    app,
    "function getESITheme(){ return document.documentElement.getAttribute('data-theme')==='light'?'light':'dark'; }",
    "function getESITheme(){\n    try {\n      const saved = localStorage.getItem(ESI_THEME_KEY);\n      if (saved === 'light' || saved === 'dark') return saved;\n    } catch (_) {}\n    return document.documentElement.getAttribute('data-theme')==='light'?'light':'dark';\n  }",
    'theme getter'
  );
  app = mustReplaceText(
    app,
    "// Intentionally do not persist the selected theme: dark is the default on every reload.",
    "try { localStorage.setItem(ESI_THEME_KEY, value); } catch (_) {}",
    'theme persistence'
  );
  saveIfChanged('app.js', read('app.js'), app);
}

/* 2. Restore the three live telemetry metrics that CSS had hidden. */
{
  let html = read('quiz1.html');
  html = mustReplaceText(html, '#quiz #liveMetricsDeck{display:none!important}\n', '', 'live metrics visibility');
  html = html.replace(/(src=["']\.\/singleplay\.js)\?v=[^"']+(["'])/i, '$1?v=' + ASSET_VERSION + '$2');
  if (!html.includes('id="liveMetricsDeck"') ||
      !html.includes('Est. Accuracy') ||
      !html.includes('Velocity/Q') ||
      !html.includes('Confidence Index')) {
    throw new Error('Single Player live telemetry markup is incomplete.');
  }
  saveIfChanged('quiz1.html', read('quiz1.html'), html);
}

/* 3. Remove the region picker and restore the original global Quick Match flow. */
{
  let html = read('quiz.html');
  html = mustReplace(
    html,
    /<div class="row" style="margin-top:8px">\s*<div style="width:100%">\s*<label for="qmRegion">Match region<\/label>\s*<select id="qmRegion">[\s\S]*?<\/select>\s*<small class="muted"[^>]*>We search your chosen region first, then expand to nearby regions if needed\.<\/small>\s*<\/div>\s*<\/div>\s*/,
    '',
    'Quick Match region UI'
  );
  html = html.replace(/(src=["']multiplayer\.js)\?v=[^"']+(["'])/i, '$1?v=' + ASSET_VERSION + '$2');
  saveIfChanged('quiz.html', read('quiz.html'), html);

  let core = read('multiplayer-core.js');
  core = mustReplace(
    core,
    /const QUICK_MATCH_REGION_FALLBACKS=\{[\s\S]*?\n\};\nfunction getQuickMatchRegionFallbacks\(region\)\{[\s\S]*?\n\}\nfunction getQuickMatchRegionPriority\(selectedRegion,candidateRegion\)\{[\s\S]*?\n\}\n/,
    '',
    'Quick Match region helper removal'
  );
  core = mustReplaceText(
    core,
    "        region:$('qmRegion')?$('qmRegion').value:'Nigeria',\n",
    '',
    'Quick Match region setting'
  );
  core = mustReplaceText(
    core,
    "$('qmSearchStatus').innerHTML='🔎 Searching in '+settings.region+' first; nearby regions will be considered if needed… <button class=\"btn-g btn-sm\" style=\"margin-top:8px\" onclick=\"cancelQuickMatchSearch()\">Cancel</button>';",
    "$('qmSearchStatus').innerHTML='🔎 Searching for an opponent… <button class=\"btn-g btn-sm\" style=\"margin-top:8px\" onclick=\"cancelQuickMatchSearch()\">Cancel</button>';",
    'Quick Match search status'
  );
  core = mustReplaceText(
    core,
    "            if(String(ticket.settings.region||'Global')!==String(settings.region||'Nigeria'))return false;\n",
    '',
    'Quick Match exact region filter'
  );
  core = mustReplaceText(
    core,
    "                    Array.isArray(ticket.answeredQuestionIds) && ticket.settings.mode===settings.mode &&\n                    getQuickMatchRegionPriority(settings.region,ticket.settings.region)!==Number.MAX_SAFE_INTEGER;",
    "                    Array.isArray(ticket.answeredQuestionIds) && ticket.settings.mode===settings.mode;",
    'Quick Match fallback region filter'
  );
  core = mustReplace(
    core,
    /candidates\.sort\(\(a,b\)=>\{\s*const regionDelta=getQuickMatchRegionPriority\(settings\.region,all\[a\]\.settings&&all\[a\]\.settings\.region\)-\s*getQuickMatchRegionPriority\(settings\.region,all\[b\]\.settings&&all\[b\]\.settings\.region\);\s*if\(regionDelta\)return regionDelta;\s*return Math\.abs\(\(all\[a\]\.elo\|\|1000\)-\(ME\.elo\|\|1000\)\)-Math\.abs\(\(all\[b\]\.elo\|\|1000\)-\(ME\.elo\|\|1000\)\);\s*\}\);/,
    "candidates.sort((a,b)=>Math.abs((all[a].elo||1000)-(ME.elo||1000))-Math.abs((all[b].elo||1000)-(ME.elo||1000)));",
    'Quick Match candidate ordering'
  );
  if (/qmRegion|QUICK_MATCH_REGION_FALLBACKS|getQuickMatchRegionPriority|settings\.region/.test(core)) {
    throw new Error('Quick Match still contains region-specific logic.');
  }
  saveIfChanged('multiplayer-core.js', read('multiplayer-core.js'), core);
}

/* 4. Separate Multiplayer flags from the Single Player flag bank. */
{
  let core = read('multiplayer-core.js');
  const startMarker = "const FLAG_KEY='elite_flagged_v55';";
  const endMarker = 'function isMatchQFlagged(q){';
  const start = core.indexOf(startMarker);
  const end = core.indexOf(endMarker, start);
  if (start < 0 || end < 0 || end <= start) throw new Error('Could not locate Multiplayer flag-bank block.');
  const newBlock = [
    "/* Multiplayer flags have their own local key and mp_users cloud path.",
    "   They never enter Single Player's elite_flagged_v55 storage or backup. */",
    "const FLAG_KEY='esi_mp_flagged_v1';",
    "const getFlagged=()=>{try{let v=localStorage.getItem(FLAG_KEY);if(!v)return[];let p=JSON.parse(v);return Array.isArray(p)?p:[]}catch(e){localStorage.removeItem(FLAG_KEY);return[]}};",
    "const saveFlagged=a=>{try{localStorage.setItem(FLAG_KEY,JSON.stringify(a))}catch(e){}};",
    "async function syncMultiplayerFlagBank(){",
    "    if(!MY_UID)return false;",
    "    try{",
    "        const updates={};",
    "        getFlagged().forEach(record=>{",
    "            if(record&&record.q)updates[hashQ(record.q)]={...record,flaggedAt:firebase.database.ServerValue.TIMESTAMP};",
    "        });",
    "        if(Object.keys(updates).length)await mdb.ref('mp_users/'+MY_UID+'/flaggedQuestions').update(updates);",
    "        return true;",
    "    }catch(error){",
    "        console.warn('[Multiplayer] flagged-question cloud backup deferred:',error);",
    "        return false;",
    "    }",
    "}"
  ].join('\n') + '\n';
  core = core.slice(0, start) + newBlock + core.slice(end);
  core = core.replace(/syncSharedFlagBank/g, 'syncMultiplayerFlagBank');
  core = mustReplaceText(
    core,
    "    // The shared local/account bank remains usable even if the Multiplayer\n    // profile read is temporarily denied, offline, or not initialized yet.",
    "    // The Multiplayer-only local bank remains usable if the cloud read is unavailable.",
    'Multiplayer flagged review comment'
  );
  core = mustReplaceText(
    core,
    "            console.warn('[Multiplayer] flagged-question cloud read failed; falling back to the shared account bank',error);",
    "            console.warn('[Multiplayer] flagged-question cloud read failed; falling back to the Multiplayer-only local bank',error);",
    'Multiplayer flagged fallback comment'
  );
  core = mustReplaceText(
    core,
    "    // Merge locally restored Single Player + Multiplayer flags by question text.",
    "    // Merge only Multiplayer cloud and Multiplayer-local flags by question text.",
    'Multiplayer flagged merge comment'
  );
  core = mustReplaceText(
    core,
    "            mdb.ref('esi_account_data/'+MY_UID+'/singlePlayer/elite_flagged_v55').remove()\n",
    '',
    'prevent Multiplayer clear from deleting Single Player flags'
  );
  core = mustReplaceText(
    core,
    "        if(window.ESIAccount && typeof window.ESIAccount.syncSinglePlayerData==='function'){\n            await window.ESIAccount.syncSinglePlayerData();\n        }\n",
    '',
    'prevent Multiplayer clear from syncing Single Player flags'
  );
  core = mustReplaceText(
    core,
    "            if(window.ESIAccount && typeof window.ESIAccount.syncSinglePlayerData==='function'){\n                await window.ESIAccount.syncSinglePlayerData().catch(syncError=>\n                    console.warn('[Multiplayer] account sync deferred',syncError)\n                );\n            }\n",
    '',
    'prevent Multiplayer flag restore from syncing Single Player flags'
  );
  if (core.includes("const FLAG_KEY='elite_flagged_v55'") ||
      core.includes("singlePlayer/elite_flagged_v55") ||
      core.includes('syncSinglePlayerData()')) {
    throw new Error('Multiplayer still references the Single Player flag bank.');
  }
  saveIfChanged('multiplayer-core.js', read('multiplayer-core.js'), core);
}

/* 5. Make quiz completion immediate and keep history controls out of redo/free practice. */
{
  let sp = read('singleplay.js');
  sp = mustReplaceText(
    sp,
    "function setMode(m){\n    mode=m;",
    "function setMode(m){\n    mode=m;\n    const historySetup=$('historyToggleSetup');\n    if(historySetup)historySetup.style.display=m==='free'?'none':'';",
    'hide setup history control in free practice'
  );
  sp = mustReplaceText(
    sp,
    "async function gen(autoRetryAttempt=0){",
    "async function gen(autoRetryAttempt=0){\n    IS_REDO=false;IS_ENDING=false;",
    'reset redo state for a normal quiz'
  );
  sp = mustReplaceText(
    sp,
    "    if(mode!=='free'){\n        await updateGlobalLB(perc,avgSec,totalOps);\n    }",
    "    if(mode!=='free' && !IS_REDO){\n        updateGlobalLB(perc,avgSec,totalOps).catch(error=>\n            console.warn('[Single Player] leaderboard update deferred:',error)\n        );\n    }",
    'non-blocking leaderboard update'
  );
  sp = mustReplaceText(
    sp,
    "        if(window.ESIAccount && typeof window.ESIAccount.syncSinglePlayerData==='function'){\n            await window.ESIAccount.syncSinglePlayerData().catch(error=>\n                console.warn('[Single Player] completed quiz history/performance cloud sync deferred:',error)\n            );\n        }",
    "        if(window.ESIAccount && typeof window.ESIAccount.syncSinglePlayerData==='function'){\n            try{\n                const syncPromise=window.ESIAccount.syncSinglePlayerData();\n                if(syncPromise&&typeof syncPromise.catch==='function')syncPromise.catch(error=>\n                    console.warn('[Single Player] completed quiz history/performance cloud sync deferred:',error)\n                );\n            }catch(error){\n                console.warn('[Single Player] completed quiz history/performance cloud sync deferred:',error);\n            }\n        }",
    'non-blocking account history sync'
  );
  sp = mustReplaceText(
    sp,
    "    renderHistory();renderFlag();window.scrollTo({top:0,behavior:'smooth'});",
    "    if(!IS_REDO && mode!=='free')renderHistory();\n    if(IS_REDO || mode==='free'){const historyButton=$('historyToggleResult');if(historyButton)historyButton.remove();}\n    renderFlag();window.scrollTo({top:0,behavior:'smooth'});",
    'hide result history control in redo/free practice'
  );
  if (/await updateGlobalLB\(perc,avgSec,totalOps\)/.test(sp) ||
      /await window\.ESIAccount\.syncSinglePlayerData\(\)\.catch/.test(sp)) {
    throw new Error('Quiz completion still waits for remote operations.');
  }
  saveIfChanged('singleplay.js', read('singleplay.js'), sp);
}

/* 6. Restore versioned loaders and install the NGL replacement on every live suggestion page. */
{
  let loader = read('multiplayer.js');
  loader = mustReplaceText(
    loader,
    "core.src = './multiplayer-core.js?v=20261212-prediction-pool-5';",
    "core.src = './multiplayer-core.js?v=" + ASSET_VERSION + "';",
    'Multiplayer core cache key'
  );
  saveIfChanged('multiplayer.js', read('multiplayer.js'), loader);

  const nglSource = [
    "/* ESI suggestion entry points now open the official NGL question page. */",
    "(() => {",
    "  'use strict';",
    "  const NGL_URL = '" + NGL_URL + "';",
    "  function signature(el) {",
    "    return [el.textContent || '', el.id || '', typeof el.className === 'string' ? el.className : '',",
    "      el.getAttribute('onclick') || '', el.getAttribute('href') || ''].join(' ');",
    "  }",
    "  function isNglTrigger(el) {",
    "    return /openSuggestionBtn|suggest-btn|website\\s*suggestion|make\\s+suggestions|suggestion\\s+box|ask\\s+anonymously/i.test(signature(el));",
    "  }",
    "  function openNgl() {",
    "    const popup = window.open(NGL_URL, '_blank');",
    "    if (popup) { try { popup.opener = null; } catch (_) {} }",
    "    else window.location.assign(NGL_URL);",
    "  }",
    "  document.addEventListener('click', event => {",
    "    const target = event.target;",
    "    const el = target && target.closest ? target.closest('button,a,[role=\"button\"]') : null;",
    "    if (!el || !isNglTrigger(el)) return;",
    "    event.preventDefault();",
    "    event.stopPropagation();",
    "    if (event.stopImmediatePropagation) event.stopImmediatePropagation();",
    "    openNgl();",
    "  }, true);",
    "  document.addEventListener('submit', event => {",
    "    const form = event.target;",
    "    if (!form || form.tagName !== 'FORM') return;",
    "    const sig = [form.id || '', typeof form.className === 'string' ? form.className : '', form.textContent || ''].join(' ');",
    "    if (!/suggestion/i.test(sig)) return;",
    "    event.preventDefault();",
    "    event.stopPropagation();",
    "    if (event.stopImmediatePropagation) event.stopImmediatePropagation();",
    "    openNgl();",
    "  }, true);",
    "  function updateLabels() {",
    "    document.querySelectorAll('#openSuggestionBtn,.suggest-btn,button,a').forEach(el => {",
    "      if (!isNglTrigger(el)) return;",
    "      if (el.tagName === 'A') { el.href = NGL_URL; el.target = '_blank'; el.rel = 'noopener noreferrer'; }",
    "      if (el.tagName === 'BUTTON') el.type = 'button';",
    "      el.textContent = 'Ask Anonymously';",
    "      el.setAttribute('aria-label', 'Ask Anonymously');",
    "    });",
    "  }",
    "  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', updateLabels, { once: true });",
    "  else updateLabels();",
    "})();"
  ].join('\n') + '\n';
  write('esi-ngl-redirect.js', nglSource);

  const htmlFiles = fs.readdirSync(root).filter(name =>
    name.toLowerCase().endsWith('.html') && !/\.backup[-.]/i.test(name)
  );
  const themeBootstrap = "<script id=\"esi-theme-prepaint\">try{var esiSavedTheme=localStorage.getItem('esi_global_theme_v1');if(esiSavedTheme==='light'||esiSavedTheme==='dark')document.documentElement.setAttribute('data-theme',esiSavedTheme);}catch(_){}</script>";
  for (const name of htmlFiles) {
    let html = read(name);
    const original = html;
    const hasSuggestion = /openSuggestionBtn|suggestionForm|suggestionModal|Website Suggestion|Make Suggestions|Make suggestions/i.test(html);
    if (hasSuggestion) {
      html = html.replace(/Website Suggestion/gi, 'Ask Anonymously')
                 .replace(/Make Suggestions/gi, 'Ask Anonymously')
                 .replace(/Make suggestions/gi, 'Ask Anonymously');
      if (!html.includes('esi-ngl-redirect.js')) {
        if (!/<\/body>/i.test(html)) throw new Error('Cannot add NGL redirect to ' + name + ': missing body close tag.');
        html = html.replace(/<\/body>/i, '<script src=\"./esi-ngl-redirect.js?v=20261220-ngl-1\" defer></script>\n</body>');
      }
    }
    html = html.replace(/(src=[\"'](?:\.\/|\/)?app\.js)(?:\?v=[^\"']*)?([\"'])/gi, '$1?v=' + BUILD + '$2');
    if (!html.includes('id=\"esi-theme-prepaint\"')) {
      html = mustReplace(html, /<head\b[^>]*>/i, match => match + '\n' + themeBootstrap, 'theme prepaint bootstrap in ' + name);
    }
    if (html !== original) {
      write(name, html);
      changedHtml.push(name);
    }
  }
}

/* 7. Bust service-worker cache and include the new NGL helper in offline assets. */
{
  let sw = read('sw.js');
  sw = mustReplaceText(sw, "const CACHE_VERSION = 'esi-cache-36.2476';", "const CACHE_VERSION = 'esi-cache-36.2477';", 'service worker cache version');
  sw = mustReplaceText(sw, "'/reset-password.html', '/app.js', '/downloader.js',", "'/reset-password.html', '/app.js', '/esi-ngl-redirect.js', '/downloader.js',", 'service worker NGL asset');
  saveIfChanged('sw.js', read('sw.js'), sw);
}

/* 8. Add the new asset and every changed page to the native per-file update manifest. */
{
  const manifest = JSON.parse(read('app-update-manifest.json'));
  if (!Array.isArray(manifest.files)) throw new Error('Update manifest files list is missing.');
  const additions = ['esi-ngl-redirect.js', ...changedHtml];
  for (const file of additions) if (!manifest.files.includes(file)) manifest.files.push(file);
  const hashes = {};
  for (const rawPath of manifest.files) {
    const file = String(rawPath || '').replace(/^\/+/, '');
    if (!file || file === 'app-update-manifest.json' || file.includes('..') || file.includes('?') || file.includes('#')) continue;
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) throw new Error('Manifest references missing file: ' + file);
    const bytes = fs.readFileSync(file);
    const header = Buffer.from('blob ' + bytes.length + '\0', 'utf8');
    hashes[file] = crypto.createHash('sha1').update(header).update(bytes).digest('hex');
  }
  manifest.fileHashes = hashes;
  write('app-update-manifest.json', JSON.stringify(manifest, null, 2) + '\n');
}

/* 9. Add source-level regression tests and wire them into the existing validator. */
{
  fs.mkdirSync('tests', { recursive: true });
  const testSource = [
    "'use strict';",
    "const fs = require('node:fs');",
    "const path = require('node:path');",
    "const test = require('node:test');",
    "const assert = require('node:assert/strict');",
    "const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8');",
    "test('Single Player keeps all three live quiz metrics visible', () => {",
    "  const html = read('quiz1.html');",
    "  assert.match(html, /id=\"liveMetricsDeck\"/);",
    "  assert.match(html, /Est\\. Accuracy/);",
    "  assert.match(html, /Velocity\\/Q/);",
    "  assert.match(html, /Confidence Index/);",
    "  assert.doesNotMatch(html, /#quiz\\s+#?liveMetricsDeck\\s*\\{\\s*display\\s*:\\s*none/i);",
    "});",
    "test('redo and free practice omit History & Performance controls', () => {",
    "  const sp = read('singleplay.js');",
    "  assert.match(sp, /historySetup\\.style\\.display=m==='free'\\?'none':''/);",
    "  assert.match(sp, /if\\(IS_REDO \\|\\| mode==='free'\\)\\{const historyButton=\\$\\('historyToggleResult'\\);if\\(historyButton\\)historyButton\\.remove\\(\\);\\}/);",
    "  assert.match(sp, /if\\(!IS_REDO && mode!=='free'\\)renderHistory\\(\\)/);",
    "});",
    "test('quiz results do not wait for leaderboard or cloud-history writes', () => {",
    "  const sp = read('singleplay.js');",
    "  assert.doesNotMatch(sp, /await updateGlobalLB\\(perc,avgSec,totalOps\\)/);",
    "  assert.doesNotMatch(sp, /await window\\.ESIAccount\\.syncSinglePlayerData\\(\\)\\.catch/);",
    "  assert.match(sp, /completed quiz history\\/performance cloud sync deferred/);",
    "});",
    "test('Quick Match is global and has no region preference or region filtering', () => {",
    "  const html = read('quiz.html');",
    "  const core = read('multiplayer-core.js');",
    "  assert.doesNotMatch(html, /id=\"qmRegion\"/);",
    "  assert.doesNotMatch(core, /qmRegion|QUICK_MATCH_REGION_FALLBACKS|getQuickMatchRegionPriority|settings\\.region/);",
    "  assert.match(core, /candidates\\.sort\\(\\(a,b\\)=>Math\\.abs\\(/);",
    "});",
    "test('Single Player and Multiplayer flagged-question banks are isolated', () => {",
    "  const sp = read('singleplay.js');",
    "  const core = read('multiplayer-core.js');",
    "  assert.match(sp, /const FLAG_KEY='elite_flagged_v55'/);",
    "  assert.match(core, /const FLAG_KEY='esi_mp_flagged_v1'/);",
    "  assert.match(core, /mp_users\\/\\'\\+MY_UID\\+\\'\\/flaggedQuestions/);",
    "  assert.doesNotMatch(core, /singlePlayer\\/elite_flagged_v55|syncSinglePlayerData\\(\\)/);",
    "});",
    "test('theme selection is persisted and restored before page paint', () => {",
    "  const app = read('app.js');",
    "  const html = read('index.html');",
    "  assert.match(app, /localStorage\\.getItem\\(ESI_THEME_KEY\\)/);",
    "  assert.match(app, /localStorage\\.setItem\\(ESI_THEME_KEY, value\\)/);",
    "  assert.match(html, /id=\"esi-theme-prepaint\"/);",
    "});",
    "test('NGL replaces the suggestion entry points on all active pages', () => {",
    "  const ngl = read('esi-ngl-redirect.js');",
    "  assert.match(ngl, /https:\\/\\/ngl\\.link\\/simon14919/);",
    "  for (const name of fs.readdirSync(process.cwd()).filter(x => x.toLowerCase().endsWith('.html') && !/\\.backup[-.]/i.test(x))) {",
    "    const html = read(name);",
    "    if (/openSuggestionBtn|suggestionForm|suggestionModal/i.test(html)) assert.match(html, /esi-ngl-redirect\\.js/);",
    "    assert.doesNotMatch(html, /Website Suggestion/i);",
    "  }",
    "});",
    "test('account identity keeps email normalization and provider linking', () => {",
    "  const account = read('esi-account.js');",
    "  assert.match(account, /\\.trim\\(\\)\\.toLowerCase\\(\\)/);",
    "  assert.match(account, /linkWithCredential\\(credential\\)/);",
    "  assert.match(account, /createUserWithEmailAndPassword\\(email, password\\)/);",
    "  assert.match(account, /auth\\/account-exists-with-different-credential/);",
    "});",
    "test('team room startup retains capacity and atomic start guards', () => {",
    "  const core = read('multiplayer-core.js');",
    "  assert.match(core, /const capacity=Math\\.max\\(1,Number\\(room\\.teamSize\\)\\|\\|1\\)/);",
    "  assert.match(core, /roomRef\\.child\\('status'\\)\\.transaction/);",
    "  assert.match(core, /room\\.status!=='waiting'/);",
    "});",
    "test('new NGL helper is included in update and offline manifests', () => {",
    "  const manifest = JSON.parse(read('app-update-manifest.json'));",
    "  assert.ok(manifest.files.includes('esi-ngl-redirect.js'));",
    "  assert.match(read('sw.js'), /'\\/esi-ngl-redirect\\.js'/);",
    "});"
  ].join('\n') + '\n';
  write('tests/esi-regression.test.js', testSource);

  let workflow = read('.github/workflows/validate-js.yml');
  workflow = workflow.replace(/      - 'sw\.js'\n/g, "      - 'sw.js'\n      - 'esi-ngl-redirect.js'\n      - 'tests/**'\n");
  if (!workflow.includes("node --check esi-ngl-redirect.js")) {
    workflow = mustReplaceText(
      workflow,
      "          node --check app.js\n",
      "          node --check app.js\n          node --check esi-ngl-redirect.js\n",
      'add NGL helper syntax validation'
    );
  }
  if (!workflow.includes('node --test tests/esi-regression.test.js')) {
    workflow = mustReplaceText(
      workflow,
      "      - name: Validate Firebase function configuration\n",
      "      - name: Run ESI CBT regression tests\n        run: node --test tests/esi-regression.test.js\n      - name: Validate Firebase function configuration\n",
      'add CBT regression test step'
    );
  }
  write('.github/workflows/validate-js.yml', workflow);
}

/* 10. Run syntax checks, focused regression tests and whitespace validation before committing. */
const jsFiles = [
  'app.js', 'sw.js', 'multiplayer.js', 'multiplayer-core.js',
  'singleplay.js', 'esi-question-validator.js', 'esi-account.js',
  'esi-ngl-redirect.js'
];
for (const file of jsFiles) execFileSync('node', ['--check', file], { stdio: 'inherit' });
execFileSync('node', ['--test', 'tests/esi-regression.test.js'], { stdio: 'inherit' });
execFileSync('git', ['diff', '--check'], { stdio: 'inherit' });

/* 11. Remove this one-time runner and commit the tested product changes to main. */
fs.rmSync('.github/scripts/esi-repair-once.js', { force: true });
fs.rmSync('.github/workflows/esi-repair-once.yml', { force: true });
execFileSync('git', ['config', 'user.name', 'github-actions[bot]'], { stdio: 'inherit' });
execFileSync('git', ['config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com'], { stdio: 'inherit' });
execFileSync('git', ['add', '-A'], { stdio: 'inherit' });
execFileSync('git', ['commit', '-m', 'Restore ESI CBT metrics, quiz flow, theme persistence and NGL feedback'], { stdio: 'inherit' });
execFileSync('git', ['push', 'origin', 'HEAD:main'], { stdio: 'inherit' });
console.log('ESI restoration checks passed and changes were pushed to main.');
