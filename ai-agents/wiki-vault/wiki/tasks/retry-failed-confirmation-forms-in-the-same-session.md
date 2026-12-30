# Retry failed confirmation forms in the same session

**Source**: `ai-agents/tasks/done/0572-retry-failed-confirmation-forms-in-the-same-session/brief.md`
**Status**: done
**Sprint/Tag**: Sprint 19 · P3 · task `0572`

## Goal

Let the owner reopen a failed Codex confirmation without losing the current session or weakening the approval gate. Recovery authority covered this task alone.

## Key Changes

The brief connects `codex/owner-question.mjs`, `codex/server.mjs`, `codex/materialize.mjs`, both Codex ship loops and `codex/README.md`. Restart the full decision with identical choices, labels and loop arguments and fresh IDs after an explicit request. Require fresh evidence checks before retry and before resuming. Keep `ADR-064/v3` aligned.

🟡 Partial review

⚠️ [NOT model-diverse — INCOMPLETE] Both runtime models verified as gpt-6.3-astra from enclosing reviewer and same-run leaf. Both measured passes usable.

The initial review requested changes. Both offline Node probes exited 0. Primary reproduced R2. Adversarial reproduced R1 and R2 and checked R3 against instructions. The three confirmed medium findings required withdrawing malformed, still-open forms (R1), preventing overlap with language forms in either order (R2) and returning to the form after an explanation even after retry (R3).

## Outcome

Done (agent-closed — not owner-verified). The brief records initial offline evidence only. No live forms, diagnostics or full fixture suite in that review. Final verification results are absent from the brief. Delivery cause `0566`, private diagnostic restrictions and delegation question `0562` remain separate.

## Related

- [[tasks/give-the-owner-a-clear-action-in-the-first-reply]]
- [[decisions/adr-066-owner-requested-retry-of-failed-codex-confirmation-forms]]
- [[tasks/sprint-19-clear-instructions-for-the-owner]]
