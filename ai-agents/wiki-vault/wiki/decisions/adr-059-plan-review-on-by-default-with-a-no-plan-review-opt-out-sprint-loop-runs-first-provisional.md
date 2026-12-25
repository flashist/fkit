# ADR-059 — Sprint-loop plan review defaults on (provisional)

**Date**: 2026-10-24
**Status**: accepted — provisional

> **2026-12-25 · Codex exception · [[decisions/adr-064-codex-ship-loops-continue-within-authorized-scope-after-planning]]** — D9’s retained final approval and record timing yield to ADR-064 D1–4 in the two eligible Codex loops. The October sprint default remains provisional. The owner may opt out of plan review for one run. Missing required passes still block execution.

## Context

The owner chose to default to plan review after the 14-task trial and keep the opt-out until deciding after real-project use.

Source: `ai-agents/knowledge-base/decisions/adr-059-plan-review-on-by-default-with-a-no-plan-review-opt-out-sprint-loop-runs-first-provisional.md`

## Decision

The sprint driver enables review for every fresh plan in a run. `--no-plan-review` opts out for one run and `--plan-review` is accepted as a no-op. The driver reports both states and sends the trusted switch line on the on path. The lead carries no opt-out into another run.

## Consequences

The October scope shipped through task `0541`. ADR-060 covers the separately designed session paths. The 2026-12-10 ADR-056 amendment governs supported revisions and owner escalation during review. Final owner approval remains mandatory.

## Related

- [[decisions/adr-056-opt-in-plan-review-per-sprint-loop-run-off-by-default]]
- [[decisions/adr-060-plan-review-on-by-default-in-coder-sessions-by-a-launcher-session-line-with-no-plan-review-opt-outs-provisional]]
- [[tasks/trial-plan-review-on-3-to-5-real-tasks-and-put-default-optional-or-drop-to-the-owner]]
- [[tasks/make-plan-review-the-default-for-the-sprint-loop-with-an-opt-out-parameter]]
- [[tasks/build-the-opt-in-plan-review-step-off-by-default]] — linked in the 2026-12-12 sync
