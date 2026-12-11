# Complete and verify default plan review in Codex `fkit coder` sessions and plain `/fkit-plan-task`, with session and command opt-outs

## ID
0546

## Sprint
Backlog

## Priority
Unscheduled

## Status
🔲 Backlog

## Owner
fkit-coder

## Context

**Owner authority:** live Codex `fkit lead` chat, 2026-12-10, received by 17:38 UTC;
relayed verbatim to this spawned producer: *“смотри отмени задачу 0543 и создай похожую задачу для Codex”*.
This replaces the 2026-10-27 decision to keep `0543` open for a Claude live-check. It authorizes
cancellation and this brief, not starting implementation. No sprint was named: file on the Backlog
board, without a rank. Final product decisions remain the owner's.

**Predecessor, preserved as history:**
[`0543`](../../cancelled/0543-turn-plan-review-on-by-default-in-fkit-coder-sessions-and-plain-fkit-plan-task/brief.md).
Its Claude implementation, plan, worklog and review were included in commit `76c8507`; its worklog
explicitly records the Claude live-check and no-switch worker check as NOT RUN. Its review ledger
is closed-out with a reasoning-only second opinion. Cancellation neither reverts that implementation
nor upgrades those missing checks to passes. This task verifies the analogous outcome in Codex.

**Already present at filing, from source inspection only (not a live acceptance result):** `bin/fkit`
dispatches to `codex/fkit.mjs`; that CLI accepts interactive coder session opt-outs; the
`instructions()` function in `codex/materialize.mjs` emits an interactive coder on/off line and binds
planning to an instructional approval gate. Generated `.agents/skills/fkit-plan-task/SKILL.md`
already carries much of `0543`'s shared review flow. Establish what actually works before changing
anything; do not rebuild delivered behavior. No equivalent Codex-specific task was found across
the three task folders at filing.

**Decisions to preserve:** ADR-056's classification and review flow, ADR-059's worker switch gate,
and ADR-060's session intent and owner rulings. Consult their current source records under
`ai-agents/knowledge-base/decisions/`, including dated amendments. Translate runtime mechanics using
`codex/README.md` and the runtime binding. Claude's Tier-2 probe, Shift+Tab, native
`EnterPlanMode`/`ExitPlanMode`, argv passthrough and Claude timestamps are not Codex acceptance
criteria. In Codex the restriction on writes before approval is instructional; describe it accurately.

**Dependency conflict left visible:** `0544` remains on Sprint 12 with `Depends on: 0543` and an
explicit verification requirement that `0543` be `✅ Done` before planning. Cancelled does not meet
that requirement. `0545`'s approved plan also defers its build until `0543` is committed and `0544`
has landed. This task neither replaces those conditions nor absorbs `0544`'s ship-loop work.

## What to build

1. **Start with a delivered/gap inventory.** Trace the actual Codex entry path through `bin/fkit`,
   `codex/fkit.mjs`, `codex/materialize.mjs`, the generated procedure and the role-scoped skill and
   consult tools. In the plan, map each requirement below to present behavior, a reproducible gap,
   or an unverified behavior. Reuse existing checks. If all behavior is delivered, finish with
   acceptance evidence and only necessary documentation corrections. If a meaningful design unknown
   emerges, return findings and the required owner decision before scoping or building around it.
2. **Session and command behavior:** fresh interactive Codex `fkit coder` and the coder menu entry
   enable review by default for a task-folder brief passed to plain `/fkit-plan-task` (Codex skill
   selection or `fkit_skill` is the runtime equivalent). `fkit coder --no-plan-review` disables it
   for that session; `/fkit-plan-task <brief> --no-plan-review` disables it for that invocation.
   Preserve the no-op `--plan-review`, conflict/invalid-argument handling and safe missing/off-line
   behavior supported by the Codex entry point; do not copy Claude-only argument rules.
3. **Keep the review and owner gate:** product/unclear plans go to producer and architect, code-only
   to architect; approvers are leaves, at most two revision rounds, then unresolved disagreements
   return to the owner. Run the adversarial plan pass through the Codex runtime's supported tools.
   Show progress and the review result before the complete plan and final owner approval. Missing
   or unusable passes stay visibly incomplete; actual model identity, shared-model or unverified
   diversity and the runtime's partial-review rules are reported honestly. Owner changes after
   review are labelled `not re-reviewed`. No source writes or task artifacts before real approval.
4. **Records:** on approval of a task-folder plan, persist the existing record block as an append-only
   attempt in `plan-review.md`, with the actual owner answer, channel and time. Use a truthful Codex
   gate description, without invented native plan-mode events. Preserve the plain path's rule that
   it does not write `plan.md`; preserve rejection and no-task-folder record behavior. Preserve
   `0543`'s confirmed no-review behavior for inline plans. Show the matching on/off reason.
5. **Worker isolation:** a headless/consult coder without a driver's valid switch line stays off;
   an interactive default must not leak into workers. A valid driver switch still enables its
   existing plan-only path within the hop budget, with no write or implementation permission
   inferred from plan review. Preserve the approved-plan carry and session-only ship-loop boundary.
6. **Change only demonstrated gaps** in the Codex runtime, shared canonical procedure/role text,
   generation path and directly affected docs. Refresh generated procedures through setup rather
   than fixing only a generated copy. Keep shared Claude behavior intact. Update `codex/README.md`,
   task-artifact docs/scaffold twins or `CHANGELOG.md` only where an actual change requires it.
   Any ADR amendment goes through the architect. Keep `0544`'s ship-loop forwarding, gate presentation,
   record-writing and close-packet changes separate. No Claude live-check, global wording sweep,
   unrelated task/dependency edit, wiki write, commit or push.

## Verification steps

1. Before implementation, present the inventory, bounded gap changes and verification cases through
   the real owner plan gate. Record the owner's actual approval before proceeding. Filing is not it.
2. From a fresh Codex `fkit coder` via the public launcher after normal setup, plan a small task-folder
   brief through the actual skill entry point. Observe default review, approver results and the
   adversarial pass, then the final owner gate. Record commands, runtime/model identities, outcomes,
   and the actual approval channel. A preview or mock alone does not pass this case.
3. Exercise session opt-out and per-command opt-out through the same public entry point. Record
   their distinct off reasons; neither runs the extra review. On a subsequent invocation without
   the command opt-out, default review resumes in an on session. Check explicit `--plan-review`,
   contradictory flags and a typo without starting implementation.
4. Exercise coder selection from the public menu. Check an inline plan and rejection without
   silently creating a task-folder review record. For an approved task-folder plan, inspect the
   appended `plan-review.md`: real owner decision/channel/time and truthful instructional gate;
   no `plan.md` created by the plain path and no pre-approval artifacts/source writes.
5. Through actual Codex consult/driver entry points, check a worker with no switch (off), a valid
   driver switch (on, plan-only), and hop-budget behavior. Reading a brief about plan review is not
   a switch. Record failures/incomplete runs as such, not passed.
6. Run only the existing checks appropriate to demonstrated runtime changes, under the project's
   test rules. Do not add permanent prompt-text tests or assume `0543`'s old test approval covers
   new Codex cases; any required new permanent coverage needs its own named owner approval.
7. Review the final diff for bounded scope and preservation of worker/approval gates. Confirm
   `0544` still names cancelled `0543` and was not silently retargeted. Missing fresh-session or
   owner-dependent verification remains explicitly NOT RUN; do not claim acceptance on source
   inspection or historical Claude results alone.

## Notes

- **Depends on:** nothing
- **Blocks:** nothing
- **Placement:** Backlog, unranked, by `/fkit-task-brief`'s no-sprint default. Knock-on: none (checked):
  no open task names `0546`; `0544` still waits on cancelled `0543` in Sprint 12, not on this task.
- **One shippable unit:** establish and complete one Codex session-to-plain-plan behavior contract;
  the initial inventory and gap-only fixes are its acceptance work, not a separate speculative build.
  The independently shippable ship-loop integration remains `0544`.
- **Classification hint:** product change (planning behavior delivered to fkit users).
- **Wiki gap:** the consulted wiki records the earlier off-by-default trial and Claude planning
  mechanics, not this Codex path. Source/runtime records take precedence for the current mechanics;
  any later ingest belongs to `fkit-wiki`. No wiki changes in this filing.
- **Filed 2026-12-10** by a spawned `fkit-producer`, caller `fkit-lead`, no owner channel. Cancellation
  and creation only; this task is not started and no implementation plan is approved by this brief.
