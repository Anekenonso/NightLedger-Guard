import { createHmac, timingSafeEqual } from "node:crypto";

// Verify a Stripe webhook signature (Stripe-Signature: t=...,v1=...).
// Signed payload is `${t}.${rawBody}`, HMAC-SHA256 with the endpoint
// secret. Returns { ok, reason } and never throws on bad input.
export function verifyStripeSignature(rawBody, header, secret, options = {}) {
  const toleranceSeconds = options.toleranceSeconds ?? 300;
  const nowSeconds = options.nowSeconds ?? Math.floor(Date.now() / 1000);
  if (!secret) return { ok: false, reason: "not configured" };
  if (!header || typeof header !== "string") {
    return { ok: false, reason: "missing signature header" };
  }
  let timestamp = null;
  const signatures = [];
  for (const part of header.split(",")) {
    const [key, value] = part.split("=", 2).map((s) => s && s.trim());
    if (key === "t") timestamp = Number(value);
    if (key === "v1" && value) signatures.push(value);
  }
  if (!Number.isFinite(timestamp) || signatures.length === 0) {
    return { ok: false, reason: "malformed signature header" };
  }
  if (Math.abs(nowSeconds - timestamp) > toleranceSeconds) {
    return { ok: false, reason: "timestamp outside tolerance" };
  }
  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.`)
    .update(rawBody)
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  for (const signature of signatures) {
    const candidate = Buffer.from(signature, "utf8");
    if (candidate.length === expectedBuf.length &&
        timingSafeEqual(candidate, expectedBuf)) {
      return { ok: true, reason: "verified" };
    }
  }
  return { ok: false, reason: "signature mismatch" };
}
