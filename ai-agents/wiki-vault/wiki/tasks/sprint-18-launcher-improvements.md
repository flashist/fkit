# Sprint 18 — Launcher improvements

**Source**: `ai-agents/sprints/sprint-18.md`
**Status**: in-progress
**Sprint/Tag**: Sprint 18 · opened 2026-12-25

## Goal

Make Codex launches faster and more predictable. Bare `fkit` should open Lead while preserving fresh-project intake. Explicit roles should skip the picker and intake. Keep local wrappers and the Claude picker unchanged.

## Key Changes

The owner placed `0555` first and retargeted `0382` (explicit Coder) and `0144` (reject retired team arguments) to Codex. Both checks belong in `test/codex-runtime.test.js`. The original Claude gaps remain. The board keeps the 120-second default test budget and excludes new test files, prove-red cases and mutations.

On 2026-12-26 the owner requeued `0555` and `0382`, retaining prior work, first attempts and the offline Claude launch check (R1). Investigation `0564` took precedence. The later ruling puts the test-only repair `0565` ahead of all three launcher tasks. Their original rows name only `0564`. The addendum records both dependencies.

## Outcome

The board remains in progress with one task done, `0564` (agent-closed — not owner-verified). The four backlog tasks are ordered by dependency first, then rank — `0565`, `0555`, `0382`, `0144`. Earlier verification permissions do not cover `0565`. Sprint 19 records the Sprint 18 loop as stopped.

## Related

- [[tasks/investigate-lead-board-response-order]]
- [[tasks/add-backlog-board-default-for-unsprinted-task-briefs]]
- [[tasks/sprint-19-clear-instructions-for-the-owner]]
