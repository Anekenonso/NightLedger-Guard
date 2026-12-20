import { createServer as createHttpServer } from "node:http";
import { pathToFileURL } from "node:url";
import { verifyStripeSignature } from "./stripe-webhook.js";

const SERVICE = "nightledger-payments";
const MAX_WEBHOOK_BYTES = 256 * 1024;

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(payload),
    "cache-control": "no-store",
  });
  res.end(payload);
}

function readRawBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > limit) {
        reject(Object.assign(new Error("payload too large"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

export function createServer(options = {}) {
  const webhookSecret =
    options.webhookSecret ?? process.env.STRIPE_WEBHOOK_SECRET ?? "";
  return createHttpServer(async (req, res) => {
    try {
      const url = new URL(req.url || "/", "http://localhost");
      const path = url.pathname;

      if (path === "/run-log") {
        try {
          const { openDb, restoreState } = await import("../runner/db.js");
          const db = await openDb(process.env.DATABASE_URL);
          const saved = db ? await restoreState(db, process.env.DB_STATE_ID || "nightledger") : null;
          res.writeHead(saved ? 200 : 404, { "content-type": "text/plain" });
          res.end(saved ? saved.log : "no run log yet");
        } catch { res.writeHead(500, { "content-type": "text/plain" }); res.end("run log unavailable"); }
        return;
      }
      if (path === "/health") {
        if (req.method !== "GET") {
          return sendJson(res, 405, { ok: false, error: "method not allowed" });
        }
        return sendJson(res, 200, {
          ok: true,
          service: SERVICE,
          timestamp: new Date().toISOString(),
        });
      }

      if (path === "/") {
        if (req.method !== "GET") {
          return sendJson(res, 405, { ok: false, error: "method not allowed" });
        }
        return sendJson(res, 200, {
          ok: true,
          service: SERVICE,
          name: "NightLedger Guard payments service",
          status: "running",
          stripe: webhookSecret ? "test mode webhook configured" : "test mode not yet connected",
        });
      }

      if (path === "/webhooks/stripe") {
        if (req.method !== "POST") {
          return sendJson(res, 405, { ok: false, error: "method not allowed" });
        }
        const rawBody = await readRawBody(req, MAX_WEBHOOK_BYTES);
        if (!webhookSecret) {
          return sendJson(res, 501, {
            ok: false,
            error: "stripe webhook not configured yet",
          });
        }
        const verdict = verifyStripeSignature(
          rawBody,
          req.headers["stripe-signature"],
          webhookSecret,
        );
        if (!verdict.ok) {
          return sendJson(res, 400, { ok: false, error: verdict.reason });
        }
        let event;
        try {
          event = JSON.parse(rawBody.toString("utf8"));
        } catch {
          return sendJson(res, 400, { ok: false, error: "invalid json" });
        }
        return sendJson(res, 200, {
          ok: true,
          received: true,
          eventId: typeof event.id === "string" ? event.id : null,
          eventType: typeof event.type === "string" ? event.type : null,
        });
      }

      return sendJson(res, 404, { ok: false, error: "not found" });
    } catch (err) {
      const status = err && err.status === 413 ? 413 : 500;
      if (!res.headersSent) {
        sendJson(res, status, {
          ok: false,
          error: status === 413 ? "payload too large" : "internal error",
        });
      } else {
        res.end();
      }
    }
  });
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  const port = Number(process.env.PORT) || 8080;
  createServer().listen(port, "0.0.0.0", () => {
    console.log(`${SERVICE} listening on 0.0.0.0:${port}`);
  });
}
