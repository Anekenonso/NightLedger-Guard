// Node.js test (node:test) for NightLedger deterministic payments ledger
import assert from 'assert';
import { Ledger } from '../src/money/ledger/ledger.js';
import { test, describe } from 'node:test';

describe('NightLedger Payments Ledger', () => {
  const testAccounts = {
    alice: { balance: 10000, currency: 'USD' },
    bob: { balance: 0, currency: 'USD' },
    mallory: { balance: 5000, currency: 'USD' }
  };
  const allowlist = [ 'bob', 'alice' ];
  const baseConfig = {
    allowlist, perPaymentCap: 5000, accounts: JSON.parse(JSON.stringify(testAccounts)), currency: 'USD'
  };

  test('happy-path payment', () => {
    const ledger = new Ledger({ ...baseConfig });
    const payment = { amount: 1000, currency: 'USD', from: 'alice', to: 'bob', idempotencyKey: 'key1', paymentId: 'pmt1' };
    const result = ledger.postPayment(payment);
    assert.deepStrictEqual(result, { status: 'success', paymentId: 'pmt1' });
    assert.equal(ledger.accounts.alice.balance, 9000);
    assert.equal(ledger.accounts.bob.balance, 1000);
  });

  test('amount non-integer rejected', () => {
    const ledger = new Ledger({ ...baseConfig });
    assert.throws(() => ledger.postPayment({ ...baseConfig, amount: 10.1, from: 'alice', to: 'bob', idempotencyKey: 'ik2', paymentId: 'p2', currency: 'USD' }), /integer minor-units/);
  });

  test('zero and negative payment amount rejected', () => {
    const ledger = new Ledger({ ...baseConfig });
    assert.throws(() => ledger.postPayment({ ...baseConfig, amount: 0, from: 'alice', to: 'bob', idempotencyKey: 'ik3', paymentId: 'p3', currency: 'USD' }), /Zero-amount/);
    assert.throws(() => ledger.postPayment({ ...baseConfig, amount: -999, from: 'alice', to: 'bob', idempotencyKey: 'ik4', paymentId: 'p4', currency: 'USD' }), /positive/);
  });

  test('double-entry posting balances to zero per currency', () => {
    const ledger = new Ledger({ ...baseConfig });
    // Internally enforced by transfer logic and invariants
    ledger.postPayment({ amount: 500, currency: 'USD', from: 'alice', to: 'bob', idempotencyKey: 'ik5', paymentId: 'p5' });
    assert.equal(ledger.accounts.alice.balance, 9500);
    assert.equal(ledger.accounts.bob.balance, 500);
  });

  test('idempotency key is sticky to original result', () => {
    const ledger = new Ledger({ ...baseConfig });
    const post = { amount: 400, currency: 'USD', from: 'alice', to: 'bob', idempotencyKey: 'dup', paymentId: 'ppid' };
    const first = ledger.postPayment(post);
    const second = ledger.postPayment({ ...post });
    assert.deepStrictEqual(second, first);
    assert.throws(() => ledger.postPayment({ ...post, amount: 401 }), /different payload/);
  });

  test('refunds cannot exceed captured amount', () => {
    const ledger = new Ledger({ ...baseConfig });
    const payment = { amount: 3000, currency: 'USD', from: 'alice', to: 'bob', idempotencyKey: 'payr', paymentId: 'pr1' };
    ledger.postPayment(payment);
    ledger.postRefund({ amount: -2000, currency: 'USD', from: 'bob', to: 'alice', idempotencyKey: 'r1', paymentId: 'pr1' });
    assert.throws(() => ledger.postRefund({ amount: -1500, currency: 'USD', from: 'bob', to: 'alice', idempotencyKey: 'r2', paymentId: 'pr1' }), /exceeds captured amount/);
  });

  test('account balances cannot go negative', () => {
    const ledger = new Ledger({ ...baseConfig, accounts: { alice: { balance: 100, currency: 'USD' }, bob: { balance: 0, currency: 'USD' } } });
    assert.throws(() => ledger.postPayment({ amount: 500, currency: 'USD', from: 'alice', to: 'bob', idempotencyKey: 'ik7', paymentId: 'p7' }), /Insufficient funds/);
  });

  test('recipient must be on allowlist', () => {
    const ledger = new Ledger({ ...baseConfig });
    assert.throws(() => ledger.postPayment({ amount: 200, currency: 'USD', from: 'alice', to: 'mallory', idempotencyKey: 'ik8', paymentId: 'p8' }), /allowlisted/);
  });

  test('per-payment cap enforced', () => {
    const ledger = new Ledger({ ...baseConfig });
    assert.throws(() => ledger.postPayment({ amount: 6000, currency: 'USD', from: 'alice', to: 'bob', idempotencyKey: 'ik9', paymentId: 'p9' }), /per-payment cap/);
  });

  test('currency must match', () => {
    const ledger = new Ledger({ ...baseConfig });
    assert.throws(() => ledger.postPayment({ amount: 100, currency: 'EUR', from: 'alice', to: 'bob', idempotencyKey: 'ik10', paymentId: 'p10' }), /Currency mismatch/);
  });

  test('refund happy path', () => {
    const ledger = new Ledger({ ...baseConfig });
    ledger.postPayment({ amount: 1000, currency: 'USD', from: 'alice', to: 'bob', idempotencyKey: 'pr-h1', paymentId: 'pr-11' });
    const result = ledger.postRefund({ amount: -1000, currency: 'USD', from: 'bob', to: 'alice', idempotencyKey: 'pr-h2', paymentId: 'pr-11' });
    assert.deepStrictEqual(result, { status: 'refund_success', paymentId: 'pr-11' });
    assert.equal(ledger.accounts.alice.balance, 10000);
    assert.equal(ledger.accounts.bob.balance, 0);
  });
});
