---
name: code-review
description: Review a pull request or working diff against both repository standards and its acceptance criteria.
---
# Review on two axes

1. Pin the exact base and head. Read the diff, its originating request or issue, the relevant repository guidance, and CI results for that head.
2. **Standards pass:** Check behavior, tests, error handling, privacy, and deployment compatibility where relevant. Report concrete regressions, not stylistic preferences already enforced by tooling.
3. **Spec pass:** Compare each acceptance criterion with the changed behavior and available evidence. Mark any criterion or verification that is missing; do not guess a spec.
4. Lead with actionable findings and file/line references. If no issues are found, state that and list untested paths. A review does not replace CI or a required approval.
