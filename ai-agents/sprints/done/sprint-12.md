# Sprint 12 — goal not yet set

> ## ✅ Done — 2026-12-15. Closed by /fkit-sprint-done (agent-closed — not owner-verified).
>
> **Authority.** This board exists by **owner instructions and a ruling given 2026-10-15 in a
> `fkit lead` session**, relayed into a spawned `fkit-producer` that has **no owner channel**
> ([ADR-021](../../knowledge-base/decisions/adr-021-askuserquestion-is-session-only-absent-in-consults.md)).
>
> | # | Owner's words | What it settled |
> |---|---|---|
> | R1 | Typed by the owner, 2026-10-15, relayed verbatim by `fkit-lead`: *"Ok, got you. I suggest doing the next things: 1. Move the 0474 to the next Sprint 11. 2. Close Sprint 10. 3. Start planning Sprint 11 - the producer should review tasks in the backlog and suggest which one should be moved to Sprint 11."* | A next sprint exists, holds `0474`, and is **in planning** — hence `🔲 Backlog` on line 3, not `🔄 In progress` (*"start planning"*, not *"start the sprint"*) |
> | R2 | Via `AskUserQuestion`, 2026-10-15, `fkit lead` session — selected option text, verbatim: *"Sprint 12 (Recommended)"* (description he saw: *"Next free number. Producer creates sprint-12.md (not started), closes Sprint 10, and 0474 moves to Sprint 12. Knock-on: none."*) | The number `12`. `Sprint 11` was already taken — the aiboard-convergence sprint, closed 2026-09-30, archived at [`done/sprint-11.md`](../done/sprint-11.md) — so the owner's *"Sprint 11"* in R1 reads as *"the next sprint"*, and this is it |
> | R3 | Via `AskUserQuestion`, 2026-10-15, `fkit lead` session — selected option text, verbatim: *"Set A, 9 tasks (Recommended)"* (description he saw: *"0516, 0385, 0284, 0334, 0507, 0510, 0508, 0503, 0500. Knock-on: 0509, 0511–0515 (Backlog) wait on 0507."*) | The nine tasks pulled from the [Backlog board](../backlog.md), ranked `P1`–`P9` in the run order the lead relayed with the set. All stay `🔲 Backlog` — placing a task is not the owner's word to start it |
> | R4 | Via `AskUserQuestion`, 2026-10-15, `fkit lead` session — selected option text, verbatim: *"Fix it (Recommended)"* (description he saw: *"A producer changes that one line to \"➡️ Moved to Sprint 12, priority P10\". The Sprint 10 history stays on the closed board. Knock-on: none."*) | `0474`'s row on the [Backlog board](../backlog.md) now points here, `— priority P10` |
> | R5 | Via `AskUserQuestion`, 2026-10-15, `fkit lead` session running `/fkit-sprint-ship-loop --plan-review`, relayed verbatim to a spawned `fkit-producer` — question: *"No sprint is marked started. How should this --plan-review run proceed?"*; selected option text, verbatim: *"Start Sprint 12 and drive it (Recommended)"* (description he saw: *"A producer marks Sprint 12 🔄 In progress (goal still unset), then I drive 0516 first with plan review on."*) | The sprint is **started** — line 3 now reads `🔄 In progress` (R1's `🔲 Backlog` reading is superseded). The goal stays **not set**. It is also the owner's word to start `0516` (its brief's *"do not start without the owner's specific word"*), now `🔄 In progress`. Every other row stays as it was — starting the sprint is not his word to start `0474` |
>
> ⚠️ **What this producer chose that nobody ruled** — the title (a placeholder until the owner sets a
> goal) and `0474`'s rank `P1` (it is the only row; it arrived by append when `/fkit-sprint-done`
> closed Sprint 10).
>
> ⚠️ **Also unruled, 2026-10-15:** `0474` re-ranked `P1` → `P10` (last) by `fkit-lead`'s instruction
> when R3's nine rows came in. Its reason: the sprint loop takes eligible tasks in priority order, so at
> `P1` every run would pick the owner-paced `0474` first and stop to ask. The `P1` it replaced was
> unruled too. The `P1`–`P9` run order of R3's rows was relayed with the set, not chosen here.
>
> ⚠️ **`🔲 Backlog` and `🔄 In progress` on line 3 are the producer's to set by hand. `✅ Done` and
> `⛔ Cancelled` are settable only by `/fkit-sprint-done` and `/fkit-sprint-cancelled`, producer-only**
> ([ADR-047](../../knowledge-base/decisions/adr-047-a-sprint-has-an-explicit-status-and-current-means-every-in-progress-sprint.md);
> [`sprint-status-vocabulary.md`](../../knowledge-base/conventions/sprint-status-vocabulary.md)).

## 🎯 The goal

**Not set yet.** R1's item 3 asks the producer to review the Backlog board and suggest which tasks to
pull in; that proposal goes to the owner, and **nothing is pulled until he picks**. Until then this
board holds only the row carried over from Sprint 10.

*2026-10-15, later: the owner picked R3's nine tasks; they are on the board below. The goal is still
not set.*

## Status

| Status | Priority | Task | Brief |
|---|---|---|---|
| ✅ Done (agent-closed — not owner-verified) | P1 | **Fix the stale ADR-019 and `fkit-coder.md` line cites found during `0496`** *(Pulled from the Backlog board 2026-10-15 by owner ruling R3. Depends on nothing. Owner `fkit-coder`)* | [`0516-fix-the-stale-adr-019-and-fkit-coder-line-cites-found-during-0496`](../../tasks/done/0516-fix-the-stale-adr-019-and-fkit-coder-line-cites-found-during-0496/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P2 | **Give the Codex adversarial prompt a task-keyed path — two concurrent reviews silently share one file today** *(Pulled from the Backlog board 2026-10-15 by owner ruling R3. Depends on nothing. Owner `fkit-coder`)* | [`0385-give-the-codex-adversarial-prompt-a-task-keyed-path`](../../tasks/done/0385-give-the-codex-adversarial-prompt-a-task-keyed-path/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P3 | **Bound the update check's git path — `_fkit_remote_sha` has no deadline and hangs** *(Pulled from the Backlog board 2026-10-15 by owner ruling R3. Depends on nothing. Edits `claude/fkit-claude.sh` — run before `0508`. Owner `fkit-coder`)* | [`0284-bound-the-update-checks-git-path-which-has-no-deadline-and-hangs`](../../tasks/done/0284-bound-the-update-checks-git-path-which-has-no-deadline-and-hangs/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P4 | **Fix the launcher's symlink-blind agents fail-safe** *(Pulled from the Backlog board 2026-10-15 by owner ruling R3. Depends on nothing. Edits `claude/fkit-claude.sh` — run before `0508`. Owner `fkit-coder`)* | [`0334-fix-the-launchers-symlink-blind-agents-fail-safe`](../../tasks/done/0334-fix-the-launchers-symlink-blind-agents-fail-safe/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P5 | **Pilot: clean up code comments in the hook scripts and `skills-for-role.sh`, and set the method for the series** *(Pulled from the Backlog board 2026-10-15 by owner ruling R3. Its `0506` dependency is done. Owner `fkit-coder`)* | [`0507-pilot-clean-up-code-comments-in-the-hook-scripts-and-skills-for-role`](../../tasks/done/0507-pilot-clean-up-code-comments-in-the-hook-scripts-and-skills-for-role/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P6 | **Clean up code comments in the `/fkit-heal` scripts and the throughput counter** *(Pulled from the Backlog board 2026-10-15 by owner ruling R3. Owner `fkit-coder`)* | [`0510-clean-up-code-comments-in-the-heal-scripts-and-the-throughput-counter`](../../tasks/done/0510-clean-up-code-comments-in-the-heal-scripts-and-the-throughput-counter/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P7 | **Clean up code comments in the launcher and init scripts** *(Pulled from the Backlog board 2026-10-15 by owner ruling R3. Run after `0284` and `0334` — all three edit `claude/fkit-claude.sh`. Owner `fkit-coder`)* | [`0508-clean-up-code-comments-in-the-launcher-and-init-scripts`](../../tasks/done/0508-clean-up-code-comments-in-the-launcher-and-init-scripts/brief.md) |
| ⛔ Cancelled (agent-closed — not owner-verified) (2026-10-20) — superseded by ADR-057 (test-scope reset): `0530` re-measures the suite after `0529`'s cut. Owner Q4 ruling 2026-10-20 at `0529`'s plan gate, verbatim *"Producer's proposals (Recommended)"* | P8 | **Re-measure the full test run time, locally and on CI, and show both in CONTRIBUTING** *(Pulled from the Backlog board 2026-10-15 by owner ruling R3. Depends on nothing. Near the end so it measures the grown suite. Owner `fkit-coder`)* | [`0503-re-measure-the-full-test-run-time-locally-and-on-ci-and-show-both-in-contributing`](../../tasks/cancelled/0503-re-measure-the-full-test-run-time-locally-and-on-ci-and-show-both-in-contributing/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P9 | **Research and decide how fkit runs a sprint retrospective, and how the lead suggests one** *(Pulled from the Backlog board 2026-10-15 by owner ruling R3. Depends on nothing. Research-and-decide; ends in an owner decision. Owner `fkit-producer`)* | [`0500-research-and-decide-how-fkit-runs-a-sprint-retrospective`](../../tasks/done/0500-research-and-decide-how-fkit-runs-a-sprint-retrospective/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P10 | **Trial plan review through the owner's own sprint-loop runs, then put default / optional / drop to him** *(Carried over 2026-10-15 from [Sprint 10](../done/sprint-10.md), where it was `P10`, by `/fkit-sprint-done` on owner ruling R1; arrived as `P1`, re-ranked `P10` the same day — unruled, see the banner. Its dependency `0473` is done. ⚠️ Owner-paced and open-ended — see the note below. Owner `fkit-producer`)* | [`0474-trial-plan-review-on-3-to-5-real-tasks-and-put-default-optional-or-drop-to-the-owner`](../../tasks/done/0474-trial-plan-review-on-3-to-5-real-tasks-and-put-default-optional-or-drop-to-the-owner/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P11 | **Make plan review the default for the sprint loop, with an opt-out parameter (provisional owner ruling)** *(Added out of band 2026-10-24 on the owner's `0474` ruling and placement Q3, "Sprint 12 (Recommended)". Depends on nothing. ⚠️ P11 is append rank — see the note below. Owner `fkit-coder`)* | [`0541-make-plan-review-the-default-for-the-sprint-loop-with-an-opt-out-parameter`](../../tasks/done/0541-make-plan-review-the-default-for-the-sprint-loop-with-an-opt-out-parameter/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P12 | **Design plan review on by default for the `fkit coder` session, `/fkit-task-ship-loop` and plain `/fkit-plan-task`, with an opt-out (provisional owner ruling)** *(Added out of band 2026-10-24 on the owner's "All paths" ruling at `0541`'s plan gate and his placement answer "Sprint 12 (Recommended)". Depends on `0541`, same sprint. Design and owner decision only; build briefs filed after. ⚠️ P12 is append rank — see the note below. Owner `fkit-architect`)* | [`0542-design-plan-review-on-by-default-for-the-coder-session-task-ship-loop-and-plain-plan-task`](../../tasks/done/0542-design-plan-review-on-by-default-for-the-coder-session-task-ship-loop-and-plain-plan-task/brief.md) |
| ⛔ Cancelled (agent-closed — not owner-verified) (2026-12-10) — Owner replaced the remaining Claude live-check with an analogous Codex task (live fkit lead ruling, 2026-12-10). | P13 | **Turn plan review on by default in `fkit coder` sessions and plain `/fkit-plan-task`: launcher session line, `fkit coder --no-plan-review`, and `--no-plan-review` per command (provisional owner ruling)** *(Added out of band 2026-10-24 on the owner's placement answer "Sprint 12" for `0542`'s build briefs. Depends on `0542`, same sprint. ⚠️ P13 is append rank — see the note below. Owner `fkit-coder`)* | [`0543-turn-plan-review-on-by-default-in-fkit-coder-sessions-and-plain-fkit-plan-task`](../../tasks/cancelled/0543-turn-plan-review-on-by-default-in-fkit-coder-sessions-and-plain-fkit-plan-task/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P14 | **Integrate default plan review into the Codex single-task ship loop: forward opt-outs, present review before owner approval, persist the approved review record** *(Amended on the live owner ruling 2026-12-10; see dated addendum. Depends on nothing; obsolete cancelled-Claude `0543` wait and Claude Tier-2 prerequisite removed. Inventory and actual Codex review-path acceptance required; `0546` on Backlog is not a hard dependency. Driven by the current sprint-loop run. ⚠️ P14 retained as append rank. Owner `fkit-coder`)* | [`0544-turn-plan-review-on-by-default-in-fkit-task-ship-loop`](../../tasks/done/0544-turn-plan-review-on-by-default-in-fkit-task-ship-loop/brief.md) |
| ⛔ Cancelled (agent-closed — not owner-verified) (2026-12-15) — Claude support was dropped, so the Claude-specific wording fix is obsolete. | P15 | **Correct fkit's "plan mode is a structural write-wall" wording: plan mode blocks `Write`/`Edit`, not shell commands (no behaviour change)** *(Added out of band 2026-10-24 on the owner's Q7 "Wording fix after probe (Recommended)" and placement "Sprint 12". Depends on nothing. ⚠️ P15 is append rank — see the note below. Owner `fkit-coder`, ADR notes by a `fkit-architect` consult)* | [`0545-correct-the-plan-mode-is-a-structural-write-wall-wording`](../../tasks/cancelled/0545-correct-the-plan-mode-is-a-structural-write-wall-wording/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P16 | **Explain Codex consult timeouts with a local run timeline** *(Owner `fkit-coder`)* | [`0547-explain-codex-consult-timeouts-with-a-local-run-timeline`](../../tasks/done/0547-explain-codex-consult-timeouts-with-a-local-run-timeline/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P17 | **Set the project's owner communication language from the Lead** *(Owner `fkit-coder`)* | [`0548-set-the-project-owner-communication-language-from-the-lead`](../../tasks/done/0548-set-the-project-owner-communication-language-from-the-lead/brief.md) |

## ⚠️ Notes for the driver

- **Run order inside R3's rows — ordering choices, not dependencies** (from the producer that proposed
  the set; no `Depends on:` line records them):
  - `0284` and `0334` both edit `claude/fkit-claude.sh`, and `0508` rewrites that file's comments —
    **run `0508` after both**, never alongside either.
  - **Run `0503` near the end**, so it measures the suite as this sprint grows it.
  - `0510` and `0508` **do** depend on `0507` (`Depends on:` in their briefs) — `0507` is in this
    sprint at `P5`, so neither waits on a later sprint.

- **`0474` stays `🔲 Backlog` until the owner gives his specific word to start the trial.** Its brief
  says *"Do not start without the owner's specific word. Being pullable on the board is not his
  word."* Moving it to this board is not that word either.
- **`0474` is owner-paced, not loop-shippable in the usual sense.** The owner runs the trial through
  his own `/fkit-sprint-ship-loop` runs, *"as often as he needs, with no task count"*; it ends when he
  says he has seen enough. Expect it to stay open while other rows close.
- **This board is `🔄 In progress` since 2026-10-15 (R5)**, so `/fkit-status` and `select-active`
  report it as active. Before R5 it was `🔲 Backlog` and was not.

## Notes

- **2026-10-15 — board created** by a spawned `fkit-producer` on R1 + R2, empty except for the row
  `/fkit-sprint-done` then relocated from Sprint 10 the same day (agent-closed — not owner-verified).
- **2026-10-15 — nine tasks pulled** from the [Backlog board](../backlog.md) on R3 as `P1`–`P9` (four
  edits each: row here, `➡️ Moved to [Sprint 12](sprint-12.md) — priority P<n>` there, the brief's
  `## Sprint` and `## Priority`); `0474` re-ranked `P1` → `P10` (unruled, see the banner); `0474`'s
  Backlog-board marker repointed here on R4. By a spawned `fkit-producer` with no owner channel.
- **2026-10-15 — sprint started** on R5: line 3 `🔲 Backlog` → `🔄 In progress`, goal still not set;
  H1 placeholder `in planning (goal not yet set)` → `goal not yet set` (unruled wording, so the title
  stops saying *"in planning"*). `0516` marked `🔄 In progress` here and in its brief — the sprint
  loop's *mark in progress before driving* step. No other row touched. By a spawned `fkit-producer`
  with no owner channel.
- **Addendum — task 0541 added out of band (2026-10-24).** Filed by `/fkit-task-brief` from a spawned
  `fkit-producer` (no owner channel) at `fkit-lead`'s direction, on the owner's ruling at the end of the
  `0474` trial (via `AskUserQuestion`, 2026-10-24, `fkit lead` session; quoted verbatim in the brief and in
  the trial summary's §9) and his placement answer, selected option text verbatim *"Sprint 12
  (Recommended)"* (description he saw: *"The only open sprint, so your next /fkit-sprint-ship-loop picks it
  up. No open task waits on it."*). `🔲 Backlog` — placing it is not his word to start it.
  ⚠️ Priority P11 is append rank, NOT a merit ranking — flagged for owner confirmation.
  **On merit this belongs directly below 0474**, because it is the follow-up that `0474`'s ruling asks
  for, and no other open row on this board competes with it. Knock-on: none — no open task waits on
  `0541`, and `0541` waits on nothing. No other row touched.
- **Addendum — task 0542 added out of band (2026-10-24).** Filed by `/fkit-task-brief` from a spawned
  `fkit-producer` (no owner channel) at `fkit-lead`'s direction, on two owner rulings via
  `AskUserQuestion`, 2026-10-24, `fkit lead` session (quoted verbatim in the brief): at `0541`'s plan gate,
  *"Q1 — Where should plan review be on by default?"* → *"All paths"* (description he saw: *"Needs a
  separate design task first; this task ships only the sprint-loop part."*); and placement → *"Sprint 12
  (Recommended)"* (description he saw: *"Waits on 0541 in the same sprint, so this run can pick it up
  after 0541 ships. Nothing else waits on it."*). `🔲 Backlog`. Scoped as design and owner decision only;
  the build is filed as separate brief(s) after the owner reviews the findings.
  ⚠️ Priority P12 is append rank, NOT a merit ranking — flagged for owner confirmation.
  **On merit this belongs directly below 0541**, because it depends on `0541` and is the second half of
  the same ruling — the same place as its append rank. Knock-on: `0542` waits on `0541` in this sprint;
  no open task waits on `0542`. No other row touched.
- **Addendum — tasks 0543, 0544 and 0545 added out of band (2026-10-24).** Filed by `/fkit-task-brief`
  from a spawned `fkit-producer` (no owner channel) at the direction of `fkit-sprint-ship-loop` (driven by
  `fkit-lead`), after closing `0542`: the three build briefs from `0542`'s design (report
  [`2026-10-24-design-plan-review-on-by-default-session-paths.md`](../../knowledge-base/reports/2026-10-24-design-plan-review-on-by-default-session-paths.md)
  §7; [ADR-060](../../knowledge-base/decisions/adr-060-plan-review-on-by-default-in-coder-sessions-by-a-launcher-session-line-with-no-plan-review-opt-outs-provisional.md)
  Decision 11). Placed here on the owner's ruling via `AskUserQuestion`, 2026-10-24 ~14:57 UTC, `fkit lead`
  session, relayed verbatim — *"Q2 — Where do the build briefs go once the design is approved?"* →
  *"Sprint 12"* (description he saw: *"This run could pick them up; wait on 0542 in Sprint 12. Risk: old
  prompt text loaded here."*). `0545` also rests on his Q7, *"Wording fix after probe (Recommended)"*.
  All `🔲 Backlog` — placing them is not his word to start them.
  ⛔ **All three are gated by the owner's Tier-2 probe** (ADR-060 Decision 9): none is planned until its
  results are in the report as *"§8a Tier-2 results"*. That is a precondition in each brief, not a
  `Depends on:` link, so the board shows them as pullable once their dependencies close — **the driver
  must check §8a, not the board.** A skipped probe addition is named at each build's plan gate.
  ⚠️ **Old prompt text:** this Sprint 12 run has the pre-build skill text loaded (the risk the owner's
  option named). Each brief says to start from a fresh `fkit lead` / `fkit coder` after refreshing `.claude/`.
  ⚠️ Priorities P13, P14 and P15 are append rank, NOT a merit ranking — flagged for owner confirmation.
  **On merit `0543` belongs directly below 0542** (first build of its design), **`0544` directly below
  0543** (it builds on `0543`), and **`0545` directly below 0544** (ordering advice: land after both
  builds, shared files) — the same places as their append ranks.
  Knock-on: `0543` waits on `0542` (this sprint, done); `0544` waits on `0543` (this sprint); `0545`
  waits on no task. None waits on a later sprint. No open task waits on any of the three (checked). No
  other row touched.

- **Addendum — owner-ruled Codex scope amendment for 0544 (2026-12-10).** Authority: live Codex
  `fkit lead` owner chat, seen at 17:46 UTC, relayed verbatim by `fkit-lead` to a spawned
  `fkit-producer` without an owner channel: *“Мы не ждем завершения задачи для Claude.
  Мы не собираемся поддерживать Claude.”* Said after the lead explained the cancelled `0543`
  wait and proposed adapting `0544` for Codex while checking its overlap with `0546`.
  The existing `0544` brief and P14 row now scope the same single-task loop integration for Codex.
  Removed `Depends on: 0543` and Claude probe/refresh/live-check prerequisites; retained opt-out
  forwarding, review before the final owner gate, post-approval records and plan-pass mode reporting
  in the evidence packet. The Codex gate is instructional, including when opted out; record the
  actual owner answer/channel/time, never native Claude events. Underlying Codex review behavior
  must be inventoried and checked even if present; source inspection is not a live pass.
  No hard dependency on `0546` (Backlog): possible shared procedure/generation edits require
  coordination, not a wait for the whole task. If absent underlying behavior requires separate
  work, the coder returns findings and a decision instead of silently expanding scope or linking it.
  Knock-on: `0544` no longer waits on cancelled `0543` in Sprint 12; no open task declares a
  dependency on `0544` (checked). No new cross-board wait or placement/rank change.
  P14 / `🔲 Backlog` / Sprint 12 retained; not started and no implementation plan approved.
  Earlier Claude conditions for `0544` in the 2026-10-24 addendum are historical and superseded
  by this note. `0543`'s cancellation and archived record stay unchanged. `0545` and its approved
  Claude plan stay unchanged and require a separate lifecycle decision; this is no authorization
  to cancel it. `0546`'s filing-time conflict notes remain an earlier snapshot. No other row changed.

- **Addendum — task 0547 added out of band (2026-12-10).** The owner requested this task in the current sprint after the Lead investigated the 0544 timeout. The local consult timeline and its failure summary share one acceptance case. P16 is the append rank, flagged for owner confirmation. On merit it belongs immediately before 0544 to help diagnose a repeat. Neither task waits on the other.

- **Addendum — task 0548 added out of band (2026-12-10).** The owner requested a Lead skill to choose the language FKit uses with them throughout the project, with English as the default. The choice and its propagation across roles ship together. No task depends on this addition, and it has no prerequisites. ⚠️ Priority P17 is append rank, NOT a merit ranking — flagged for owner confirmation. **On merit this belongs directly below 0547**, because that task addresses a failure already observed in this sprint.
