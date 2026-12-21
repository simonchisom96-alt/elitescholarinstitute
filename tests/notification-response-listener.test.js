'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');

test('notification response listener is registered before Firebase can fire its first value', () => {
  const source = fs.readFileSync(path.join(process.cwd(), 'password.js'), 'utf8');
  const start = source.indexOf('function ensureResponseListener(item){');
  const end = source.indexOf('\nfunction toggleSavePost(id){', start);
  assert.ok(start >= 0 && end > start, 'response listener function must exist');
  const listenerSource = source.slice(start, end);

  const item = { id: 'post-1', type: 'message', uid: 'author-1' };
  let attachCount = 0;
  let callbackCount = 0;
  const sandbox = {
    responseListeners: new Map(),
    responseCache: Object.create(null),
    responseRenderQueued: false,
    firebase: { auth: () => ({ currentUser: { uid: 'member-2' } }) },
    db: { ref: () => ({ on: (event, callback) => {
      attachCount++;
      callbackCount++;
      callback({ val: () => ({}) }); // Firebase's initial value may fire immediately.
    } }) },
    myUid: () => 'member-2',
    isCurrentEsiAdmin: () => false,
    requestAnimationFrame: fn => fn(),
    renderFeed: () => sandbox.ensureResponseListener(item),
    playBeep: () => {},
    toast: () => {},
    console
  };
  vm.runInNewContext(listenerSource + '\nthis.ensureResponseListener = ensureResponseListener;', sandbox);
  sandbox.ensureResponseListener(item);
  assert.equal(attachCount, 1, 're-render from the first value must not attach a duplicate listener');
  assert.equal(callbackCount, 1);
  assert.equal(sandbox.responseListeners.has('post-1'), true);
});

test('notification response listener defers feed rendering after receiving a value', () => {
  const source = fs.readFileSync(path.join(process.cwd(), 'password.js'), 'utf8');
  const start = source.indexOf('function ensureResponseListener(item){');
  const end = source.indexOf('\nfunction toggleSavePost(id){', start);
  const listenerSource = source.slice(start, end);
  assert.doesNotMatch(source, /ensurePrivateResponseListener|privateResponseCache/);
  assert.ok(listenerSource.indexOf('responseListeners.set(id,{ref,callback});') < listenerSource.indexOf("ref.on('value',callback"));
  assert.ok(listenerSource.includes('const queueRender=()=>'));
  assert.ok(listenerSource.includes('requestAnimationFrame(()=>{'));
});

test('multiple initial response snapshots coalesce into one feed render', () => {
  const source = fs.readFileSync(path.join(process.cwd(), 'password.js'), 'utf8');
  const start = source.indexOf('function ensureResponseListener(item){');
  const end = source.indexOf('\nfunction toggleSavePost(id){', start);
  const listenerSource = source.slice(start, end);
  const callbacks = [];
  const frames = [];
  let renders = 0;
  const sandbox = {
    responseListeners: new Map(),
    responseCache: Object.create(null),
    responseRenderQueued: false,
    firebase: { auth: () => ({ currentUser: { uid: 'member-3' } }) },
    db: { ref: path => ({ on: (event, callback) => callbacks.push({path, callback}) }) },
    myUid: () => 'member-3',
    isCurrentEsiAdmin: () => false,
    requestAnimationFrame: fn => frames.push(fn),
    renderFeed: () => { renders++; },
    playBeep: () => {},
    toast: () => {},
    console
  };
  vm.runInNewContext(listenerSource + '\nthis.ensureResponseListener = ensureResponseListener;', sandbox);
  sandbox.ensureResponseListener({id:'post-1',type:'message',uid:'author-1'});
  sandbox.ensureResponseListener({id:'post-2',type:'message',uid:'author-1'});
  callbacks.forEach(({callback})=>callback({val:()=>({})}));
  assert.equal(frames.length,1,'initial snapshots for all posts should queue only one full feed render');
  frames[0]();
  assert.equal(renders,1);
});


test('Normal notification text responses are public and writable by every authenticated visitor', () => {
  const source = fs.readFileSync(path.join(process.cwd(), 'password.js'), 'utf8');
  const rules = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'database.rules.json'), 'utf8'));
  const responseRule = rules.rules.notifications['$notifId'].responses['$respId'];
  assert.match(responseRule['.write'], /auth != null/);
  assert.match(responseRule['.write'], /type'\)\.val\(\) !== 'quiz'/);
  assert.doesNotMatch(responseRule['.write'], /communityOpen|ADMIN_EMAIL|admin@/);
  assert.match(source, /const canRespond = !!firebase\.auth\(\)\.currentUser/);
  assert.match(source, /async function sendResponse\(notifId\)\{\s*const item=cache\[String\(notifId\)\];/);
  assert.match(source, /const canViewResponses = it\.type==='quiz' \?/);
  assert.match(rules.rules.notifications['.read'], /auth != null/);
  const voteViewer = source.slice(source.indexOf('function openVoteViewer'), source.indexOf('function closeVoteViewer'));
  assert.doesNotMatch(voteViewer, /Only the message author and admin can view responses/);
});

test('Quiz text responses remain private while votes stay readable to signed-in members', () => {
  const rules = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'database.rules.json'), 'utf8'));
  assert.match(rules.rules.quizResponses['$notifId']['.read'], /auth != null/);
  assert.match(rules.rules.quizResponses['$notifId']['.read'], /admin@elitescholarinstitute\.app/);
  assert.match(rules.rules.quizResponses['$notifId']['.read'], /auth\.uid/);
  assert.match(rules.rules.notifications['.read'], /auth != null/);
  const source = fs.readFileSync(path.join(process.cwd(), 'password.js'), 'utf8');
  assert.match(source, /View votes/);
});
