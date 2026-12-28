# Investigate Lead board response order

## ID
0564

## Sprint
Sprint 18

## Priority
4

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

The [0555 worklog](../../backlog/0555-launch-lead-directly-with-bare-fkit/worklog.md) records two
suite failures and an isolated pass for “Lead board lookup is scoped, disposable and
single-use across MCP calls”. The owner retained the offline Claude launch check (R1).

On 2026-12-26 Lead relayed Coder's 0382 reruns with local listeners outside the sandbox
on a busy Mac. `node --test test/codex-runtime.test.js` passed 44 of 45 in 121.53 s.
`npm test` had 1056 passes, one failure and one optional skip in 131.59 s. R1 and
0382 passed twice. Both runs got lookup reply 3 while expecting ping reply 4 at
`test/codex-runtime.test.js:2340` (`boardLinkTransport`, first ping after the waiting
signal). Delaying ping offline reproduced 3 before 4. The cause in the suites is unknown.

## What to build

Report one diagnosis in the task worklog. Trace lookup start, the waiting signal,
ping dispatch, expiry or cancellation and reply order in the fixture and
`codex/server.mjs`. Determine whether the test can send ping too late or the runtime
fails to answer while lookup is pending. Consider both if the evidence warrants it.
Give the smallest justified repair recommendation and steps to verify it separately.

Investigation only. Use existing evidence and bounded offline checks within current
permissions. No repairs, source edits, new tests, extra files for probes or permission
expansion. Keep R1 and the existing assertions intact.

## Verification steps

1. Show the event sequence and supporting observations for the failing order and
   compare with a passing case. Distinguish actual runs from induced delays. Identify
   any missing timing evidence and the smallest check that would resolve it.
2. State confidence in the cause, competing explanations and what would disprove it.
   Report an inconclusive result if necessary. Assess the default suite's 120 s
   idle-Mac budget separately from the ordering failure.
3. Explain how to verify a proposed repair with the focused case and both suites.
   Require a responsive ping during a pending lookup, single-use access, cancellation,
   timeout and child cleanup. Confirm runtime and test sources stayed unchanged.

## Notes

- **Depends on:** nothing
- **Blocks:** [0555](../../backlog/0555-launch-lead-directly-with-bare-fkit/brief.md), [0382](../../backlog/0382-pin-the-fresh-tree-explicit-role-guard-with-a-regression-test/brief.md), [0144](../../backlog/0144-pin-the-team-team-room-rejection-with-cli-contract-tests/brief.md)
- [Sprint 18 ruling](../../../sprints/sprint-18.md) places this investigation first.
  Review findings with the owner before scoping any repair.
- [ADR-057](../../../knowledge-base/decisions/adr-057-fkits-tests-cover-shipped-script-behaviour-only.md)
  governs test scope and timing.

⚠️ Priority 4 is append rank, NOT a merit ranking — flagged for owner confirmation.
**On merit this belongs first, directly above 0555**, because all three launcher tasks
need the board failure explained before they proceed.
