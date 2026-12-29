# Check that Codex rejects `team` and `team room` without opening a session

## ID
0144

## Sprint
Sprint 18

## Priority
3

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

The Codex launcher must reject both retired command forms before opening a session.
A nonzero exit alone cannot show whether the launcher passed a stray argument to a session.

**Origin.** [0139](../../done/0139-reorder-launcher-menu-lead-first-and-rename-label/review.md)
reverted the Claude aliases after the second word, `room`, reached Claude as an initial
prompt. [0140's review](../../done/0140-retire-team-room-in-docs-and-agent-definitions/review.md)
carried the missing CLI checks forward to this brief. Filing 0144 met the follow-up request.
The original Claude exit-2 and zero-session coverage remains unaddressed.

## What to build

Extend only `test/codex-runtime.test.js`. Use the public `bin/fkit` entry with the Codex
runtime and a working setup and preflight. Observe all session launches independently
for each invocation. Pass `team` and `room` as separate arguments in the second case.

| Invocation | Exit code | Sessions opened |
|---|---|---|
| `fkit team` | 1 | 0 |
| `fkit team room` | 1 | 0 |

## Verification steps

1. Run the Codex runtime suite. Verify each invocation reaches the unknown-command error,
   exits with exactly 1 and records zero session launches. A setup failure cannot count
   as rejection.
2. Run default `npm test` and record the result and duration against the 120-second budget.
3. Check the task diff touches only the existing runtime test file. Report any unexpected
   launcher behavior separately.

## Notes

- **Depends on:** [0564](../../done/0564-investigate-lead-board-response-order/brief.md), [0565](../../done/0565-stabilize-the-lead-board-lookup-timing-fixture/brief.md)
- **Blocks:** nothing
- On 2026-08-03 the owner ruled via `AskUserQuestion` in a Lead session to keep
  [0146](../../done/0146-correct-the-false-menu-pick-claim-in-0139s-accepted-residual/brief.md)
  separate. [Sprint 2](../../../sprints/done/sprint-2.md) moved the two briefs to Backlog
  separately. The historical record correction stays outside this task.
- [0145](../../backlog/0145-pty-driven-menu-pick-coverage-for-the-launcher/brief.md) covers the Claude
  menu separately and stays unscheduled. Its reference to 0144 predates the Codex decision.
- The [Sprint 18 planning decision](../../../sprints/done/sprint-18.md) of 2026-12-25 retargets
  this task to Codex only. Keep both launchers unchanged.
- [ADR-057 §§D2–D3, D10](../../../knowledge-base/decisions/adr-057-fkits-tests-cover-shipped-script-behaviour-only.md)
  applies. No new test files, prove-red cases or mutations. Default `npm test` must pass
  within two minutes on an idle Mac.
