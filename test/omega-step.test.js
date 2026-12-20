import test from 'node:test';
import assert from 'node:assert/strict';
import { omegaStep } from '../src/runner/omega-step.js';
test('parses omega run id and note', async () => {
  const fake = (cmd, args, opts, cb) => cb(null, JSON.stringify({ runId: 'run_1', content: 'All held.' }));
  const r = await omegaStep({ blocked: 3 }, fake);
  assert.equal(r.omegaStatus, 'ran'); assert.equal(r.omegaRunId, 'run_1');
});
test('failure is honest, never throws', async () => {
  const fake = (cmd, args, opts, cb) => cb(new Error('quota'), '');
  assert.equal((await omegaStep({}, fake)).omegaStatus, 'failed');
});
