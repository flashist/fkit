# Sprint 19 — Clear instructions for the owner

**Source**: `ai-agents/sprints/sprint-19.md`
**Status**: in-progress
**Sprint/Tag**: Sprint 19 · planned 2026-12-27 · activated 2026-12-29

## Goal

Give the owner a usable next step in the first reply that asks for their help.

## Key Changes

The initial plan contained only `0568`. On 2026-12-29 the owner confirmed the first two rows, then activated Sprint 19 and appended `0572` for recovery. The owner later requested `0573` in this sprint. The four ranks imply no dependencies.

| Rank | Task | Recorded outcome |
|---|---|---|
| P1 | `0568` | Give a usable action in the first reply. ADR-066 governs the failed-form exception. |
| P2 | `0410` | Producer found insufficient evidence to propose a status prose change. |
| P3 | `0572` | Allow owner-requested recovery of a failed confirmation in the same live Codex session. |
| P4 | `0573` | Export the latest clear report as private offline HTML on demand. |

## Outcome

**Board still In progress at `118d3c0`.** All four rows and briefs are Done (agent-closed — not owner-verified). The board records no sprint closure. The P4 append retains its rank confirmation note. P3 was expressly confirmed.

Recovery approval covered only `0572`. No approval or verification permission carries over from Sprint 18. Form delivery (`0566`) and stale replies (`0567`) remain separate.

## Related

- [[tasks/add-backlog-board-default-for-unsprinted-task-briefs]]
- [[decisions/adr-066-owner-requested-retry-of-failed-codex-confirmation-forms]]
- [[tasks/turn-the-latest-report-into-an-html-infographic]]
- [[tasks/retry-failed-confirmation-forms-in-the-same-session]]
- [[tasks/investigate-how-agents-report-status-to-the-owner-in-prose-and-put-a-shape-to-him]]
- [[tasks/give-the-owner-a-clear-action-in-the-first-reply]]
- [[tasks/sprint-18-launcher-improvements]]
