# ADR-064 — Codex ship loops continue within authorized scope after planning

**Date**: 2026-12-25
**Status**: accepted

> **2026-12-28 · [[decisions/adr-065-shared-or-unverified-review-models-warn-without-blocking]]** — Under D2 and D6, validate every required plan pass and keep partial verdicts visible. Code review remains separate. Two usable passes with shared models or unverified diversity alone permit normal authorized continuation and delegated Producer closure. Retain retries and stops for missing or unusable reviews and all other gates.

## Context

Both loops asked for final approval even when the owner had already authorized execution. The sprint driver also reserved a task before planning. The owner chose to keep parallel work possible and stop on conflicts. Task `0563` itself used explicit approval of plan 12.

Source: `ai-agents/knowledge-base/decisions/adr-064-codex-ship-loops-continue-within-authorized-scope-after-planning.md`

## Decision

**1. Check authority and scope.** Only interactive Codex Lead running `fkit-sprint-ship-loop` with Codex Coder and direct interactive Codex Coder running `fkit-task-ship-loop` qualify. Require live execution authority for the exact work. Check invocation, owner limits, unique ID, brief, row, status, dependencies and deliverable. One task grants no board-wide authority. Keep vault skips. Stop before dispatch on ADR-044 Architect or Producer Plan/Build routing gaps without a named exception. Check the effective Coder runtime before planning and at each dispatch against launch settings. Missing, mixed or drifting policy across launch, procedures and workers stops the run, including after refresh.

Plan-only stays read-only. Wait for real confirmation in manual mode. Claude, standalone planning, ordinary Lead delegation, comment cleanup and other workflows retain their existing rules. Expanded scope, special permissions, commit, push and owner-only close decisions each need separate authority.

**2. Complete review and resolve decisions.** Keep each path’s review default. Missing or conflicting switch lines stop the run. `--no-plan-review` can override a valid session-on line for one invocation. Session off stays off and `--plan-review` does nothing. Opting out skips only plan review. Preserve independent passes, findings, banners and partial-coverage notices. A missing required pass blocks continuation.

Use the brief, records and findings to resolve supported changes. Only the driver asks unresolved questions, one at a time, with a tradeoff and recommendation or `recommendation: none`. Wait for a real answer scoped to that question. Explain a non-answer and ask again next turn. Use chat only if forms were unavailable before asking. Cancellation, decline or refusal ends the decision. Timeout or failed or uncertain delivery at either step pauses dependent work. Silence, questions and scoped answers grant no plan approval.

**2026-12-29 · D2 only.** ADR-066 reverses the bar on same-session retry after a failed Codex confirmation. The interactive root must wait for an explicit retry request after the previous request ends. Recheck evidence before retry and again before continuing. Reopen the full decision with fresh IDs. Only a valid answer supplies consent. All other gates stand.

Keep the two-hop limit. Nested planning returns the complete plan, questions, attachments and record without writing or asking for approval. Check each full UTF-8 paste against its Git blob and record the result. After every revision, including owner changes, recheck scope and repeat required reviews. Freeze the final draft even on opt-out.

**3. Present once, then release.** Present the complete final plan once with notices, attachments and the review record or precise opt-out reason. Verify byte identity from review or freeze through return, presentation, storage and handoff. With all checks passed and no open decision, continue under original authority without asking for generic approval unless manual confirmation applies.

Before release, write no source, task artifacts or statuses, including on rejection or failure. No early reservation, rejection reset or rejected-attempt record. Existing runtime markers and consult telemetry are exempt. Before release, writes, dispatch and resume, reread the task, row and dependencies. Stop on competing ownership, changed inputs, ambiguity or conflicting records.

**4. Record before Build.** The driver first preserves any prior `plan.md` in `worklog.md` as verified, length-delimited fenced history with attempt and blob, excluded from live checks. Save the exact plan, append one `plan-review.md` attempt when enabled and append authority to the worklog. Preserve previous records and worker decisions. Bind task, root run, attempt, brief version, plan blob, review reference and outcome or opt-out reason, presentation time and original authority. Record authorization, actual answers and any explicit approval verbatim with channel and UTC. Cite ADR-064 for automatic continuation.

Verify storage before changing status. Use the latest board and verify `In progress` in both brief and row before Build. Stop on failed or partial writes or missing, stale or conflicting evidence. Resume only in the same live loop after checking scope, task, plan, review, authority, status and decisions again. Only the recorded status change to the original brief is allowed. Orphaned and legacy records confer no authority.

**5. Bind automatic sprint writes to one worker.** Build and Process-review require caller, role, exact plan paste, existing path and blob, root run, attempt, review reference and matching authority. Keep attachments outside the plan bytes. Under ADR-037, Process-review must cite Mark’s 2026-12-25 ruling, ADR-064 D5 and this scope. Only verified, localized fixes within the plan may proceed autonomously. Log decisions and stop for judgment. Planning workers cannot write.

The live Lead server binds the sole matching intent to one worker before spawn. Both sides recheck the prompt and live evidence before edits or redispatch. Return `NEEDS-DECISION` for bare, malformed, truncated, pointer-only, stale, conflicting, completed or superseded handoffs. Reconcile missing results or unmatched intents before retry or resume.

**6. Keep verification and closure independent.** Preserve independent code review, decision logs, judgment stops, degraded close gates and Producer-only moves. Retain close intent and retry only for a confirmed unmoved folder. After a move inspect read-only, verify the intent and report, then record completion outside the task. Compare against the pre-close blob reversing only verified mover-prescribed locator edits. Stop on mismatch or uncertain writer. Never resume Build from a moved task.

## Consequences

The owner sees the plan and retains control of unresolved choices. The driver must retain more evidence. The instructional gate and fail-open carry check cannot prove consent or prevent every write. There is no project lock. A parallel move can rewrite links between check and write.

The explicit approval requirement in `0562` remains unresolved for future Lead delegation of a single task. This decision leaves `0562`, `0546` and `0387` intact. Earlier decisions below retain their historical scope subject to the dated exceptions.

## Related

- [[decisions/adr-066-owner-requested-retry-of-failed-codex-confirmation-forms]]
- [[tasks/sprint-17-planning-improvements]]
- [[tasks/proceed-after-planning-unless-the-owner-must-decide]]
- [[systems/fkit]]
- [[systems/role-locked-sessions]]
- [[systems/review-and-model-diversity]]
- [[decisions/adr-019-autonomous-coder-ship-loop-default-autonomy-owner-gates]]
- [[decisions/adr-020-per-task-plan-and-worklog-artifacts]]
- [[decisions/adr-032-fkit-sprint-ship-loop-autonomy-and-consent-model]]
- [[decisions/adr-055-a-spawned-coder-writes-under-one-declared-approval-marker-from-either-driver]]
- [[decisions/adr-056-opt-in-plan-review-per-sprint-loop-run-off-by-default]]
- [[decisions/adr-059-plan-review-on-by-default-with-a-no-plan-review-opt-out-sprint-loop-runs-first-provisional]]
- [[decisions/adr-060-plan-review-on-by-default-in-coder-sessions-by-a-launcher-session-line-with-no-plan-review-opt-outs-provisional]]
