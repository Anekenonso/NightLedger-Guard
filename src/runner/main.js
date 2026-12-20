// Runner entrypoint for Northflank Service 2.
// Loops replay cycles with checkpointing; interval and cycle cap via env.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { openDb, restoreState, mirrorState } from './db.js';
import { loadCheckpoint } from './runner.js';
import { runCycle, morningReport } from './runner.js';
import { stripeProof } from '../replay/stripe-proof.js';
import { omegaStep } from './omega-step.js';
import { tirionStep } from './tirion-step.js';

const checkpointPath = process.env.CHECKPOINT_PATH || '/data/checkpoint.json';
const logPath = process.env.LOG_PATH || '/data/run-log.jsonl';
const intervalMs = Number(process.env.CYCLE_INTERVAL_MS || 600000);
const maxCycles = Number(process.env.MAX_CYCLES || 36);
let cycle = 0;
let db = null;
async function boot() {
  db = await openDb(process.env.DATABASE_URL).catch(() => null);
  if (db && !existsSync(checkpointPath)) {
    const saved = await restoreState(db, process.env.DB_STATE_ID || 'nightledger').catch(() => null);
    if (saved) { writeFileSync(checkpointPath, JSON.stringify(saved.checkpoint)); writeFileSync(logPath, saved.log); cycle = saved.checkpoint.cycles || 0; }
  }
  if (existsSync(checkpointPath)) cycle = loadCheckpoint(checkpointPath).cycles || cycle;
  await tick();
}
async function tick() {
  cycle += 1;
  const tirion = cycle % 12 === 1 ? await tirionStep(loadCheckpoint(checkpointPath).approvalQueue.length) : { tirionStatus: 'skipped (budget: every 12th cycle)' };
  const stripe = await stripeProof(process.env.STRIPE_SECRET_KEY, `cycle-${cycle}`);
  const omega = cycle % 6 === 1 ? await omegaStep({ cycle }) : { omegaStatus: 'skipped (budget: every 6th cycle)' };
  const result = runCycle({ checkpointPath, logPath, cycleId: `cycle-${cycle}`, stripe: { ...stripe, ...omega, ...tirion } });
  if (db && !result.skipped) await mirrorState(db, loadCheckpoint(checkpointPath), existsSync(logPath) ? readFileSync(logPath, 'utf8') : '', process.env.DB_STATE_ID || 'nightledger').catch(() => {});
  if (cycle >= maxCycles) {
    const report = morningReport({ checkpointPath, logPath });
    writeFileSync(process.env.REPORT_PATH || '/data/morning-report.json', JSON.stringify(report, null, 2));
    return;
  }
  setTimeout(() => { void tick(); }, intervalMs);
}
void boot();
