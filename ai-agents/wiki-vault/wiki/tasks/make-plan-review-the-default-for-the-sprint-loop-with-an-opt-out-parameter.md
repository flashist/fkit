# Make plan review the sprint-loop default

**Source**: `ai-agents/tasks/done/0541-make-plan-review-the-default-for-the-sprint-loop-with-an-opt-out-parameter/brief.md`
**Status**: done — agent-closed — not owner-verified
**Sprint/Tag**: Sprint 12 · task `0541`

## Goal

Apply the provisional default to new plans in `/fkit-sprint-ship-loop` runs.

## Key Changes

The driver resolves the flag once per run and passes a switch line to spawned coders. `--no-plan-review` opts out for that run. `--plan-review` remains a no-op, and conflicting or unrecognized flags stop before dispatch. The opening report and roll-up show the on or off state.

## Outcome

The task log records 936 tests passed, zero failed and one opt-in benchmark skipped. The fresh interactive check was marked NOT RUN at close. The delivered scope was the sprint driver. Session paths received a separate design in task `0542`.

## Related

- [[tasks/sprint-12-set-a-nine-backlog-tasks-goal-not-set]]
- [[tasks/trial-plan-review-on-3-to-5-real-tasks-and-put-default-optional-or-drop-to-the-owner]]
- [[decisions/adr-059-plan-review-on-by-default-with-a-no-plan-review-opt-out-sprint-loop-runs-first-provisional]]
- [[tasks/design-plan-review-on-by-default-for-the-coder-session-task-ship-loop-and-plain-plan-task]]
