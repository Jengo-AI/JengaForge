import assert from "node:assert/strict";

const local = new URL(process.argv[2] ?? "http://127.0.0.1:8787");
assert.equal(local.protocol, "http:");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(local.hostname), "Run only against a disposable local Worker.");
const edge = (path, client = "192.0.2.8", options = {}) => fetch(new URL(path, local), {
  ...options, signal: AbortSignal.timeout(5000),
  headers: { "CF-Connecting-IP": client, ...options.headers },
});
const status = async (request, expected) => {
  const response = await request;
  assert.equal(response.status, expected, `Unexpected HTTP status at ${new URL(response.url).pathname}`);
  return response;
};
if (!process.argv.includes("--api-only")) {
  const html = await status(edge("/"), 200);
  assert.match(html.headers.get("content-type") ?? "", /text\/html/);
  assert.ok(html.headers.get("Content-Security-Policy"));
}
const health = await status(edge("/api/health"), 200);
assert.equal((await health.json()).status, "ok");
const catalog = await status(edge("/api/v2/tools?limit=1"), 200);
assert.ok((await catalog.json()).data.length);
const miss = await status(edge("/api/__smoke_missing__"), 404);
assert.match(miss.headers.get("content-type") ?? "", /application\/json/);
const post = { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt: "Local fixture" }) };
for (let i = 0; i < 10; i++) await status(edge("/api/workflow/suggest", undefined, post), 503);
const limited = await status(edge("/api/workflow/suggest", undefined, post), 429);
assert.ok(Number(limited.headers.get("Retry-After")) > 0);
await status(edge("/api/workflow/suggest", "192.0.2.9", post), 503);
await status(edge("/api/health"), 200);
console.log("Cloudflare Worker smoke passed: catalog, JSON routing, AI off, scoped limit and Retry-After.");
