# Community catalog rollout

Adds [Whizi](https://whizi.io/docs/plans-and-limits/), [ChatSequel](https://vertexforth.com/en/prax9/chatsequel/), and [Xquik](https://docs.xquik.com/mcp/overview) without assigning unaudited editorial scores. The API returns `null` for those entries' unpublished scores and metrics; existing scores are unchanged.

GitHub runs the app and Firestore emulator checks; the Vercel deployment does not publish Firebase rules.

1. Check the preview API and catalog, then verify CI, CodeQL, and dependency review. Preview must not write to the production database.
2. In the existing production Firebase project (`jengaforge`), compare the active rules with the PR. They must match except for the three new tool IDs in the canonical allowlist. If they differ elsewhere, stop and reconcile instead of replacing live rules.
3. Publish and verify those additive IDs in the active rules **before** merging to Vercel production. Do not change project, authentication, indexes, or access policy.
4. Verify production health and catalog search and save all three tools in a disposable, private stack using an authorized test session. Reload, verify the list, and delete the stack. Close the suggestion issues only once the listings are confirmed live.

If the web release is rolled back, retain the canonical IDs in the live rules so any newly saved stacks remain valid.
