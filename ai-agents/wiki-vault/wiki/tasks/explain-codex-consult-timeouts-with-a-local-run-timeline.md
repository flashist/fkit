# Explain Codex consult timeouts with a local run timeline

**Source**: `ai-agents/tasks/done/0547-explain-codex-consult-timeouts-with-a-local-run-timeline/brief.md`
**Status**: done — agent-closed — not owner-verified
**Sprint/Tag**: Sprint 12 · task `0547`

## Goal

Make the last observed work, deadline and cleanup sequence of a Codex consult visible from a local diagnostic.

## Key Changes

`codex/consult-runner.mjs`, `codex/consult-timeline.mjs` and `codex/diagnostics.mjs` track observed lifecycle events and render the failure summary for both MCP and CLI. An opaque run ID links the diagnostic to a local, ignored journal under `.fkit/consult-timeline/`. Deadline summaries preserve a cutoff snapshot through cleanup. Storage is bounded and fail-open, and the allowlist excludes prompts, answers, arguments, paths and raw output.

## Outcome

The worklog records 975 suite passes, one optional skip and measured checks by both reviewers. Local fixtures exercised deadline, launch failure, cancellation, shutdown, exit and output limits. Production has no authoritative nested-launch census, so aggregate counts can stay unknown. The cause of an unobserved pause stays unknown. No live model timeout replay was recorded.

## Related

- [[tasks/sprint-12-set-a-nine-backlog-tasks-goal-not-set]]
- [[systems/role-locked-sessions]]
- [[tasks/turn-plan-review-on-by-default-in-fkit-task-ship-loop]]
