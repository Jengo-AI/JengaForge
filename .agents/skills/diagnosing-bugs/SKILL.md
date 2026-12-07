---
name: diagnosing-bugs
description: Diagnose a reproducible bug or performance regression in this repository before proposing a fix.
---
# Diagnose a bug

1. State the actual and expected behavior. Find the affected entry point, test setup, and relevant repository guidance.
2. Create the smallest deterministic failing check using local fixtures or an isolated preview. Prefer a test at the user's entry point when practical. Do not copy private production data or credentials, or test destructively against production.
3. List likely causes, then change one variable at a time. Record the shortest command and enough redacted output to explain the verified cause. If the symptom cannot be reproduced, mark the diagnosis as unverified.
4. Preserve the failing check as a regression test where practical. Hand off the failing check, conditions, and expected behavior to the implementation pass.
