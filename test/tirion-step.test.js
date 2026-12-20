import test from 'node:test';
import assert from 'node:assert/strict';
import { tirionStep } from '../src/runner/tirion-step.js';
test('parses tirion session and note', async () => {
  const fake = (cmd, args, opts, cb) => cb(null, JSON.stringify({ session_id: 'sess_1', outcome: { status: 'completed' }, final_text: 'Cap refunds.' }));
  const r = await tirionStep(2, fake, 'tirion');
  assert.equal(r.tirionStatus, 'completed'); assert.equal(r.tirionSession, 'sess_1');
});
test('missing binary is honest failure', async () => {
  const fake = (cmd, args, opts, cb) => cb(new Error('enoent'), '');
  assert.equal((await tirionStep(0, fake, 'tirion')).tirionStatus, 'failed');
});
