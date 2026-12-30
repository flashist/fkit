# Sprint 18 — Launcher improvements

**Source**: `ai-agents/sprints/done/sprint-18.md`
**Status**: done
**Sprint/Tag**: Sprint 18 · opened 2026-12-25 · closed 2026-12-29

## Goal

Make Codex launches faster and more predictable. Bare `fkit` should open Lead while preserving fresh-project intake. Explicit roles should skip the picker and intake. Keep local wrappers and the Claude picker unchanged.

## Key Changes

The owner placed `0555` first and retargeted `0382` (explicit Coder) and `0144` (reject retired team arguments) to Codex. Both checks belong in `test/codex-runtime.test.js`. The original Claude gaps remain. The board keeps the 120-second default test budget and excludes new test files, prove-red cases and mutations.

On 2026-12-26 the owner requeued `0555` and `0382`, retaining prior work, first attempts and the offline Claude launch check (R1). Investigation `0564` took precedence. The later ruling puts the test-only repair `0565` ahead of all three launcher tasks. Their original rows name only `0564`. The addendum records both dependencies.

## Outcome

**Closed 2026-12-29 by `/fkit-sprint-done`. All five tasks and the sprint are Done (agent-closed — not owner-verified).** At closure no sprint was active. The owner subsequently activated Sprint 19 on 2026-12-29. Its earlier stop note records the planning context. No approval, verification permission or authority for live diagnostics carries over.

🟡 Partial review ⚠️ [NOT model-diverse — INCOMPLETE] Lead reported shared `gpt-6.3-astra` on `0144`, `0382`, `0555` and `0565`. Both code review passes for each of `0144` and `0382` were usable, reasoning only, clean and closed out. Under ADR-065 shared models alone require a warning. All other gates stand. The owner separately authorized agent closure of `0564` with its historical partial review.

The fixture repair cleared the earlier stop. Bare interactive Codex launches now default to Lead. The two regression checks cover explicit Coder and rejected team arguments. Lead reported `0144` default `npm test` at 1,060 passed, 0 failed and 1 optional skip in 136.93 seconds under load. That exceeds 120 seconds. The idle-Mac budget and CI remain unverified. The original Claude coverage gaps remain open.

## Related

- [[tasks/launch-lead-directly-with-bare-fkit]]
- [[tasks/pin-the-fresh-tree-explicit-role-guard-with-a-regression-test]]
- [[tasks/pin-the-team-team-room-rejection-with-cli-contract-tests]]
- [[tasks/investigate-lead-board-response-order]]
- [[tasks/stabilize-the-lead-board-lookup-timing-fixture]]
- [[tasks/add-backlog-board-default-for-unsprinted-task-briefs]]
- [[tasks/sprint-19-clear-instructions-for-the-owner]]
