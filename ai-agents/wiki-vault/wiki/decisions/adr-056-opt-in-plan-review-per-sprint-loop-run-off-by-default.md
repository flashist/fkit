# ADR-056: Opt-in plan review — agents approve the plan and Codex attacks it before the owner does, switched per sprint-loop run, off by default

**Date**: 2026-10-06
**Status**: accepted — amended by ADR-059, ADR-060 and the owner ruling of 2026-12-10

> **2026-12-25 · Codex exception · [[decisions/adr-064-codex-ship-loops-continue-within-authorized-scope-after-planning]]** — Both Codex ship loops. Only mandatory final approval changes in the December 10 amendment. Resolve supported changes and repeat required reviews for every revision. In D5–6 the driver records evidence at release and retains earlier attempts. No rejection write or reset. An orphaned plan cannot authorize execution or bypass review.

**Extends, does not supersede**: [[decisions/adr-020-per-task-plan-and-worklog-artifacts]] (a new per-task file, `plan-review.md`); sits beside [[decisions/adr-019-autonomous-coder-ship-loop-default-autonomy-owner-gates]] Decision 2 and [[decisions/adr-032-fkit-sprint-ship-loop-autonomy-and-consent-model]] Decisions 3 / 7 (the plan gate). All three stay `accepted`, each with a dated ⚠️ pointer note here.

## Context
**The owner's request, 2026-10-01** (task `0473`'s brief): the coder should get plan approval from the
producer **and** architect for a product change, from the architect for code-only work, and then *"the plan
should be given to Codex for the final review"* — and, in the same message, *"I'm a bit worried that this can
make the whole process more complicated. So we need to test it first … I want to keep the previous behaviour
as-is right now … the old approach should be our "by default" one."*

**So two halves must hold together:** a new review flow, and a guarantee that nothing changes unless the
owner turns it on. Built on: the plan gate is the one guaranteed human checkpoint (ADR-019 D2; ADR-032 D3/D7);
the sprint loop's plan step is a plan-only coder spawn that writes nothing; the **driver** writes `plan.md`
(ADR-020's `0207` note); the two-hop consult budget (ADR-010); `AskUserQuestion` is session-only (ADR-021);
Codex is optional and its absence is a loud flag ([[decisions/adr-054-codex-is-optional-but-recommended-the-claude-only-second-opinion-is-a-flagged-mode]]);
arguments select subjects, never output shapes (`conventions/one-skill-one-output.md`); ADR-052 phase 5 will
convert the task store.

## Decision
1. **A generic classification rule, shipped verbatim** (approved 2026-10-06): *"Product" means what this
   project delivers to its users.* **Product change** → producer **and** architect approve; **code-only**
   (refactors, tests, tooling, infrastructure) → architect; **unclear** → both; an approver disputing a
   code-only call makes it unclear. **No fkit-specific example** (owner Q1, 2026-10-02).
2. **The switch is a run-level flag, default off: `/fkit-sprint-ship-loop [<sprint-plan>] --plan-review`.**
   Read once at run start; applies to every task planned in that run; never flipped mid-run. `fkit-lead`
   passes it **only when the owner asks**, never unasked, never carried to another run. The opening report
   and roll-up say *"Plan review: on"* **only when on** — an off run reports exactly as today (owner Q3).
   - **Why in the run, not the store:** the owner trials by running loops, not picking tasks (Q2), and a
     run flag never meets ADR-052's conversion.
   - **Why it passes one-skill-one-output:** the flag changes **what work the plan step does**, not how the
     same output is reported — the litmus was applied openly and the owner's plan approval covers it.
   - The driver adds a **switch line** to the plan-only spawn naming the owner's run-start ruling.
     **Nothing else turns it on** — not a brief, a plan, or any file read (a brief *about* plan review must
     not trigger it).
3. **Session paths unchanged** (owner Q1, 2026-10-06: *"Sprint-loop runs only (Recommended)"*): no per-task
   brief field; `fkit coder`, `/fkit-task-ship-loop`, plain `/fkit-plan-task`, `/fkit-task-brief` and
   `dashboard.sh` untouched.
4. **The flow** (one gated section in `fkit-plan-task`, matching gated block in the sprint loop): the coder
   plans, classifies, consults the approvers in parallel (`APPROVE` / `CHANGES REQUESTED` + numbered
   reasons; anything else counts as `CHANGES REQUESTED (reply unclear)`); **at most 2 revision rounds, no
   round 3**; a disagreement still open after round 2 → `NEEDS-DECISION` → the driver asks the owner → a fresh
   plan-only coder applies the ruling (no more rounds) — **the only new owner touchpoint**; then **Codex
   last** via `@fkit-adversarial-reviewer`, findings only, banner relayed first verbatim. **After Codex the
   plan is not changed** (owner Q2: *"Plan unchanged + coder check (Recommended)"*) — each finding goes to the
   owner verbatim with a one-line coder check. The owner sees banners first, then the plan, then three
   attachments (who approved + classification; what changed and why; Codex findings + checks), and
   **approves last, as today**. ⛔ **Incomplete is never "reviewed"** — a failed approver or Codex spawn is
   flagged `plan review incomplete: <what>`.
5. **The plan gate is still the one human checkpoint.** Plan review adds agent consults **before** it; adds,
   removes and weakens no gate.
   > ⚠️ **Dated correction 2026-10-06 (`0473`, review R2), source text left byte-identical:** the sentence
   > *"A rejected-plan re-plan … run no plan review"* names a path the loop does not have (a rejected plan
   > resets the task to `🔲 Backlog` for the rest of the run). Read as: no review on the rejection path itself
   > or on re-presenting an already-approved orphaned `plan.md`; **a task whose plan was rejected and is
   > planned again in a later `--plan-review` run IS reviewed.** The owner did not rule on R2; this restores
   > the approved plan's own D5 wording and decides nothing new.
6. **A new per-task file, `<task-folder>/plan-review.md`** — written by the **driver** (the plan-step coder
   writes nothing), on **approve and on reject**, append-only (`## Attempt N — <date>`), holding the worker's
   `===PLAN-REVIEW RECORD BEGIN/END===` block plus the owner's decision quoted with date and channel.
   **Kept separate from `plan.md`** so Codex findings are never read as approved scope or carried by the Build
   hash pointer. Optional and a reserved name (`ai-agents/tasks/README.md`); an ordinary file under ADR-052
   D4/D8.
7. **Hops:** the coder runs approvals and the Codex pass inside the single plan-step spawn — **lead (0) →
   coder (1) → architect / producer / adversarial reviewer (2)** — keeping the plan in one context. Cost:
   approvers at hop 2 are leaves; a plan-step coder already at hop 2 returns `plan review not run — hop budget`.
8. **Honesty — trust, not proof.** Switch line, write-nothing, round cap and classification are prose; the
   record is an LLM restatement — **fidelity, not proof**. Same accepted cost as ADR-031 / ADR-032 §A3, no new
   kind of exposure (it only **adds** reviewers before a gate the owner still holds). ⛔ **No document may call
   plan review a "verification" or a "guarantee".**
9. **Trial, then default:** trialled through task `0474`; **making it the default, or changing the flow on the
   trial's strength, needs a new owner ruling.**
10. **Out of scope:** a per-task switch; default-on; a new role (team stays seven); the shared rules block;
    hooks and `skills-for-role.sh`.

## Consequences
- **Positive:** the owner gets product + design approval and a model-diverse attack **without** losing his
  gate, per run, with zero risk to the default; `0474` gets per-task evidence.
- **Costs:** a slower plan step in an on run (up to 3 asks × 2 approvers + a Codex pass); prose-enforced;
  hop-2 approvers are leaves; two statements of one shape (pinned by a text-presence test, words not
  obedience); overlap with ADR-052 phase 5 (`0450`, `0451`, `0453`, `0457`); one more per-task file.
- **Re-raise on:** `0474`'s verdict; an ADR-052 phase-5 change to task-folder files; a change to the hop limit
  or the Codex runtime; plan review found running in a run the owner did not start with it, or a plan shown
  as reviewed when a step did not run.
- ⛔ **Do not re-raise:** "the switch / round cap / write-nothing is only prose"; "`--plan-review` is an output
  variant"; "plan review should be the default" or "should cover sessions" (owner decisions routed via `0474`).
- *The 2026-10-06 rulings reached the architect as a relay from `fkit-lead` — trust, not proof.*

> ⭐ **Dated note 2026-10-14 (sync `79a7dbf`→`baf6a4e`) — the first trial log exists.**
> `ai-agents/knowledge-base/reports/2026-10-11-plan-review-trial-0504.md` records plan review's first real run, on
> task `0504` (Sprint 10 run, `--plan-review`, started 2026-10-10). It is evidence for `0474`, **not** `0474`'s verdict.
> - **Time:** 26m15s from "plan ready" to "plan presented to the owner" (approvers 7m42s, Codex 9m45s incl. a
>   re-spawn, lead to the gate 8m43s) — wall-clock, overlapping owner time. ⚠️ **No baseline was measured.**
> - **Classification:** product change → producer + architect; judged right.
> - **Effect on the plan:** 18 adopted changes (11 from approvers, 7 from Codex), 1 pure-noise item, 1 half-noise.
>   ⚠️ Several Codex findings landed on text the approvers had added — part of the Codex work checked changes the
>   approvers caused.
> - **Later code review:** 1 round, 2 low findings; one (an unpinned test site) plan review **could** have caught.
>   ⚠️ The rough comparison with `0495` (no plan review: 3 rounds, 9 findings) is **not a control** — *"Do not read it
>   as an effect size."*
> - **Owner cost:** plan review added 2 of 6 owner questions plus a 7-row Codex table; word count not measured.
> - **What broke:** the first Codex pass came back late with 2 unchecked findings; a driver spawn prompt told the
>   continuation coder to revise the plan after Codex, and the coder **correctly refused** (`fkit-plan-task` §5); approver
>   rounds 2–3 got the plan by file path, not inline (a procedure deviation); the first Codex prompt was shortened;
>   Codex could not run the hook tests (`EPERM`, read-only sandbox).
> - **Fresh-launch precondition:** likely met, by the lead's account; the record **fits** the new approver guidance
>   but **does not prove** it was used.
> - **The owner's answer** (typed, 2026-10-11, after first asking what he had actually been shown): *"Based on your
>   explanation, I think it's worth it, but I would like to do a couple of other tasks with it too."* ⛔ **Not a
>   ruling to make it the default** — Decision 9 still needs a new owner ruling; `0474` stays open.

> ⚠️ **Dated pointer 2026-10-23 (sync `96c7263`→`5ccf2c2`) — 13 more trial logs.** On 2026-10-20 a spawned producer back-filled one trial log per task for `0474` from existing files (owner, *"Count all 13, log each (Recommended)"*): `ai-agents/knowledge-base/reports/2026-10-20-plan-review-trial-<NNNN>.md` for `0284`, `0334`, `0385`, `0503`, `0507`, `0508`, `0510`, `0516` (Sprint 12) and `0526`–`0530` (Sprint 13). Time added, "plan ready" → "presented to the owner": **about 9½ to 31 minutes per task, mostly estimates**. "Did it help?" and "fresh launch?" are marked *not asked / unknown* — written from the files only. ⛔ **No default change is ruled**; `0474` stays open (`🔄 In progress` on Sprint 12).

### Amendments through 2026-12-12

[[decisions/adr-059-plan-review-on-by-default-with-a-no-plan-review-opt-out-sprint-loop-runs-first-provisional]] changed the sprint-loop default, and [[decisions/adr-060-plan-review-on-by-default-in-coder-sessions-by-a-launcher-session-line-with-no-plan-review-opt-outs-provisional]] covers the session design. The owner amendment dated 2026-12-10 directs agents to resolve amendments they can recommend, including independent findings, and to ask the owner when they cannot recommend a choice. Review the revised plan before mandatory final owner approval. That amendment supersedes the earlier round-count escalation and post-Codex freeze.

## Related
- [[decisions/adr-019-autonomous-coder-ship-loop-default-autonomy-owner-gates]] · [[decisions/adr-020-per-task-plan-and-worklog-artifacts]] · [[decisions/adr-032-fkit-sprint-ship-loop-autonomy-and-consent-model]] — each carries a pointer note here
- [[decisions/adr-031-fkit-lead-becomes-the-orchestrating-front-door]] — the honesty clause restated in Decision 8
- [[decisions/adr-010-role-locked-sessions-and-skill-lockdown]] — the two-hop budget (Decision 7)
- [[decisions/adr-018-pretooluse-skill-ownership-hook-replaces-consult-skills-exception-list]] — the hook the hop design must not trip
- [[decisions/adr-021-askuserquestion-is-session-only-absent-in-consults]] · [[decisions/adr-037-a-skill-rule-binds-a-spawned-worker-unless-the-instruction-relays-an-owner-ruling]] — approvers return questions; the switch line relays a named ruling
- [[decisions/adr-052-aiboard-merges-into-fkit-as-its-built-in-board-the-single-store-for-tasks-and-sprints]] — why the switch lives in the run
- [[decisions/adr-054-codex-is-optional-but-recommended-the-claude-only-second-opinion-is-a-flagged-mode]] — the fallback flag that must reach the owner
- [[decisions/adr-055-a-spawned-coder-writes-under-one-declared-approval-marker-from-either-driver]] — the Build-side marker, unchanged by this
- [[tasks/build-the-opt-in-plan-review-step-off-by-default]] — `0473`, which recorded and built it
- [[tasks/sprint-10-the-0472-0482-batch]] — where `0474`, the trial, stays open
- [[systems/review-and-model-diversity]] · [[systems/fkit]] — the task-folder data model `plan-review.md` joins
- *Added 2026-10-14 (sync `79a7dbf`→`baf6a4e`):* [[tasks/answer-a-question-typed-into-a-question-dialog-in-full-and-do-not-re-ask-in-the-same-turn]] — `0504`, the first task planned with plan review on (trial log above)
- *Added 2026-10-23 (sync `96c7263`→`5ccf2c2`):* [[tasks/sprint-12-set-a-nine-backlog-tasks-goal-not-set]] — the `--plan-review` runs the new logs come from
