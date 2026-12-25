# ADR-020: Per-task `plans/` and `worklogs/` artifacts, keyed by task-id, mirroring `reviews/`

**Date**: 2026-07-17
**Status**: accepted — ⚠️ **its top-level-directory arrangement is SUPERSEDED by [[decisions/adr-029-a-task-is-a-folder-keyed-by-a-permanent-global-id]]** (migration shipped 2026-07-21)

> **2026-12-25 · Codex exception · [[decisions/adr-064-codex-ship-loops-continue-within-authorized-scope-after-planning]]** — Both Codex ship loops. Read the decision table and items 2–3 with ADR-064 D3–4. At release the driver preserves prior plans in the worklog, saves the exact plan, appends the review attempt when enabled and records authority in the worklog before status or Build. Rejection creates no task record. Worker decision logs and separate review ledger ownership remain.

> ⚠️ **The "each in its own top-level directory" mechanism below is no longer how it works.** ADR-029 folded `ai-agents/plans/`, `ai-agents/worklogs/` **and** `ai-agents/reviews/` *into the task folder* — they are now `plan.md`, `worklog.md`, `review.md` inside `tasks/<board>/<NNNN>-<slug>/`, keyed by the folder, not by a slug in a separate directory. **ADR-029 explicitly executes this ADR's own §Decision-6 end-state** (*"collapse the brief, plan, worklog and review ledger into a single per-task folder … today's separate top-level dirs are a known stepping stone toward that"*). The *artifacts, their contents, their lifecycle and the "coder writes them, owner commits, not wiki-ingested" rules below are all still current* — **only their location moved.** Read every `ai-agents/{plans,worklogs,reviews}/<task-id>.md` path below as `…/<task folder>/{plan,worklog,review}.md`.

> ⭐ **Dated resync note 2026-09-05 (`0358`, sweep C) — the source ADR gained a correction about WHO WRITES these artifacts.** The page below is left **byte-identical**. ⛔ **Nothing reopens a decision.**
>
> Task `0207` (2026-09-04, inside sweep `0357`) records that the Decision sentence is **right about the timing and wrong about the writer**. It calls the artifacts ***coder-written***. Since task `0202` (2026-08-02) the **`/fkit-sprint-ship-loop` driver is a sanctioned writer of the task folder's `plan.md`** — it writes the approved plan itself, at **plan approval**, **before** the Build worker is spawned.
>
> ⭐ **The coder remains a writer of both artifacts on the task-loop path.** What changed is that it is **no longer the only** sanctioned writer of `plan.md`.

## Context
The autonomous ship-loop ([[decisions/adr-019-autonomous-coder-ship-loop-default-autonomy-owner-gates]]) runs a long autonomous stretch after the owner approves the plan and walks away. Two problems fall out of that:

1. **A stateless playbook loses its own memory.** A `SKILL.md` is prompt-injected; across many turns and context compaction the model can lose *which phase, which review round, and — critically — the scope of the plan the owner approved*. The Codex adversarial pass flagged this (finding X5): the loop's autonomy boundary is measured against *the approved plan*, so the plan must survive a resume.
2. **The owner is absent during the work and needs an audit trail at the end.** Done means *reviewed · verified · complete*; the owner returns at the done-gate and must be able to confirm each — including **every autonomous choice the loop made while they were away.**

fkit already has the precedent: `ai-agents/reviews/<task-id>.md` — a git-tracked, task-id-keyed file, written by a non-owner role, that **stays put** when the brief moves to `done/`. A per-task plan and worklog are structurally the same kind of thing.

## Decision
**The ship-loop persists two new git-tracked, coder-written, task-id-keyed artifacts, each in its own top-level directory under `ai-agents/`, mirroring `reviews/`:**

| Path | Written | Contents | Lifecycle |
|---|---|---|---|
| `ai-agents/plans/<task-id>.md` | at plan approval | the approved implementation plan — the loop's **autonomy boundary** | retained by id; **not** moved by task-done; **not** wiki-ingested |
| `ai-agents/worklogs/<task-id>.md` | opened post-approval, grows during the run, finalized at the done-gate | worklog + owner-decision log (every important question and every "obvious winner" chosen while the owner was away) → finalized ready-for-done report | retained by id; **not** moved by task-done; **not** wiki-ingested |

- **Two separate files, not one combined document** — the owner's explicit choice. The plan is the (largely static) approved boundary; the worklog is the evolving record that ends as the report.
- **The review ledger stays a third, separate file** (`reviews/<task-id>.md`) — strict two-party (reviewer↔coder) section ownership; must not be merged into the coder-only worklog.
- **Both are new coder write targets** — a deliberate, bounded widening of the coder's write surface (previously: source + the *Coder response* section of the review ledger). The coder still **never** writes the wiki, and these files are **not** task briefs — the backlog/done/cancelled move rule does not apply to them. *(Dated annotation, 2026-07-29: this sentence originally read **"the owner-only … move rule"**, true when ADR-020 was written. The modifier is stale twice over — ADR-025 made the movers any-role on 2026-07-18, and [[decisions/adr-033-task-movers-are-producer-only-reversing-adr-025]] made them **`fkit-producer`-only** on 2026-07-23. **The point of the sentence is unaffected**: these files are not briefs, so no mover rule reaches them, whoever owns it. ADR-020 itself is **not** amended by ADR-033 — only this incidental modifier was wrong.)*
- **Git-tracked, left in the working tree; the owner commits** — never the loop.
- **`worklogs/` deliberately avoids the name `reports/`** — `knowledge-base/reports/` already holds dated architect/analysis artifacts; a task-id-keyed working record is a different thing.
- **Intended future direction (recorded, not built here):** collapse the brief, plan, worklog, and review ledger into a single **per-task folder `ai-agents/tasks/<task-id>/`**. Today's separate top-level dirs are a known stepping stone.

## Consequences
- **Positive:** the approved plan survives compaction, so the autonomy boundary is stable across a long run (closes X5); the owner returns to a complete, durable audit trail; reuses an understood pattern (`reviews/`), so no new mental model.
- **Negative / costs:** two new directories in the `ai-agents/` tree and two new coder write targets — a real, if small, widening of the data model; **retention grows unbounded** (one plan + one worklog per task, kept indefinitely, like review ledgers — accepted, cheap text with historical value); a **third** per-task file is mild fragmentation until the per-task folder consolidates them.
- **Re-raise only if:** the per-task folder layout is adopted (reopen to relocate `plans/`, `worklogs/`, `reviews/` into it — the pre-registered trigger, not a defect). Do **not** re-raise "the coder shouldn't be writing new file types" — these two targets are sanctioned; a finding must point to a *different* undocumented write, or a write into `tasks/{backlog,done,cancelled}/` or the wiki (both still forbidden).

> ⚠️ **Dated pointer 2026-10-10 (sync `3915417`→`79a7dbf`).** The source ADR gained two pointer notes (2026-10-06, task `0473`): the
> per-task set gains an optional **`<task-folder>/plan-review.md`** ([[decisions/adr-056-opt-in-plan-review-per-sprint-loop-run-off-by-default]] Decision 6) — **written by the driver**,
> not the coder (the same reasoning as the `0207` note), on approve **and** on reject, append-only with one
> `## Attempt N — <date>` section per attempt, and **kept separate from `plan.md`** so review findings are never read
> as approved scope. A task planned without `--plan-review` never gets one. It is now a reserved name in
> `ai-agents/tasks/README.md`. Nothing here is overturned.

## Related
- [[decisions/adr-019-autonomous-coder-ship-loop-default-autonomy-owner-gates]] — the ship-loop that writes these artifacts; the plan is its autonomy boundary, the worklog its audit trail
- [[systems/fkit]] — the `ai-agents/` data model these extend
- [[tasks/design-task-ship-loop-skill]] — the design (§4.1, §7) that produced this ADR
- [[tasks/sprint-2-remove-omnigent]]
- [[tasks/implement-task-ship-loop-skill]] — the loop that writes these artifacts, now live
- [[tasks/design-spawned-invocation-consent-model-for-task-movers]] — task 63 evaluated the worklog as a candidate precondition and found it **forgeable by the writer**
- [[decisions/adr-029-a-task-is-a-folder-keyed-by-a-permanent-global-id]] — executes this ADR's §6 per-task folder and **absorbs all three** of its top-level directories (`plans/`, `worklogs/`, `reviews/`); its flat `<task-id>/` sketch was rejected for keeping the board in the path
- [[tasks/design-task-folder-structure-and-id-scheme]] — task 74 executes this ADR's §6 end state: the per-task folder
- [[tasks/assign-global-task-ids-and-create-registry]] — task 75: the ID that keys `plans/`, `worklogs/` and `reviews/` together
- [[tasks/migrate-tasks-to-folder-structure-and-update-tooling]] — task 76, the folder migration
- [[tasks/wiki-sync-task-folder-migration]] — task 78, the post-migration vault re-description
- [[tasks/implement-adr-032-a2-worklog-audit-obligation-in-the-sprint-loop]] — `0147`, which gave the `worklog.md` decision log its first enforced writer
- [[decisions/adr-037-a-skill-rule-binds-a-spawned-worker-unless-the-instruction-relays-an-owner-ruling]] — the worklog decision log ADR-037 clause 2 reuses for the collision audit
- [[tasks/write-plan-md-at-plan-approval-in-the-sprint-loop-and-add-its-artifact-table]] — task `0202` — the sprint loop's artifact table, and the **driver** becoming a sanctioned `plan.md` writer (a dated correction note to this ADR is owed: task `0207`)
- [[tasks/decide-what-the-sprint-driver-does-when-a-spawned-worker-dies]] — task `0167`, whose resume doctrine operates over these artifacts. ⚠️ **Its instance 3 is the limit of the scheme:** every artifact that task produced was **untracked**, so `git status` carried no landing signal and **there was no history to attribute the edits to**
- [[tasks/add-adr-037s-worker-side-precedence-clause-to-the-universal-rules-block]] — task `0190`, whose residual 3 leans on this ADR: ADR-037 §2's audit **venue** was not carried into the rules block, so **the pointer was lost and the duty was not**
- [[tasks/add-adr-037s-driver-side-clause-to-the-sprint-ship-loops-hard-rules]] — task `0191`, whose decision log records `none` explicitly — *so an empty log is not mistaken for a forgotten one*
- *Added 2026-09-10 (sync `cf289c2`→`b4a1a52`):* [[tasks/sweep-b-the-single-site-correction-notes]] — task `0357`, Sweep B — the single-site correction notes
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`):* [[decisions/adr-056-opt-in-plan-review-per-sprint-loop-run-off-by-default]] — adds `plan-review.md` to the per-task set
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`):* [[decisions/adr-053-owner-involvement-capture-closed-format-launcher-only-hook-log]] — `proposed`: its plan-approval anchor is the first `plan.md` write this ADR requires, and its per-task line goes in `worklog.md`
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`, closing a one-way link):* [[decisions/adr-055-a-spawned-coder-writes-under-one-declared-approval-marker-from-either-driver]] — ADR-055: A spawned coder writes under one declared-approval marker, sent by either driver — the sprint loop or the le… · [[tasks/build-the-opt-in-plan-review-step-off-by-default]] — Build the opt-in plan-review step (off by default)
- *Added 2026-10-24 (task `0380`, closed-task backlog ingest):* [[tasks/sweep-b-members-the-seventeen-correction-note-rows]] — `0207`, the dated note naming the sprint-loop driver a sanctioned `plan.md` writer
