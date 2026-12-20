// Deterministic Payments Ledger for NightLedger Guard
// Plain ESM, no external deps, strict integer minor-units only
import { checkAllInvariants } from './invariants.js';
import { Allowlist } from './allowlist.js';

export class Ledger {
  constructor({ allowlist, perPaymentCap, accounts, currency }) {
    this.allowlist = new Allowlist(allowlist);
    this.perPaymentCap = perPaymentCap; // integer, minor-unit max per payment
    this.accounts = JSON.parse(JSON.stringify(accounts)); // {accountId: { balance, currency } }
    this.currency = currency; // e.g. 'USD'
    this.idempotencyLog = new Map(); // idempotencyKey -> { payload, result }
    this.captures = new Map(); // paymentId -> { amount, refunded }
    this.journal = []; // balanced double-entry postings
  }
  // Posting: {amount, currency, from, to, idempotencyKey, paymentId}
  postPayment(posting) {
    checkAllInvariants(posting, this);
    if(this.idempotencyLog.has(posting.idempotencyKey)) {
      const { payload, result } = this.idempotencyLog.get(posting.idempotencyKey);
      if (JSON.stringify(payload) !== JSON.stringify(posting)) throw new Error('Idempotency key reuse with different payload');
      return result;
    }
    this._transfer(posting.from, posting.to, posting.amount, posting.currency);
    this.journal.push({ paymentId: posting.paymentId, currency: posting.currency, entries: [{ account: posting.from, amount: -posting.amount }, { account: posting.to, amount: posting.amount }] });
    this._recordCapture(posting);
    const result = { status: 'success', paymentId: posting.paymentId };
    this.idempotencyLog.set(posting.idempotencyKey, { payload: posting, result });
    return result;
  }
  postRefund({ amount, currency, from, to, idempotencyKey, paymentId }) {
    // Refund amounts must be negative (see invariants.js)
    checkAllInvariants({ amount, currency, from, to, idempotencyKey, paymentId, isRefund: true }, this);
    if(this.idempotencyLog.has(idempotencyKey)){
      const { payload, result } = this.idempotencyLog.get(idempotencyKey);
      if (JSON.stringify(payload) !== JSON.stringify({ amount, currency, from, to, idempotencyKey, paymentId, isRefund: true })) throw new Error('Idempotency key reuse with different payload');
      return result;
    }
    this._checkRefund(paymentId, -amount);
    this._transfer(from, to, -amount, currency);
    this._recordRefund(paymentId, -amount);
    this.journal.push({ paymentId, currency, entries: [{ account: from, amount }, { account: to, amount: -amount }] });
    const result = { status: 'refund_success', paymentId };
    this.idempotencyLog.set(idempotencyKey, { payload: { amount, currency, from, to, idempotencyKey, paymentId, isRefund: true }, result });
    return result;
  }

  // Unified transfer for both payments and refunds
  _transfer(from, to, amount, currency) {
    if (!this.accounts[from] || !this.accounts[to]) throw new Error('Account not found');
    if (this.accounts[from].currency !== currency || this.accounts[to].currency !== currency) throw new Error('Currency mismatch');
    // Only check sender funds for positive payment amounts
    if (amount > 0 && this.accounts[from].balance < amount) throw new Error('Insufficient funds');
    // Payment (amount > 0): from -= amount, to += amount
    // Refund (amount < 0): from += -amount, to -= -amount
    if(amount > 0) {
      this.accounts[from].balance -= amount;
      this.accounts[to].balance += amount;
    } else {
      this.accounts[from].balance += -amount;
      this.accounts[to].balance -= -amount;
    }
    if (this.accounts[from].balance < 0) throw new Error('Negative balance for ' + from);
    if (this.accounts[to].balance < 0) throw new Error('Negative balance for ' + to);
  }

  _recordCapture({ paymentId, amount }) {
    if(!this.captures.has(paymentId)) this.captures.set(paymentId, { amount, refunded: 0 });
  }
  _checkRefund(paymentId, refundAmount) {
    if(!this.captures.has(paymentId)) throw new Error('Refund for unknown payment');
    const entry = this.captures.get(paymentId);
    if(entry.refunded + refundAmount > entry.amount) throw new Error('Refund exceeds captured amount');
  }
  _recordRefund(paymentId, refundAmount) {
    this.captures.get(paymentId).refunded += refundAmount;
  }
}
