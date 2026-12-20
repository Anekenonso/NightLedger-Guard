// PostgreSQL mirror for runner state. Local files stay the working copy;
// every cycle is mirrored so a container restart restores, never resets.
export async function openDb(url, makeClient = null) {
  if (!url) return null;
  const client = makeClient ? makeClient(url) : new (await import('pg')).default.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
  await client.connect();
  await client.query('CREATE TABLE IF NOT EXISTS run_state (id text PRIMARY KEY, checkpoint jsonb NOT NULL, log text NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())');
  return client;
}
export async function restoreState(client, id = 'nightledger') {
  const r = await client.query('SELECT checkpoint, log FROM run_state WHERE id=$1', [id]);
  return r.rows[0] || null;
}
export async function mirrorState(client, checkpoint, log, id = 'nightledger') {
  await client.query('INSERT INTO run_state(id,checkpoint,log) VALUES($1,$2,$3) ON CONFLICT(id) DO UPDATE SET checkpoint=$2, log=$3, updated_at=now()', [id, JSON.stringify(checkpoint), log]);
}
