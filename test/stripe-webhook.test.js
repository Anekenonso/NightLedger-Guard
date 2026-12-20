import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { verifyStripeSignature } from "../src/payments/stripe-webhook.js";
import { createServer } from "../src/payments/server.js";

const SECRET = "whsec_test_example_only";
function sign(body, secret = SECRET, t = Math.floor(Date.now() / 1000)) {
  const sig = createHmac("sha256", secret).update(`${t}.`).update(body).digest("hex");
  return `t=${t},v1=${sig}`;
}

test("valid signature verifies", () => {
  const body = Buffer.from(JSON.stringify({ id: "evt_1", type: "x" }));
  assert.equal(verifyStripeSignature(body, sign(body), SECRET).ok, true);
});

test("tampered body fails", () => {
  const body = Buffer.from(JSON.stringify({ id: "evt_1" }));
  const header = sign(body);
  assert.equal(verifyStripeSignature(Buffer.from("{}"), header, SECRET).ok, false);
});

test("wrong secret fails", () => {
  const body = Buffer.from("{}");
  assert.equal(verifyStripeSignature(body, sign(body, "whsec_other"), SECRET).ok, false);
});

test("stale timestamp fails", () => {
  const body = Buffer.from("{}");
  const old = Math.floor(Date.now() / 1000) - 3600;
  assert.equal(verifyStripeSignature(body, sign(body, SECRET, old), SECRET).ok, false);
});

test("missing header fails", () => {
  assert.equal(verifyStripeSignature(Buffer.from("{}"), undefined, SECRET).ok, false);
});

test("server accepts signed webhook and rejects unsigned", async () => {
  const server = createServer({ webhookSecret: SECRET });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const payload = JSON.stringify({ id: "evt_123", type: "payment_intent.succeeded" });
    const good = await fetch(`${base}/webhooks/stripe`, {
      method: "POST", body: payload,
      headers: { "content-type": "application/json", "stripe-signature": sign(payload) },
    });
    assert.equal(good.status, 200);
    assert.equal((await good.json()).eventId, "evt_123");
    const bad = await fetch(`${base}/webhooks/stripe`, {
      method: "POST", body: payload,
      headers: { "content-type": "application/json" },
    });
    assert.equal(bad.status, 400);
  } finally {
    await new Promise((r) => server.close(r));
  }
});
