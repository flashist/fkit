# ADR-064: Codex ship loops continue within authorized scope after planning

- **Status:** accepted
- **Date:** 2026-12-25
- **Deciders:** Mark Dolbyrev (owner), recorded by fkit-architect via live Lead relay
- **Task:** `0563`, plan 12, Git blob `6a85158faf7f359ae5c7b977b65e13f4179eeb9e`
- **Corrections:** 2026-12-29 — §Decision 2, owner form failures only. ⚠️ marks a fact
  that drifted. ⛔ marks a decision overturned within the stated scope. All original lines
  are left byte-identical. Status stays `accepted`.

## Context

Both Codex loops ask the owner to approve the plan even when execution is already authorized
and planning has settled every question. The owner wants a question only when a decision remains.
The sprint driver also reserves the task before planning. Removing a prompt must leave a clear
record of who authorized the work, which plan was reviewed and when a worker may write.

The owner rulings below come from the live Lead conversation, preserved in task `0563`.

- **Request, 2026-12-24** (`brief.md`, “Owner request”)
  > «Я бы хотел, чтобы мое подтверждение спрашивалось только, если ко мне есть какие-то дополнительные вопросы. Можно ли так сделать? Если да, заведи задачу на реализацию этого в текущий спринт.»
- **Execution scope, 2026-12-24** (`plan-review.md`, “Owner authorization”)
  > «Да, для всей 0563, включая план, реализацию после утверждения, проверки и ревью».
- **Parallel work, 2026-12-25** (`plan-review.md`, “Disagreement”). Mark answered
  «Согласен с твоим предложением, продолжай» to «Сохранить параллельную работу. Убрать лишнее подтверждение, проверять актуальность задачи и останавливаться при конфликте. Общую блокировку не вводить».
- **Plan 12 approval, 2026-12-25T15:54:39.526Z**, live Lead form (`request_user_input_async`,
  `plan-review.md`, “Owner approved in the live Lead conversation”)
  > Утвердить план №12, зафиксировать решение с Architect и реализовать 0563 с проверками и ревью (рекомендую)

**0563 itself uses the existing explicit gate.** This approval covers recording the decision,
implementing 0563, checks and review. It grants no commit or push. Lead verifies this ADR before
runtime changes. The new rule requires matching instructions throughout the run.

## Decision

1. **Scope.** Only an interactive Codex Lead driving `fkit-sprint-ship-loop` with Codex Coder
   or a direct interactive Codex Coder driving `fkit-task-ship-loop` may continue automatically.
   Require live authority to execute the exact work. Check the actual invocation, owner limits,
   unique task ID, brief, board row, status, dependencies and deliverable. One task never licenses
   a board. Keep vault skips. Stop before dispatch on ADR-044 Architect or Producer Plan/Build
   routing gaps without a named exception. Check effective Coder runtime before planning and
   against launch settings at every dispatch. Stop on drift or missing or mixed policy versions
   across launch, skills and workers, including after refresh.

   Honor plan-only and manual confirmation requests. Keep Claude (including Claude Coder's
   explicit gate and marker), standalone planning, ordinary Lead delegation, comment cleanup
   and all other workflows unchanged. Expanded scope, special permissions, commit, push and
   owner-only close decisions each require separate authority.

2. **Review and decisions.** Keep each loop's review default, independent passes, findings,
   banners and partial-coverage labels. Require a valid switch. Missing or conflicting lines
   stop the run. An invocation's `--no-plan-review` overrides a valid session default-on line.
   Session off remains off and `--plan-review` remains a no-op. A valid opt-out skips only
   plan review. A missing required pass blocks continuation.

   Resolve supported changes from the brief, project records and findings. Only the driver asks
   unresolved owner questions, one at a time, with the tradeoff and recommendation or
   `recommendation: none`. Wait for an actual answer to that question alone. Explain a non-answer
   and ask again next turn. Use live chat only if forms are unavailable before asking. Stop on
   cancellation, refusal, timeout or failed or uncertain delivery at either form step.
   Silence, a question and a scoped answer never supply plan approval.

   > ⛔ **Dated reversal notice 2026-12-29 — only the bar on same-session retry after
   > form failure is reversed.** The stop on dependent work stands. Under
   > [ADR-066](adr-066-owner-requested-retry-of-failed-codex-confirmation-forms.md),
   > the owner may explicitly request the same decision again in the same live session.
   > Retry grants no consent. Cancellation, decline and refusal still stop the decision.
   > All other gates stand. The paragraph above is **left byte-identical**.
   > The prior instruction is verified against live code 2026-12-29 at `b88025c`,
   > `codex/materialize.mjs` (“Do not re-ask or fall back after a failed form.”).

   Keep the two-hop limit. Nested planning returns the full plan, questions, attachments and
   record without writing or asking for final approval. Check each pass's complete pasted UTF-8
   draft against its Git blob (`git hash-object --stdin`) and record the outcome. After **every**
   revision recheck scope and repeat required reviews. Freeze the final opt-out draft too.

3. **Release to execute.** Present the complete final version once with all required notices,
   attachments and review record or precise opt-out reason. Verify byte identity from review
   or freeze through return, presentation, persistence and handoff. When all checks pass and
   no decision remains, proceed under the original execution authority without a generic
   approval prompt. Where explicit confirmation applies, wait for it. Never invent approval.

   Before release write no source, task artifacts or statuses, even on rejection or failure.
   Existing runtime markers and consult telemetry remain outside this rule. No early sprint
   reservation, rejection reset or rejected-attempt write. Keep parallel work possible during
   pauses. Use no project lock. Before release, writes, dispatch and resume, reread this task,
   its board row and dependencies. Stop on competing ownership, changed relevant inputs,
   ambiguity or conflicting records.

4. **Records and resume.** At release the driver first preserves any prior `plan.md` in
   `worklog.md` as verified, length-delimited fenced history with attempt and blob, excluded
   from live checks. Copy the exact plan to `plan.md`, append one `plan-review.md` attempt
   when review is on and append authority to `worklog.md`. Preserve earlier records and worker
   decision logs. Bind task, root run, attempt, brief version, plan blob, review reference and
   outcome or opt-out reason, presentation time and original execution authority. Record actual
   authorization, answers and any explicit approval verbatim with channel and UTC. For automatic
   continuation name this policy as the basis.

   Verify persistence before status or Build. Use the latest board for targeted edits and verify
   the exact transition to `In progress` in both brief and row before Build. Stop on failed writes,
   partial transitions or missing, stale or conflicting evidence. Resume only in the same live loop
   after rechecking scope, task, plan, review, authority, status and resolved decisions. Allow only
   the recorded status change to the original brief. Orphaned and legacy records confer no authority.

5. **Automatic sprint worker authority.** For Codex Coder Build and Process-review, carry the
   caller, worker role, exact plan paste, existing path/blob pointer, root run, attempt, review
   reference and matching scoped authority. Keep attachments outside the plan bytes.
   **For Process-review cite Mark's 2026-12-25 ruling, ADR-064 D5 and this scope** under ADR-037.
   Only verified, localized in-plan fixes may proceed autonomously. Log decisions and stop for
   judgment. Plan-only workers gain no writing authority.

   Bind dispatch to the live interactive Lead root. Supply server-derived parent run and policy
   separately from the worker ID. Record a unique intent before each writing dispatch and its
   result and decision state on return in per-attempt `.fkit/state` outside the moving task.
   Require the sole outstanding matching intent for that attempt, role and phase. The live server
   binds it synchronously once to its generated worker ID before spawn. Refuse duplicate claims,
   including concurrent ones. The worker checks the binding on entry. Both sides recheck the
   prompt and live evidence before edits or redispatch. Return `NEEDS-DECISION` naming bare,
   malformed, truncated, pointer-only, stale, conflicting, completed or superseded handoffs.
   Missing results or unmatched intents block retry and resume pending reconciliation.

6. **Verification and close.** Preserve verification, independent code review, limited in-plan
   fixes, decision logs, judgment stops, degraded close gates and Producer-only moves. Retain
   close intent and retry only for a confirmed unmoved folder. After a move inspect read-only,
   verify intent and report, and record completion outside the task. Preserve the pre-close blob.
   Reverse only verified mover-prescribed locator edits for comparison. Stop on mismatch or an
   uncertain writer. Never resume Build from a moved task.

## Options considered

- **Continue within prior authority (chosen).** The owner still sees the exact plan and decides
  unresolved questions without repeating an already settled execution decision.
- **Always require final approval.** The existing gate adds a prompt even when nothing remains
  to decide. The owner retains it on request and outside the two eligible paths.
- **Lock the project while a task runs.** Draft 10 would exclude parallel work. Mark chose
  task-specific checks and a stop on detected conflict instead.

## Consequences

- **Positive.** An authorized run can proceed unattended after presentation. The worklog
  distinguishes the policy basis from an actual owner approval.
- **Negative / costs.** The driver must verify more evidence and stop on incomplete recovery.
  Rejected attempts leave no new task record. The instructional gate, records and fail-open
  carry check cannot prove human consent or prevent every write. Checks are non-atomic.
  A sibling mover can still rewrite links between checking and writing.
- **Residual risks / Re-raise only if** a run crosses its authority, skips a required decision
  or review, accepts stale or replayed evidence, loses work to a race, or the owner changes
  the scope. A missing generic prompt alone is expected on an eligible run.

## Related

- Task `0563`, approved `plan.md` (blob above), items 1–9. The pre-change baseline at `20e69c0`
  includes `codex/materialize.mjs:218–222` (“await owner approval”),
  `claude/skills/fkit-task-ship-loop/SKILL.md:120–123` (“One guaranteed upfront human checkpoint”),
  `claude/skills/fkit-sprint-ship-loop/SKILL.md:150–159` (“Mark the task”), and
  `claude/agents/fkit-coder.md:81–88` (“declared-approval marker”).
- Narrow amendments only to ADR-019 D2 and D7 timing, ADR-020 timing and worklog writers, ADR-032 D3 and
  worker authority, ADR-055 sprint marker, ADR-056 D5–6 and its 2026-12-10 final approval clause,
  ADR-059 D9 and ADR-060 D2, D3, D4.6 and D5. Read repeated gate claims with these exceptions.
  Review defaults retain their existing status.
- **Unresolved for future delegation.** Task `0562`, “Require explicit approval of the exact
  plan”, conflicts with extending automatic continuation to a Lead-delegated single task.
  Resolve before shipping that route. This ADR grants no such extension and leaves `0562`,
  `0546` and `0387` intact.
