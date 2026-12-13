import assert from "node:assert/strict";
import { test } from "node:test";
import { advanceCounter, createWorkersRateStore } from "../server/middleware/workersRateLimitStore";

test("Workers counter preserves fixed windows, saturates and resets", () => {
  const first = advanceCounter(undefined, "increment", 10_000, "workflow");
  assert.deepEqual(first, { hits: 1, resetAt: 70_000 });
  assert.deepEqual(advanceCounter({ ...first, hits: 11 }, "increment", 11_000, "workflow"), { hits: 11, resetAt: 70_000 });
  assert.deepEqual(advanceCounter({ ...first, hits: 11 }, "decrement", 12_000, "workflow"), { hits: 10, resetAt: 70_000 });
  assert.deepEqual(advanceCounter(first, "increment", 70_000, "workflow"), { hits: 1, resetAt: 130_000 });
  assert.deepEqual(advanceCounter(undefined, "increment", 10_000, "api"), { hits: 1, resetAt: 910_000 });
});

test("Workers store isolates scopes and rejects missing, failed and malformed replies", async () => {
  const keys: string[] = [];
  let reply = () => Response.json({ hits: 1, resetAt: 70_000 });
  const namespace = () => ({
    idFromName: (name: string) => { keys.push(name); return name; },
    get: () => ({ fetch: async () => reply() }),
  });
  const generic = createWorkersRateStore(namespace, "api");
  const workflow = createWorkersRateStore(namespace, "workflow");
  assert.equal((await generic.increment("192.0.2.1"))?.totalHits, 1);
  assert.equal((await workflow.increment("192.0.2.1"))?.resetTime?.getTime(), 70_000);
  assert.deepEqual(keys, ["api:192.0.2.1", "workflow:192.0.2.1"]);
  reply = () => Response.json({ hits: 0, resetAt: 0 });
  await assert.rejects(async () => workflow.increment("192.0.2.1"), { name: "RateLimitStorageUnavailable" });
  reply = () => new Response(null, { status: 503 });
  await assert.rejects(async () => workflow.increment("192.0.2.1"), { name: "RateLimitStorageUnavailable" });
  const unavailable = createWorkersRateStore(() => { throw new Error("Missing binding"); }, "api");
  await assert.rejects(async () => unavailable.increment("192.0.2.1"), { name: "RateLimitStorageUnavailable" });
});
