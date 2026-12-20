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
  console.log(JSON.stringify({ ts: new Date().toISOString(), ...result }));
  if (cycle >= maxCycles) {
    console.log(JSON.stringify({ morningReport: morningReport({ checkpointPath, logPath }) }));
    return;
  }
  setTimeout(tick, intervalMs);
}
tick();
