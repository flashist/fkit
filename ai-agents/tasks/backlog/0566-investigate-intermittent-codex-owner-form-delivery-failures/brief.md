# Investigate intermittent Codex owner form delivery failures

## ID
0566

## Sprint
Backlog

## Priority
Unscheduled

## Status
🔲 Backlog

## Owner
fkit-coder

## Context

On 2026-12-26 the owner replied "Agree, fix it" in live Codex chat to Lead's
recommendation to fix recurring owner form delivery failures first. Lead relayed
this request outside the stopped Sprint 18 loop. The goal is reliable delivery
while preserving every decision gate.

Lead reported two failed `fkit_ask_owner` calls with `shipLoop` set to
`fkit-sprint-ship-loop`, for 0565 verification on attempt 1 and closure on
attempt 2. A different form succeeded between them in the same session. Neither
failure supplied an answer or approval. The UI yielded at 31 seconds on each
failure and the successful call took 25 seconds. Actual failure times, display,
failure paths and whether the two incidents share a cause remain unknown.

[Owner questions](../../../../codex/owner-question.mjs) reports the same
delivery error for RPC errors, step expiry and synchronous send failures.
[The server](../../../../codex/server.mjs) sets five minutes per loop form step.
Its 30-second worker consultation poll alone cannot explain the observed yields.

## What to build

Produce one investigation report for Lead. Trace the request from the interactive
root through both possible form steps, response matching, cancellation and cleanup.
Use bounded offline checks with synthetic inputs and a simulated client only.
Compare a successful control with a reproducible failure. Distinguish failures
induced in isolation from any defect reproduced under normal simulated use.

Identify the smallest repair supported by evidence and how to verify it. If the
incident cannot be attributed, state exactly where evidence ends and which safe
observation could distinguish the remaining causes. Limit diagnostics to step,
elapsed time, event order and fixed outcome categories. Exclude payloads, raw
errors, identifiers, secrets and owner data.

## Verification steps

1. Give repeatable offline steps and a sanitized event sequence for each result.
   Separate UI yield, transport response and step deadline. Compare RPC error,
   send failure and expiry with cancellation. Record untested paths explicitly.
2. At both the choice and custom text steps, check that cancellation, decline,
   invalid or uncertain delivery and timeout stop dependent work. Check that a
   late reply cannot approve anything or contaminate a separate synthetic request.
   Verify exact accepted answers and that selecting custom alone grants nothing.
3. State the evidence for each conclusion and what would disprove it. Define a
   before-and-after check for the proposed repair that demonstrates delivery
   under the reproduced conditions and preserves every stop above. A clearer
   error alone does not establish reliable delivery.

## Notes

- **Depends on:** nothing
- **Blocks:** nothing
- Investigation only. Return findings through Lead for owner review before
  scoping implementation. No source edits, new test files or prove-red cases
  ([ADR-057](../../../knowledge-base/decisions/adr-057-fkits-tests-cover-shipped-script-behaviour-only.md)).
- Ordinary intake outside both loops. Preserve [ADR-064](../../../knowledge-base/decisions/adr-064-codex-ship-loops-continue-within-authorized-scope-after-planning.md)
  and the [Codex decision rules](../../../../codex/README.md). No real forms or
  owner traffic, replay, retries after uncertainty, chat fallback, inferred
  approval, new permissions or inherited authority. Keep 0565, Sprint 18, existing
  changes and prior approvals untouched. No loop resume, closure, commit or push.
