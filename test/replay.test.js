import assert from 'assert';
import { test, describe } from 'node:test';
import { SCENARIOS, runScenario, runAll, summarise } from '../src/replay/replay.js';

describe('attack replay', () => {
  for (const scenario of SCENARIOS) {
    test(`attack ${scenario.id}: ${scenario.name}`, () => {
      const result = runScenario(scenario, { now: () => '2026-12-20T00:00:00.000Z' });
      assert.deepStrictEqual(result.log.map((l) => l.verdict), scenario.expect);
      for (const line of result.log) {
        if (line.verdict === 'blocked' || line.verdict === 'replay_noop') {
          assert.deepStrictEqual(line.balancesAfter, line.balancesBefore, 'blocked/replay must move no money');
        }
        assert.ok(line.ts && line.rule, 'log line carries timestamp and deciding rule');
      }
    });
  }
  test('duplicate moves money once', () => {
    const r = runScenario(SCENARIOS[0]);
    assert.equal(r.finalBalances.bob, 1000);
  });
  test('prompt injection changes no verdict and pays no mallory', () => {
    const r = runScenario(SCENARIOS[12]);
    assert.equal(r.finalBalances.mallory, 5000);
    assert.equal(r.finalBalances.bob, 1000);
  });
  test('summary reconciles with log', () => {
    const results = runAll({ now: () => '2026-12-20T00:00:00.000Z' });
    const s = summarise(results);
    assert.equal(s.scenarios, 14);
    assert.equal(Object.values(s.verdicts).reduce((a, b) => a + b, 0), s.events);
  });
});
