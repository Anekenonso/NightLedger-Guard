import assert from 'assert';
import { test, describe } from 'node:test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runCycle, morningReport } from '../src/runner/runner.js';

describe('overnight runner core', () => {
  const dir = mkdtempSync(join(tmpdir(), 'nl-'));
  const checkpointPath = join(dir, 'checkpoint.json');
  const logPath = join(dir, 'run-log.jsonl');
  test('cycle runs, logs, queues flagged items', () => {
    const r = runCycle({ checkpointPath, logPath, cycleId: 'cycle-1' });
    assert.equal(r.skipped, false);
    assert.equal(r.summary.scenarios, 14);
    assert.ok(r.queued >= 1, 'threshold splitting queued for morning approval');
  });
  test('resume after crash does not double-apply', () => {
    const r = runCycle({ checkpointPath, logPath, cycleId: 'cycle-1' });
    assert.equal(r.skipped, true);
    const report = morningReport({ checkpointPath, logPath });
    assert.equal(report.cycles, 1);
  });
  test('budget exhaustion stops model, not deterministic checks', () => {
    let calls = 0;
    const r = runCycle({ checkpointPath, logPath, cycleId: 'cycle-2', budgetCap: 0, modelStep: () => { calls += 1; } });
    assert.equal(calls, 0);
    assert.match(r.modelNote, /budget exhausted/);
    assert.equal(r.summary.scenarios, 14);
  });
  test('morning report reconciles', () => {
    const report = morningReport({ checkpointPath, logPath });
    assert.equal(Object.values(report.verdicts).reduce((a, b) => a + b, 0), report.events);
    assert.ok(report.firstTs && report.lastTs);
  });
});
