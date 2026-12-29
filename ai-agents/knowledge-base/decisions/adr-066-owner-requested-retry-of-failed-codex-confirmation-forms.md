# ADR-066: Owner-requested retry of failed Codex confirmation forms

- **Status:** accepted
- **Date:** 2026-12-29
- **Decider:** Mark Dolbyrev (owner), via live Codex Lead, recorded by fkit-architect
- **Amends:** [ADR-064](adr-064-codex-ship-loops-continue-within-authorized-scope-after-planning.md)
  D2 only, for recovery after a failed owner form

## Context

At `b88025c`, `codex/materialize.mjs:207–209,247–252` bars re-asking after a failed
form. The sprint timeout also stops the run (`claude/skills/fkit-sprint-ship-loop/SKILL.md:517–518`).
The server already handles each request separately, with fresh IDs, cleanup and isolation
of late replies (`codex/server.mjs:725–737`, `codex/owner-question.mjs:57–77,98–145,183–198`).

The owner requested in live Lead chat

> Implement same-session recovery for failed confirmation forms. Inform the human and offer an explicit retry. Remove the mandatory session restart restriction. Preserve actual consent requirements. Keep Sprint 19 unchanged.

Lead received the following approval via live `fkit_ask_owner` at **2026-12-29 09:23:36 UTC**.

- **Question:** “Approve this exact plan, including the narrow ADR-064 D2 exception for explicit same-session retry?”
- **Answer:** “Approve the plan and D2 exception (Recommended)”

## Decision

1. **Pause dependent work.** If delivery fails or cannot be verified, a deadline expires,
   an RPC fails or the response is unusable at either the menu or custom-text step,
   preserve the error signal. Immediately tell the owner in their active language what
   failed, that no answer or approval was received and what is paused. Offer a concrete
   action, such as “Reply ‘Retry’ here to reopen the same form in this session.”
   Keep raw errors and owner data out of failure messages.
2. **Wait for an explicit request each time.** Only the interactive Codex root may reopen
   the decision, in the same live session. Once the prior request has ended, start from
   the full original question and identical choices, even after a custom-text failure.
   Use fresh IDs. Preserve cleanup, withdrawal and isolation of stale replies. Never retry
   automatically, overlap an unresolved request or replay an answer. Each new failure
   requires a new owner request.
3. **Require the actual answer.** “Retry” authorizes only another form. Chat may carry
   the decision only if form support was absent before asking. Cancellation, decline or
   explicit refusal stops the decision without a retry prompt. Explain questions and
   explanation requests in chat and retain the existing next-turn rule. Custom selection
   alone grants nothing. Use the typed response verbatim. Keep explicit approval of the
   exact plan wherever required, including ordinary Lead delegation.
4. **Recheck before retry and again before continuing.** Verify live scope, task, plan,
   review, authority, records, status and decisions as applicable. Stop on drift, conflict
   or missing required evidence. Preserve ADR-064's same-live-loop resume requirements,
   worker restrictions, review and release gates. Workers return `NEEDS-DECISION`.
   No new delegation route or transfer of authority.
5. **Keep the boundaries.** Retain five minutes per loop form step and existing standalone
   timing. Keep the separate `fkit_language` single-use pending-token fallback and the
   private diagnostics ban on retries. Advance the policy generation together in the
   materializer, Lead, Coder, planning skill, both loop skills and runtime fixtures.
   Reject missing or mixed generations. Loading updated instructions may require one
   fresh launch. Subsequent form failures require no restart.

## Options considered

- **Owner-requested retry (chosen).** The owner can recover the same decision while
  retaining control over whether to reopen it and how to answer.
- **Keep the session stop.** This forces a restart even when only one form failed.
- **Automatic retry or a chat decision after failure.** The former skips the owner's
  choice to retry. The latter bypasses the required decision channel.

## Consequences

- **Positive:** A failed form leaves a clear way to continue in the live session.
- **Negative / costs:** The driver must preserve the original decision and recheck it
  twice. Repeated delivery failures can still block progress. The cause remains unresolved.
- **Re-raise only if** the owner changes scope or evidence shows that recovery cannot
  isolate requests, preserve actual consent or enforce live authority.

## Related

- [ADR-065](adr-065-shared-or-unverified-review-models-warn-without-blocking.md) D5
  establishes the coordinated generation check. Its review rules stand.
- At `b88025c`, see `codex/owner-language.mjs:89–103`, `test/codex-runtime.test.js:1642–1659`
  and `codex/README.md:167–178` for the separate language and diagnostic paths.
- Task `0568`, `brief.md` (“No retry, chat fallback, implied consent or request disguised
  as a new task.”) conflicts on retry only. Reconcile when addressing that task. Leave
  Sprint 19, its briefs and the separate `0562` delegation question unchanged.
