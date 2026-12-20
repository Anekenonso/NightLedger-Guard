// Live Omega step: one budgeted omega chat turn explaining the cycle
// summary. Deterministic code already decided verdicts; Omega only
// explains. Failure is logged honestly and never blocks the cycle.
import { execFile } from 'node:child_process';
export function omegaStep(summary, execFn = execFile) {
  return new Promise((resolve) => {
    const prompt = `In one short sentence, summarise this payments guard cycle for a morning report. Verdicts: ${JSON.stringify(summary)}. Do not use tools.`;
    execFn('npx', ['omega', 'chat', '--backend', process.env.OMEGA_BACKEND || 'github-copilot', '--model', process.env.OMEGA_MODEL || 'gpt-4o', '--lean', '--preaction-deny', '--max-turns', '1', '--json', prompt],
      { timeout: 120000, maxBuffer: 1048576 }, (err, stdout) => {
        if (err) return resolve({ omegaStatus: 'failed', omegaRunId: null });
        try {
          const lines = String(stdout).trim().split('\n');
          const data = JSON.parse(lines.at(-1));
          resolve({ omegaStatus: 'ran', omegaRunId: data.runId || null, omegaNote: String(data.content || '').slice(0, 280) });
        } catch { resolve({ omegaStatus: 'unparseable', omegaRunId: null }); }
      });
  });
}
