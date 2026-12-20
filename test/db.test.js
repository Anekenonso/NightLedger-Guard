import test from 'node:test';
import assert from 'node:assert/strict';
import { openDb, restoreState, mirrorState } from '../src/runner/db.js';
test('openDb without url returns null (file-only mode)', async () => {
  assert.equal(await openDb(''), null);
  assert.equal(await openDb(undefined), null);
});
test('restore and mirror round-trip through a client', async () => {
  const calls = [];
  const client = { query: async (sql, params) => { calls.push([sql, params]); return { rows: [{ checkpoint: { cycles: 2 }, log: 'line\n' }] }; } };
  const saved = await restoreState(client);
  assert.equal(saved.checkpoint.cycles, 2);
  await mirrorState(client, { cycles: 3 }, 'a\nb\n');
  assert.equal(calls.length, 2);
  assert.match(calls[1][0], /INSERT INTO run_state/);
  assert.equal(calls[1][1][2], 'a\nb\n');
});
