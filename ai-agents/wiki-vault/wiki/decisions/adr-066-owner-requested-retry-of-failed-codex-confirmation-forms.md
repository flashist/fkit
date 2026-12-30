# ADR-066 — Owner-requested retry of failed Codex confirmation forms

**Date**: 2026-12-29
**Status**: accepted

## Context

A failed confirmation previously ended the route to a decision in that session. The owner approved a narrow change to ADR-064 D2 in live Codex Lead at 09:23:36 UTC. The later Sprint 19 placement was a separate decision.

Source `ai-agents/knowledge-base/decisions/adr-066-owner-requested-retry-of-failed-codex-confirmation-forms.md`

## Decision

- Failed or uncertain delivery, timeout, RPC failure or an unusable reply at either menu or custom text pauses dependent work. Tell the owner in their language what failed, that no answer or approval arrived, what paused and how to request another form. Omit raw errors and personal data. End the turn.
- Only the interactive Codex root in the same live session may reopen the decision, after the prior request ends and the owner explicitly requests retry. Each failure needs a fresh request. Reissue the entire original menu with identical choices and fresh IDs even after a text failure. Withdraw outstanding forms and isolate late replies. Never overlap requests or replay answers.
- Recheck live scope, task, plan, review, authority, records, status and decisions before retry and again before continuing. Stop on conflict, drift or missing evidence. Retry authorizes only the form. Require the actual answer and any exact-plan approval, including ordinary Lead delegation. Workers return `NEEDS-DECISION`.
- Cancellation, decline or refusal ends the decision without a retry offer. Explain questions in chat and end the turn. Ask again by form on the next applicable turn. Chat decisions apply only when support was absent before asking. A custom menu selection grants nothing. Relay the typed answer verbatim.

## Consequences

Loop forms retain five minutes per step. Standalone timing, the separate single-use language fallback and the ban on private diagnostic retries remain. Task `0572` specifies `ADR-064/v3` across the materializer, Lead, Coder, planning, both loops and fixtures. Reject missing or mixed generations. Loading the update may require a fresh launch. Recovery itself requires no restart. Repeated failures can still block work. Delivery remains a separate investigation.

## Related

- [[systems/role-locked-sessions]]
- [[systems/fkit]]
- [[tasks/retry-failed-confirmation-forms-in-the-same-session]]
- [[tasks/give-the-owner-a-clear-action-in-the-first-reply]]
- [[decisions/adr-065-shared-or-unverified-review-models-warn-without-blocking]]
- [[decisions/adr-064-codex-ship-loops-continue-within-authorized-scope-after-planning]]
- [[tasks/sprint-19-clear-instructions-for-the-owner]]
