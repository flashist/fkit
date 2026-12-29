# Check that explicit `fkit coder` opens only Coder on a fresh Codex project

## ID
0382

## Sprint
Sprint 18

## Priority
2

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

On a fresh project, an explicit `fkit coder` must honor the requested role. Only a bare
interactive launch should trigger fresh-project intake. Changing the default launch in
[0555](../../done/0555-launch-lead-directly-with-bare-fkit/brief.md) must preserve that distinction.

**Origin.** [0379's review](../../done/0379-start-the-lead-session-not-the-producer-after-a-fresh-projects-cold-start/review.md)
found the pre-existing Claude coverage gap in round 1 (R3). The explicit-role path was
[checked manually](../../done/0379-start-the-lead-session-not-the-producer-after-a-fresh-projects-cold-start/worklog.md).
On 2026-09-07 the owner chose "Split to a follow-up brief (Rec)" via `AskUserQuestion`.
Filing 0382 met that request. The original Claude guard still lacks the requested regression
coverage, and a change to that guard still reopens the review finding.

## What to build

Extend only `test/codex-runtime.test.js`. Use its interactive fixture with a fresh project,
an available questionnaire and no pre-existing intake. Launch `bin/fkit coder` with the
Codex runtime and successful setup and preflight.

- Record every session launch. Require exactly one, with the role locked to `fkit-coder`.
  No Producer, Lead or second session.
- Check the launch output for absence of the role menu and selection prompt. Observe
  questionnaire invocation directly in the fixture and require zero calls. Simulating a
  terminal on Node's stdin can leave the shell without a terminal, so a missing
  `.fkit/intake.md` alone cannot show that the questionnaire was skipped.

## Verification steps

1. Run the Codex runtime suite. Confirm the fresh explicit launch succeeds without a menu
   or questionnaire and the complete session log contains only Coder.
2. Run default `npm test` and record the result and duration against the 120-second budget.
3. Check the task diff touches only the existing runtime test file. Report any unexpected
   launcher behavior separately.

## Notes

- **Depends on:** [0564](../../done/0564-investigate-lead-board-response-order/brief.md), [0565](../../done/0565-stabilize-the-lead-board-lookup-timing-fixture/brief.md)
- **Blocks:** nothing
- The [Sprint 18 planning decision](../../../sprints/done/sprint-18.md) of 2026-12-25 retargets
  this task to Codex only. Keep both launchers unchanged.
- [ADR-057 §§D2–D3, D10](../../../knowledge-base/decisions/adr-057-fkits-tests-cover-shipped-script-behaviour-only.md)
  applies. No new test files, prove-red cases or mutations. Default `npm test` must pass
  within two minutes on an idle Mac.
