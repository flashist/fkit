# Integrate default plan review into the Codex single-task ship loop: forward opt-outs, present review before owner approval, persist the approved review record

## ID
0544

## Sprint
Sprint 12

## Priority
P14

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

**Current owner authority — 2026-12-10.** Live Codex `fkit lead` chat, seen at 17:46 UTC,
relayed verbatim by `fkit-lead` to this spawned producer: *“Мы не ждем завершения задачи для Claude.
Мы не собираемся поддерживать Claude.”* The owner said this immediately after the lead explained
that this task waited on cancelled `0543` because the legacy Claude loop calls `/fkit-plan-task`,
and proposed adapting this task for Codex while checking what it needs from `0546`.
This authorizes removing that obsolete wait and Claude support work from this existing brief;
it does not start the task, approve an implementation plan, change P14 / Sprint 12 / `🔲 Backlog`,
cancel another task, or authorize a new hard dependency or placement move.

**Current scope.** Keep the single-task loop's integration intent: resolve its review switch once,
forward the command opt-out into planning, present review before the final owner gate, persist
the review record on approval, and carry the plan-pass mode into the close-out evidence packet.
Use the supported Codex entry points and runtime binding in [`codex/README.md`](../../../../codex/README.md):
public `fkit coder`, normal setup, enabled skill selection / `fkit_skill`, and `fkit_consult`.
The loop remains interactive and session-only. References to `/fkit-*` name procedures, not a
requirement for a native slash-command parser. Canonical procedure text currently lives under
`claude/skills/` and is generated into `.agents/skills/`; that source location does not make
Claude runtime support or a Claude live-check part of this task.

**Underlying behavior, not a task-completion gate.**
[`0546`](../../backlog/0546-complete-and-verify-default-plan-review-in-codex-coder-sessions-and-plain-plan-task/brief.md)
is on the Backlog board and covers the wider Codex session/plain-plan contract. Its filing inventory
reports existing launcher/session-line/generated-plan-flow behavior from source inspection only;
it is not a live acceptance result. This task must inventory and check the underlying review path
it actually uses, independently of whether `0546` is complete. No hard dependency on `0546` is
established by shared files or by unverified behavior. If the inventory exposes an absent underlying
capability requiring work outside this loop integration, return the concrete findings and a
`NEEDS-DECISION` before expanding scope or adding a dependency. Do not rebuild `0546` inside this task.

**Approval and evidence rules.** ADR-019 Decision 2 / ADR-056 Decision 5 keep step 3's
`⛔ STOP — plan approval` and the owner approves last, after the reviews and the complete plan.
In Codex this is an **instructional** no-write gate on both review-on and opted-out paths;
`EnterPlanMode` / `ExitPlanMode` mean present the plan and await real owner approval. Do not claim
a native structural write wall, record fictitious mode transitions, or require Shift+Tab.
Use the actual owner answer, approval channel and time. ADR-060 Decision 7 keeps the plan-pass mode
separate from the code review's close eligibility. Apply the current Codex runtime's partial-review
rules: shared model, unverifiable diversity or an unusable second opinion stays loudly partial;
the existing `Codex unavailable` owner-close gate is not weakened by the loop integration.

**Historical Claude design and rulings — provenance, not current Codex prerequisites.** This was
build 2 of `0542`'s design, report §7 / ADR-060 Decision 11. The old brief required `0543` to be
`✅ Done` before planning and a fresh Claude launch after `.claude/` refresh. `0543` is now
[cancelled](../../cancelled/0543-turn-plan-review-on-by-default-in-fkit-coder-sessions-and-plain-fkit-plan-task/brief.md);
this amendment neither reopens it nor treats its unrun checks as passed. Its archived records stay
historical. The old Tier-2 probe gate came from ADR-060 Decision 9 and report §8a: 5c/5d passed,
3n failed, 5b and 3-notice did not run. Those are Claude results, not Codex evidence or a continuing
wait for Claude support. Source records:
[ADR-060](../../../knowledge-base/decisions/adr-060-plan-review-on-by-default-in-coder-sessions-by-a-launcher-session-line-with-no-plan-review-opt-outs-provisional.md)
and the [design report](../../../knowledge-base/reports/2026-10-24-design-plan-review-on-by-default-session-paths.md).
The same historical owner rulings as `0543` remain recorded there (report §10.1, Q1 and Q3–Q6).
Q2 was re-ruled 2026-10-26 (`fkit-lead`, `AskUserQuestion`): *"Review before plan mode (Recommended)"*,
description *"Draft + review (Codex included) with plan mode off; plan mode on only for your approval.
~17 min held back by instructions only."* Report §10.4 replaced the 2026-10-24 option A; the
owner-last sequence survives, its Claude mode mechanics do not become Codex requirements.
Original placement, 2026-10-24 ~14:57 UTC, `fkit lead`, `AskUserQuestion`:
*"Q2 — Where do the build briefs go once the design is approved?"* → *"Sprint 12"*, description
*"This run could pick them up; wait on 0542 in Sprint 12. Risk: old prompt text loaded here."*
This amendment changes no ADR text or historical ruling; any necessary ADR note belongs to the architect.

## What to build

1. **Inventory before changes.** The coder maps the supported Codex session → single-task loop →
   `/fkit-plan-task` path to delivered behavior, demonstrated gaps and unverified behavior. Read the
   public runtime/role binding, canonical and generated procedures, and existing behavior checks;
   reuse delivered behavior. Inventory the underlying session review trigger, approver/adversarial
   calls and record return/presentation explicitly. Resolve meaningful design unknowns through
   findings and the owner before scoping implementation. This brief is not that inventory or proof.
2. **Loop arguments and forwarding.** In the canonical loop procedure, accept the brief path plus
   `--no-plan-review` and the no-op `--plan-review`; contradictory or unrecognized `--` flags stop
   before planning and ask. Resolve once at loop start and forward the invocation opt-out to the
   existing plan procedure. Preserve session opt-out precedence and safe missing/off-session-line
   behavior; a no-op flag cannot override an off session. Keep one brief → one loop and explain why
   the review switch changes the work, not the output shape. Use the Codex skill/tool argument path,
   without introducing Claude CLI argument plumbing.
3. **Review inside step 2, one final gate at step 3.** Reuse the underlying planning review flow:
   product/unclear → producer and architect; code-only → architect; leaf approvers, at most two
   revision rounds, unresolved decisions returned to the owner, then the adversarial plan pass.
   Present banners first, the complete plan, three attachments (approvers/classification;
   changes/reasons; adversarial findings with coder checks), and full record block before the owner
   decides. Keep findings verbatim and owner changes labelled `not re-reviewed`; no silent changes
   after the adversarial pass. Report actual model identities and incomplete/degraded passes.
   Avoid a duplicate owner approval or duplicate persistence by the nested plan procedure.
   No source or task-artifact writes before real approval. Reword the loop's steps 2/4 and autonomy
   claim to describe the Codex instructional gate accurately, including the opted-out path.
4. **Approval/rejection and records.** On approval, step 4 persists the approved `plan.md`, appends
   one `## Attempt N — <date>` record to adjacent `plan-review.md` on the review-on path, and opens
   the existing worklog/marks In progress only after approval. Use ADR-056's record block with the
   actual owner answer/channel/time and truthful Codex evidence. Preserve existing attempts.
   Rejection leaves the task `🔲 Backlog`, stops the loop, and writes no plan/review/worklog artifact;
   report `plan-review record not persisted (plan rejected before approval)` without inventing a
   native plan-mode cause. Preserve opted-out record behavior, with an explicit off reason.
5. **Evidence and boundaries.** At the gate show `Plan review: ON (default)` or the matching off
   reason (`--no-plan-review`, session opt-out, or missing session line). Carry that line and the
   actual Codex plan-pass mode into the close-out evidence packet. The code-review close gate and
   producer-only mover route remain in force; a plan-review result cannot substitute for code review.
   Keep the loop session-only and worker review switches isolated. Change only demonstrated loop
   integration gaps, generation/mirrors and directly affected docs/`CHANGELOG.md`; refresh generated
   procedures through normal setup. No Claude support/live-check, global wording sweep, wider
   session/plain-plan implementation, task lifecycle change, wiki write, commit or push.

## Verification steps

1. Present the delivered/gap/unverified inventory and bounded changes at this task's actual owner
   plan gate before implementation. The owner reviews last and approves through the real channel;
   record that answer and time. Neither this amendment nor a historic Claude plan is approval.
2. **Underlying Codex review-path acceptance — required even if already present.** From a fresh
   public Codex `fkit coder` session after normal setup, use the supported skill/tool entry for
   `/fkit-plan-task` on a task-folder brief. Observe default review: classification-appropriate
   approver results, the supported adversarial plan call/result, banners and record presented before
   the final owner decision, with no source/task-artifact writes before approval. Record entry point,
   observed outcomes and actual runtime/model identities. An inventory row or source/preview/mock
   alone does not pass this criterion. A failed, missing or unusable call remains incomplete;
   do not claim a full pass from a partial review. Existing equivalent Codex evidence may be reused
   only with its provenance and a check that it covers the current behavior. Completion of `0546`
   is not required; neither its brief nor `0543`'s Claude results satisfy this criterion.
3. From a fresh Codex coder session, run the single-task loop on a small real authorized task:
   review runs inside step 2; step 3 shows the complete review/plan once and waits for the owner's
   real approval; step 4 writes `plan.md` and exactly one new review attempt beside it; the evidence
   packet carries the matching plan-review line and actual plan-pass mode. Confirm the sequence and
   no writes/status change before approval. For rejection, confirm stop, unchanged `🔲 Backlog`
   and no new plan/review/worklog artifact. Do not start another task merely to manufacture evidence.
4. Check loop invocation opt-out and fresh `fkit coder --no-plan-review` session opt-out: no extra
   plan review, distinct off reasons and the existing post-approval loop flow. On a subsequent loop
   invocation without the command opt-out in an on session, default review resumes. Check no-op
   `--plan-review`, contradictory flags and a typo such as `--no-plan-reveiw`; invalid flags stop
   before planning. All paths retain the instructional owner-last gate.
5. Check that a headless invocation refuses the session-only loop and that this integration does
   not turn worker review on without the driver's valid switch. Record degraded model-diversity
   outcomes honestly and confirm they do not weaken the code-review owner-close gate.
6. Run the existing checks appropriate to actual changed paths under the project's test rules;
   do not introduce permanent prompt-text tests or reuse `0543`'s test approval as a new approval.
   Report failed/skipped/NOT RUN checks explicitly. Missing fresh-session or owner-dependent checks
   remain NOT RUN, never passed by source inspection. Review the final diff for bounded Codex scope.

## Notes

- **Depends on:** nothing
- **Blocks:** nothing
- **Dependency amendment, owner authority 2026-12-10:** removed the obsolete cancelled-Claude
  `0543` wait and Claude Tier-2/startup prerequisites. Codex behavior acceptance above remains
  mandatory. No new task dependency or board move. `0544` stays in Sprint 12 and no longer waits
  on `0543` there; no open task declares a dependency on `0544` (checked at amendment).
- **0546 overlap / order recommendation, not a dependency:** both may touch the canonical
  `fkit-plan-task` / `fkit-task-ship-loop` boundary and Codex generation/runtime binding. Coordinate
  edits, reuse any current evidence and inventory before changing a shared surface; if both are
  scheduled together, settle underlying plan-path gaps first. This does not make Sprint 12 wait on
  `0546` on the Backlog board or authorize pulling it into this sprint.
- ⚠️ Priority P14 is append rank, NOT a merit ranking — flagged for owner confirmation.
  **Historical merit position at filing:** directly below `0543`, because this was build 2 after
  build 1. That is provenance, not a current wait or a re-rank; P14 is retained.
- **Fresh session:** use the normal Codex setup/launch so the current enabled procedures and runtime
  binding are loaded. Do not require a `.claude/` refresh or Claude run as acceptance evidence.
- **File overlap, not a dependency:** ADR-052 phase-5 `0453` (Backlog) rewires both ship loops. Per
  report §7, this lands first, and `0453` carries the flag and `plan-review.md` forward.
- **0545 remains separate and unchanged:** its legacy Claude wording brief shares procedure files;
  its approved plan defers the build until `0543` is committed and `0544` has landed. That record
  needs a separate owner lifecycle decision after the no-Claude direction; this amendment neither
  cancels it nor rewrites its approved plan, and does not make this task wait on it.
- **Classification hint, not a ruling:** a **product change** for plan review (session behaviour).
- **Filed 2026-10-24** by a spawned `fkit-producer` (no owner channel, ADR-021) at the direction of
  `fkit-sprint-ship-loop` (driven by `fkit-lead`), on the owner's placement ruling quoted in *Context*,
  from report §7 and ADR-060 Decision 11. ⛔ No commit.
- **Amended 2026-12-10** by a spawned `fkit-producer`, caller `fkit-lead`, no owner contact, on the
  live owner ruling quoted above (seen at 17:46 UTC). Brief/board amendment only: not started,
  no implementation plan approved and no runtime acceptance claimed. `0546`'s filing-time conflict
  and verification notes describe the earlier `0544` wait; this dated amendment supersedes that
  snapshot for this task without changing `0546` or archived `0543` records.
