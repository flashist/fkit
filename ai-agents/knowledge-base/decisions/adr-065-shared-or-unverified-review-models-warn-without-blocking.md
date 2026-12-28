# ADR-065: Shared or unverified review models warn without blocking

- **Status:** accepted
- **Date:** 2026-12-28
- **Deciders:** Mark Dolbyrev (owner), via live Codex Lead chat
- **Task:** `0571`, approved `plan.md` blob `fdb78b1706505fe3706f16d1710be67c16d3be4a`

## Context

Task `0569` had two usable reviews. The second reviewer reported a model, exited successfully
and ran probes. The primary model remained unverified. The ledger labelled Codex unavailable
and withheld agent closure. It also recorded earlier failing tests and separate live-use limits
(`0569/review.md:6–10,32–37,52–54`). This decision makes no readiness judgment on that task.

At `c393891`, `codex/server.mjs:518–531` returned a tool error for partial diversity evidence,
`codex/materialize.mjs:325–326` applied the unavailable-review close rule and
`test/codex-runtime.test.js:170–172` expected a shared-model error.

The owner ruled “warn the human about it, but don't prevent workflow from running and don't
make it a blocker for the whole work” (`0571/brief.md:20–29`). Via `fkit_ask_owner` in Codex
Lead at 2026-12-28 09:07:27 UTC, the owner answered “Approve 0571” for the six-step plan,
decision record and wiki update (`0571/worklog.md:5–10`). No live runs or task moves.

## Decision

**In future Codex and Claude sessions, when both required passes are usable, shared models
or unverified model diversity alone require a prominent partial-review warning. Continue
otherwise authorized work, including delegated Producer closure.**

1. **Check each pass.** Require a primary review and a separate, fresh, read-only adversarial
   review of the current changes. Each must give grounded findings or an explicit clean
   conclusion for that scope. A separate usable fallback counts. Keep the ADR-054 fallback
   labels. Claude's single-pass fallback remains degraded. Reserve `Codex unavailable` for
   actual unavailability or unusable output. If either required pass is missing, failed,
   cancelled, empty, truncated, stale or irrelevant, keep the existing retries and stops.
   No delegated close with a missing or unusable required pass.
2. **Report the evidence separately.** Distinguish requested selectors from actual identities.
   Compare the adversarial result with same-run primary evidence, including the enclosing
   reviewer result when available. Say what remains unknown. Settings, aliases, effort,
   processes and CLI names alone establish neither shared nor distinct models. Record each
   pass's behavioral commands and results separately under ADR-042. Reasoning alone proves
   neither measurement nor diversity. Distinct models alone cannot establish full coverage.
3. **Warn above findings.** Show 🟡 Partial review and `⚠️ [NOT model-diverse — INCOMPLETE]`
   with the precise reason, distinguishing confirmed sharing from unverified diversity.
   Carry the warning, findings, severity and dispositions through the ledger, processing,
   worklog, Lead relay, handoff, owner report and sprint summary. Keep partial plan reviews
   partial, validate every required pass and require separate code review.
4. **Continue within authority.** Never set `isError` on immediate or `fkit_wait` results
   solely for shared or unverified models. That warning alone requires no retry, pause,
   extra approval, direct Producer session or owner-only close. Red checks, unresolved
   findings, judgment calls, missing approvals, stale evidence,
   unauthorized movers and failed handoffs retain their stops. Only Producer may invoke
   `/fkit-task-done`. When delegation is otherwise authorized, verify close intent, the move
   and `(agent-closed — not owner-verified)` before normal sprint progression.
5. **Reject mixed Codex policies.** Move the internal marker to `ADR-064/v2` together in
   the materializer, Lead, Coder, `fkit-plan-task`, `fkit-task-ship-loop`,
   `fkit-sprint-ship-loop` (including sprint state instructions) and runtime fixtures.
   Matching refreshed source and installed skill bytes could otherwise pass an old server's
   checks under conflicting close rules (`c393891`, `codex/materialize.mjs:11–28`). Start
   fresh sessions after updating. Keep strict version, binding and byte checks. Reject
   missing or mixed generations. Never migrate authority.
6. **Apply prospectively.** On separately authorized resumption, cite the conflicting clause
   and this 2026-12-28 ruling, recheck current evidence and record only diversity-based
   withholding as superseded. See `0557/brief.md:46–54`, `0567/brief.md:58–62`,
   `0569/brief.md:111–113` and `0570/brief.md:100–107`. Retain all independent restrictions,
   including live-use limits. Leave historical instructions, approvals and evidence intact.
   Model selection remains with `0557`.

## Options considered

- **Warn and continue with two usable passes (chosen).** The owner sees the coverage gap
  without having to open a Producer session just to resolve it.
- **Treat uncertain or shared models as a missing review (rejected).** This discarded the
  distinction between a completed second pass and no usable second opinion in `0569`.

## Consequences

- **Positive:** Both reviews inform the work. A diversity warning alone cannot stall a sprint.
- **Negative / costs:** Two reviewers may share blind spots. Each handoff must preserve the
  warning and distinguish it from independent reasons to stop.
- **Residual risks / Re-raise only if** the owner changes the requirement or evidence shows
  that two usable passes with disclosed model limitations provide insufficient assurance.
  A shared or unknown model alone is expected under this policy.

## Related

- Task references use permanent IDs. `0571/plan.md:3–15` defines the approved scope and checks.
- [ADR-042](adr-042-a-codex-review-is-reasoning-only-and-reports-must-say-so.md) D1 and
  [ADR-054](adr-054-codex-is-optional-but-recommended-the-claude-only-second-opinion-is-a-flagged-mode.md)
  D1–2 retain coverage and fallback disclosures.
- Read [ADR-019](adr-019-autonomous-coder-ship-loop-default-autonomy-owner-gates.md) D6 and
  [ADR-064](adr-064-codex-ship-loops-continue-within-authorized-scope-after-planning.md)
  D2, D6 with the distinction above. Their retry and close rules still apply to missing or
  unusable required passes.
  [ADR-033](adr-033-task-movers-are-producer-only-reversing-adr-025.md) D5 retains the marker.
