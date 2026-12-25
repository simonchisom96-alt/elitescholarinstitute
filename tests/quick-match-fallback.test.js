'use strict';
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');

test('Quick Match uses the requested 25-second bot fallback', () => {
  const source = fs.readFileSync(path.join(process.cwd(), 'multiplayer-core.js'), 'utf8');
  assert.match(source, /if\(elapsed>25000\)/);
  assert.doesNotMatch(source, /if\(elapsed>32000\)/);
  assert.match(source, /await spawnBotMatch\(settings\)/);
});
