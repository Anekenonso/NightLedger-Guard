import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "../src/payments/server.js";

let server;
let base;

before(async () => {
  server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test("GET /health returns ok JSON", async () => {
  const res = await fetch(`${base}/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.service, "nightledger-payments");
  assert.ok(body.timestamp);
});

test("GET / returns honest status", async () => {
  const res = await fetch(`${base}/`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.match(body.name, /NightLedger Guard/);
  assert.match(body.stripe, /not yet connected/);
});

test("POST /webhooks/stripe returns 501 not configured", async () => {
  const res = await fetch(`${base}/webhooks/stripe`, {
    method: "POST",
    body: JSON.stringify({ type: "payment_intent.succeeded" }),
    headers: { "content-type": "application/json" },
  });
  assert.equal(res.status, 501);
  const body = await res.json();
  assert.equal(body.ok, false);
});

test("unknown path returns JSON 404", async () => {
  const res = await fetch(`${base}/nope`);
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.ok, false);
});

test("wrong method returns 405", async () => {
  const res = await fetch(`${base}/health`, { method: "POST" });
  assert.equal(res.status, 405);
});
