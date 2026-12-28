# Add private live diagnostics for Codex owner forms

**Source**: `ai-agents/tasks/done/0569-add-private-live-diagnostics-for-codex-owner-forms/brief.md`
**Status**: done
**Sprint/Tag**: Backlog · 0569 · fkit-coder

## Goal

Trace one synthetic owner form through FKit while keeping owner data private. A local write cannot prove that Codex displayed a form. Missing input cannot establish what the client did. The earlier `0566` investigation reported 141 of 142 offline cases passing, with an incomplete assertion on custom-text send failure. The live cause remained unknown.

## Key Changes

The brief calls for diagnostics disabled by default. Only an interactive Codex Lead root in an isolated synthetic workspace with a ready private reader may arm once for the agreed standalone invocation. Workers, language forms and ship loops are excluded.

The observer may send only the step, relative monotonic time, sequence and fixed outcome category to a temporary single-reader named pipe. It must discard buffers and remove resources on exit or failure. No payloads, identifiers, answers or persistent event logs. Ending observation must leave form handling unchanged.

## Outcome

Done (agent-closed — not owner-verified). ADR-065 records two usable reviews, unknown primary model identity, earlier failing checks and a historical hold on closure. The brief supplies no final test results or evidence of live readiness. Its verification step 6 withheld agent closure for unverified diversity. The 2026-12-28 ruling supersedes only that restriction on separately authorized resumption after rechecking evidence.

The task authorized no live exercise or delivery fix. Live use requires demonstrated isolation, private viewing, reliable cleanup, independent review and separate owner authorization. Safe activation remains a separate backlog investigation (`0570`).

## Related

- [[tasks/add-backlog-board-default-for-unsprinted-task-briefs]]
- [[decisions/adr-065-shared-or-unverified-review-models-warn-without-blocking]]
