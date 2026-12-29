# Retry failed confirmation forms in the same session

## ID
0572

## Sprint
Sprint 19

## Priority
3

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

A failed Codex confirmation left the owner unable to reopen the decision
in the same session. At 2026-12-29 09:23:36 UTC Lead received the answer
“Approve the plan and D2 exception (Recommended)” via live `fkit_ask_owner`.
[ADR-066](../../../knowledge-base/decisions/adr-066-owner-requested-retry-of-failed-codex-confirmation-forms.md)
reverses only the failed-form stop in ADR-064 D2. The owner later authorized
the [Sprint 19 placement](../../../sprints/sprint-19.md) at 09:48:30 UTC,
superseding “Keep Sprint 19 unchanged.” for activation and this append only.
0568 still prohibits retry. Reconcile that clause when addressing 0568.
Leave 0568, 0410 and the separate 0562 delegation decision untouched here.

This brief tracks the existing ad hoc build and its remaining corrections
under that same plan. Preserve the build and the dated ADR-064 notice.
The initial review requested changes.

🟡 Partial review

⚠️ [NOT model-diverse — INCOMPLETE] Both runtime models verified as gpt-6.3-astra from enclosing reviewer and same-run leaf. Both measured passes usable.

Lead supplied the enclosing identity after the reviewer reported it unknown.
Both ran offline probes on Node v24.13.0, exit 0, without fallback.

- Primary (`node --input-type=module`) checked fresh IDs, stale replies,
  timeout withdrawal, cancellation precedence and policy rejection.
  Simulated transport with writes disabled reproduced R2.
- Adversarial (Codex 0.180.0, `node --input-type=module -e`) reproduced
  R1–R2 and verified R3 against the instructions. Withdrawal, cancellation
  and stale isolation passed. Mixed installed policy was rejected and
  simulated fresh v3 passed.
- No live forms, diagnostics or full fixture suite in that review.

## What to build

Complete one recovery flow across `codex/owner-question.mjs`, `codex/server.mjs`,
`codex/materialize.mjs`, both Codex ship loops and `codex/README.md`.

1. At either menu or custom-text step, preserve error signaling for failed
   or uncertain delivery, timeout, RPC error and unusable replies. Pause
   dependent work. Immediately explain in the owner's language what failed,
   that no answer or approval arrived, what is paused and how to reply
   “Retry” here. Omit raw errors and owner data. End the turn.
2. Only the interactive root may reopen the decision in the same live
   session, once the prior request ends and the owner explicitly requests
   another attempt. Restart the complete original question with identical
   choices, labels and loop arguments and fresh IDs. Isolate stale replies.
   Never replay answers or retry automatically. Each failure needs a new
   request. Cancellation, decline or refusal ends the decision without an
   offer. Retry and custom selection alone grant no consent.
3. Before retry and again before continuing, recheck live scope, task,
   plan, review, authority, records, status and decisions. Stop on drift,
   conflict or missing evidence. Require the real answer and any required
   exact-plan approval, including ordinary Lead delegation. Relay typed
   responses verbatim. Workers return `NEEDS-DECISION`.
4. Preserve five minutes per loop step, standalone timing, the separate
   `fkit_language` single-use pending-token fallback and the private
   diagnostics retry ban. Keep `ADR-064/v3` aligned across the materializer,
   Lead, Coder, planning skill, both loops and runtime fixtures. Reject
   missing or mixed versions. Loading updated instructions may require
   one fresh launch. Form recovery itself requires no restart.

Resolve the three confirmed medium defects within this flow.

- **R1 · Both · CORRECT.** Withdraw a still-open client form on a malformed
  nonterminal reply before expiry at either step. Clearing local state alone
  can leave the old form visible beside the retry.
- **R2 · Adversarial [codex] · CORRECT.** Prevent overlapping confirmation
  and language forms in either order, including during a pending retry.
- **R3 · Both · CORRECT.** After retry and an explanation request or typed
  question, explain in chat and end the turn. Keep the next-turn rule
  without accepting a chat decision or dispatching on it. Use the required
  form for the answer. Chat decisions remain available only when form
  support was absent before asking.

## Verification steps

1. Extend the existing `ownerSession` harness in `test/codex-runtime.test.js`.
   In one server process exercise failure, explicit retry and a genuine
   answer at both steps. Check fresh IDs, identical choices, withdrawal,
   repeated failure, late replies, cancellation, decline, refusal, exact
   custom text and unavailable forms. Probe both language overlap orders
   and fallback isolation. Use temporary synthetic deadline and send-failure
   probes. Verify no duplicate pending request survives.
2. Inspect generated root and worker instructions and both loops separately.
   Walk through failure, retry, explanation and a chat “yes”. Confirm no
   dispatch before the valid form answer. Check drift stops at both rechecks,
   private restrictions, timing and rejection of missing or mixed policy.
   Distinguish instructional checks from measured transport behavior.
3. Run syntax checks, scoped `git diff --check`, focused runtime tests and
   `npm test`. Record results and obtain fresh primary and independent
   read-only adversarial review of the corrected changes.

## Notes

- **Depends on:** nothing
- **Blocks:** nothing
- Offline only. No new test files, prove-red cases, live diagnostics, release
  checks or new delegation route. Recovery does not establish or fix the
  underlying intermittent delivery cause investigated in 0566.
- **On merit this belongs directly below 0568**, because a failed decision can stop work while 0410 investigates broader reporting. The owner confirmed the append at P3.
