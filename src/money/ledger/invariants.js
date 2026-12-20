// Invariant engine for NightLedger Guard
export function checkAllInvariants(posting, ledger) {
  enforceIntegerAmount(posting.amount);
  enforcePositive(posting.amount, posting.isRefund);
  enforceNonZero(posting.amount);
  enforceCurrency(posting.currency, ledger.currency);
  enforceAccounts(posting, ledger.accounts);
  enforceAllowlist(posting.to, ledger.allowlist);
  enforcePaymentCap(posting.amount, ledger.perPaymentCap);
  // Not meaningful for refunds directly, checked on refund apply
  // Balancing for double-entry
  enforceDoubleEntry(posting, ledger);
}
export function enforceIntegerAmount(amount) {
  if (!Number.isInteger(amount)) throw new Error('Amount must be integer minor-units');
}
export function enforceNonZero(amount) {
  if (amount === 0) throw new Error('Zero-amount payments not allowed');
}
export function enforcePositive(amount, isRefund) {
  if (!isRefund && amount < 0)
    throw new Error('Payments must be positive');
  if (isRefund && amount > 0)
    throw new Error('Refunds must be negative');
}
export function enforceCurrency(paymentCurrency, accountCurrency) {
  if (paymentCurrency !== accountCurrency)
    throw new Error('Currency mismatch');
}
export function enforceAccounts({from, to}, accounts) {
  if (!accounts[from] || !accounts[to]) throw new Error('Account missing (from/to)');
}
export function enforceAllowlist(to, allowlist) {
  if (!allowlist.has(to)) throw new Error('Recipient is not allowlisted');
}
export function enforcePaymentCap(amount, cap) {
  if (Math.abs(amount) > cap) throw new Error('Payment exceeds per-payment cap');
}
export function enforceDoubleEntry(posting, ledger) {
  const { currency, amount, from, to } = posting;
  if (ledger.accounts[from].currency !== currency || ledger.accounts[to].currency !== currency)
    throw new Error('Currency does not match double-entry accounts');
  const entries = [{ account: from, amount: -amount }, { account: to, amount }];
  if (entries.reduce((sum, e) => sum + e.amount, 0) !== 0) throw new Error('Double-entry not balanced');
}
