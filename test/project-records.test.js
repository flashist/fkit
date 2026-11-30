const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { test } = require('node:test');

test('managed project record workflows', () => {
  execFileSync('python3', ['-B', path.join(__dirname, 'test_records.py')], { encoding: 'utf8' });
});
