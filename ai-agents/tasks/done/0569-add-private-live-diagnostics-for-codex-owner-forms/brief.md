# Add private live diagnostics for Codex owner forms

## ID
0569

## Sprint
Backlog

## Priority
Unscheduled

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

On 2026-12-27 the owner requested in live English Codex chat, “Create the live
diagnostics task and prepare it for implementation.” Lead relayed the proposal
after owner review of the [0566 investigation](../../backlog/0566-investigate-intermittent-codex-owner-form-delivery-failures/brief.md)
findings. Of 142 offline cases, 141 passed. One assertion for synchronous
custom text send failure was incomplete. Normal simulated use established no
defect. A client retaining a form and blocking a separate request was simulated
only. Neither 31-second yields nor 300.012 seconds establishes the live cause.

The goal is to show which FKit steps occurred around one synthetic form.
The Architect found no verified hook in stock Codex CLI 0.180.0 for client
receipt, rendering or response emission. A local write cannot prove display,
and missing ingress cannot establish what the client did.

Preserve the uncommitted [0567 corrections](../../backlog/0567-ignore-malformed-stale-codex-owner-form-replies/review.md)
for stale replies, cancellation dispatch and withdrawal on malformed expiry.
**🟡 Partial review — Codex unavailable**. Model diversity was unverified.
These changes are the comparison baseline. Neither prior task must close first.

## What to build

Deliver disabled-by-default tooling, documentation and offline evidence for
independent review. Exclude delivery fixes and live execution.

1. Add an explicit diagnostic launch option in [the launcher](../../../../codex/fkit.mjs).
   Pass activation directly to [the server](../../../../codex/server.mjs) only for an
   interactive Codex Lead root in an isolated, initialized synthetic workspace.
   Require a ready private reader before arming once for the exact agreed
   standalone invocation. Exclude ordinary sessions, workers, language forms
   and ship loops. Disarm on unexpected or overlapping activity without
   recording that traffic or interfering with dispatch.
2. Observe existing branches in the server and [owner questions](../../../../codex/owner-question.mjs)
   for the menu and custom text steps. Cover pending registration, dispatch
   attempt, write return, backpressure or failure, parsed response ingress,
   matching, stale suppression, validation, settlement, deadline rejection,
   timer expiry, outer cancellation, withdrawal attempt and result, pending
   removal and active cleanup. Preserve response semantics, timing, cancellation
   and all decision gates. Never extend observation to catch late traffic.
3. In `codex/owner-form-observer.mjs` construct records directly at those
   branches. Bound memory and allow exactly four fields — step, relative
   monotonic elapsed time, sequence and fixed outcome category. Never retain
   identifiers, protocol objects, payloads, answers, raw errors, secrets or
   owner data in diagnostics. Keep MCP output, hooks and consult journals
   unchanged. No persistent event files, stdout/stderr diagnostics, chat
   export or additional MCP client.
4. Prototype an owner-operated local viewer with a private, temporary,
   single-reader FIFO (named pipe). Validate the four fields before transfer
   and display. Use nonblocking delivery and independent observer and viewer
   lifetime limits. On completion, cutoff, overflow, disconnect, shutdown or
   failure, stop collection, discard buffers and remove temporary resources.
   Make incomplete coverage clear even when the final record cannot arrive.
   Stopping observation must never cancel or settle the form.
5. Document activation, limits, privacy, cleanup, stop conditions and the
   later protocol below in [the runtime guide](../../../../codex/README.md).
   Check that [the installer](../../../../install.sh) packages the tooling
   without changing installation behavior.

## Verification steps

1. Compare the existing baseline with diagnostics off and on using disposable
   offline fixtures. Confirm default silence, all activation exclusions, absent
   reader, mismatched invocation, overlap and no second arming. Exercise timed
   branches only through offline fixtures. Standalone forms have no five-minute
   step deadline. Preserve the loop's five minutes per step and tool timeout.
2. Cover both steps, 25- and 32-second successes, exact accepted answers,
   verbatim custom text, explanation, decline, invalid replies, RPC errors,
   write backpressure and synchronous send failures. Complete 0566's missing
   assertion by throwing on the second send after custom selection. Verify
   delivery failure, no answer or approval, stopped dependent work, cleared
   pending and active state and no effect from a late reply.
3. Check malformed and stale replies, valid same-ID requests, expiry before
   and after timer execution, outer cancellation races, failed withdrawal
   and shutdown. Compare response counts, deadlines, withdrawals and cleanup.
   Preserve 0567 behavior. At either step cancellation, refusal, uncertainty,
   error or timeout stops dependent work. Custom selection alone, questions
   and explanations grant nothing. Verify language forms and unrelated
   traffic stay unchanged.
4. Simulate a hanging form, slow, lost or second reader, invalid records,
   overflow, cutoff and process failure. Check bounded lifetimes, independent
   disarm, zero leftover transport resources and unchanged form state.
   Verify record order, monotonic elapsed time, fixed categories and zero
   forbidden fields or output leaks, including on error paths.
5. Establish offline whether the viewer can run privately without extra
   permissions or retained terminal history and whether an isolated stock
   client can satisfy the privacy boundary. Report evidence and gaps.
   **Block live use** if isolation, private extraction or reliable cleanup
   cannot be demonstrated. Leave activation unavailable for live use and
   report the obstacle. Do not widen permissions or substitute a log.
6. Run `npm test` per [CONTRIBUTING.md](../../../../CONTRIBUTING.md), syntax
   checks for changed modules and scoped whitespace checks. No permanent
   tests or prove-red additions under [ADR-057](../../../knowledge-base/decisions/adr-057-fkits-tests-cover-shipped-script-behaviour-only.md).
   Skip release and mutation suites while their mapped paths are unchanged.
   Record results and gaps. Require independent code review before live
   consideration. Flag partial coverage and retain the agent closure gate
   if the second opinion is missing, unusable or model diversity unverified.

## Notes

- **Depends on:** nothing
- **Blocks:** nothing
- Ordinary standalone intake. Preserve existing work, prior artifacts,
  0565–0568 and Sprints 18 and 19. No loop resume or inherited authority.
  Filing grants no Build authority. [ADR-055](../../../knowledge-base/decisions/adr-055-a-spawned-coder-writes-under-one-declared-approval-marker-from-either-driver.md)
  Build approval grants no live authority. No live test is required or
  authorized for this task.
- **Later protocol for documentation only.** After offline verification,
  privacy and cleanup checks and independent review, require separate owner
  authorization for one exact synthetic exercise, observation limit, private
  viewer and isolated environment. The owner starts the viewer and isolated
  stock-terminal session. Interactive Lead coordinates, explains the agreed
  non-decision input and issues one standalone synthetic form. No real
  decision, `shipLoop`, fabricated authority or worker-issued form.
- The owner uses a separate stopwatch and fixed categories for visibility,
  submission gesture and dismissal. Keep clocks independent. Coder may
  interpret only separately authorized sanitized evidence. Stop on uncertainty,
  refusal, cancellation, unexpected traffic or cutoff. No retry, replay,
  fallback, restart or queue probe. Leave unresolved forms unresolved.
