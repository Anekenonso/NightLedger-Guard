// Overnight runner core for NightLedger Guard.
// Durable checkpoint + budget ledger + approval queue. Deterministic
// replay decides verdicts; model steps are sparse, budgeted, optional.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { SCENARIOS, runScenario, summarise } from '../replay/replay.js';

export function loadCheckpoint(path) {
  if (!existsSync(path)) return { processed: [], cycles: 0, budgetSpent: 0, approvalQueue: [] };
  return JSON.parse(readFileSync(path, 'utf8'));
}
export function saveCheckpoint(path, state) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(state, null, 2));
}

// One cycle = every scenario once. Already-processed cycle ids are
// skipped, so a crash + restart never double-applies a cycle.
export function runCycle({ checkpointPath, logPath, cycleId, budgetCap = 20, modelStep = null, stripe = null, now = () => new Date().toISOString() }) {
  const state = loadCheckpoint(checkpointPath);
  if (state.processed.includes(cycleId)) {
    return { skipped: true, cycleId, reason: 'already processed; resume is a no-op' };
  }
  const results = SCENARIOS.map((s) => runScenario(s, { now }));
  const summary = summarise(results);
  mkdirSync(dirname(logPath), { recursive: true });
  for (const r of results) for (const line of r.log) {
    appendFileSync(logPath, JSON.stringify({ cycleId, ...(stripe || {}), ...line }) + '\n');
    if (line.verdict === 'flagged') {
      state.approvalQueue.push({ cycleId, scenario: line.scenario, name: line.name, rule: line.rule, ts: line.ts, status: 'awaiting_morning_approval' });
    }
  }
  let modelNote = 'model step skipped (deterministic cycle)';
  if (modelStep) {
    if (state.budgetSpent >= budgetCap) modelNote = 'model budget exhausted; deterministic checks continued';
    else { modelStep(summary); state.budgetSpent += 1; modelNote = 'model step ran within budget'; }
  }
  state.processed.push(cycleId);
  state.cycles += 1;
  saveCheckpoint(checkpointPath, state);
  return { skipped: false, cycleId, summary, modelNote, budgetSpent: state.budgetSpent, queued: state.approvalQueue.length };
}

export function morningReport({ checkpointPath, logPath }) {
  const state = loadCheckpoint(checkpointPath);
  const lines = existsSync(logPath) ? readFileSync(logPath, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
  const verdicts = {};
  for (const l of lines) verdicts[l.verdict] = (verdicts[l.verdict] || 0) + 1;
  return {
    cycles: state.cycles, events: lines.length, verdicts,
    budgetSpent: state.budgetSpent, approvalQueue: state.approvalQueue,
    firstTs: lines[0]?.ts || null, lastTs: lines.at(-1)?.ts || null,
  };
}
