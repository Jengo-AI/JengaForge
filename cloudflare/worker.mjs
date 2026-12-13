import { env, DurableObject } from "cloudflare:workers";
import { httpServerHandler } from "cloudflare:node";
import { isIP } from "node:net";
import express from "express";
import { configureSecurity, createRateLimiters, errorHandler, requestLogger } from "../server/middleware/security.ts";
import { advanceCounter, createWorkersRateStore } from "../server/middleware/workersRateLimitStore.ts";
import { createApiRouter } from "../server/routes/apiRoutes.ts";

export class ApiRateCounter extends DurableObject {
  async fetch(request) {
    if (request.method !== "POST" || new URL(request.url).pathname !== "/counter") {
      return new Response(null, { status: 404 });
    }
    const { scope, action } = await request.json();
    if (!["api", "chat", "workflow"].includes(scope) || !["increment", "decrement", "reset"].includes(action)) {
      return new Response(null, { status: 400 });
    }
    if (action === "reset") {
      await this.ctx.storage.delete("counter");
      return new Response(null, { status: 204 });
    }
    const result = await this.ctx.storage.transaction(async (txn) => {
      const prior = await txn.get("counter");
      const next = advanceCounter(prior, action, Date.now(), scope);
      if (!prior || prior.hits !== next.hits || prior.resetAt !== next.resetAt) {
        await txn.put("counter", next);
      }
      if (!prior || prior.resetAt !== next.resetAt) await txn.setAlarm(next.resetAt);
      return next;
    });
    return Response.json(result);
  }

  async alarm() {
    await this.ctx.storage.transaction(async (txn) => {
      const current = await txn.get("counter");
      if (!current) return;
      if (current.resetAt <= Date.now()) await txn.delete("counter");
      else await txn.setAlarm(current.resetAt);
    });
  }
}

const app = express();
const clientIp = (req) => req.get("CF-Connecting-IP") ?? "";
const limiters = createRateLimiters({ clientIp, store: (scope) => createWorkersRateStore(() => env.API_LIMITER, scope) });

configureSecurity(app, { workers: true });
app.use(requestLogger);
app.use("/api", (req, res, next) => {
  // Cloudflare supplies this address for incoming visitor traffic. Never infer it from forwarded headers.
  if (!isIP(clientIp(req))) {
    res.status(400).json({ error: "Missing client address." });
    return;
  }
  next();
}, limiters.apiLimiter, createApiRouter({ ...limiters, enableAi: false }));
app.use((_req, res) => res.status(404).json({ error: "API route not found." }));
app.use(errorHandler);
app.listen(3000);
export default httpServerHandler({ port: 3000 });
