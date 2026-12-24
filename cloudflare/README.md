# Cloudflare pilot (original JengaForge)

This optional Worker uses the existing Express API behind the Cloudflare Node HTTP bridge. Static assets are built from the same Vite app. Only `dist/` is uploaded as public assets; private bundles from `build-artifacts/` are excluded. Browser headers come from `vercel.json`. The Worker is not attached to a domain and has no public Worker URL enabled in this config.

```sh
npm ci
npm run build
npx --yes wrangler@4.173.1 deploy --dry-run
npx --yes wrangler@4.173.1 dev --port 8787
# From another terminal, with a fresh disposable local persistence directory:
node cloudflare/smoke.mjs http://127.0.0.1:8787
```

The existing Express MemoryStore initializes global timers unsupported by Workers. The Cloudflare adapter uses a SQLite-backed Durable Object per scope and normalized IP. Fixed windows and numeric caps are unchanged: 200/15 min API, 30/min chat, 10/min workflow. The request cap is enforced independently of the AI flag; hosted AI is unconditionally off on the Worker. A missing rate-counter binding fails closed. Only Cloudflare's visitor address is used; leave Workers subrequests/other proxy paths out of the preview until their trust boundary is reviewed. An alarm removes expired counter state without storing raw IPs in Durable Object data.

Before moving any traffic: connect an authorized Cloudflare account, enable a protected staging hostname, check Firebase Auth with a staging project, and verify private stack save/reload/delete. Check actual Workers/Durable Objects usage and limits. No DNS switch or production Firebase changes are included.
