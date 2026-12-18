# Correct the Claude plan-mode wording

**Source**: `ai-agents/tasks/cancelled/0545-correct-the-plan-mode-is-a-structural-write-wall-wording/brief.md`
**Status**: cancelled
**Sprint/Tag**: Sprint 12 · task `0545`

## Goal

Clarify which file operations Claude plan mode actually blocks, without changing behavior.

## Key Changes

The headless probe distinguished direct edits from shell commands. In the interactive probe the model twice declined to call the tool at 3m, so the shell restriction remained untested and 3m-bis did not apply. The proposed wording depended on resolving that gap.

## Outcome

Cancelled on 2026-12-15. The brief records that dropping Claude support made this wording change obsolete. The cancellation establishes neither a new guard nor an interactive test result. (agent-closed — not owner-verified)

## Related

- [[tasks/sprint-12-set-a-nine-backlog-tasks-goal-not-set]]
- [[tasks/design-plan-review-on-by-default-for-the-coder-session-task-ship-loop-and-plain-plan-task]]
