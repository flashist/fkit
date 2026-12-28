# Review & Model Diversity

**Layer**: shared
**Key files**: `claude/skills/fkit-review/SKILL.md`, `claude/skills/fkit-stateful-review/SKILL.md`, `claude/skills/fkit-adversarial-review/SKILL.md`, `claude/agents/fkit-reviewer.md`, `claude/agents/fkit-adversarial-reviewer.md`, `ai-agents/tasks/<board>/<NNNN>-<slug>/review.md` *(the ledger; `ai-agents/reviews/` was absorbed into the task folder by [[decisions/adr-029-a-task-is-a-folder-keyed-by-a-permanent-global-id]], 2026-07-21)*

## Summary
**2026-12-28 · [[decisions/adr-065-shared-or-unverified-review-models-warn-without-blocking]]** — In future updated Codex and Claude sessions, check review usability, model identity and measured behavior separately. The owner accepted this policy for `0571`. Runtime adoption is unverified.

**With two usable passes and shared models or unverified diversity**, put **🟡 Partial review** and `⚠️ [NOT model-diverse — INCOMPLETE]` above findings. Say whether sharing is confirmed or diversity is unknown. Continue authorized work without a diversity-only error, retry, pause, extra approval or direct Producer session. Only Producer may perform an authorized delegated close. Verify intent, move and `(agent-closed — not owner-verified)` before advancing.

**With a missing or unusable required pass**, keep retries and stops. No delegated close. Red checks, open findings, judgment calls, missing approvals, stale evidence and failed handoffs retain their own stops.

**Earlier guidance.** The 2026-12-12 Codex update described project settings that could resolve both reviewers to the same CLI default. It grouped model uncertainty and sharing with unusable reviews for closure. ADR-065 supersedes only the diversity restriction for updated sessions. The plan review mode and code review coverage remain separate in [[tasks/turn-plan-review-on-by-default-in-fkit-task-ship-loop]].

> **2026-12-25 · Codex ship loops · [[decisions/adr-064-codex-ship-loops-continue-within-authorized-scope-after-planning]]** — In the two eligible Codex loops plan review still defaults on provisionally. The Architect reviews code-only changes. Product, unclear or disputed code-only changes also require the Producer. The adversarial reviewer examines the agreed plan independently. Recheck scope and repeat required passes after each revision. Present findings, checks, classification, changes and coverage notices with the final plan. A missing required pass blocks continuation. A valid plan opt-out leaves verification, independent code review, degraded close gates and Producer-only moves intact.

## Architecture

### How to assess a review under ADR-065

The primary reviewer sends the current scope and inline diff through Codex `fkit_adversarial` or the Claude adapter’s `codex exec` path. According to `ai-agents/knowledge-base/architecture.md`, `codex/server.mjs` reports worker errors separately from model evidence for both immediate results and `fkit_wait`. A successful call can still leave either model unknown. Deployment and behavior in a particular session require separate evidence.

1. Require a primary pass and a fresh, separate, read-only adversarial pass. Each must address the current scope with grounded findings or an explicit clean conclusion. Check every required plan pass too. Keep partial plan verdicts visible and review code separately.
2. Compare the adversarial identity with same-run primary evidence, including the enclosing reviewer result when available. Record requests, actual identities and unknowns separately. Settings, aliases, effort, processes and CLI names alone prove neither sharing nor diversity.
3. Attribute commands and results to the reviewer who ran them. Reasoning alone earns no measurement. Distinct models alone cannot justify full coverage.
4. Carry the warning, reason, findings, severity and dispositions through the ledger, processing, worklog, Lead relay, handoff, owner report and sprint summary.

### The adversarial pass in the earlier Claude adapter

The invocation and sandbox observations below describe that adapter. Use each run’s evidence for coverage.

The reviewer assembles a **findings-only prompt plus an inline diff** into `.fkit/tmp/adversarial-prompt.md` and pipes it to:

```
codex exec --sandbox read-only --cd "$PWD" -
```

> ⚠️ **Dated correction 2026-10-23 (sync `96c7263`→`5ccf2c2`; the sentence above is left byte-identical) — the prompt file is no longer one fixed path.** Task `0385` (2026-10-15) gave every run its own prompt file under `.fkit/tmp/` — a task label plus a run id (the stateful review's shape is `<key>-r<N>-<run-id>`) — because two concurrent reviews silently shared `adversarial-prompt.md`. → [[tasks/give-the-codex-adversarial-prompt-a-task-keyed-path]]
>
> ⚠️ **And a missing test is now a suggestion, not a defect** (task `0528`, under [[decisions/adr-057-fkits-tests-cover-shipped-script-behaviour-only]]): the review skills grade a missing test on correct code as a suggestion — listed once in a *Suggestions (not defects)* item — unless **the project's own key list** names it; with no written key list, it is a suggestion. The adversarial skill's *Missing tests* hunt item carries the same grading. → [[tasks/the-test-scope-reset-tasks-0526-0530]]

`fkit-adversarial-reviewer` has **no Write or Edit tools at all** — it is structurally write-free, a leaf that returns findings and nothing else. That is enforced by its tool allowlist, not by instruction — and since [[decisions/adr-022-tools-unrestricted-except-adversarial-reviewer]] (2026-07-18) it is **the only structural tool wall left in fkit**: every other role's allowlist was relaxed, deliberately, because this is the one wall protecting a checkable invariant (the second opinion never had write authority over the code it judges). Its `tools:` line holds at any spawn depth and is not to be "tidied up" to match the others.

### ⚠️ What the second opinion actually guarantees — reasoning, not measurement (ADR-042, 2026-08-11)

*Added by the 2026-08-13 sync. This was never written down, and measured, it guarantees less than the reports had been claiming.*

**The `read-only` sandbox above blocks all filesystem writes, and `mkdtemp` is a write.** So the Codex reviewer **cannot run the test suite, build a fixture, or execute a mutation — and never could.** This is fkit's own prescribed flag, not a broken environment and not new. `test/prove-red.sh` opens with `mktemp -d`, so **fkit's own red-proof harness is among the things Codex cannot run.**

**It is not a total loss.** On task `0265` the read-only pass *originated* three findings — including an ADR-040 breach where an unreadable file resolved to a confidently *wrong* identity — all independently verified correct. ***Static reasoning finds real defects.***

**D1 — in force as a rule, and since 2026-08-28 written into the skills.** The coverage vocabulary gains a **third state**, replacing the ran/unavailable binary:

| State | Meaning |
|---|---|
| **both reviewers measured** | both executed tests/mutations |
| **reasoning-only second opinion** | Codex ran and reasoned; **all execution evidence is the Claude reviewer's**. Under the current sandbox this is the **normal, expected** state — *not a degradation event* |
| **Codex unavailable** | the existing loud failure banner |

⛔ **No review report may state or imply "FULL coverage" on the strength of a reasoning-only pass.** ⚠️ **This is a reporting-honesty rule, not a degradation flag** — it must not inherit the fallback banner's alarm tone, because *treating the normal case as a failure trains readers to ignore the banner that does signal failure.*

**Why the rule exists, measured:** three reviews in one sprint, **same flag and same capability each time**, produced three different coverage claims — one *"FULL"*, one *"not partial"* while the same file recorded that Codex could not run the suite, and one correctly **PARTIAL**. *"FULL coverage" had been quietly meaning both reviewers **read** it, never both reviewers **measured** it.*

> ✅ **LINT 2026-08-29 — D1 is no longer prose-only.** [[tasks/replace-the-review-coverage-binary-with-adr-042s-three-state-vocabulary]] (`0272`) put the three states into a canonical `## Coverage states` section across every site that stated the coverage or degradation contract — both review skills, the adversarial and process-review skills, both ship-loops, three agent files and `claude/README.md`. ⭐ **It is written in PER-RUN form deliberately**, so it stays correct after D2 lands **and after any revert of D2** — the owner's reserved disable exit touches nothing in D1. ⛔ **The table above is left byte-identical; the wording that ships differs in detail and the skill text is the authority.**

**D2 — decided, NOT built.** The owner ruled 2026-08-11, **against the architect's recommendation, knowingly and provisionally**, that all four executable call sites move to `--sandbox workspace-write` at the repo root. ⚠️ **Verified on disk 2026-08-13: all five sites under `claude/` still read `read-only`; task `0273` is open in the Backlog.** The block above is therefore **accurate today**.

⚠️ **What D2 gives up when it ships, stated because it bears directly on the paragraph above this section:** ADR-022's wall stops being structural — *"the independent second opinion never touched the code it is judging"* becomes **a promise again**, held only by prompt instruction — and `ai-agents/wiki-vault/` becomes writable by a non-wiki role for the duration of a review. **A violation would likely be invisible**: no hook sees the write, no test watches the tree, and the review's own output would not mention it. ***Absence of reported violations is not evidence of none.*** See [[decisions/adr-042-a-codex-review-is-reasoning-only-and-reports-must-say-so]].

### Fallbacks and unavailable reviews

The earlier Claude preflight warned when Codex was absent and allowed a partial report. Keep ADR-054’s `[claude-fallback — NOT model-diverse]` label. A separate usable fallback counts. A single Claude pass remains degraded and cannot support delegated closure. Use `🟡 Partial review — Codex unavailable` only for actual unavailability or unusable output. A diversity warning alone never establishes either condition.

### Reviewer independence rests on the session lock
The reviewer's independence is a property of a **fresh context**, not of a prompt. `fkit reviewer` *is* a fresh context, and a coder session **cannot execute `/fkit-review`** — see [[systems/role-locked-sessions]].

> ✅ **Corrected 2026-08-02 — the outcome holds, the stated mechanism was Era-1 and is retired.** This line previously read *"because the skill does not exist in it"*. That was the `skillOverrides` off-list, **retired at task 43 / [[decisions/adr-018-pretooluse-skill-ownership-hook-replaces-consult-skills-exception-list]]**. Today every `fkit-*` skill is left **enabled and visible** everywhere — a coder session's `/` autocomplete **does list `/fkit-review`** — and the `PreToolUse` skill-ownership hook **denies the invocation** by the real caller's role, at any spawn depth. **ADR-018 §Decision 5 records that menu visibility as an accepted cost, explicitly.** The independence property is unchanged and is now *stronger* (it holds in a consult too); only the reason is different. Do not restate this as "invisible" or "does not exist".

> **Deviation, flagged:** the lead reviewer *keeps* Write/Edit, because it must write the *Reviewer findings* section of the shared ledger. Its write boundary — the `review.md` ledger inside a task folder (formerly `ai-agents/reviews/`, absorbed by [[decisions/adr-029-a-task-is-a-folder-keyed-by-a-permanent-global-id]] 2026-07-21), plus `ai-agents/sprints/reviews/` for the two sprint-keyed ledgers — stays **prompt-enforced**.

### The review ledger — loop prevention
The **review ledger** — `review.md` inside the task folder (`tasks/<board>/<NNNN>-<slug>/review.md`; formerly the top-level `ai-agents/reviews/<task-id>.md`, absorbed 2026-07-21 by [[decisions/adr-029-a-task-is-a-folder-keyed-by-a-permanent-global-id]]) — is a **two-party ledger** written by reviewer **and** coder: findings, dispositions, and **accepted residuals**. It carries decision state across review rounds so settled tradeoffs are **not re-litigated**. It is the memory that stops the review loop from cycling. *(Two sprint-keyed ledgers had no task folder and live at `ai-agents/sprints/reviews/`.)*

#### When the ledger closes — the bar (ADR-034, 2026-07-31)

**The ledger closes once the SWEPT WORK PRODUCT is clean.** A defect in the **work product** — the artifact the task exists to change — **still blocks and still drives another round**. A residual defect in the task's **own record** (`brief.md`, `worklog.md`, the ledger's own bookkeeping) is **recorded as an accepted residual** with a *Re-raise only if*, instead of driving another round. See [[decisions/adr-034-a-review-ledger-closes-on-the-work-product-not-the-task-s-own-record]].

> ⚠️ **The split is drawn at the SITE, not the file.** One file can be **both** the task's own brief **and** one of the swept files — a swept site inside the task's own brief is **work product**. A file-level reading closes over real defects. **The classification belongs to the reviewer**, who owns the findings section.

**The accepted cost, stated because a benefit-only reading misrepresents the ruling:** a closing task's own worklog **may carry known low-severity defects**, and **genuine finds are forgone** — those rounds do not run, so their equivalents are **not found at all, not merely deferred**. Task `0159` is the evidence and the precedent: four of its Codex-raised findings (R8, R10, R11, R12) sat in exactly that surface, and it **closed with two own-record residuals standing**. **"Closed-out" therefore means clean to a *work-product* standard, not a *record-perfect* one** — reading a closed ledger as "everything about this task is clean" is wrong.

⚠️ **The bar binds three roles' skills** — `fkit-stateful-review` (reviewer), `fkit-process-stateful-review` (coder) and `fkit-task-ship-loop` (the loop's termination) — but **ADR-034 edited none of them**. Until pointer tasks land, the ADR is the **only** durable home for the rule and each role must reach it there.

#### The ledger's `Task:` header — a folder ID, not a path (owner-ruled 2026-08-01)

The ledger's schema block opens with a `Task:` line that has always carried a **path**, written as `ai-agents/tasks/backlog/<NNNN>-<slug>/brief.md`. **The moment `/fkit-task-done` moves the folder to `done/`, that path points at nothing** — and the movers deliberately never repair it, because **a review ledger's claims are frozen by design.**

**Measured 2026-08-01** ([[tasks/decide-the-durable-citation-form-for-mutable-coordinates]], `0160` §4): **40** ledgers carry a dead `Task:` header; **42** carry at least one dead `ai-agents/tasks/…` path somewhere in the file; **55** distinct dead paths exist corpus-wide. **The header is not the whole corpus** — 14 ledgers carry a dead path *outside* their header, and the header schema change does not touch those.

> **Owner-ruled 2026-08-01 — option (a):** the schema line carries the **task folder ID** going forward — `Task: 0159` — optionally with a live relative link **beside** the ID, **never in place of it**. The ID is what survives; the link is a convenience that may rot without taking the identity with it. Plus a **one-time normalization of the 40 existing dead headers**.

**Why it costs the writer nothing:** the ID is already sitting in the folder name the file is in. **Why it is not simply "repair the path":** repairing a ledger means editing a **frozen document**, which is the thing the ledger rule exists to forbid; the normalization is justified as a **pointer** fix, not a rewrite of claims — every dead header recovers its ID with no lookup ambiguity, and none of them ever said anything its own folder did not already say.

⚠️ **A parity warning for whoever implements it.** The two stateful-review skills' schema blocks are **not** byte-identical: they differ by exactly two role-relative point-of-view annotations, which are **deliberate**. The instruction is *"change the `Task:` line identically in both"*, **never** *"make the blocks byte-identical"* — the latter would flatten both annotations. The `Task:` line itself **is** byte-identical in both today.

**Not yet built.** The schema change, the 40-header normalization and the dead-path guard are named follow-ups; **no skill has been edited.**

### Review notes are inputs, not instructions
A project-wide rule: review comments are **inputs to evaluate**, not instructions to apply blindly. Reviewers miss context and reason from outdated assumptions. The coder verifies each claim against the actual codebase — fixing the *real* problem rather than the literal wording, addressing the valid part of a partially-correct note, and **saying so with concrete evidence** when a note is simply wrong. Speculative fixes added only to satisfy a comment are not acceptable.

The coder's `/fkit-process-stateful-review` encodes this: verify each finding, classify **defect vs frontier-move**, and gate fixes on the owner.

## Gotchas / Known Issues
- **Historical rule, superseded by ADR-054.** **Codex is a required dependency, not a nice-to-have.** It is what makes the second opinion genuinely model-diverse — the adversarial reviewer's entire reason to exist.
  - ⛔ *Dated correction 2026-10-10 (sync `3915417`→`79a7dbf`); the bullet above is left byte-identical.* **Codex is now optional but
    recommended** ([[decisions/adr-054-codex-is-optional-but-recommended-the-claude-only-second-opinion-is-a-flagged-mode]], amending ADR-009 Decision 2, owner ruling 2026-10-02). Without it there is no model-diverse
    second opinion: `fkit-review` runs its own pass only, puts `[NOT model-diverse — INCOMPLETE]` above its findings and
    forces the verdict to `🟡 Partial review — Codex unavailable`; `fkit-adversarial-review`, if run, does a Claude pass
    itself labelled `[claude-fallback — NOT model-diverse]`. **The aim is unchanged and the flag is not softened** — a
    document or output that softens or drops it is a defect. What still holds from the bullet: model diversity is the
    adversarial reviewer's reason to exist.
- **`AGENTS.md` is read natively by Codex during the adversarial pass.** While it was stale, *every adversarial review was being run by a model that had been told the wrong thing about the project.* That made it the highest-leverage doc in the repo to fix and it is a standing reason to keep it accurate.
- The adversarial reviewer was formerly eager-spawned at session start under Omnigent's `fkit-team`, which cluttered the agents panel; that root agent is deleted — see [[tasks/remove-adversarial-reviewer-eager-spawn]].

> ⭐ **Dated addition 2026-10-10 (sync `3915417`→`79a7dbf`) — the adversarial reviewer can now attack a PLAN, not only a diff.**
> [[decisions/adr-056-opt-in-plan-review-per-sprint-loop-run-off-by-default]]: in a `/fkit-sprint-ship-loop` run started with `--plan-review` (default off), after the producer and/or
> architect approve a plan, `@fkit-adversarial-reviewer` attacks the **agreed** plan on Codex — findings only, banner
> relayed first, **the plan not changed afterwards**; each finding reaches the owner verbatim with a one-line coder
> check, and **the owner still approves last**. Its prompt's *"What you receive"* now reads *"a diff / scope … or a
> plan"*. A Codex plan pass in fallback mode is flagged loudly in the run's roll-up. ⛔ No document may call plan
> review a "verification".

## Related
- [[tasks/sprint-2-remove-omnigent]]
- [[systems/fkit]]
- [[systems/role-locked-sessions]]
- [[decisions/adr-009-claude-code-native-is-the-only-runtime]]
- [[decisions/adr-008-claude-code-native-port-alongside-omnigent]]
- [[tasks/make-codex-a-checked-prerequisite]]
- [[tasks/remove-adversarial-reviewer-eager-spawn]]
- [[decisions/adr-010-role-locked-sessions-and-skill-lockdown]]
- [[decisions/adr-012-skill-lockdown-is-session-scoped-frontmatter-dropped]]
- [[tasks/rewrite-docs-post-omnigent]]
- [[tasks/verify-onboarding-flow-end-to-end]]
- [[decisions/adr-016-claude-md-and-agents-md-are-the-shared-instructions-layer]]
- [[tasks/give-codex-the-universal-hard-rules]]
- [[tasks/wiki-sync-post-omnigent]]
- [[decisions/adr-018-pretooluse-skill-ownership-hook-replaces-consult-skills-exception-list]]
- [[decisions/adr-019-autonomous-coder-ship-loop-default-autonomy-owner-gates]]
- [[decisions/adr-022-tools-unrestricted-except-adversarial-reviewer]]
- [[tasks/relax-tool-allowlists-except-adversarial-reviewer]]
- [[tasks/design-task-ship-loop-skill]]
- [[decisions/adr-028-fkit-gains-an-eighth-role-a-sandboxed-e2e-tester]] — the eighth role decided 2026-07-19; **decided, not built**
- [[tasks/design-task-folder-structure-and-id-scheme]] — the adversarial pass on task 74 produced **18 findings** and forced revision 2's three substantive changes
- [[tasks/wiki-sync-task-folder-migration]] — task 78, the post-migration vault re-description
- [[tasks/route-coder-ship-loop-close-to-producer]] — Rewrite `fkit-task-ship-loop` step 9 — self-close → route the close to the producer
- [[decisions/adr-034-a-review-ledger-closes-on-the-work-product-not-the-task-s-own-record]] — **the ledger's close condition**: clean on the swept work product; own-record residuals recorded, not re-reviewed. Split at the **site**, not the file
- [[decisions/adr-029-a-task-is-a-folder-keyed-by-a-permanent-global-id]] — the folder model that absorbed `review.md` into the task folder
- [[tasks/add-verbatim-to-fkit-coder-declared-approval-marker]] — `0150`, raised independently by both reviewers (Codex FULL) in `0119`'s ledger
- [[tasks/decide-the-durable-citation-form-for-mutable-coordinates]] — `0160`, which changes the ledger's `Task:` header to a folder-ID anchor
- [[decisions/adr-042-a-codex-review-is-reasoning-only-and-reports-must-say-so]] — **what the second opinion guarantees, bounded**: D1's three-state coverage vocabulary (in force); D2's `workspace-write` ruling (decided 2026-08-11, **not built** — `0273` open)
- [[tasks/implement-adr-041s-dashboard-half]] — `0265`, whose ledger is ADR-042's one *accurate* coverage claim, and where the read-only pass originated three verified findings
- [[tasks/implement-adr-040s-identity-grammar-in-dashboard-sh]] — `0264`, whose ledger contradicted itself on coverage in one file
- [[tasks/verify-the-codex-half-of-the-comment-stripping-canary]] — ⚠️ *Added 2026-08-22:* task `0177` — what the **codex harness itself** does with the shared instructions layer: `codex-cli 0.145.0` passes the fkit markers and wrapper comment through to the model **verbatim**, so codex pays the full 404 B where Claude pays none
- [[tasks/replace-the-review-coverage-binary-with-adr-042s-three-state-vocabulary]] — *added 2026-08-29:* `0272`, which replaced the two-state degradation binary with **both reviewers measured** / **reasoning-only second opinion** / **Codex unavailable**, written in per-run form so a later sandbox change needs no re-edit
- [[tasks/refuse-the-destructive-claude-refresh-through-a-symlink-and-correct-the-only-destructive-claim]] — *added 2026-08-29:* `0327`, where **Codex explicitly CLEARED the area a high-severity defect lived in, and the clearance was disproven by measurement** — ⭐ *"an automated reviewer's 'no finding' is an input, not an authority."*
- [[decisions/adr-045-an-in-flight-review-finding-terminates-in-the-ledger-not-a-new-task]] — ⭐ *Added 2026-09-05 (`0358`, sweep C):* where an in-flight reviewer finding terminates. ⛔ **Decided, NOT built** — nothing changes behaviour until its follow-ups ship
- *Added 2026-09-10 (sync `cf289c2`→`b4a1a52`):* [[tasks/adr-the-narrow-in-flight-review-fix-lane]] — task `0352`, which produced ADR-045
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`):* [[decisions/adr-054-codex-is-optional-but-recommended-the-claude-only-second-opinion-is-a-flagged-mode]] — Codex optional but recommended; the flagged Claude-only fallback is a supported mode
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`):* [[decisions/adr-056-opt-in-plan-review-per-sprint-loop-run-off-by-default]] — the Codex plan pass in opt-in plan review
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`):* [[tasks/make-every-document-say-codex-is-optional-but-recommended]] · [[tasks/build-the-opt-in-plan-review-step-off-by-default]] — the Sprint 10 tasks behind them
- *Added 2026-10-23 (sync `96c7263`→`5ccf2c2`):* [[tasks/give-the-codex-adversarial-prompt-a-task-keyed-path]] — `0385`, per-run prompt paths · [[tasks/the-test-scope-reset-tasks-0526-0530]] — `0528`, missing test = suggestion · [[decisions/adr-057-fkits-tests-cover-shipped-script-behaviour-only]]
- *Added 2026-10-24 (task `0380`, closed-task backlog ingest):* [[tasks/amend-the-review-ledger-location-column-to-heading-plus-fragment]] — `0369`: the stateful-review ledger's `file:line` column became `Location` — heading + fragment for a coordination document, `path:NNN` still for source
