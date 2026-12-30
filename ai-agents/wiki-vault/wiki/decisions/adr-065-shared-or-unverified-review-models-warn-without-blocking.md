# ADR-065 — Shared or unverified review models warn without blocking

**Date**: 2026-12-28
**Status**: accepted

## Context

Task `0569` had two usable reviews, including adversarial probes. The primary model was unknown. The ledger reported `Codex unavailable` and withheld agent closure. Earlier failed checks and separate live-use restrictions were also recorded. This decision makes no readiness judgment on `0569`.

The owner approved the six-step plan, decision record and wiki update for `0571` via `fkit_ask_owner` in Codex Lead at 2026-12-28 09:07:27 UTC (“Approve 0571”). The approval excluded live runs and task moves.

Source — `ai-agents/knowledge-base/decisions/adr-065-shared-or-unverified-review-models-warn-without-blocking.md`

## Decision

**In future updated Codex and Claude sessions, two usable passes with shared models or unverified diversity require a prominent warning. Continue otherwise authorized work, including delegated Producer closure.**

- Require a primary review and a fresh, separate, read-only adversarial review of the current changes. Each must give grounded findings or an explicit clean conclusion. A separate usable fallback counts. Keep ADR-054 labels. A lone Claude pass remains degraded. Reserve `Codex unavailable` for actual unavailability or unusable output.
- Keep the existing retries and stops for missing, failed, cancelled, empty, truncated, stale or irrelevant required passes. No delegated close in these cases. Validate every required plan pass, preserve partial verdicts and require separate code review.
- Compare actual identities using same-run evidence, including the enclosing reviewer result when available. Report requested selectors and unknowns separately. Settings, aliases, effort, CLI names and separate processes alone prove neither sharing nor diversity. Record commands and results per pass. Reasoning alone proves neither measurement nor diversity. Distinct models alone cannot establish full coverage.
- Put **🟡 Partial review** and `⚠️ [NOT model-diverse — INCOMPLETE]` above findings. Distinguish confirmed sharing from unverified diversity. Carry the warning, reason, findings, severity and dispositions through the ledger, processing, worklog, Lead relay, handoff, owner report and sprint summary.
- Diversity alone triggers no `isError` on immediate or `fkit_wait` results, retry, halt, extra approval, owner-only close or direct Producer session. Red checks, unresolved findings, judgment calls, missing approvals, stale evidence, unauthorized moves and failed handoffs still stop work. Only Producer may invoke `/fkit-task-done`. Verify close intent, the move and `(agent-closed — not owner-verified)` before advancing.

## Consequences

Two reviewers may share blind spots. Keep the limitation visible at each handoff. Model selection remains with `0557`.

**Adoption requirement on 2026-12-28.** Codex had to move the materializer, Lead, Coder, planning, both ship loops, sprint state instructions and fixtures together to `ADR-064/v2`. Matching skill bytes alone could leave an old server enforcing the prior rule. Keep strict version, binding and byte checks. Reject missing or mixed generations. Start fresh sessions after updating. Never migrate authority. Acceptance of this decision does not verify deployment.

**2026-12-29.** ADR-066 retains the coordinated generation check. Task `0572` advances the matching policy to `ADR-064/v3`. The review and diversity rules above still apply.

On separately authorized resumption of older work, including `0557`, `0567`, `0569` and `0570`, cite the conflicting clause and this dated ruling. Recheck current evidence and record only diversity-based withholding as superseded. Preserve historical instructions, approvals, evidence and every independent restriction, including live-use limits.

## Related

- [[decisions/adr-066-owner-requested-retry-of-failed-codex-confirmation-forms]]
- [[tasks/add-private-live-diagnostics-for-codex-owner-forms]] — The historical review prompted this ruling. The archived brief records closure and retains the live-use limits.
- [[systems/review-and-model-diversity]]
- [[systems/fkit]]
- [[systems/role-locked-sessions]]
- [[decisions/adr-019-autonomous-coder-ship-loop-default-autonomy-owner-gates]]
- [[decisions/adr-032-fkit-sprint-ship-loop-autonomy-and-consent-model]]
- [[decisions/adr-033-task-movers-are-producer-only-reversing-adr-025]]
- [[decisions/adr-042-a-codex-review-is-reasoning-only-and-reports-must-say-so]]
- [[decisions/adr-054-codex-is-optional-but-recommended-the-claude-only-second-opinion-is-a-flagged-mode]]
- [[decisions/adr-064-codex-ship-loops-continue-within-authorized-scope-after-planning]]
