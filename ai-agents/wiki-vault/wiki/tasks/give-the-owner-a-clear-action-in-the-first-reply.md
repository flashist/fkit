# Give the owner a clear action in the first reply

**Source**: `ai-agents/tasks/done/0568-give-the-owner-a-clear-action-in-the-first-reply/brief.md`
**Status**: done
**Sprint/Tag**: Sprint 19 · P1 · task `0568`

## Goal

On task `0565` the owner had to ask twice what to do after a form failed. Make the first request actionable, including when Lead relays a worker’s question.

## Key Changes

Give the smallest feasible action in the owner’s language. Name the control or usable wording, where to use it, why it matters and what happens next. Separate later permissions. When nothing is needed, say why and continue authorized work. Keep required formats, verbatim relays and decision channels. Workers send questions to the driver.

## Outcome

Done (agent-closed — not owner-verified). The brief calls for simulated exchanges only and contains no final results. Delivery (`0566`) and stale replies (`0567`) remain separate.

**Retry exception.** The brief still says “No retry”. Sprint 19 directs reconciliation with ADR-066. For a failed Codex confirmation, pause dependent work and offer an explicit same-session retry. No automatic retry, chat approval after failure or inferred consent. Private diagnostics remain excluded.

## Related

- [[tasks/retry-failed-confirmation-forms-in-the-same-session]]
- [[systems/fkit]]
- [[decisions/adr-066-owner-requested-retry-of-failed-codex-confirmation-forms]]
- [[tasks/sprint-19-clear-instructions-for-the-owner]]
