---
name: implement
description: Implement an agreed feature or bug fix in small verified steps from a spec, ticket, or explicit request.
---
# Implement the agreed change

1. Extract observable acceptance criteria from the request or issue. Check AGENTS.md, CONTRIBUTING.md, and the actual scripts and CI workflows before editing.
2. Add or update the narrowest meaningful test first where a test seam exists. Observe failure for the intended reason, make the smallest coherent change, then confirm the same check passes.
3. Run the repository's applicable test, lint, typecheck, and build gates. For user-facing changes, verify the actual entry point using isolated test data if available.
4. Review the diff for both repository standards and acceptance criteria. Keep unrelated edits out, and report everything not run or not verified. Do not merge past failed or missing required checks.
