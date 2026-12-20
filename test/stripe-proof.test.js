import test from 'node:test';
import assert from 'node:assert/strict';
import { stripeProof } from '../src/replay/stripe-proof.js';
test('no key means honest not-configured', async () => {
  assert.deepEqual(await stripeProof('', 'cycle-1'), { stripeId: null, stripeStatus: 'not configured' });
});
test('returns stripe id and status', async () => {
  const fake = async () => ({ status: 200, json: async () => ({ id: 'pi_test123', status: 'succeeded' }) });
  assert.deepEqual(await stripeProof('sk_test_x', 'cycle-1', fake), { stripeId: 'pi_test123', stripeStatus: 'succeeded' });
});
test('network failure is reported, not thrown', async () => {
  const fake = async () => { throw new Error('down'); };
  assert.equal((await stripeProof('sk_test_x', 'cycle-1', fake)).stripeStatus, 'request failed');
});
