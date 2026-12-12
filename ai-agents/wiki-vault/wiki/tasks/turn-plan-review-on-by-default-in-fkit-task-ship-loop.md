# Integrate default plan review into the Codex single-task loop

**Source**: `ai-agents/tasks/done/0544-turn-plan-review-on-by-default-in-fkit-task-ship-loop/brief.md`
**Status**: done — agent-closed — not owner-verified
**Sprint/Tag**: Sprint 12 · task `0544`

## Goal

Run the existing planning review inside the interactive single-task loop, present it at one final owner gate, and persist the approved plan and review record.

## Key Changes

The loop forwards the command opt-out and respects the session opt-out. It validates one task ID across lifecycle folders before planning, uses an instructional approval gate, and records the actual answer, channel and time. Approval appends one review attempt on the on path. Rejection writes no new plan artifacts. The close-out packet reports the plan-pass mode separately from code-review coverage. A durable producer-dispatch entry supports read-only inspection after an interrupted close.

## Outcome

The worklog records fresh standalone and live loop evidence, including approval, rejection, opt-outs, invalid IDs, the degraded owner-close gate and guarded post-move recovery. The main suite recorded 975 passes and one optional skip. The task’s Round 6 code review recorded a reasoning-only second opinion. The `9945` fixture checker still fails its ledger-literal expectation, while the separate degraded-gate evidence records the task staying open. Additional recovery and failure cases are marked NOT RUN in the worklog.

## Related

- [[tasks/sprint-12-set-a-nine-backlog-tasks-goal-not-set]]
- [[systems/fkit]]
- [[systems/review-and-model-diversity]]
- [[decisions/adr-060-plan-review-on-by-default-in-coder-sessions-by-a-launcher-session-line-with-no-plan-review-opt-outs-provisional]]
- [[tasks/explain-codex-consult-timeouts-with-a-local-run-timeline]]
- [[decisions/adr-019-autonomous-coder-ship-loop-default-autonomy-owner-gates]] — linked in the 2026-12-12 sync
- [[tasks/design-plan-review-on-by-default-for-the-coder-session-task-ship-loop-and-plain-plan-task]] — linked in the 2026-12-12 sync
- [[tasks/turn-plan-review-on-by-default-in-fkit-coder-sessions-and-plain-fkit-plan-task]] — linked in the 2026-12-12 sync
