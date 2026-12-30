# Add a Backlog board — the default home for unsprinted task briefs

**Source**: `ai-agents/tasks/done/0001-add-backlog-board-default-for-unsprinted-task-briefs/brief.md`
**Status**: done
**Sprint/Tag**: Sprint 2 — priority 67

## Goal
Give unsprinted work a **real board**. Before this, a brief written with no sprint named carried a board-less `## Sprint: Backlog (unsprinted)` field and had **no row anywhere** — it was invisible to every board-driven view. Five such briefs existed.

## Key Changes
- **`ai-agents/sprints/backlog.md`** — a persistent board using the same status-table format as the sprint plans (Status | Priority | Task | Brief), so `dashboard.sh` and the task movers parse it unchanged. **Five existing unsprinted briefs backfilled** as rows.
- **`claude/skills/fkit-task-brief/SKILL.md`** — the no-sprint path rewritten: file the brief with `## Sprint: Backlog`, add a row to `backlog.md` (create-if-absent), keep `## Priority: Unscheduled`.
- **The filename is load-bearing and deliberately outside the glob.** `/fkit-status` resolves the active sprint by globbing `sprint-*.md`; `backlog.md` does not match, and **that is the whole mechanism** by which the default status run ignores the backlog. The board file says so in a standing warning: *"Do not 'normalize' this name."* Naming it `sprint-backlog.md` would make every `/fkit-status` call report unscheduled work as the active sprint.
- **A designed exception to "never invent a sprint."** The task-brief skill's own rule gets an explicit, documented carve-out for the backlog board — stated in the skill text so it reads as design, not drift.
- **The board is unranked by design** — the Priority column reads `—`. A number here would be a commitment nobody made; needing a rank is the signal to pull the task into a sprint.

## Outcome
Done. Unsprinted work is now visible on a board for the first time. The **pull-into-a-sprint path is three mandatory edits**: add the row to the sprint plan, flip the backlog row to `➡️ Moved to [Sprint N] — priority M`, **and update the brief's own `## Sprint`**. The row is **not deleted** — a deleted row loses the pointer to where the work went. ⚠️ **Skipping the brief-side update leaves a permanent drifted row**: the drift rule compares the `Moved` target against the brief's `## Sprint`, and a drifted row always renders.

Mover compatibility was **verified, not assumed** — the movers already sweep `ai-agents/sprints/` recursively (task 22 lineage), so they find and flip `backlog.md` rows unchanged. A backlog task can therefore be completed or cancelled without ever joining a sprint.

✅ **A drift this page once recorded is now resolved** *(re-verified 2026-07-22)*: the `gate-read-side-symlink-hazard-in-init` brief (now `tasks/backlog/0045-gate-read-side-symlink-hazard-in-init/brief.md`) once had **no `## Status` section** and `dashboard.sh` flagged `brief-missing-status` against its row. The brief now carries a `## Status`, so the drift is gone — recorded here because the missing-field-shows-as-drift behaviour it illustrated is the real, durable point.

The read-side half — making `/fkit-status` report this board **only on request** — is [[tasks/report-backlog-board-in-fkit-status-on-request-only]] (task 68).

> ⚠️ **This board is now where Sprint 2's open work actually lives — 2026-08-06.** After `0210`'s 45-row reverse move and the 2026-08-04/05 ship-loop run, **Sprint 2 shows `1 backlog` while this board carries the overwhelming majority of open rows.** The **request-only** design that made this board invisible to a default `/fkit-status` call is unchanged and still correct — but its consequence has inverted: **a reader who runs only the default status call now sees almost none of the open work.** Recorded as a fact about the boards, not as a defect in either.
>
> **Fourteen rows were added in that run alone**, including both halves of the unfiled `0210` follow-ups (`0214`, `0215`), the `/fkit-wiki-update` sequencer pair (`0216`, `0217`), and **seven of the eight follow-ups [[tasks/decide-whether-process-review-is-always-the-coder-or-the-architect-gains-the-skill]] named** — deliberately **held for the owner and NOT filed** except the one he authorized. The rows arrive **unranked**, exactly as the board's design requires.

> ⚠️ **Dated note 2026-10-23 (sync `96c7263`→`5ccf2c2`) — the board's moves in this window.** Pulled out: nine rows to Sprint 12 (owner R3, `➡️ Moved to Sprint 12`), five to Sprint 13 (`0526`–`0530`) and seven to Sprint 14 (`0417`–`0423`). Cancelled in place 2026-10-20 under ADR-057: `0037`, `0152`, `0214`, `0215`, `0219`, `0406`, `0522` — see [[tasks/the-2026-10-20-adr-057-test-task-cancellations]]; `0296` closed done on its finding. New open rows: `0517`, `0518` (stale cites / the old Codex prompt path after `0385`), `0519`–`0521`, `0523`–`0525` (from `0284`, `0334`, `0510` and a consuming project's retro — its third brief, `0522`, was filed and then cancelled), `0531`–`0535` (the sprint-retro build, from `0500`) and `0537`–`0540`. Fresh `throughput.mjs` at `5ccf2c2` (reads git, writes nothing): **open 187 · repair 23 (12.3%) · excl. source defects 22 (11.8%)**.

> ✅ **Dated note 2026-10-23 (sync `5ccf2c2`→`185ac5e`) — one row closed in place.** `0538` (refuse foreign host names in the shipped reader) reads `✅ Done (agent-closed — not owner-verified)`, its link re-pointed to `tasks/done/` → [[tasks/refuse-reads-from-a-foreign-host-name-in-the-shipped-fkit-board-reader]]. No other row changed (the `0540` row was already on the board at `5ccf2c2`). Fresh `throughput.mjs` at `185ac5e` (reads git, writes nothing): **open 186 · repair 23 (12.4%) · excl. source defects 22 (11.8%)**; W43 so far 16 created / 27 closed.

### Backlog board update, 2026-12-12

The board records [[tasks/delta-ingest-the-closed-task-backlog-bounded-out-of-sweep-c]] as done and points its historical `0474` move to the closed [[tasks/trial-plan-review-on-3-to-5-real-tasks-and-put-default-optional-or-drop-to-the-owner]] brief. It adds `0546` in Backlog for broader Codex coder-session and plain-plan verification after [[tasks/turn-plan-review-on-by-default-in-fkit-coder-sessions-and-plain-fkit-plan-task]].

### Backlog board update, 2026-12-17

Ten moved rows now point to `ai-agents/sprints/done/sprint-12.md`. The board also gained `0555`, an unranked proposal for bare `fkit` to launch Lead directly. At that date the row was still in Backlog.

### Backlog board update, 2026-12-28

The move markers for `0555`, `0382` and `0144` now point to [[tasks/sprint-18-launcher-improvements]]. Its addenda record the dependencies at the time. The markers preserve the original placement.

Of five new unranked rows, [[tasks/add-private-live-diagnostics-for-codex-owner-forms]] (`0569`) closed in place (agent-closed — not owner-verified). Delivery investigation `0566`, stale replies `0567`, safe activation `0570` and review warnings `0571` remain in Backlog. ADR-065 records the policy decision for `0571` without closing that task.

### Backlog board update, 2026-12-29

The three move markers now point to `ai-agents/sprints/done/sprint-18.md` and the done briefs for `0555` (P1), `0382` (P2) and `0144` (P3). Their original dependency text reflects placement. The archived board records the later investigation and repair. Sprint 18 closed 5/5 (agent-closed — not owner-verified). At that point no sprint was active and Sprint 19 was in Backlog. Later on 2026-12-29 the owner activated Sprint 19. The Backlog marker for `0410` now points to Sprint 19 P2 and its done brief. The Sprint 11 relocation remains historical.

## Related

- [[tasks/investigate-how-agents-report-status-to-the-owner-in-prose-and-put-a-shape-to-him]]
- [[tasks/sprint-19-clear-instructions-for-the-owner]]
- [[tasks/report-backlog-board-in-fkit-status-on-request-only]] — task 68, the status read-side; depends on this board's format
- [[tasks/filter-fkit-status-board-to-open-tasks]] — task 65; its open-work filter applies to the backlog board too, with no special-casing
- [[tasks/rename-task-plan-skill-to-task-brief]] — the skill this task edits, under its current name
- [[tasks/add-task-plan-skill-to-producer]] — the skill's origin
- [[tasks/harden-task-movers-against-closed-sprint-link-rot]] — task 22, the recursive `sprints/` sweep this board relies on
- [[tasks/record-one-skill-one-output-convention]] — the convention task 68's argument had to conform to
- [[systems/fkit]] · [[tasks/sprint-2-remove-omnigent]]
- [[systems/knowledge-base-structure]]
- [[tasks/build-deterministic-dashboard-script-for-fkit-status]]
- [[tasks/decide-whether-fkit-needs-a-tester-agent]] — a Backlog-board task whose ruling produced ADR-028; **its close does not move Sprint 2's count**
- [[tasks/wiki-sync-backlog-board-introduction]] — a batched wiki-sync task (discharged by the migration sync)
- [[tasks/specify-and-support-the-reverse-move-sprint-to-backlog]] — `0210`, which specified the **reverse** move onto this board and made its unranked rule a mandatory edit
- [[tasks/sprint-2-remove-omnigent]] — the board whose open work now sits here: **`1 backlog` on Sprint 2 is not one task left**
- [[tasks/decide-whether-process-review-is-always-the-coder-or-the-architect-gains-the-skill]] — task `0200`, whose eight named follow-ups were **held for the owner**; seven landed here unfiled-by-design, one (`0222`) took a Sprint 2 row
- [[tasks/sprint-3-close-the-rank-integrity-loop]] — ⚠️ *Corrected 2026-08-14:* this read *"the active board since 2026-08-06"*. Sprint 3 was archived **2026-08-07**; `0181`/`0182` were pulled from here onto it by owner ruling, and the structure-check follow-ups (`0242`–`0249`) landed here. ⚠️ **There is no active board at all right now** — Sprint 5 was archived 2026-08-14 by task `0294`, and `dashboard.sh select-active ai-agents/sprints` returns `active none`, with **this** board (`Backlog`) the only candidate and never eligible
- [[tasks/decide-whether-sprint-2-rolls-over-to-a-fresh-board]] — task `0185`, the rollover: its own brief lived on this board unranked by design, and the 45 open Sprint 2 rows moved here
- [[decisions/adr-041-the-active-sprint-is-selected-by-resolved-identity-not-by-filename-glob]] — ⚠️ *Added 2026-08-13:* **this board's exclusion from the default status run changed MECHANISM, and got stronger.** It was *"the filename is outside the glob"*; it is now *"the identity is `Backlog`"* — so **renaming this file into any glob would no longer make it the active sprint.** ⛔ **Do not rename it anyway** — its href is written into every `➡️ Moved to [Backlog](backlog.md)` marker in the repo. ⚠️ **This board's own header prose was one of the seven sites ADR-041 falsified** (it called the glob *"the whole mechanism"*), corrected by [[tasks/correct-the-five-remaining-prose-sites-that-state-the-glob-as-the-mechanism]] — ⚠️ **but the generator that writes that header into a fresh project has already emitted uncorrectable copies into every downstream repo that filed an unsprinted brief**
- [[tasks/sprint-5-fix-what-a-real-project-found]] — the board that carried seven of this board's release-hygiene rows away on 2026-08-10. ⚠️ **Their `➡️ Moved to [Sprint 5] — priority P<n>` rows here are deliberately NOT updated** — closed rows are never renumbered, so their destination ranks are **stale by design** and Sprint 5 is the live authority
- [[tasks/decide-whether-the-active-sprint-glob-widens]] — `0261`: the decision that ⛔ **ruled against renaming this board** and made its exclusion depend on **identity** rather than filename
- [[tasks/sprint-6-repair-the-record-the-board-rests-on]] — ⚠️ *Added 2026-08-22:* the board 18 rows moved off this one onto. ⭐ It forced this board's forward-move rule to change: the `— priority M` suffix was **unconditional and therefore unsatisfiable** for an unranked destination, and gained an **unranked-forward clause** by owner ruling
- ⚠️ **SYNC 2026-08-29 — the board after Sprint 6 finished.** Re-measured from `ai-agents/sprints/backlog.md` this run: **130 rows read `🔲 Backlog`**, 43 carry a `➡️ Moved` marker, 17 read `✅ Done`. ⭐ **Sprint 6's 21 closes were not a net drawdown** — the run's own reviews filed **fifteen new briefs, `0337`–`0351`**, straight onto this board. They fall into four clusters, and ⭐ **every one of them is a follow-up somebody declined to absorb into the task that found it**:
  - **The init symlink family** — `0328`–`0330`, `0332`, `0334`–`0336`, from [[tasks/gate-symlink-escape-in-init-intake-write]]'s report-only audit and [[tasks/refuse-the-destructive-claude-refresh-through-a-symlink-and-correct-the-only-destructive-claim]]'s round-2 findings. ⛔ **`0334` is the launcher fail-safe that DEREFERENCES**, which had no owning task at all until it was filed.
  - **The citation / self-locator chain** — `0326`, `0342`–`0344`, `0349`–`0351`, from [[tasks/repair-the-moved-folders-own-self-locators-in-task-done]] and [[tasks/remediate-the-dead-brief-paths-in-closed-review-ledger-headers]]. ⭐ `0326` is the **write-time** half neither of them could ship.
    > ⚠️ **Dated correction 2026-08-29 — `0349` is NO LONGER an open row on this board; the line above is left byte-identical.** It was **cancelled** the same day — `ai-agents/tasks/cancelled/0349-correct-adr-042s-two-stale-test-prove-red-sh-59-citations/`, marker `⛔ Cancelled (agent-closed — not owner-verified) (2026-08-29)` — as **superseded and absorbed by `0344`**, which stays open and carries the whole scope. ⛔ **The scope was NOT dropped**: both of ADR-042's stale `test/prove-red.sh:59` citations now live in `0344`'s §*"🔗 ABSORBED 2026-08-29"* and ship in one pass with the `bin/release.mjs` refresh. ⭐ **The merge is owner-ruled** — `AskUserQuestion`, option label verbatim **"One combined pass (Rec)"** — though the *close itself* is agent-performed and not owner-verified. ⭐ **Why they combined**: both are citation-drift repairs sharing one open question, **anchor-or-number**, which is now answered once for both instead of twice inconsistently. ⚠️ **So the fifteen-brief count above reads `0337`–`0351` as filed, not as all-open** — one of them is now cancelled.
  - **The ADR-044 carry** — `0345`–`0348`, from [[tasks/decide-how-the-ship-loop-handles-a-non-coder-owned-task-row]]. ⭐ **`0347` exists to stop a future oracle grepping briefs for skill names** — the misroute shape ADR-044 measured at **8 of 13 producer-owned rows**.
  - **A new sprint-lifecycle arc** — `0337`–`0341`: explicit sprint statuses, *"current sprint(s)"* redefined as **every In-progress sprint**, a status rung in the selector, a status backfill onto every existing plan, and producer-only `/fkit-sprint-done` / `/fkit-sprint-cancelled` movers. ⚠️ **That arc is the direct answer to a condition this sync measured on disk: Sprint 6 is 21-of-21 closed and STILL returned as the active board**, because nothing archived it. **All five are open.**
    > ✅ **Dated correction 2026-08-29 (later the same day) — the condition named above has been DISCHARGED by hand; the line is left byte-identical.** Sprint 6 was archived to `ai-agents/sprints/done/sprint-6.md` with a `## 🔒 CLOSED — 2026-08-29.` banner, and `select-active` no longer returns it. ⛔ **This does NOT make the `0337`–`0341` arc moot, and none of the five has closed**: they exist so the lifecycle is *enforced by the tooling* — explicit sprint statuses, a status rung in the selector, producer-only movers — and this archival was **a manual `git mv` plus a hand-written banner**, exactly the unautomated path the arc is meant to replace. ⭐ **It is now a worked example rather than a live defect**, and it also exposed a second gap the arc should answer: **the archival carries no owner ruling** (ADR-021, no owner channel), so nothing distinguished an owner-ruled archive from an agent-performed one until the banner said so in prose.
- *Added 2026-09-10 (sync `cf289c2`→`b4a1a52`):* [[tasks/settle-whether-a-sprint-board-may-be-committed-unranked]] — task `0361`, which produced ADR-046 · [[tasks/sprint-7-stop-manufacturing-record-repair-rows]] — Sprint 7, the board that attacked the record-repair rate (archived 2026-09-08)
- ⚠️ **SYNC 2026-09-16 (`b4a1a52`→`a351cb6`) — the board after Sprints 8 and 9 both closed, and there is NO active sprint.** The board's own diff in this window is **+106 / −31 lines**, and it is three distinct movements, not one:
  - ⭐ **Seven Sprint 9 rows left it and closed** — `0392`, `0388`, `0390`, `0389`, `0134`, `0221`, `0393`.
  - ⛔ **Five rows were CANCELLED in place, all on 2026-09-13, all by one owner ruling** (*"Consolidate into one brief (Rec)"*) — `0251`, `0286`, `0323`, `0366`, `0376`. ⚠️ **Each carries the same verbatim disposition: *"Re-scoped, ⛔ not done and ⛔ not abandoned."*** ⛔ **A cancel here does NOT mean the work was dropped** — their scope survives as `0392`'s Groups A–C and `0393`'s Groups D–E. See [[tasks/architecture-md-prose-repair-9-1-inventory-occurrence-b-and-9-5]] and [[tasks/the-two-citation-sweeps-architecture-md-and-the-repo-wide-adr-line-class]].
  - ⚠️ **Six new rows arrived, `0394`–`0399`.** ⛔ **They are open and correctly have NO pages** — the sync filter excludes open backlog briefs; they are named so the board's growth is visible, not catalogued.
  > ⭐ **Measured fresh at `a351cb6` by `throughput.mjs` this run — not inherited from any report:** **open 109** · **repair 24 (22.0%)** · **repair-excluding-source-defects 21 (19.3%)**.
  >
  > ⭐⭐ **A THIRD consecutive week where closes exceed creations — 2026-W36 14/20, 2026-W37 16/36, 2026-W38 8/12.** ⚠️ **The k-report, measured at `3b96c7f`, could name only two**; ⛔ **and its W37 figure (7/28) is NOT contradicted — the same week simply has more data at this later revision.** ⭐ **Three in a row is the longest such run in the project's recorded history.**
  >
  > ⚠️ **But the repair SHARE did not keep falling, and that is recorded plainly rather than smoothed:** open rows fell **113 → 109**, while repair-excluding-source-defects rose **18.6% → 19.3%**. ⛔ **The owner's 2026-09-13 ruling *"Treat the trend as the pass"* rested on a 14.5-point fall over 15 days; this is a small move the other way on the share, with the absolute count still falling.** ⛔ **Not asserted to reverse that ruling, and not asserted to confirm it** — it is one later measurement, reported so the next reader has it.
  >
  > ⚠️ **There is no active sprint** — `select-active` returns `active none`, exit 3, with this board the only candidate and `Backlog` never eligible.
- *Added 2026-09-16 (sync `b4a1a52`→`a351cb6`):* [[systems/backlog-convergence-and-the-k-measurement]] — ⭐ **the report that asks whether THIS board has an end.** Its answer — *yes, but the margin is thin* — turns on `k_regen` ∈ **[0.41, 0.85]**, and ⛔ **on a six-row classification judgement that, if wrong, flips the verdict**
- *Added 2026-09-16 (sync `b4a1a52`→`a351cb6`):* [[tasks/sprint-8-give-sprints-the-lifecycle-tasks-already-have]] · [[tasks/sprint-9-settle-architecture-mds-truth-and-sweep-the-citation-rot]] — the two boards that drew rows off this one in this window
- ⚠️ **SYNC 2026-09-30 (`a351cb6`→`3915417`) — the board grew by 62 open rows in one window, and 55 of them are one decision's phase plan.** Counted from `ai-agents/sprints/backlog.md` by the leading cell of each table row (`^| <glyph>`), at `a351cb6` → `3915417`: **`🔲` 109 → 171 · `🚧` 0 → 1 · `✅` 50 → 52 · `⛔` 7 → 11 · `➡️` 61 → 62**. What moved:
  - ⭐ **The 55 phase briefs `0417`–`0471`** for [[decisions/adr-052-aiboard-merges-into-fkit-as-its-built-in-board-the-single-store-for-tasks-and-sprints]] (phases 2–9; phase 1 is `aiboard-lead`'s, in aiboard's repo, and has no fkit brief). ⛔ **Every one reads *"Do not start without the owner's specific word"*** — they are a filed plan, not a queue. ⛔ **Open briefs, so no pages** (the sync filter).
  - ↻ **Re-scopes and cancels under ADR-052 D11** — `0135`, `0408`, `0413` ⛔ cancelled; `0407` re-scoped into the converter's self-check; `0405` relocated here from Sprint 11 as `🚧 Blocked — waiting on 0433, 0434 (ADR-052 phase 3)`; `0416` (tripwire revisit) filed → [[tasks/the-2026-09-30-adr-052-task-dispositions]]. `0410` also relocated from Sprint 11, still `🔲 Backlog`.
  - ✅ **Two reader fixes closed** — [[tasks/let-the-read-only-board-reader-serve-another-projects-ai-agents-tree-root-flag]] (`0412`) and [[tasks/keep-a-closed-sprints-tasks-attached-when-its-board-is-named-plan-sprint-n]] (`0415`).
  - ⛔ **`0414` cancelled by the owner** (2026-09-25) → [[tasks/add-an-explain-more-then-ask-again-standing-option-to-fkit-owner-questions]].
  - **Other new open rows:** `0400`–`0403` (owner ruling 2026-09-16 — the `architecture.md` §1–§7 count sweep, the path-form asymmetry, the `## Owner`-vs-ADR-044 question, and a skill-count guard) and `0406` (the no-board-row check with a dated `0014`/`0004` allowlist). `0383`'s row now leads with *"HOLD LIFTED — OWNER RULING 2026-09-18 (LATE). STARTABLE."*; `0404`'s row reads `➡️ Moved to Sprint 11` and links the archived board.
  > ⭐ **Measured fresh at `3915417` by `node claude/skills/fkit-status/throughput.mjs` this run:** **open 172** · **repair 24 (14.0%)** · **repair-excluding-source-defects 21 (12.2%)**. Weeks: 2026-W38 **19 created / 12 closed**, W39 **5 / 6**, W40 **56 / 3**. ⚠️ **The repair SHARE fell only because the denominator jumped** — the repair count (24 / 21) is unchanged since `a351cb6`; ⛔ **not an improvement in repair work.** ⚠️ **W38's figure moved from the previous sync's 8/12 to 19/12** — the same week measured later, with more commits observed; ⛔ the earlier figure is not contradicted, it was a partial week. ⛔ **The "three consecutive weeks of closes exceeding creations" run ended at W38**; W40 is one decision's plan being filed, not a trend.
- *Added 2026-09-30 (sync `a351cb6`→`3915417`, closing a one-way link):* [[tasks/sprint-11-fkit-aiboard-convergence]] — the board that relocated `0405` and `0410` here on its 2026-09-30 close
- ⚠️ **SYNC 2026-10-10 (sync `3915417`→`79a7dbf`) — the board fed Sprint 10, and gained 15 open rows.** From the board's own diff:
  - ➡️ **Eleven rows moved to [[tasks/sprint-10-the-0472-0482-batch]]**, each kept and now leading with `➡️ Moved to Sprint 10 — priority P<n>`: the ten
    `0472`–`0482` rows filed 2026-09-30 → 10-02 (owner ruling R1, 2026-10-04) and `0395` (R6, 2026-10-05).
  - ✅ **`0478` closed on this board** → [[tasks/overhaul-the-readme-for-first-time-visitors]].
  - **15 new open rows, correctly without pages** (the filter excludes open briefs): `0483` (`0477`'s residual R-c),
    `0484` (`0480` OQ3, links in top-level docs), **`0485`–`0491`** (`0482`'s Phase-B split — ⛔ **`0485` = B0, the
    owner's acceptance of ADR-053, blocks the rest**), `0496` (`0472` OQ2 — nine stale cites), `0497` (`0475` OQ4 —
    may a spawned coder commit under a lead relay?), `0499` (a lead "clear handoff"), `0500` (sprint
    retrospectives), `0501` (`0494` Q2 — how `Depends on:` lines are read), `0503` (re-measure the full test run).
  > ⭐ **Measured fresh at `79a7dbf` by `node claude/skills/fkit-status/throughput.mjs` this run** (reads git and one
  > tree listing, writes nothing): **open 189** · **repair 25 (13.2%)** · **repair-excluding-source-defects 22
  > (11.6%)**. Weeks: W39 5 created / 6 closed; **W40 67 / 4**; W41 24 / 17. ⚠️ The W38 figure the 2026-09-16 entry
  > recorded as 8 / 12 now reads **19 / 12** — the same week, later revision, more commits observed; not a
  > contradiction of that entry's date. ⛔ **The run of closes-exceeding-creations ended:** W39 was the last such week.
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`, closing a one-way link):* [[tasks/make-a-later-sprint-blocker-visible-0492-0495]] — Make a later-sprint blocker visible — the board flags it, the loop says it, filing warns, questions name the knock-on… · [[tasks/re-measure-the-ci-test-runtime-on-the-ubuntu-runner-and-correct-the-workflow-timeout]] — Re-measure the CI test runtime on the ubuntu runner, and correct the workflow timeout and its comment · [[tasks/record-every-owner-question-and-decision-and-count-autonomous-tasks]] — Record every owner question and decision, and count the tasks done autonomously after plan approval
- ⚠️ **SYNC 2026-10-14 (sync `79a7dbf`→`baf6a4e`) — four more rows fed Sprint 10.** From the board's own diff: `0483`,
  `0484`, `0496`, `0501` now lead with `➡️ Moved to Sprint 10 — priority P24 / P23 / P22 / P21` (rows kept, folders
  still under `tasks/backlog/`), by owner ruling **R11** (2026-10-14, *"Pull 4 (Recommended)"*) →
  [[tasks/sprint-10-the-0472-0482-batch]]. No row added, closed or cancelled on this board in the window. ⛔ Still
  open, so still no pages.
  > ⭐ **Measured fresh at `baf6a4e` by `node claude/skills/fkit-status/throughput.mjs` this run** (reads git, writes
  > nothing): **open 188** · **repair 25 (13.3%)** · **repair-excluding-source-defects 22 (11.7%)**. W41 24 created / 17
  > closed; W42 (partial) 0 / 1. ⚠️ Open fell 189 → 188 with `0504`'s close — the repair share moved 0.1 point
  > because the denominator shrank, not because repair work changed.
- ⚠️ **SYNC 2026-10-15 (sync `baf6a4e`→`96c7263`) — the four R11 rows now link `done/`, and ten open rows were added.** From
  the board's own diff:
  - The `➡️ Moved to Sprint 10` rows for `0483`, `0484`, `0496`, `0501` are kept; only their links changed, from
    `tasks/backlog/` to `tasks/done/` — the four closed on [[tasks/sprint-10-the-0472-0482-batch]] (pages:
    [[tasks/stop-the-board-reader-failing-when-a-task-folder-moves-between-its-check-and-its-read]],
    [[tasks/check-the-links-in-fkits-top-level-docs-not-only-under-ai-agents]],
    [[tasks/fix-nine-stale-line-cites-and-claims-found-during-sprint-10]],
    [[tasks/document-how-depends-on-lines-are-read-in-the-dependency-declaration-form-page]]).
  - **10 new `🔲` rows, all owner `fkit-coder`, open, so no pages:** `0507`–`0515`, the comments-only cleanup of fkit's
    existing code to `code-comments.md` (owner 2026-10-14: *"#1, but create a brief for cleaning the old code."*;
    placement *"Backlog board (Rec)"*; pilot `0507` blocks `0508`–`0515`, and `0512` blocks `0513`–`0515`) →
    [[tasks/add-a-why-not-what-code-comment-rule-and-remove-the-rules-that-contradict-it]]; and `0516`, the stale ADR-019
    and `fkit-coder.md` cites `0496` found out of scope (owner: *"File a Backlog task (Rec)"*).
  - Open briefs edited, not on the board: `0328`, `0382`, `0403` (cite fixes by `0496`); `0284` (a producer re-check:
    defect 2 already fixed by `0481`, two defects open; plus a cite note); `0467` (a note that deleting `docs/board.md`
    must fix three links, or `0484`'s check reds).
  > ⭐ **Measured fresh at `96c7263` by `node claude/skills/fkit-status/throughput.mjs` this run** (reads git, writes
  > nothing): **open 193** · **repair 25 (13.0%)** · **repair-excluding-source-defects 22 (11.4%)**. W41 24 created / 17
  > closed; W42 (partial) 10 / 6. Open rose 188 → 193: five closed, ten created.
- *Added 2026-10-23 (sync `96c7263`→`5ccf2c2`):* [[tasks/sprint-12-set-a-nine-backlog-tasks-goal-not-set]] · [[tasks/sprint-13-reset-fkits-tests-to-shipped-script-behaviour]] · [[tasks/sprint-14-port-aiboard-to-node-adr-052-phase-2]] — the three boards its rows moved to · [[tasks/the-2026-10-20-adr-057-test-task-cancellations]] — seven rows cancelled in place
- *Added 2026-10-23 (sync `96c7263`→`5ccf2c2`, closing one-way links):* [[tasks/decide-what-catches-a-task-brief-that-has-no-board-row]]
- *Added 2026-10-23 (sync `5ccf2c2`→`185ac5e`):* [[tasks/refuse-reads-from-a-foreign-host-name-in-the-shipped-fkit-board-reader]] — `0538`, closed in place on this board 2026-10-23
