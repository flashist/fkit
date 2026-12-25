# ADR-060 — Coder-session plan review defaults on (provisional)

**Date**: 2026-10-24
**Status**: accepted — provisional

> **2026-12-25 · Codex exception · [[decisions/adr-064-codex-ship-loops-continue-within-authorized-scope-after-planning]]** — Direct Codex task loop, D2–3, D4.6 and D5. Stop on missing or contradictory switch lines. An invocation opt-out can override valid session-on. Session off stays off. Only plan review is skipped. Recheck scope and repeat required reviews after every revision, including owner changes. Verify release records before proceeding. Failed persistence stops work. D12’s repeated final approval rule has the two Codex loop exceptions. Standalone planning is unchanged.

## Context

The owner asked for the default to cover coder sessions, the single-task ship loop and standalone planning. The October design was written around the Claude launcher and tested its assumptions with an owner-run Tier-2 probe.

Source: `ai-agents/knowledge-base/decisions/adr-060-plan-review-on-by-default-in-coder-sessions-by-a-launcher-session-line-with-no-plan-review-opt-outs-provisional.md`

## Decision

The design uses a launcher session line for interactive coders and preserves the driver switch for workers. Session and command opt-outs disable the extra review. The completed plan and review reach the owner last. In the Claude design, the 2026-10-26 re-ruling places review before plan mode. The Codex integration uses an instructional gate on both paths.

## Consequences

The Tier-2 probe ran on 2026-10-26 and found that the reviewer could not complete its prompt-file write under the tested Claude plan-mode path. In December the Claude follow-up `0543` was cancelled, Codex single-task integration `0544` closed, and `0546` carries broader Codex session and plain-plan acceptance on the Backlog board. Final keep/drop remains provisional.

## Related

- [[decisions/adr-056-opt-in-plan-review-per-sprint-loop-run-off-by-default]]
- [[decisions/adr-059-plan-review-on-by-default-with-a-no-plan-review-opt-out-sprint-loop-runs-first-provisional]]
- [[decisions/adr-019-autonomous-coder-ship-loop-default-autonomy-owner-gates]]
- [[tasks/design-plan-review-on-by-default-for-the-coder-session-task-ship-loop-and-plain-plan-task]]
- [[tasks/turn-plan-review-on-by-default-in-fkit-coder-sessions-and-plain-fkit-plan-task]]
- [[tasks/turn-plan-review-on-by-default-in-fkit-task-ship-loop]]
- [[tasks/build-the-opt-in-plan-review-step-off-by-default]] — linked in the 2026-12-12 sync
