# Design default plan review for coder sessions

**Source**: `ai-agents/tasks/done/0542-design-plan-review-on-by-default-for-the-coder-session-task-ship-loop-and-plain-plan-task/brief.md`
**Status**: done — agent-closed — not owner-verified
**Sprint/Tag**: Sprint 12 · task `0542`

## Goal

Design the provisional default and opt-outs for `fkit coder`, the single-task loop and plain `/fkit-plan-task`.

## Key Changes

ADR-060 and `ai-agents/knowledge-base/reports/2026-10-24-design-plan-review-on-by-default-session-paths.md` define a launcher-provided session switch, session and command opt-outs, leaf approvers, and the final owner gate. The Claude Tier-2 probe ran on 2026-10-26. Steps 5c and 5d passed, 3n failed, and 5b and 3-notice did not run. The owner then chose to draft and review before entering Claude plan mode for approval.

## Outcome

The design task closed. Its build split became the Claude launcher/plain-plan task `0543`, the single-task loop `0544`, and the Claude wording task [[tasks/correct-the-plan-mode-is-a-structural-write-wall-wording]] (cancelled 2026-12-15). Use the later task records for what reached Codex.

## Related

- [[tasks/sprint-12-set-a-nine-backlog-tasks-goal-not-set]]
- [[decisions/adr-060-plan-review-on-by-default-in-coder-sessions-by-a-launcher-session-line-with-no-plan-review-opt-outs-provisional]]
- [[tasks/turn-plan-review-on-by-default-in-fkit-coder-sessions-and-plain-fkit-plan-task]]
- [[tasks/turn-plan-review-on-by-default-in-fkit-task-ship-loop]]
- [[tasks/make-plan-review-the-default-for-the-sprint-loop-with-an-opt-out-parameter]] — linked in the 2026-12-12 sync
