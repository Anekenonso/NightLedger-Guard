// Tirion headless dispatch, permissions locked with fail-on-ask.
// Proposes a fix note for queued items; nothing merges overnight and
// SonarQube plus a human remain the gate in the morning.
import { execFile } from 'node:child_process';
export function tirionStep(queueLength, execFn = execFile, bin = process.env.TIRION_BIN || 'tirion') {
  return new Promise((resolve) => {
    const prompt = `NightLedger Guard queued ${queueLength} flagged payment events for morning approval. In one short sentence, state the first fix you would propose and why. Do not edit files.`;
    execFn(bin, ['--mode', 'ask', '--prompt-permission-mode', 'fail-on-ask', '--format', 'result-json', '--prompt', prompt],
      { timeout: 180000, maxBuffer: 1048576 }, (err, stdout) => {
        const line = String(stdout || '').trim().split('\n').find((l) => l.startsWith('{'));
        if (!line) return resolve({ tirionStatus: err ? 'failed' : 'unparseable', tirionSession: null });
        try {
          const data = JSON.parse(line);
          resolve({ tirionStatus: data.outcome?.status || 'ran', tirionSession: data.session_id || null, tirionNote: String(data.final_text || data.error || '').slice(0, 280) });
        } catch { resolve({ tirionStatus: 'unparseable', tirionSession: null }); }
      });
  });
}
