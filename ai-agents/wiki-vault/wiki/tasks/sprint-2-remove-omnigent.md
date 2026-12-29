# Sprint 2 — Remove Omnigent, land Claude-native as the only runtime

**Source**: `ai-agents/sprints/done/sprint-2.md` *(archived 2026-08-06; was `ai-agents/sprints/sprint-2.md`)*
**Status**: done — `🔒 CLOSED 2026-08-06`, rolled over to Sprint 3 by owner ruling
**Sprint/Tag**: Sprint 2

> ## 🔒 CLOSED — 2026-08-06. Superseded by [[tasks/sprint-3-close-the-rank-integrity-loop]].
> **Rolled over by owner ruling** (verbatim *"Roll over to Sprint 3."*, `AskUserQuestion`, live
> `fkit lead` session), archival shape per the Sprint 1 precedent, executed by a spawned producer
> under [[tasks/decide-whether-sprint-2-rolls-over-to-a-fresh-board]] (`0185`). The board file moved
> to `ai-agents/sprints/done/sprint-2.md` — **moved, not frozen**: dated corrections may still be
> appended there, and every `P<n>` on it is unchanged from before the roll. Final disposition:
> **138 done · 5 cancelled · 45 moved to the Backlog board · 1 moved to Sprint 3 (`0222`, its row
> frozen at `P189`) — of 189. Not one closed rank was renumbered, on any board.** Everything below
> this banner describes the board as it was while open and is kept as history.

## Goal
Execute the removal of the Omnigent runtime **end to end**: extract what the Claude flavor still depends on, build the one piece genuinely missing, rewrite the installer, delete `omnigent/`, and only *then* rewrite the docs and the wiki against the reality that's left.

Authorized by [[decisions/adr-009-claude-code-native-is-the-only-runtime]] and [[decisions/adr-010-role-locked-sessions-and-skill-lockdown]].

**The sprint has grown far past its original scope — from 22 tasks to 90.** The removal itself finished early; **everything after task 22 is work the removal *uncovered*** — investigations that mostly concluded "build nothing", the defects they found on the way, and a set of skill-quality and coder-autonomy improvements the owner scoped as the runtime settled.

## Key Changes

### The one thing that must not be got wrong
**`omnigent/` was load-bearing.** The Claude flavor read its scaffold at runtime, the installer copied it, and `fkit update` routed through it. **Deleting it first would have broken the product three ways at once.** The sequence was **extract → build → rewrite → delete**, a genuine dependency chain. **Omnigent-side doc drift was deliberately not fixed** — its output would have been a deletion.

### The removal chain (tasks 1–5, all Done)
1. [[tasks/extract-scaffold-into-claude]] · 2. [[tasks/build-claude-self-update]] — **the only non-mechanical piece** · 3. [[tasks/make-codex-a-checked-prerequisite]] · 4. [[tasks/rewrite-installer-single-flavor]] — **the blast radius** · 5. [[tasks/delete-omnigent-directory]] — the payoff.

### Then: verify, document, tidy
- 6 [[tasks/reconcile-skill-ownership-source-of-truth]] → [[decisions/adr-012-skill-lockdown-is-session-scoped-frontmatter-dropped]]
- 7 [[tasks/verify-onboarding-flow-end-to-end]] — **the release gate. PASSED.**
- 8 [[tasks/rewrite-docs-post-omnigent]] · 9 [[tasks/formalize-knowledge-base-incidents-folder]] → [[decisions/adr-013-knowledge-base-root-holds-the-living-canon]]
- 10 [[tasks/knowledge-base-hygiene-post-omnigent]] · 19 [[tasks/repair-knowledge-base-paths-in-product-source]] · 11 [[tasks/wiki-sync-post-omnigent]]

### Independent work carried alongside
- 12 [[tasks/bake-architecture-pointer-into-scaffold-templates]] · 13 [[tasks/extend-initiate-project-fill-overview]] · 14 [[tasks/add-task-plan-skill-to-producer]] · 15 [[tasks/enforce-task-status-vocabulary]] · 16 [[tasks/add-status-skill-to-producer]]
- 17 [[tasks/restore-plan-mode-in-plan-task]] — a **regression** repair · 18 [[tasks/remove-fkit-resume-passthrough]] — Omnigent scar tissue
- 21 [[tasks/repair-broken-links-in-closed-sprint-plans]] · 22 [[tasks/harden-task-movers-against-closed-sprint-link-rot]] — the symptom and the recurrence

### Testing — fkit's first automated verification
- 23 [[tasks/add-launcher-contract-smoke-script]] → [[decisions/adr-014-how-fkit-tests-itself]]. **It immediately caught 33.**
- 24 [[tasks/stop-agents-asserting-unchecked-repo-state]] — a **false instruction in both movers, shipping to every project**
- 33 [[tasks/fix-headless-menu-guard-crash]] — **the suite's first catch**

### The migration investigation (20) and its implementation (25–28) — now Done
[[tasks/design-version-to-version-migration-mechanism]] → [[decisions/adr-015-additive-launch-convergence-no-migration-mechanism]]. **The headline is not "build a migration mechanism"** — fkit already converges every project on every launch; `ai-agents/` was simply carved out of it, and **un-carving it *additively* is the fix.** Rejected and not to be reintroduced: any `migration-*.md` semver-walk, a per-project version cursor, a migration agent — *most fatally, a cursor cannot survive a `git clone`.*
- 25 [[tasks/fix-scaffold-knowledge-base-folders]] · 26 [[tasks/stop-init-failure-bricking-the-launcher]] · 27 [[tasks/refuse-init-on-weird-ai-agents-state]] · **28 [[tasks/converge-ai-agents-additively-on-launch]] — "the migration", now Done**, gated behind 26 + 27. Its opt-out lives in a tracked `ai-agents/.fkit-keep-out` (OQ4).

### The shared-instructions investigation (29) and its implementation (30–32)
[[tasks/add-shared-instructions-layer-for-all-agents]] → [[decisions/adr-016-claude-md-and-agents-md-are-the-shared-instructions-layer]]. **The layer already exists and already ships** — what was broken is its *delivery*, on two paths. **Rejected by name:** `AGENTS-COMMON.md` + splice (cannot reach Codex), `--append-system-prompt` (session-only). 30 [[tasks/give-codex-the-universal-hard-rules]] · 31 [[tasks/merge-fkit-rules-block-into-existing-root-context-files]] · 32 [[tasks/add-no-secrets-rule-to-fkit-lead]].

### Mover header drift (34/35)
34 [[tasks/task-done-flips-brief-own-status-header]] · 35 [[tasks/task-cancelled-flips-brief-own-status-header]] — the movers now flip a moved brief's own `## Status` header, closing the board-vs-brief drift task 22 is a sibling of. The already-drifted briefs were backfilled by hand.

### The `/fkit-status` deterministic dashboard (40, 41)
40 [[tasks/design-deterministic-dashboard-for-fkit-status]] → [[decisions/adr-017-skills-may-ship-executables-invoked-via-bash-not-the-exec-bit]] · 41 [[tasks/build-deterministic-dashboard-script-for-fkit-status]] shipped `dashboard.sh` (fkit's **first shipped executable**), turning the roll-up from an LLM hand-count into a computed invariant. 38 [[tasks/add-full-board-switch-to-fkit-status]] added the `full` switch — **later reverted** by task 44 (below).

### The coder→reviewer skill-gate bug (42, 43)
A live bug — a coder spawning `@fkit-reviewer` failed because a subagent inherits the launching session's `skillOverrides`. 42 [[tasks/record-pretooluse-skill-gate-adr-amendment]] → [[decisions/adr-018-pretooluse-skill-ownership-hook-replaces-consult-skills-exception-list]] · 43 [[tasks/implement-pretooluse-skill-ownership-hook]] built the `PreToolUse` hook that keys enforcement on the **real caller at any spawn depth**, retiring `CONSULT_SKILLS` and extending ADR-010's structural claim to the consult path.

### One skill, one output (44, 45, 47, 48, 49)
The owner reverted the `full` switch — *"there should be 1 version of the output."* 47 [[tasks/record-one-skill-one-output-convention]] recorded the general rule (operands allowed, output variants forbidden); 44 [[tasks/remove-output-variants-from-fkit-status]] applied it, deleting the delta default and `full` together (the sprint-name operand survives). 48 [[tasks/ship-one-skill-one-output-convention-in-scaffold]] shipped the convention in the scaffold — the **fourth** live-vs-scaffold parity instance, spawning 49 [[tasks/investigate-dual-home-parity-live-vs-scaffold]] (the parity-cause investigation, **now Done** → ADR-027). 45 (the pre-filed wiki sync) remains backlog.

### The coder's autonomous ship-loop (52, 53)
52 [[tasks/design-task-ship-loop-skill]] — an owner-approved design for a coder skill that takes a task brief → done with minimal owner involvement → [[decisions/adr-019-autonomous-coder-ship-loop-default-autonomy-owner-gates]] + [[decisions/adr-020-per-task-plan-and-worklog-artifacts]]. 53 [[tasks/implement-task-ship-loop-skill]] built exactly that spec — skill live, hook suite green. Follow-ups from use: **59/60 cancelled** (timeout-auto-proceed — feasible, declined on cost, see below), **61 and 62 Done**. ⚠️ **ADR-019 sold the loop's autonomy on the strength of two human gates; [[decisions/adr-025-spawned-agents-may-invoke-the-task-movers]] has since removed one of them** — the done-gate. The plan-gate is untouched and remains the one unremovable checkpoint.

### The `AskUserQuestion` seam and the tool-posture reversal (39, 54, 57, 58)
39 [[tasks/investigate-askuserquestion-availability-for-agents]] measured the session/consult seam (Claude Code 2.1.212: session works, consult `TOOL_ABSENT` 3/3) → [[decisions/adr-021-askuserquestion-is-session-only-absent-in-consults]] · 54 [[tasks/grant-askuserquestion-tool-to-six-claude-agents]] granted the tool to the six Claude-side agents. Then the audit's wider finding — capability tools excluded by **accident**, the `tools:` wall never a real sandbox — became [[decisions/adr-022-tools-unrestricted-except-adversarial-reviewer]]: 57 [[tasks/relax-tool-allowlists-except-adversarial-reviewer]] removed the six `tools:` lines entirely (54's grant survives by inheritance), leaving the adversarial reviewer's wall as **the sole structural tool restriction**. 58 [[tasks/refresh-architecture-docs-for-tool-relaxation]] — the architect-owned doc refresh — is now **Done**: the *"strongest boundary in the system"* language is gone from `architecture.md`, `PROJECT.md` and `CLAUDE.md` (verified 2026-07-19). ⚠️ **`architecture.md` is nonetheless behind again** — it cites ADRs only up to **025**, so **026–030 are absent** (as are the 023/024 tombstones), including the eighth-role ruling that falsifies its own *"seven roles"* lines, the task-folder migration and the `Stop` hook. *(Corrected 2026-07-19 by lint: the mover reversal ADR-025 **is** recorded.)*

### The skill-name collision (50, 51)
50 [[tasks/rename-task-plan-skill-to-task-brief]] renamed the producer's `/fkit-task-plan` → `/fkit-task-brief` (the coder's `/fkit-plan-task` with the same two words swapped) — atomic across the skill dir, `skills-for-role.sh`, and the ADR-018 hook. 51 (its pre-filed wiki sync) remains backlog.

### The orphan cleanup (36) and the `fkit-git` question (55, 56) — the latter now closed
36 [[tasks/remove-fkit-omnigent-orphan-residue]] — the one destructive act, ruled **announce-only** — is Done. **55/56 are now Cancelled**: [[tasks/design-fkit-git-agent-and-consent-model]] collided head-on with the *"never commit"* universal hard rule, and the owner — after briefly ruling for a fully unattended commit/push — **reversed within the same session** on the accidental-secret-to-remote risk. → [[decisions/adr-023-fkit-git-agent-is-not-built]]; [[tasks/implement-fkit-git-agent-and-commit-push]] cancelled with its parent. **The hard rule is reaffirmed, not amended; the team stays seven.**

### The ship-loop timeout question (59, 60) — cancelled on cost, not feasibility
[[tasks/design-ship-loop-timeout-auto-proceed]] → [[decisions/adr-024-ship-loop-owner-question-timeout-is-not-built]], [[tasks/implement-ship-loop-timeout-auto-proceed]] cancelled with it. **The investigation's first feasibility verdict was wrong** — it reasoned "not runtime-expressible" from `AskUserQuestion`'s schema and reproduced the exact *measure-the-binary* trap the brief warned of. **Corrected: a real AFK timeout exists** (2.1.214). The owner then declined the safe design **on cost** — a dedicated launch mode plus re-expressing the plan-gate and done-gate as plain waits, because the timer is session-global and user-scope. **The loop still blocks forever if the owner is away — accepted, unmitigated.**

### The task-mover gate, reversed (63, 64)
63 [[tasks/design-spawned-invocation-consent-model-for-task-movers]] (**Done**) → [[decisions/adr-025-spawned-agents-may-invoke-the-task-movers]] — **the sprint's one reversal of a universal hard rule.** Spawned agents may now run both movers, the coder may close its own task, and the architect's "keep it owner-only" recommendation was **declined by the owner knowingly**. The load-bearing finding: **no fabrication-resistant precondition exists in fkit** — every candidate (review ledger, worklog, sign-off, verdict) is writable by the requester, and the one authenticated signal (the hook's `agent_type`) answers *who is asking*, never *is this work done*. **Prevention is removed; an unenforced prose marker replaces it.** ⚠️ **Reversed 2026-07-23** by [[decisions/adr-033-task-movers-are-producer-only-reversing-adr-025]] — the movers are `fkit-producer`-only again and the coder may **no longer** close its own task; the rule is now hook-enforced at any spawn depth. The forgeability finding stands and is re-used by ADR-033, not re-derived.

64 [[tasks/implement-spawned-invocation-for-task-movers]] (**Done — agent-closed, not owner-verified**, 2026-07-19) built it, and **is itself the first use of the marker it shipped.** The mandatory adversarial pass earned its keep: it found the ADR **self-contradictory** — the hook's data source listed the movers under `producer` only, so Decision 2 *could not have taken effect* — and produced three owner-ruled amendments. `claude/skills-for-role.sh` now carries the movers for every role **except `fkit-adversarial-reviewer`** (deliberately excluded) ⚠️ *— NO LONGER TRUE as of ADR-033; see the end of this row*; `skill-ownership-hook.sh` is unchanged, so **no precondition check exists and nothing verifies work is done.** ⚠️ **The marker is invisible in `/fkit-status`** — the dashboard collapses it to a plain `Done` — accepted and recorded, not a defect. ⚠️ **The ship-loop now closes its own task**: ADR-019 sold that loop's autonomy on two human gates and **only the plan gate is left.** ⚠️ **The self-close is gone as of ADR-033 (2026-07-23)** — the loop routes its close to the producer ([[tasks/route-coder-ship-loop-close-to-producer]]), and `claude/skills-for-role.sh` now carries the movers for `producer` and no other role. The plan gate is still the only human checkpoint.

### The `/fkit-status` board reshaped (65–69)
65 [[tasks/filter-fkit-status-board-to-open-tasks]] — the board now shows **open work only**, a **conscious reversal** of its own *"show the dead rows"* principle, with the roll-up line as the stated mitigation and drifted rows always rendering. It amended the `status-report-format` convention. 67 [[tasks/add-backlog-board-default-for-unsprinted-task-briefs]] gave unsprinted briefs a **real board** (`sprints/backlog.md` — the filename deliberately outside the `sprint-*.md` glob, which is the whole mechanism keeping it out of the default status run) and backfilled five orphaned briefs. 68 [[tasks/report-backlog-board-in-fkit-status-on-request-only]] made `Backlog` a **target selector** — conforming to one-skill-one-output, no reversal ADR needed. 66/69 (wiki syncs) are backlog.

### Two six-role skills and two output-style changes (61, 62, 70, 72)
70 [[tasks/add-open-questions-interview-skill-for-six-roles]] and 72 [[tasks/add-dumb-down-skill-for-six-roles]] — both registered for the six Claude-side roles, both excluding the Codex-run adversarial reviewer for the **structural** reason task 39 established. 62 [[tasks/add-speak-in-simple-terms-output-style]] — **its four-file premise was disproven at build time** and the owner ruled the one-file version. 61 [[tasks/restructure-coder-report-summary-then-interview]] — summary-first, interview-last, with the forced session/consult degrade. 71/73 (wiki syncs) are backlog.

### The two investigations that closed with "build nothing" (46, 49) — both now Done
46 [[tasks/investigate-mutation-testing-library-adoption]] → [[decisions/adr-026-no-mutation-testing-library-prove-red-stays-hand-rolled]]: **no mutation-testing library can mutate shell**, so ADR-014's zero-devDeps principle was never actually in tension — there was no contender. The real defect was **gating** — and that half is now fixed: `prove-red.sh` runs on every `npm test` as of 2026-07-18, *before* the ADR that called it outstanding (see the LINT WARNING on [[decisions/adr-026-no-mutation-testing-library-prove-red-stays-hand-rolled]]). 49 [[tasks/investigate-dual-home-parity-live-vs-scaffold]] → [[decisions/adr-027-dual-home-parity-is-a-dev-time-convention-plus-test]]: a convention plus a parity test for the **six** drifted dual-homed files, with the separate consuming-project drift decision **deliberately left deferred despite its re-raise trigger having fired.**

### The duplicate ADR task (37)
[[tasks/record-shared-instructions-reversal-adr]] — **cancelled as a duplicate.** Everything it asked for was already ADR-016, recorded four days before the task was scoped.

### Owner decisions taken during the sprint
- **Codex unreachable ⇒ a loudly-flagged partial, not a hard fail.** The flag is load-bearing.
- **`task-plan` decomposes to the smallest independently shippable unit** — the test is independent shippability, not size.
- **`package.json` stays, with its `scripts`** → [[decisions/adr-011-package-json-stays-with-scripts-npm-under-scoped-name]].
- **The convergence invariant, ratified:** *never write to a path that already exists.*
- **The `.fkit/` orphan-cleanup consent model → announce-only** (2026-07-17), unblocking task 36.

## Outcome

**2026-12-29 link update.** Both references to `0144` now point to its done brief. The P134 move to Backlog records the original Claude request. Sprint 18 closed the retargeted Codex check only. The Claude exit-2 and zero-session gap remains open.
> ✅ **CURRENT COUNT — 2026-08-06: `138 done · 1 backlog · 5 cancelled · 45 moved — of 189`.** Re-derived from `bash claude/skills/fkit-status/dashboard.sh ai-agents/sprints/sprint-2.md`, **zero drift records**. The 2026-08-03 reading below is left byte-identical as the record of that day. *(Dated note 2026-08-07: this was the last pre-rollover reading — the same day the board was archived and its `1 backlog` row, `0222`, moved to Sprint 3. The closure banner at the top of this page carries the final disposition; the path in the command above is the pre-archival one.)*
>
> **The 2026-08-04/05 `/fkit-sprint-ship-loop` run shipped SIX rows** — `0167`, `0190`, `0191`, `0200`, `0203`, `0208` — and **filed eleven new briefs** (`0218`–`0228`), of which **one** (`0222`, the ADR-038 record) took a Sprint 2 row and the rest went to the Backlog board. **Total grew 188 → 189; done grew 132 → 138.**
>
> ⚠️ **`1 backlog` is not "one task left."** It is one row **still scoped to Sprint 2** — `0222`. The board's open work now lives almost entirely on `ai-agents/sprints/backlog.md`, which the default `/fkit-status` run does not report. **Read this number with [[tasks/add-backlog-board-default-for-unsprinted-task-briefs]] open, never alone.**
>
> ⚠️ **All six are `(agent-closed — not owner-verified)`. That is 25 consecutive agent-closed rows**, and `dashboard.sh` still collapses the marker to a plain `Done` — **nothing counts them.**

**132 done · 6 backlog · 5 cancelled · 45 moved to the Backlog board — of 188.** *(Updated **2026-08-03**, re-derived from `bash claude/skills/fkit-status/dashboard.sh ai-agents/sprints/sprint-2.md` — the deterministic board, not a hand count — which reports `total 188 · done 132 · backlog 6 · cancelled 5 · moved 45`, **zero drift records**. The previous reading was `130 / 52 / 5 — of 187`.)*

> ⚠️ **The open count fell 52 → 6 by de-scoping, not by shipping.** A single owner-authorized cleanup **reverse-moved 45 rows** off this board onto `ai-agents/sprints/backlog.md`, using the marker [[tasks/specify-and-support-the-reverse-move-sprint-to-backlog]] (`0210`) shipped the same day. **The rows are relocated, not done and not dead** — each keeps its `P<n>` on this board as frozen history, and arrives on the backlog board unranked. **Read the 6 as "still scoped to Sprint 2", never as "only 6 left to do".**
>
> Sprint 2 shipped **8** tasks in the run that performed the cleanup — `0143`, `0158`, `0162`, `0195`, `0202` (closed 2026-08-02), then `0173`, `0210`, `0211`. Every one is `(agent-closed — not owner-verified)`.
>
> ⚠️ **Dated correction 2026-08-03 (lint) — that count is SEVEN for this board, not eight; the sentence above is left byte-identical.** `0211` has **no row on `sprint-2.md` at all** — its row sits on the unranked **Backlog** board, as [[tasks/annotate-the-old-form-completion-flags-in-the-vault-log]] and this vault's `index.md` both state. The run closed eight tasks; **seven of them were Sprint 2 rows.** This board's own Done cells moved `130 → 132` on 2026-08-03, which is the arithmetic that settles it. Everything else in the sentence — the eight IDs and the universal agent-closed marker — is correct.

> ⚠️ **The board was growing faster than it closed, and the 45-row move did not change that — it only moved the queue.** Before the cleanup, one run shipped **5** tasks and filed **~20** new ones; backlog went **37 → 52** while done went **125 → 130**. Every closed row is `(agent-closed — not owner-verified)`, and `dashboard.sh` still collapses the marker to a plain `Done` — **nothing counts them.**

> ⚠️ **The board is 81% closed, and that is now a structural problem, not a milestone.** Measured 2026-08-01 by [[tasks/decide-how-an-owner-records-a-merit-ordering]]: **126 of 155 ranked rows closed, in five disjoint open segments, with 16 of 29 open rows unreachable** — their merit position no longer expressible as a rank, because a closed row above them is a wall nothing may move past. **The headline share improved for a reason that is not progress:** unreachability fell 68% → 55% while **no open row moved from unreachable to reachable — not one**; the movement was two unreachable rows *closing* plus fresh rows inflating the denominator. **Read the absolute count, not the share.** Whether Sprint 2 rolls onto a fresh board is task `0185` — ruled the **highest-leverage** of its batch and **deferred by the owner** 2026-08-01. *(✅ Dated update 2026-08-06: the owner signed — the board rolled to Sprint 3; see the closure banner at the top of this page and [[tasks/decide-whether-sprint-2-rolls-over-to-a-fresh-board]].)*

> ⚠️ **A green board is still no evidence a human verified any of it.** Of the 13 tasks closed since 2026-07-26 — `0103`, `0125`, `0126`, `0141`, `0147`, `0148`, `0150`, `0151`, `0153`, `0157`, `0159`, `0160`, `0161` — **every one carries `(agent-closed — not owner-verified)`.** The board cannot show which closes were agent-performed; that gap is unchanged.
>
> ✅ *Extended 2026-08-02:* the **six** closed since — `0130`, `0132`, `0133`, `0136`, `0142`, `0174` — **also every one agent-closed, not owner-verified**. That is **19 consecutive agent-closed rows**. `dashboard.sh` still collapses the marker to a plain `Done`, so **nothing counts them**.

### The five closed in the second 2026-07-26 batch — the lead-conductor arc's paperwork, and one design question

- [[tasks/decide-whether-to-drop-the-numeric-prefix-from-task-folder-names]] — **0102**: the owner asked whether the `<NNNN>-` folder prefix could go. **Ruled keep it** (Option C) — the confusion is real but its cause is the **mutable priority**, not the permanent ID. Found that **ADR-029 Decision 6 never landed**, so `dashboard.sh` still treats board rank as identity. **0103 is rescoped, not cancelled.**
- [[tasks/record-adr-032-sprint-ship-loop-autonomy-amendment]] — **0118**: the ADR-032 amendment the coder's own contract had been **citing for four days without it existing**. Its unwritten state had silently blocked 0117 for three days, *because the brief said the owner was handling it himself.*
- [[tasks/wiki-ingest-lead-conductor-and-adrs-031-032]] — **0117**: shipped **ahead of its own hard precondition** under an owner ruling, with a vault staleness banner standing in. Scope narrowed before any write because an earlier sync had already done the stated work.
- [[tasks/track-fkit-coder-declared-approval-carve-out]] — **0119**: the guarantee-surface change split out for its own review, and **the one row in this batch closed owner-verified** — the `agent-closed` marker was deliberately refused, twice over.
- [[tasks/fix-sprint-ship-loop-skill-owner-banner-format]] — **0120**: a one-heading cosmetic fix whose real output was two **correctly refused** follow-ups (`0151`, `0152`).

> **The pattern in this batch: four of the five rows are the paperwork the lead-conductor arc shipped without.** An amendment cited before it was written, a wiki ingest run ahead of its blocker, a guarantee-surface edit folded inside another task, and a banner the build got wrong. None of it changed behavior; all of it was record-keeping catching up to code that already shipped.

**What the sprint absorbed since 2026-07-22 — none of it Omnigent removal:**
- the **dashboard/schema cluster** (0104–0107) — the `## Owner` field, its 108-brief backfill, the Owner column, and the dependency-parse guard;
- the **lead-conductor chain** (0109–0116) — ADR-031 + ADR-032, the agent rewrite, the `fkit-sprint-ship-loop` build and wiring, launcher text, both doc halves, and the Stop-hook skip;
- the **ADR-033 mover reversal** (0108, 0122–0124) — producer-only closes, hook-enforced;
- the **ADR-030 completion** (0127 hook, 0128 prose, 0129 the transcript-independent skip signal);
- the **launcher menu reorder** (0139–0140) — lead to option 1, "team room" retired project-wide.

> **The sprint's stated theme died some time ago.** Sprint 2 was scoped as *"remove Omnigent, land Claude-native as the only runtime"* and grew from **22 tasks to 124**. Almost everything above is new-feature or authority work with no relation to that goal. Recorded as an observation for the producer, not a defect — but a reader should not take the sprint title as a description of its contents.

⚠️ **Many Done rows remain agent-closed and not owner-verified** — the whole task-folder migration (74, 75, 76) among them, and most of the clusters listed above. ⚠️ **`/fkit-status` cannot surface which** — `dashboard.sh` collapses the marker to a plain `done` (see [[decisions/adr-033-task-movers-are-producer-only-reversing-adr-025]], which did **not** change this).

⚠️ **Task 85 is filed at priority 85 but must run BEFORE task 76** — owner-ruled 2026-07-20. It is ADR-029 Decision 3's duplicate-ID detection, the *sole* mitigation for the accepted cross-branch ID race. **Priority here is append rank, not run order**, and reading the board as a queue would run the migration before its own guard. Omnigent is gone; the release gate passed on a clean install; fkit has automated verification for the first time; Codex finally receives the universal hard rules; **"the migration" (additive convergence) landed**; the coder→reviewer consult path is structurally enforced; the coder's autonomous ship-loop is **built and live**; the `.fkit/` orphan residue is cleaned; the tool-allowlist posture was deliberately reversed (ADR-022) leaving one structural tool wall; the `/fkit-status` board now shows open work only and unsprinted briefs finally have a board; and two six-role skills landed.

**This batch is defined as much by what was decided NOT to build.** Five of the eleven new ADR-level outcomes are *"build nothing"* rulings — no git agent, no ship-loop timeout, no mutation-testing library, no reopening of the consuming-project drift decision, and no second copy of an ADR that already existed. Three of them are explicitly written as **tombstones** with re-raise bars, so the questions do not get re-run.

**Cancelled (5):** **37** the duplicate shared-instructions tombstone (already ADR-016); **55 / 56** the `fkit-git` agent (hard rule reaffirmed); **59 / 60** the ship-loop timeout (feasible, declined on cost).

**Still Backlog (6):** **84** (the eighth-role wiki resync — *now largely discharged by this sync*: the vault's stale seven-role notes were corrected once tasks 82/83 landed the source docs) and the **new cluster 86–90** (the `## Owner` field + backfill + column, the `## Notes`-dependency dashboard work, and the wiki-completion-visibility investigation). **In progress: none.** Tasks 78, 80, 82, 83 all closed this round.

### New cluster — the task-folder migration (74–78), all Backlog

Scoped 2026-07-19: give tasks a folder structure and a **global task-ID scheme**, replacing the current flat `backlog/`/`done/`/`cancelled/` layout keyed by per-sprint priority numbers. 74 designs the structure and ID scheme (architect; **adversarial pass recommended**); 75 assigns global IDs to all **89** briefs and builds an ID registry (**no file moves — reversible by design**); 76 is the **atomic point of no return** — migrate all 89 tasks and update **13 tooling files**; 77 repairs ~110 task links in `reviews/` and `knowledge-base/`; 78 is the wiki sync (**~96 vault references plus a structural re-description** of how this wiki files tasks).

⚠️ **The board itself records that 74 "collides with task 64."** Task 64 has since shipped, so that collision is now a real one to resolve in 74's design rather than a scheduling note — **the design has not been done, so what the collision actually is has not been established here.** Flagged rather than guessed.

⚠️ **Task 78 will not be a routine sync.** It changes where every task brief lives, which is the `**Source**:` path on **every** task page in this vault, plus this wiki's own filing convention for tasks. **Scoped, not started.**

✅ **The board-vs-record drift flagged on 2026-07-19 is RESOLVED.** Tasks **46, 49 and 63** — each carrying a completed investigation with a recorded ADR while its row still read `🔲 Backlog` — were closed by the owner, along with **58**. The board and the knowledge base now agree.

⚠️ **A new instance of the same shape, on the Backlog board rather than this one:** `decide-whether-fkit-needs-a-tester-agent` still reads `🔲 Backlog` on `sprints/backlog.md`, but it has been **ruled on** — [[decisions/adr-028-fkit-gains-an-eighth-role-a-sandboxed-e2e-tester]], dated 2026-07-19, cites its evaluation report as evidence and answers all seven of its open questions. **The wiki role does not move task files;** the owner may want to close it. **This is the recurring pattern, not a one-off:** an investigation task's real output is an ADR, and recording the ADR does not close the row.

**Owner dispositions (2026-07-15) — all seven original open questions ruled** (OQ8 added later, ruled 2026-07-17 → "generalize", spawning task 47).

### The spawn-precedence and faithful-carry arc (0143 · 0158 · 0162 · 0195 · 0202, closed 2026-08-02)

Five rows, one theme: **what a spawned worker is bound by, and whether the thing it was handed is what the owner approved.**

- [[tasks/decide-whether-a-spawn-instruction-may-override-a-skill-rule]] — **`0158`** → [[decisions/adr-037-a-skill-rule-binds-a-spawned-worker-unless-the-instruction-relays-an-owner-ruling]]. Skill rules get a place in the precedence ladder for the first time. **Generalizes the declared-approval marker from one skill and one role to every spawned worker**, and — on the owner's Q2 ruling — **binds the driver as well.**
- [[tasks/decide-the-construction-that-satisfies-the-verbatim-carry-requirement]] — **`0162`** → a decision report. *"Carry the approved plan verbatim"* means **a copy operation over a durable artifact, never a recall over conversation state.** ⚠️ **Its own Build worker then authored a re-rendering of the approved plan instead of copying it — a confirmed live production failure, on the task that named it, within hours.**
- [[tasks/write-plan-md-at-plan-approval-in-the-sprint-loop-and-add-its-artifact-table]] — **`0202`**, the only follow-up shipped: the **driver** now writes `<task-folder>/plan.md` at plan approval, and the loop gains the `## Durable artifacts` section it never had. ⛔ **It closes the reconstruction route only — the `carried-not-approved` class stays open, structurally.**
- [[tasks/append-a-dated-correction-note-to-adr-010]] — **`0143`**, which **established the knowledge-base correction-note form** (⚠️ drift / ⛔ reversal, below the claim, byte-identical original, additions only) and **knowingly shipped a self-contradiction** in ADR-010.
- [[tasks/correct-adr-010s-skills-for-role-source-of-truth-claim]] — **`0195`**, which repaired it. ADR-010 now carries **five** correction blocks and a two-list header item.

> ⚠️ **Three findings this arc leaves live on the board, none of them closed by it.**
> 1. **ADR-037 §5 overstates its own enforcement claim** — *"none is possible"* is true of the marker's signals but **false of a driver-side carry-fidelity proxy**. **The ADR on disk still says the stronger thing;** task `0205` owes the dated correction note.
> 2. **`carried-not-approved` is an accepted, structural residual.** A hash pins *which bytes were carried*, not *which were approved*. Approval happens in a session channel that leaves **no artifact** — the `AskUserQuestion` marker hook writes an **empty** file, and no transcripts are stored in-repo.
> 3. **A driver routing error.** The Process-review step — a **coder-owned** skill — was routed to `@fkit-architect` on three consecutive tasks and **denied by the ADR-018 hook**. `0200` owns the routing question; `0201` owns the two closed ledgers' record defects and is **gated on explicit owner authorization** because both folders sit in `done/`.
>
> ⚠️ **A fourth, from `0141`'s close on 2026-07-29 and codified nowhere yet:** the owner ruled — **for that instance only** — that a review ledger's recorded paths **stay frozen**, because re-pointing them **rewrites evidence** rather than repairing a link. Several closed ledgers now carry knowingly-dead `tasks/backlog/…` paths **by design**. Task `0192` decides whether `/fkit-task-done` step 5 is amended. **ADR-037 deliberately does not decide it.**

### The wiki-flag repair and the 45-row de-scope (0173 · 0210 · 0211, closed 2026-08-03)
- [[tasks/tighten-the-wiki-completion-flag-block]] — task `0173` → the wiki completion flag becomes **folder-ID-only, no path**, plus a `:NNN` ban. ⚠️ **Its own fix created a fresh instance of the class it removed** — the routing line's `<brief path>` placeholder went unbound, caught in review and repaired with a glob lookup. ⚠️ **The board's ranks contradicted its dependency links**, and the links were the binding record
- [[tasks/specify-and-support-the-reverse-move-sprint-to-backlog]] — task `0210` → the reverse move specified at last: marker `➡️ Moved to [Backlog](backlog.md)`, **five** mandatory edits (not the forward form's three), rank surrendered, and a `sed -nE` parser fix. ⚠️ **The obvious BRE fix silently does nothing on BSD `sed`** — passes Linux CI, fails on the owner's Mac, no signal either way. ⚠️ Its review **refuted the plan's own justification** for skipping prove-red coverage, and the worklog had endorsed that justification as *"independently verified, CONFIRMED"*
- [[tasks/annotate-the-old-form-completion-flags-in-the-vault-log]] — task `0211` (Backlog board, unranked) → the flags `0173` **could not reach** because they were already emitted. Established two things beyond its own scope: **`log.md` is append-only with no exceptions** (owner-ruled, settling a collision flagged twice and unresolved twice), and **"describe, don't quote"** as the standing form for vault corrections

**This is also the run that de-scoped 45 rows off this board.** See the Outcome counts above — and read the 6 remaining open rows as *"still scoped to Sprint 2"*, not as *"6 left to do"*.

### The dead-worker ruling and ADR-037's two clauses (0167 · 0190 · 0191 · 0200 · 0203 · 0208, closed 2026-08-05)

Six rows, one theme: **what the driver does when the thing it spawned does not come back, and what binds it when it does.**

- [[tasks/decide-what-the-sprint-driver-does-when-a-spawned-worker-dies]] — **`0167`** → the ruling. **Read disk first — the only oracle — then classify into THREE states, not two**, and a *partial* landing goes to the owner. ⛔ **A third instance of the failure occurred during this task's own ship**: the driver read disk, called a partial landing *"nothing landed"*, and re-spawned. **The rule this yields is that *"read disk first"* must say WHICH disk** — enumerate the deliverable wherever it lives, never `git status` over an untracked path, never a structural probe for a content question. **And "partial" is defined over the UNIT, not the file.**
- [[tasks/add-adr-037s-worker-side-precedence-clause-to-the-universal-rules-block]] — **`0190`** → ADR-037's rule finally reaches a spawned worker, on an **owner-signed `RULES_MAX` bump 4096 → 4352**. Until it landed, every spawn ran under the same silence the ADR was written to close.
- [[tasks/add-adr-037s-driver-side-clause-to-the-sprint-ship-loops-hard-rules]] — **`0191`** → the driver-side half. ⚠️ **On disk and reaching no driver** — the `.claude/` refresh was owner-ruled deferred, so the clause binds nobody until an init run.
- [[tasks/decide-whether-process-review-is-always-the-coder-or-the-architect-gains-the-skill]] — **`0200`** → **the Process-review step's role is fixed by the skill the step runs, not by who wrote the deliverable.** Rejects granting the coder's skill to the architect; requires an ADR (`0222`) and a **paired** detector. ⚠️ **The brief's own framing was wrong** — prose and hook never disagreed; **the driver departed from both.**
- [[tasks/amend-the-sprint-loops-honor-the-adrs-rule-with-the-faithful-carry-construction]] — **`0203`** → `0162`'s construction written into the loop, plus a seventh element: **confirm both legs are actually in the prompt before spawning.** ⚠️ **The defect bit on this very task's spawn** — a ~60 % condensed paste under a both-legs-confirmed claim.
- [[tasks/add-an-exit-table-row-for-a-failed-build-verify-review-spawn-in-the-sprint-loop]] — **`0208`** → the exit row, covering **five** non-producer spawns rather than the brief's three. ⛔ **Three defects were found in the APPROVED PLAN's own bytes and survived the plan gate**; the owner ruled on all three and the shipped row **deliberately diverges from `plan.md`**.

> ⚠️ **Three things this arc leaves open, all recorded rather than closed.**
> 1. **`0167` §5 is DEFERRED, not met.** It ruled the exit row and a `## Resume doctrine` section **must ship together** and **explicitly rejected row-alone**; the owner ruled row-alone. The doctrine half is `0228`, unstarted — and **`0167`'s follow-up 1 had never been filed as a brief at all** until then.
> 2. **`0191`'s clause reaches no driver**, measured independently the next day at 296 lines in the runtime copy.
> 3. **The ≥ 400 B rules-block target is still guarded by nothing** — `0190` narrowed the hole and filed `0219`; **it must never be described as guarded.**
>
> ⚠️ **The recurring shape of this run: the artifact that was supposed to be authoritative was defective, three separate times** — a brief whose central claim was false (`0167`), a spawn prompt that certified a carry it had condensed (`0203`), and an **owner-approved plan** carrying three defects through the gate (`0208`). **Each was caught by an independent re-measurement, and by nothing else.**

### The recurring lesson of this sprint
**Three false claims reached briefs without anyone running the command.** Both investigation reports lost claims to an adversarial Codex pass; a third — that `cp -R` writes through a dangling symlink *"outside the project"* — survived into task 27's brief and was caught only at implementation and review.

> **A behavioral claim about a shell builtin or coreutil is a claim to run, not to reason about** — and **a brief that says "confirm the bug is real" before anyone has is a brief that has already assumed its answer.**

Its sibling: **a count of a *semantic* rule cannot be established by grepping one of its phrasings.** Both are now standing rules in `conventions/evidence-before-assertion.md` ([[tasks/stop-agents-asserting-unchecked-repo-state]]).

## Related

- [[tasks/pin-the-team-team-room-rejection-with-cli-contract-tests]]
- [[tasks/sprint-3-close-the-rank-integrity-loop]] — the successor board, opened by the 2026-08-06 rollover
- [[tasks/decide-whether-sprint-2-rolls-over-to-a-fresh-board]] — task `0185`, the rollover decision and its execution
- [[tasks/sprint-1-ship-the-onboarding-sequence]]
- [[systems/fkit]] · [[systems/install-and-self-update]] · [[systems/role-locked-sessions]] · [[systems/knowledge-base-structure]]
- [[systems/testing-and-verification]] · [[systems/launch-convergence-and-init]] · [[systems/review-and-model-diversity]]
- [[decisions/adr-009-claude-code-native-is-the-only-runtime]] · [[decisions/adr-010-role-locked-sessions-and-skill-lockdown]] · [[decisions/adr-011-package-json-stays-with-scripts-npm-under-scoped-name]] · [[decisions/adr-012-skill-lockdown-is-session-scoped-frontmatter-dropped]] · [[decisions/adr-013-knowledge-base-root-holds-the-living-canon]]
- [[decisions/adr-014-how-fkit-tests-itself]] · [[decisions/adr-015-additive-launch-convergence-no-migration-mechanism]] · [[decisions/adr-016-claude-md-and-agents-md-are-the-shared-instructions-layer]] · [[decisions/adr-017-skills-may-ship-executables-invoked-via-bash-not-the-exec-bit]]
- [[decisions/adr-018-pretooluse-skill-ownership-hook-replaces-consult-skills-exception-list]] · [[decisions/adr-019-autonomous-coder-ship-loop-default-autonomy-owner-gates]] · [[decisions/adr-020-per-task-plan-and-worklog-artifacts]] · [[decisions/adr-021-askuserquestion-is-session-only-absent-in-consults]] · [[decisions/adr-022-tools-unrestricted-except-adversarial-reviewer]]
- [[tasks/implement-spawned-invocation-for-task-movers]] — task 64: the hard-rule reversal built, and the sprint's first agent-closed row
- [[decisions/adr-030-stop-hook-enforces-turn-completion-contract]] — the second hook, decided 2026-07-19 (not yet built) and not carried by a numbered row on this board
- [[decisions/adr-023-fkit-git-agent-is-not-built]] · [[decisions/adr-024-ship-loop-owner-question-timeout-is-not-built]] · [[decisions/adr-025-spawned-agents-may-invoke-the-task-movers]] · [[decisions/adr-026-no-mutation-testing-library-prove-red-stays-hand-rolled]] · [[decisions/adr-027-dual-home-parity-is-a-dev-time-convention-plus-test]] · [[decisions/adr-028-fkit-gains-an-eighth-role-a-sandboxed-e2e-tester]]
- [[tasks/investigate-mutation-testing-library-adoption]] · [[tasks/investigate-dual-home-parity-live-vs-scaffold]] · [[tasks/design-spawned-invocation-consent-model-for-task-movers]] · [[tasks/refresh-architecture-docs-for-tool-relaxation]]
- [[tasks/add-backlog-board-default-for-unsprinted-task-briefs]] · [[tasks/report-backlog-board-in-fkit-status-on-request-only]] · [[tasks/filter-fkit-status-board-to-open-tasks]]
- [[tasks/add-open-questions-interview-skill-for-six-roles]] · [[tasks/add-dumb-down-skill-for-six-roles]] · [[tasks/add-speak-in-simple-terms-output-style]] · [[tasks/restructure-coder-report-summary-then-interview]]
- [[tasks/design-fkit-git-agent-and-consent-model]] · [[tasks/implement-fkit-git-agent-and-commit-push]] · [[tasks/design-ship-loop-timeout-auto-proceed]] · [[tasks/implement-ship-loop-timeout-auto-proceed]] · [[tasks/record-shared-instructions-reversal-adr]]
- [[systems/subagent-runner-connectivity]]
- [[tasks/give-every-agent-direct-wiki-query-access]] · [[tasks/rollout-adr-004-fixed-consult-titles]] · [[tasks/add-e2e-smoke-script-for-fkit-itself]]
- [[decisions/adr-029-a-task-is-a-folder-keyed-by-a-permanent-global-id]] — the migration cluster (74–78) on this board: a task becomes a folder under a permanent global ID. **Decided, not built**
- [[tasks/design-task-folder-structure-and-id-scheme]] · [[tasks/assign-global-task-ids-and-create-registry]] — tasks 74 and 75, the task-folder design and the ID backfill (**both agent-closed**)
- [[tasks/assert-task-ids-are-unique-in-the-test-suite]] — task 85, the duplicate-ID guard
- [[tasks/compress-universal-rules-output-style-section]] — task 79, the universal-rules compression
- [[tasks/extend-mover-reference-sweep-to-the-knowledge-base]] — task 81, the mover KB-sweep fix + ADR-number guard
- [[tasks/migrate-tasks-to-folder-structure-and-update-tooling]] — task 76, the folder migration
- [[tasks/repair-task-links-outside-the-wiki-after-migration]] — task 77, the post-migration doc-link repair
- [[tasks/wiki-sync-backlog-board-introduction]] — a batched wiki-sync task (discharged by the migration sync)
- [[tasks/wiki-sync-dumb-down-skill]] — a batched wiki-sync task (discharged by the migration sync)
- [[tasks/wiki-sync-filtered-fkit-status-board]] — a batched wiki-sync task (discharged by the migration sync)
- [[tasks/wiki-sync-fkit-status-output-variant-removal]] — a batched wiki-sync task (discharged by the migration sync)
- [[tasks/wiki-sync-open-questions-interview-skill]] — a batched wiki-sync task (discharged by the migration sync)
- [[tasks/wiki-sync-task-plan-rename]] — a batched wiki-sync task (discharged by the migration sync)
- [[tasks/amend-project-brief-for-the-eighth-role]] — task 83, the PROJECT.md eighth-role amendment
- [[tasks/refresh-architecture-docs-for-adrs-026-030-and-the-eighth-role]] — task 82, the architecture.md refresh for ADRs 026–030 + the eighth role
- [[tasks/repair-stale-adr-029-stop-hook-links-in-the-vault]] — task 80, the ADR-029/030 vault link repair
- [[tasks/wiki-sync-task-folder-migration]] — task 78, the post-migration vault re-description
- [[tasks/decide-whether-to-drop-the-numeric-prefix-from-task-folder-names]] — task 0102, the folder-prefix ruling (keep it; fix the priority side)
- [[tasks/wiki-ingest-lead-conductor-and-adrs-031-032]] — task 0117, the lead-conductor vault ingest
- [[tasks/record-adr-032-sprint-ship-loop-autonomy-amendment]] — task 0118, the ADR-032 autonomy amendment
- [[tasks/track-fkit-coder-declared-approval-carve-out]] — task 0119, the declared-approval carve-out record (**owner-verified**)
- [[tasks/fix-sprint-ship-loop-skill-owner-banner-format]] — task 0120, the sprint-loop SKILL.md H1 fix
- [[decisions/adr-035-a-mid-board-insertion-is-not-the-owner-ruled-re-rank-exception]] — **a mid-board insertion is NOT the owner-ruled re-rank exception** — forced by arithmetic, not policy
- [[decisions/adr-036-the-skill-ownership-site-inventory-is-a-declared-registry]] — **the skill-ownership site inventory is a declared registry**, not a remembered checklist
- [[tasks/build-dual-home-parity-test]] — task `0133` — the mechanical parity test, built 2026-08-02
- [[tasks/convert-skill-descriptions-to-block-scalars-and-guard]] — task `0136` — every skill `description:` to a `>-` block scalar, plus the repo's first `SKILL.md` frontmatter guard
- [[tasks/investigate-the-skill-ownership-fact-inventory-gap]] — task `0142` — the skill-ownership site inventory, and the report that **shipped incomplete twice**
- [[tasks/reclaim-rules-block-budget-headroom]] — task `0130` — the rules-block compression pass, and the owner's ≥400 B standing headroom target
- [[tasks/reconcile-dual-homed-file-drift-live-vs-scaffold]] — task `0132` — the dual-home reconciliation, and the sweep that **disproved ADR-027's premise**
- [[decisions/adr-037-a-skill-rule-binds-a-spawned-worker-unless-the-instruction-relays-an-owner-ruling]] — **a skill rule binds a spawned worker unless the instruction relays a named owner ruling**; the precedence ladder, complete, for the first time. ✅ **Both clauses landed 2026-08-04/05** (`0190` · `0191`) — ⚠️ **the driver-side one reaching no driver**
- [[tasks/decide-what-the-sprint-driver-does-when-a-spawned-worker-dies]] — task `0167` — the dead-worker ruling, and the third instance that happened during its own ship
- [[tasks/add-adr-037s-worker-side-precedence-clause-to-the-universal-rules-block]] — task `0190` — the rules-block clause and the signed cap bump to 4352
- [[tasks/add-adr-037s-driver-side-clause-to-the-sprint-ship-loops-hard-rules]] — task `0191` — the driver-side clause, **on disk and unreached**
- [[tasks/decide-whether-process-review-is-always-the-coder-or-the-architect-gains-the-skill]] — task `0200` — the routing ruling and the paired detector; **ADR-038 is `0222`, filed and unwritten** *(✅ dated correction 2026-08-06: now written — [[decisions/adr-038-a-loop-steps-role-is-fixed-by-the-skill-the-step-runs]], recorded by [[tasks/record-adr-038-a-loop-steps-role-is-fixed-by-the-skill-the-step-runs]] on Sprint 3)*
- [[tasks/amend-the-sprint-loops-honor-the-adrs-rule-with-the-faithful-carry-construction]] — task `0203` — the faithful-carry construction, and element 7's both-legs presence check
- [[tasks/add-an-exit-table-row-for-a-failed-build-verify-review-spawn-in-the-sprint-loop]] — task `0208` — the exit row, and three defects that survived the plan gate
- [[tasks/the-2026-08-15-done-in-fact-wiki-closes]] — ⚠️ *Added 2026-08-22:* task `0238`, the vault re-sync filed against this board's archival, closed 2026-08-15 as `DONE-IN-FACT`
