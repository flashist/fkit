# Check that Codex rejects `team` and `team room` without opening a session

**Source**: `ai-agents/tasks/done/0144-pin-the-team-team-room-rejection-with-cli-contract-tests/brief.md`
**Status**: done
**Sprint/Tag**: Sprint 18 · 0144 · P3 · fkit-coder

## Goal

Prove that both retired command forms fail before Codex opens a session. An exit code alone would miss a stray prompt reaching a session.

## Key Changes

In `test/codex-runtime.test.js`, a successful Coder launch first proves the session recorder works. The fixture clears the log for each invocation. Both `fkit team` and `fkit team room` (two separate arguments) must report an unknown command, exit 1 and leave the log empty. Setup failure cannot satisfy the check.

## Outcome

Done (agent-closed — not owner-verified). The 2026-12-25 ruling moved this check to Codex. Sprint 2’s original Claude exit-2 and zero-session gap remains open. The old reference in unscheduled Claude menu task `0145` predates the change. Historical correction `0146` stayed separate.

## Related

- [[tasks/sprint-18-launcher-improvements]]
- [[tasks/launch-lead-directly-with-bare-fkit]]
- [[tasks/investigate-lead-board-response-order]]
- [[tasks/stabilize-the-lead-board-lookup-timing-fixture]]
- [[systems/testing-and-verification]]
- [[tasks/sprint-2-remove-omnigent]]
- [[tasks/reorder-launcher-menu-lead-first-and-rename-label]]
- [[tasks/retire-team-room-in-docs-and-agent-definitions]]
