// Runner entrypoint for Northflank Service 2.
// Loops replay cycles with checkpointing; interval and cycle cap via env.
import { runCycle, morningReport } from './runner.js';

const checkpointPath = process.env.CHECKPOINT_PATH || '/data/checkpoint.json';
const logPath = process.env.LOG_PATH || '/data/run-log.jsonl';
const intervalMs = Number(process.env.CYCLE_INTERVAL_MS || 600000);
const maxCycles = Number(process.env.MAX_CYCLES || 36);
let cycle = 0;
function tick() {
  cycle += 1;
  const result = runCycle({ checkpointPath, logPath, cycleId: `cycle-${cycle}` });
  console.log(`cycle ${cycle} done skipped=${result.skipped} events=${result.summary?.events ?? 0}`);
  if (cycle >= maxCycles) {
    const report = morningReport({ checkpointPath, logPath });
    console.log(`morning report cycles=${report.cycles} events=${report.events} queued=${report.approvalQueue.length}`);
    return;
  }
  setTimeout(tick, intervalMs);
}
tick();
