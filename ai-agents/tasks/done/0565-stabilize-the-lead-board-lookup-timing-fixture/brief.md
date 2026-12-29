# Stabilize the Lead board lookup timing fixture

## ID
0565

## Sprint
Sprint 18

## Priority
5

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

[0564](../../done/0564-investigate-lead-board-response-order/worklog.md) left the suite
failure unexplained. In a subsequent Coder trace relayed by Lead, two synchronous Coder
launches and 129 synchronous Stop hook calls kept the test process busy. In timeout
mode the waiting marker appeared at 53 ms but the fixture saw it at 6,130 ms, after
the 1,500 ms deadline. The poll accepted the stale marker. Lookup reply 3 had already
gone out before ping 4 was sent. In isolation ping went out at 55 ms and reply 4
arrived before 3. The server answered promptly in both traces. R1 had already finished.

The ordinary focused run passed. Codex runtime and default tests each failed on 3
before 4. Instrumentation can affect scheduling, so the exact blocker and mode in
those ordinary runs remain unproven. The busy Mac's 121.54 s default run leaves
the idle-Mac budget and CI unverified.

## What to build

In `test/codex-runtime.test.js` only, isolate the existing “Lead board lookup is
scoped, disposable and single-use across MCP calls” case from synchronous sibling
work so it sends ping while lookup is pending. Keep the existing case in the
ordinary suite. Preserve production behavior, all deadlines, strict reply order,
R1 (the offline Claude launch check) and the existing 0382 work.

No relaxed assertions, retries to hide failures, new test files, mutations,
prove-red cases, permanent diagnostics or unrelated repairs.

## Verification steps

1. Compare with the starting working tree. Confirm only the fixture isolation
   changed and explain why synchronous siblings cannot stall the pending ping.
2. Run `node --test --test-name-pattern='Lead board lookup' test/codex-runtime.test.js`.
   Confirm the case runs, access stays scoped and single-use, and ping 4 must
   answer before lookup 3 while pending. Check cancellation, server kill and
   timeout, both child and supervisor exits, and the follow-up ping where applicable.
3. Run `node --test test/codex-runtime.test.js` and default `npm test` separately,
   without tracing. Require both to pass with the board case, R1 and 0382 intact.
   Record exit, pass/fail/skip counts, wall time, machine and load for each run.
4. Assess default `npm test` against the 120 s idle-Mac limit separately from
   correctness. Time it on an idle Mac or mark the budget unverified. Flag all
   failures, skips, overruns, access limits and unverified checks, including CI.

## Notes

- **Depends on:** nothing
- **Blocks:** [0555](../../done/0555-launch-lead-directly-with-bare-fkit/brief.md), [0382](../../done/0382-pin-the-fresh-tree-explicit-role-guard-with-a-regression-test/brief.md), [0144](../../done/0144-pin-the-team-team-room-rejection-with-cli-contract-tests/brief.md)
- [Sprint 18 ruling](../../../sprints/done/sprint-18.md) puts this repair first.
  Earlier listener and terminal permission covered 0555, 0382 and 0144 only.
  Temporary tracing was specific to 0555. Neither permission carries over to 0565.
- [ADR-057 §§D2–D3, D10](../../../knowledge-base/decisions/adr-057-fkits-tests-cover-shipped-script-behaviour-only.md)
  governs test scope and timing.

⚠️ Priority 5 is append rank, NOT a merit ranking — flagged for owner confirmation.
**On merit this belongs directly below 0564**, because the repair follows the investigation
and must run before all three open launcher tasks.
