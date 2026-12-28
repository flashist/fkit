# ADR-019: The coder's `fkit-task-ship-loop` is autonomous by default, gated only at plan-approval and the done-gate

**Date**: 2026-07-17
**Status**: accepted

> **2026-12-28 · [[decisions/adr-065-shared-or-unverified-review-models-warn-without-blocking]]** — D6 retries still apply to a missing or unusable required review. With two usable passes, shared models or unverified diversity alone require a prominent partial warning. Continue without a diversity retry or extra approval. Only Producer can perform an otherwise authorized close.

> **2026-12-25 · Codex exception · [[decisions/adr-064-codex-ship-loops-continue-within-authorized-scope-after-planning]]** — Direct Codex task loop only. D2’s upfront approval requirement yields to the release checks in ADR-064 D1–3 when execution is already authorized. Manual confirmation and later judgment stops remain. D7 changes only the timing of status and worklog writes. Record and verify release evidence before changing status.

**Amends (does not supersede)**: the coder's "owner present for the fix gate" contract in `claude/agents/fkit-coder.md` — narrowed for this one skill's context, unchanged everywhere else.

> ⚠️ **§Decision 5 has now been amended TWICE, and the loop no longer closes anything.**
> 1. [[decisions/adr-025-spawned-agents-may-invoke-the-task-movers]] (2026-07-18) removed the **owner-only done-gate**, letting the loop close its own task — so of the two human gates this ADR sold its autonomy on, only the **plan gate** remained.
> 2. [[decisions/adr-033-task-movers-are-producer-only-reversing-adr-025]] §3 (2026-07-23) then made the movers **producer-only**, so the loop's terminal act is **no longer a self-close at all** — it routes the close to the producer (spawn `@fkit-producer`, or hand it to the owner). Landed by [[tasks/route-coder-ship-loop-close-to-producer]].
>
> **Autonomous shipping now ends at a producer hand-off, not a green board** — a narrowing of this ADR's autonomy, recorded as a cost rather than hidden. **The plan gate is untouched by both amendments and remains the one unremovable checkpoint.**
>
> ⚠️ **On the *orchestrated* path that plan gate is weaker than it is here.** [[decisions/adr-031-fkit-lead-becomes-the-orchestrating-front-door]]'s honesty clause: plan mode is a **session** write-wall and cannot function in a spawned worker, so the sprint loop enforces plan-before-code by **prose in the worker prompt**. This ADR's loop, run the old way (`fkit coder` + `/fkit-task-ship-loop`), still carries the structural wall.

## Context
The owner asked for a coder skill that takes a task from brief to *done* with **minimal owner involvement** — *"I want to run the loop, get away from the computer, and be sure the coder makes their own decisions while I am absent — only important questions can and should be asked from me."* That collides with three settled facts: the coder's contract is **owner-present** (`fkit-coder.md`); the review fix gate is **per-round owner-approved** (`fkit-process-stateful-review`); and **done is owner-gated, anti-laundering** (task files move to `done/` only via the owner-invoked `/fkit-task-done`).

A first design tried to make the loop autonomous by narrowing `fkit-process-stateful-review`'s gate "for the loop context" via a cross-skill note. A **Codex adversarial pass** (model diversity intact) killed it: there is **no runtime-authenticated signal for "loop context,"** so the note either loses to the skill's self-contained hard rule or is claimable by any standalone invocation — and a `CORRECT` verdict certifies a finding's accuracy, **not** that its fix is mechanical. Full analysis in the design spec (`reports/2026-07-17-design-task-ship-loop-skill.md`, rev 3, owner-approved).

## Decision
**`fkit-task-ship-loop` is a coder-owned skill that runs autonomously by default after a single up-front plan approval, stopping for the owner only at a bounded set of "important questions" and at the owner-only done-gate. It never moves a task file.**

- **Autonomy is the loop's built-in default, self-contained in the skill.** Invoking `/fkit-task-ship-loop` **is** the authorization. This is **not** an override bolted onto the shared `fkit-process-stateful-review` gate (which the Codex pass proved unenforceable) — the loop carries the review *rigor* under its own discipline and does not call the gated skill and contradict it. Because the skill is coder-owned and **hook-enforced (ADR-018, only the coder can run it)**, the authorization cannot be claimed by another role or a standalone invocation. `fkit-process-stateful-review` is **byte-unchanged**; its per-round gate remains in force for every other use.
- **The plan gate stays — the one guaranteed upfront human checkpoint** (also runtime-enforced by plan mode). Only after approval may the owner walk away. Plan rejection ends the run with the task left `🔲 Backlog`.
- **"Walk away" is ordinary in-session turn-taking, not background delegation.** Between gates the loop proceeds without waiting; at an important question it ends its turn and idles until the owner returns. It **refuses** a genuinely spawned/headless invocation. No `AskUserQuestion` dependency (task 39).
- **The autonomous class is bounded by fix *shape*, not verdict, plus an obvious-winner rule.** It applies a change without asking **only if** it is (a) verified `CORRECT`, (b) mechanical/localized, and (c) inside the approved plan — **or** an **obvious winner** (one option clearly dominates *and* stays within the plan's intent). It **stops** for every judgment call: a frontier-move/residual, a regression or oscillation, a disputed severity that changes scope, a broad/behavior-changing fix, a genuine tradeoff with no dominant option, or anything outside the plan. **When in doubt, it stops.** Every autonomous choice is recorded in the worklog decision-log (ADR-020).
- **The done-gate is unchanged and owner-only.** The loop's terminal act is a ready-for-done **evidence packet** plus the ask — evidence to judge, not a done-verdict. It does not move the brief and does not spawn a producer to move it. Status stays `🔄 In progress` until the owner's mover sets `✅ Done`.
  > **⚠️ AMENDED — this Decision no longer holds.** [[decisions/adr-025-spawned-agents-may-invoke-the-task-movers]] (2026-07-18) **removed the owner-only done-gate**; a spawned agent may now move task files, including the coder closing its own task. **This ADR's re-raise clause pre-registered exactly that decision** ("a new consent-model decision needing its own ADR"), so the amendment is orderly, not a violation. **The autonomy argued for here rested on two human gates and now rests on one.** The plan-gate is untouched and remains the one unremovable checkpoint. *(Annotated by lint, 2026-07-19.)*
  >
  > **⚠️ Further amended, same day — the loop now closes its own task.** The lint annotation above said *"the loop's own behavior is unchanged — it still does not move the brief."* **That is no longer true.** Task 64 ([[tasks/implement-spawned-invocation-for-task-movers]]) made the loop's terminal act a **self-close** writing `✅ Done (agent-closed — not owner-verified)` — the evidence packet plus the ask is gone. So the composition this ADR sold as safe is now **plan approval, then unattended build → verify → review → judge → close**: ADR-025's **L1 (the confused optimist) at full strength.** The loop's prose declines to self-close a *degraded* run (no Codex pass, red verification, unresolved residual) and never self-cancels — **loop-local conservatism, not a guarantee**; nothing enforces it. *(Sync, 2026-07-19.)* ⚠️ **Superseded — see amendment 2 in the header block above:** [[decisions/adr-033-task-movers-are-producer-only-reversing-adr-025]] §3 (2026-07-23) removed the self-close entirely, so this Decision's terminal act is now a **producer route**, not a self-close and not the original evidence packet. *(ADR-033 resync, 2026-07-29.)*
- **The Codex second opinion cannot be silently skipped.** A partial (no-Codex) review is re-requested up to **3 attempts**; if still not model-diverse, the loop proceeds but marks the task loudly **"reviewed — NOT model-diverse."**

Task 53 applies the single contract edit this requires: a scoped note in `fkit-coder.md`, unchanged outside the loop.

## Consequences
- **Positive:** the owner gets the walk-away workflow; the two decisions that protect the work — *what gets built* (plan gate) and *what gets marked done* (done-gate) — stay human; the review skill and its per-round gate are untouched for every other use; every autonomous choice is auditable in the worklog.
- **Negative / costs:** a genuine, recorded amendment to the coder's owner-present contract (scoped to this skill); a **soft self-classification boundary** — the loop must honestly judge fix "shape" / "obvious winner", the sharpest edge, which task 53's dry-run must exercise hardest; closing a task costs a coder → producer session switch (accepted — *that friction is the gate*).
- **Rejected, named so they aren't re-litigated:** narrowing `fkit-process-stateful-review`'s gate via a cross-skill note (rev 1 — unenforceable, `CORRECT` ≠ mechanical); a per-run *spoken* autonomy grant (rev 2 — owner wants it as the default); **relayed-consent close-out** (loop spawns a producer to run the mover — contradicts "do not tell anyone else to"; needs its own consent ADR); a fully unattended/headless background loop (impossible under the coder contract).
- **Re-raise only if:** the loop is shown to apply a scope-changing/out-of-plan fix without stopping (defect against the decision, fix the skill); a spawned/headless invocation is found to proceed autonomously; someone proposes making the autonomy reachable by another role or bolting it onto the shared review skill (reopen — that is the unenforceable path); or the owner later wants relayed-consent close-out (a **new** consent ADR, not settled implicitly here).

> ⚠️ **Dated pointer 2026-10-10 (sync `3915417`→`79a7dbf`).** The source ADR gained a dated note under Decision 2 (2026-10-06,
> task `0473`): an **opt-in** agent review of the plan can now run **before** the plan gate — **only** in a
> `/fkit-sprint-ship-loop` run started with `--plan-review` ([[decisions/adr-056-opt-in-plan-review-per-sprint-loop-run-off-by-default]]). **Decision 2 still holds**: the plan gate is the
> one guaranteed upfront human checkpoint and the owner approves last. **This loop is untouched** —
> `fkit-task-ship-loop`, `fkit coder` sessions and plan mode run exactly as before. Also: ADR-019's fix discipline
> and worklog audit now apply to **lead-path** Process-review too ([[decisions/adr-055-a-spawned-coder-writes-under-one-declared-approval-marker-from-either-driver]] Decision 5).

> ⚠️ **Dated pointer 2026-10-15 (sync `baf6a4e`→`96c7263`).** The source ADR gained a **second** dated note (2026-10-14,
> task `0496`), placed after §Decision item 4's last line: its `fkit-coder.md:109-113` cite no longer points at the rule.
> Find the architecture half **by quote** — *"But: a genuinely NEW architecture decision goes to the OWNER."* under
> §Consulting a teammate in `claude/agents/fkit-coder.md` — and the scope half under §What you must not do. **Item 4 is
> unchanged.** The header's `Corrections:` bullet now says the ADR carries **two** notes (its earlier "one" is superseded by
> that appended line, not edited). ⚠️ The added lines shift ADR-019's later line numbers; other documents' `ADR-019:NN`
> cites, already stale, are now further off — Backlog task `0516` (open) is filed to fix them.

### Plan-approval mechanism update, 2026-12-12

The 2026-10-26 source note preserves the owner-last gate and records the Claude decision to review before entering plan mode on the on path. [[decisions/adr-060-plan-review-on-by-default-in-coder-sessions-by-a-launcher-session-line-with-no-plan-review-opt-outs-provisional]] records that design and the probe. For the public Codex single-task loop, [[tasks/turn-plan-review-on-by-default-in-fkit-task-ship-loop]] records an instructional gate on both paths and requires the actual approval answer, channel and time.

## Related
- [[decisions/adr-020-per-task-plan-and-worklog-artifacts]] — the `plans/` + `worklogs/` artifacts this loop writes (the autonomy boundary and audit trail)
- [[decisions/adr-018-pretooluse-skill-ownership-hook-replaces-consult-skills-exception-list]] — the hook that makes "only the coder can run this skill" structural, at any depth
- [[decisions/adr-010-role-locked-sessions-and-skill-lockdown]] — the consult envelope the loop operates within
- [[systems/review-and-model-diversity]] — the Codex degradation contract the loop inherits
- [[systems/fkit]]
- [[tasks/design-task-ship-loop-skill]] — the design task (priority 52) that produced this ADR
- [[tasks/sprint-2-remove-omnigent]]
- [[tasks/implement-task-ship-loop-skill]] — the implementation (task 53)
- [[decisions/adr-024-ship-loop-owner-question-timeout-is-not-built]] — the owner-question timeout, declined on cost; this ADR's gates unchanged
- [[decisions/adr-025-spawned-agents-may-invoke-the-task-movers]] — **amends this ADR's Decision 5**: the done-gate is removed; the plan-gate survives
- [[tasks/implement-spawned-invocation-for-task-movers]] — task 64, which shipped that amendment **and made this loop close its own task**
- [[tasks/design-ship-loop-timeout-auto-proceed]] · [[tasks/implement-ship-loop-timeout-auto-proceed]] — cancelled follow-ups
- [[tasks/restructure-coder-report-summary-then-interview]] — the general coder report contract; the loop's own contract wins inside the loop
- [[decisions/adr-023-fkit-git-agent-is-not-built]]
- [[tasks/design-fkit-git-agent-and-consent-model]]
- [[tasks/design-spawned-invocation-consent-model-for-task-movers]] — task 63, the design that amended this ADR's Decision 5
- [[decisions/adr-032-fkit-sprint-ship-loop-autonomy-and-consent-model]] — ADR-032: The `fkit-sprint-ship-loop` autonomy & consent model — the conductor at sprint scope
- [[systems/role-locked-sessions]] — Role-Locked Sessions & the Skill Lockdown
- [[tasks/transcript-independent-ship-loop-skip-signal]] — Give the ship-loops a transcript-independent skip signal for the ADR-030 Stop hook
- [[tasks/record-adr-032-sprint-ship-loop-autonomy-amendment]] — task 0118: ADR-032 §A2 mirrors this ADR's discipline **and inherits its worklog audit obligation** — implemented 2026-07-29 by task 0147 in the sprint-loop SKILL and `fkit-coder.md` *(it went unimplemented from 2026-07-22 until then)*
- [[tasks/track-fkit-coder-declared-approval-carve-out]] — task 0119, the carve-out whose Process-review path runs on exactly this discipline
- [[decisions/adr-034-a-review-ledger-closes-on-the-work-product-not-the-task-s-own-record]] — **defines the termination condition of this loop's review sub-loop** (step 7, `fkit-task-ship-loop/SKILL.md:160-162`): the ledger closes on the **swept work product**, and own-record residuals stop driving further rounds. **No skill edited** — the pointer is a separate unranked task
- [[tasks/implement-adr-032-a2-worklog-audit-obligation-in-the-sprint-loop]] — `0147`, which carried this ADR's audit obligation into the sprint loop
- [[decisions/adr-037-a-skill-rule-binds-a-spawned-worker-unless-the-instruction-relays-an-owner-ruling]] — the audit obligation ADR-037 clause 2 reuses for recording a rule/instruction collision
- [[tasks/decide-whether-process-review-is-always-the-coder-or-the-architect-gains-the-skill]] — task `0200`, which establishes that *"apply the `fkit-process-stateful-review` **method**"* is **this ADR's deliberate construction**, not sloppy wording: the loop's standing approval replaces the skill's per-round owner gate **without editing the skill**. ⚠️ **Its Round-1 answer proposed the invocation form and was reversed for exactly that reason.** The real defect is that the method is **named but not enumerated** — `0195` skipped four of its steps
- [[tasks/enumerate-the-process-review-rows-method-steps-and-give-the-row-its-reason]] · [[tasks/widen-task-done-to-repair-a-brief-that-contradicts-a-landed-close]] — *added 2026-08-29:* `0223`, which had to keep the word *"method"* because ⛔ **the invocation form would re-impose the very per-round gate this ADR replaced**; `0229`, whose R3 was left unedited because an out-of-plan edit is a stop
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`):* [[decisions/adr-056-opt-in-plan-review-per-sprint-loop-run-off-by-default]] — opt-in plan review ahead of the same kind of gate, sprint-loop runs only
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`):* [[decisions/adr-055-a-spawned-coder-writes-under-one-declared-approval-marker-from-either-driver]] — this ADR's fix discipline transfers to the lead-driven Process-review path
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`, closing a one-way link):* [[tasks/build-the-opt-in-plan-review-step-off-by-default]] — Build the opt-in plan-review step (off by default)
- *Added 2026-10-15 (sync `baf6a4e`→`96c7263`):* [[tasks/fix-nine-stale-line-cites-and-claims-found-during-sprint-10]] — `0496`, which added the item-4 cite note and filed `0516`
- *Added 2026-10-23 (sync `96c7263`→`5ccf2c2`):* [[tasks/fix-the-stale-adr-019-and-fkit-coder-line-cites-found-during-0496]] — `0516`: cites into this ADR re-pointed by heading and quote
