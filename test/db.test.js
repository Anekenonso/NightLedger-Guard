import test from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../src/runner/db.js';
test('openDb without url returns null (file-only mode)', async () => {
  assert.equal(await openDb(''), null);
  assert.equal(await openDb(undefined), null);
});
