// Allowlist utility
export class Allowlist {
  constructor(allowed) {
    this.set = new Set(allowed);
  }
  has(val) {
    return this.set.has(val);
  }
}
