import type { Store } from "express-rate-limit";
import { ratePolicies, type RateScope } from "./security.js";

type LimiterNamespace = {
  idFromName(name: string): unknown;
  get(id: unknown): { fetch(url: string, init: RequestInit): Promise<Response> };
};

export type RateCounter = { hits: number; resetAt: number };

export function advanceCounter(
  existing: RateCounter | undefined, action: "increment" | "decrement",
  now: number, scope: RateScope,
): RateCounter {
  const policy = ratePolicies[scope];
  const active = existing && existing.resetAt > now;
  const hits = active ? existing.hits : 0;
  return {
    // Saturation avoids extra durable writes when a client is already blocked.
    hits: Math.max(0, Math.min(policy.limit + 1, hits + (action === "increment" ? 1 : -1))),
    resetAt: active ? existing.resetAt : now + policy.windowMs,
  };
}

export function createWorkersRateStore(namespace: () => LimiterNamespace, scope: RateScope): Store {
  async function call(key: string, action: string) {
    try {
      const binding = namespace();
      const id = binding.idFromName(`${scope}:${key}`);
      const response = await binding.get(id).fetch("https://limiter.internal/counter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scope, action }),
      });
      if (!response.ok) throw new Error("Counter request failed");
      return response;
    } catch {
      const error = new Error("Rate limit storage is unavailable");
      error.name = "RateLimitStorageUnavailable";
      throw error;
    }
  }

  return {
    prefix: `${scope}:`,
    async increment(key) {
      const response = await call(key, "increment");
      try {
        const result = await response.json() as RateCounter;
        if (!Number.isSafeInteger(result?.hits) || result.hits < 1 ||
          !Number.isSafeInteger(result.resetAt) || result.resetAt <= 0) {
          throw new Error("Invalid counter reply");
        }
        return { totalHits: result.hits, resetTime: new Date(result.resetAt) };
      } catch {
        const error = new Error("Rate limit storage is unavailable");
        error.name = "RateLimitStorageUnavailable";
        throw error;
      }
    },
    async decrement(key) { await call(key, "decrement"); },
    async resetKey(key) { await call(key, "reset"); },
  };
}
