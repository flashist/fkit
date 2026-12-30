# fkit

**Layer**: shared
**Key files**: `ai-agents/knowledge-base/PROJECT.md`, `codex/fkit.mjs`, `codex/server.mjs`, `ai-agents/knowledge-base/architecture.md`, `ai-agents/sprints/backlog.md`, `bin/fkit`, `codex/README.md`, `claude/agents/fkit-*.md`, `claude/skills/fkit-*/SKILL.md`, `claude/fkit-claude.sh`, `claude/fkit-claude-init.sh`, `install.sh`, `bin/release.mjs`

## Summary

**Public launcher at `118d3c0`.** From a checkout use `./bin/fkit lead`. On a current install use `fkit lead --runtime codex` to select Codex for this session. Node runs the dispatcher and role server. Codex is the default. The public Claude adapter shares the server. Each runtime requires its own CLI. The standalone Claude script has its own picker and hooks. The older single-runtime and serverless descriptions below record the earlier design.

**Codex launch, 2026-12-29.** Bare interactive `fkit` opens Lead directly in an initialized project. Fresh projects go through intake and successful Producer initialization first. Explicit roles bypass intake. The menu history below describes Claude.

fkit is a **team of seven role-scoped AI agents for software development** — producer, coder, reviewer, adversarial reviewer, architect, wiki librarian, and an **orchestrating lead** — that a developer installs once and then runs inside their own project. The original survey described it this way (historical) — “It is **not an application**: no build step, no server, no database, no runtime state outside files, and no test suite.”

> ⚠️ **LINT 2026-08-13 — the trailing clause is FALSE and the sentence is left byte-identical.** ***"no test suite" has not been true since Sprint 2.*** Measured on disk this run: **20 `test/*.test.js` files plus `test/prove-red.sh`**, run by `npm test` — and since 2026-08-12 **run automatically by `.github/workflows/test.yml`** on every push to `main` and every pull request ([[tasks/gate-releases-so-an-untested-tree-cannot-ship]]). ✅ **The rest of the sentence is correct and unaffected** — no build step, no server, no database, no runtime state outside files. *(This claim predates the 2026-08-13 sync; it was not introduced by it.)*

> **"Team room" is retired project-wide** (owner ruling 2026-07-25) — the role's name is **`lead`**, and it moved from option 7 to option 1 in the Claude picker. See [[tasks/reorder-launcher-menu-lead-first-and-rename-label]] and [[tasks/retire-team-room-in-docs-and-agent-definitions]].

> ⚠️ **An eighth role is decided but not built.** [[decisions/adr-028-fkit-gains-an-eighth-role-a-sandboxed-e2e-tester]] (2026-07-19) authorizes a **tester** seat and **explicitly reverses** the owner's own *"seven roles, not breadth"* constraint. **Re-verified 2026-07-22: `claude/agents/` holds seven files** — no tester agent, skill, lockdown entry or launcher wiring exists, and the ADR sequences all of it behind an unfinished CI gate. **Seven is the tree; eight is the plan.** The canonical docs are now **corrected and consistent with this**: `architecture.md` frames "seven built, an eighth authorized-not-built" and cites ADRs to 030 ([[tasks/refresh-architecture-docs-for-adrs-026-030-and-the-eighth-role]], task 82); `PROJECT.md:8,:72` were amended and the "not breadth" clause reversed ([[tasks/amend-project-brief-for-the-eighth-role]], task 83); and the launcher's role-count literal was **removed entirely** (task 81 Part D) so no count can go stale. Wiring the eighth role remains an owner/producer follow-up, not the wiki's.

The product thesis: AI coding assistants collapse product decisions, implementation, and review into one undifferentiated chat loop with **no separation of authority** — the same agent proposes a design, writes the code, and approves it. fkit's answer is a small team with **distinct authority**, coordinating over **files in git** rather than shared runtime state. This repository *is* the framework, and it dogfoods itself.

> **Historical runtime decision · Claude Code native + Codex** ([[decisions/adr-009-claude-code-native-is-the-only-runtime]]). fkit formerly shipped on Omnigent; that runtime was **deleted in Sprint 2** — see [History](#history--fkit-formerly-ran-on-omnigent).

**2026-12-12 update.** The public `bin/fkit` launcher runs Codex role sessions as documented in `ai-agents/knowledge-base/PROJECT.md`, `ai-agents/knowledge-base/architecture.md` and `codex/README.md`. The system material below describes the earlier Claude topology and its shared file contracts. Canonical role and procedure sources still live under `claude/`.

The Codex launcher generates role-scoped procedures. Its dispatcher starts fresh consult workers and checks role ownership. Interactive coder sessions use the instructional owner gate, with the single-task loop integration recorded in [[tasks/turn-plan-review-on-by-default-in-fkit-task-ship-loop]]. See [[systems/role-locked-sessions]] for access boundaries.

> **2026-12-25 · Codex ship loops · [[decisions/adr-064-codex-ship-loops-continue-within-authorized-scope-after-planning]]** — An interactive Codex Lead driving the sprint loop with Codex Coder or a direct interactive Codex Coder driving the task loop may proceed under live authority for the exact work. Present the complete reviewed or explicitly opted-out plan, resolve outstanding decisions and honor manual confirmation. Verify the exact plan and authority records before status changes. Recheck task, row and dependencies on resume. Parallel moves can still race with these checks. Standalone planning, ordinary delegation and Claude retain explicit gates. Resolve `0562` before extending this to delegated single-task work.

> **2026-12-28 · [[decisions/adr-065-shared-or-unverified-review-models-warn-without-blocking]]** — For future updated Codex and Claude sessions, two usable reviews with shared models or unverified diversity require a prominent partial verdict. Authorized work may continue, including delegated Producer closure. Missing or unusable passes and independent stops still block closure.

## Architecture

### The seven roles *(built; an eighth is authorized — see the note above)*
Each role is one file — `claude/agents/fkit-<role>.md`: YAML frontmatter (`name`, `description`, `tools`, `color`, `initialPrompt`) plus a system prompt. There is no shared base class; each prompt restates its own boundaries.

| Agent | Authority |
|---|---|
| `fkit-producer` | Product & sprint planning, task briefs. **No source writes.** **The only role that moves task files** — sole owner of `/fkit-task-done` and `/fkit-task-cancelled` since [[decisions/adr-033-task-movers-are-producer-only-reversing-adr-025]]. |
| `fkit-coder` | **Sole source-write authority.** Plan-gated (`EnterPlanMode` / `ExitPlanMode`). |
| `fkit-architect` | Design specs, ADRs, surveys. **Never implements; never writes the wiki.** |
| `fkit-reviewer` | Review ledgers in task folders or `ai-agents/sprints/reviews/`, scratch prompts and explicit interactive HTML exports. No source edits. |
| `fkit-adversarial-reviewer` | Fresh read-only second opinion. Record actual model evidence and behavioral checks for each pass. A separate usable Claude fallback counts with its disclosure. |
| `fkit-wiki` | **Exclusive write gateway** for `ai-agents/wiki-vault/`. A leaf. |
| `fkit-lead` | The **lead + orchestrating conductor** — **Codex default, Claude menu option 1**. **Routes** ("who do I need?") **and drives**: spawns and sequences typed peers, holds the owner channel, relays owner decisions live. Owns `sprint-ship-loop`. **Writes no source, never reviews** — each role's work runs in its own fresh spawned context, so separation of authority holds. ⚠️ *This reverses the old "routes; does no work" contract* — [[decisions/adr-031-fkit-lead-becomes-the-orchestrating-front-door]]. |

**The tool-allowlist posture was deliberately reversed on 2026-07-18** ([[decisions/adr-022-tools-unrestricted-except-adversarial-reviewer]], implemented by [[tasks/relax-tool-allowlists-except-adversarial-reviewer]]): the six Claude-side agents now carry **no `tools:` line at all** — they inherit every Claude Code tool (`WebSearch`, `LSP`, `AskUserQuestion`, …) — and role separation for them rests on **prompts + the skill hook**, accepted knowingly. **Exactly one structural tool wall remains, and it is deliberate: the adversarial reviewer's** (`Read, Grep, Glob, Bash, Skill` — no Write/Edit/Agent), which keeps *"the second opinion never touched the code it judges"* a structural fact at any spawn depth. *(The doc refresh, Sprint 2 task 58, is now **Done** — [[tasks/refresh-architecture-docs-for-tool-relaxation]]; verified 2026-07-19, the "strongest boundary in the system" language is gone from `architecture.md`, `PROJECT.md` and `CLAUDE.md`.)*

⚠️ **A tension worth naming, because the next ADR walks into it.** The one surviving tool wall exists because unrestricted tools were judged **unacceptable for one role** — yet [[decisions/adr-028-fkit-gains-an-eighth-role-a-sandboxed-e2e-tester]] authorizes a tester whose entire justification is a **deliberately unhardened, network- and write-enabled envelope**, and declines to bound it. ADR-028 records this tension against itself rather than resolving it.

### Skill inventory at `118d3c0`

Architecture §§1, 3 and 4.2 list **30** shared procedure directories. The new `fkit-html-info` exports one private offline report under `.fkit/` on explicit request in six interactive roles. It grants no project or vault edits. The adversarial reviewer is excluded. Codex Lead also receives language selection and delegation shortcuts for Producer status and Wiki sync.

Sprint 19 separates three needs. Give the owner a usable first action, offer a same-session retry after a failed Codex confirmation under ADR-066, and export a clear report only on request. The status prose investigation found insufficient evidence to propose a wider change.

### Skill inventory at `df30d27`

At that revision the Claude procedure inventory totaled **29**. Architecture §§1, 3 and 4.2 agree, resolving the earlier 26/28 discrepancy recorded below. The coder row now includes `reduce-comments` alongside planning, both review-processing procedures and the single-task loop. The producer row includes both sprint movers. The dated counts and older table below document earlier inventories.

### The 25 skills

> ⚠️ **SYNC 2026-09-16 (`b4a1a52`→`c59f4d7`) — THE COUNT IS NOW 28. Every figure below is left byte-identical.**
> ⭐ **Measured on disk this run: `ls -d claude/skills/fkit-*/` = 28** (25 → 26 → **28**). The two new
> ones are the **sprint movers** — `fkit-sprint-done` and `fkit-sprint-cancelled` — built by `0341` on
> owner ruling SD-3 of 2026-08-25, verbatim *"Mover skills, producer-only (Recommended)"*. See
> [[tasks/build-the-producer-only-sprint-movers]].
> ⛔ **They are PRODUCER-ONLY and were so from their first line** — `claude/skills-for-role.sh`'s own
> header records that they *"were never granted to anyone else"*. ⭐ **The `MOVERS` invariant in
> `test/skill-ownership-hook.test.js` — *"appears on EXACTLY ONE role"* — grew from two movers to
> four.** See [[tasks/record-the-sprint-lifecycle-adr-047]] and
> [[decisions/adr-047-a-sprint-has-an-explicit-status-and-current-means-every-in-progress-sprint]].

> ⛔⛔ **SYNC 2026-09-16, THIRD PASS (`b4a1a52`→`a351cb6`) — `architecture.md` CONTRADICTS ITSELF ON THIS COUNT, IN THREE PLACES, AND ONLY ONE IS RIGHT.** The block above is left byte-identical; this **adds** a finding it did not have.
>
> ⭐ **The previous pass verified §4.2's count and stopped there. This pass read §1–§7 — the exact surface that pass deferred — and found the other two sites.** Measured first-hand on disk 2026-09-16:
>
> | Site in `ai-agents/knowledge-base/architecture.md` | What it says | Verdict |
> |---|---|---|
> | **§1 *"What fkit is"*** — *"skill playbooks — markdown procedures (`claude/skills/fkit-*/SKILL.md`, **26 dirs**)"* | **26** | ⛔ **STALE AND FALSE** |
> | **§3 *"Repository structure"*** — the tree comment *"**26** `/fkit-*` skills — the role procedures"* | **26** | ⛔ **STALE AND FALSE** |
> | **§4.2** — the section heading *"The **28** skills — where the procedures live"* | **28** | ✅ **CORRECT** |
>
> ✅ **Ground truth, re-measured this run: `ls -d claude/skills/fkit-*/ | wc -l` = 28.**
>
> ⛔ **Neither stale site carries a measurement date**, so the dated-claim convention (`0301`, *a claim correct as of its date does not become a defect by ageing*) does **not** excuse them — they are undated assertions of a wrong number, which is the defect class Sprint 9 existed to sweep.
>
> ⚠️ **And it was out of every Sprint 9 row's scope, which is why it survived a board that made `architecture.md` its subject.** `0392` was scoped to **§9.1 and §9.5**; `0393` to **citations, not counts**; `0251`'s inventory row covered **§9.1's test-suite list**, not §1 or §3. ⛔ **Nobody has swept §1–§7's counts, and no open row covers them.**
>
> ⛔ **Reported, not repaired — the vault does not write `ai-agents/knowledge-base/`** ([[decisions/adr-005-vendor-wiki-query-skill-reads-decentralized]]). ⚠️ **This needs a task and does not have one.**
>
> ✅ **Sync 2026-09-30 (`a351cb6`→`3915417`) — it has one now; the line above is left byte-identical.** On an owner ruling of 2026-09-16 the producer filed **`0400`** (*sweep the stale count claims in `architecture.md` §1–§7*) and **`0403`** (*guard `architecture.md`'s skill count against the skills on disk*), both `🔲 Backlog`. ⛔ **Neither has run, so the two stale **26** figures are still on disk.**

Skills (`claude/skills/fkit-*/SKILL.md`) are the durable, role-owned **procedures**; the agent prompts are the role's *character*. Every role-specific skill opens with a `⛔ Owner:` banner naming the one role allowed to run it. Only `fkit-query` carries no banner — it is universal by design. *(Count re-verified against the tree 2026-07-26: **25** skill dirs.)*

> ⚠️ **SYNC 2026-08-29 — two further claims in the paragraph above are FALSE, and both are left byte-identical.** Corrected in `ai-agents/knowledge-base/architecture.md` by task `0188` (findings **R4** and **D2**), 2026-08-27, and carried here.
> - ⛔ ***"naming the one role allowed to run it"* — false for two skills.** `open-questions-interview` and `dumb-down` name **the six Claude-side roles**, not one; the architecture doc now reads *"the role (or roles) allowed to execute it"*. The table below already carries that `everyone`/six-role row correctly.
> - ⛔ ***"Only `fkit-query` carries no banner"* — false: `fkit-team` carries none either.** Re-measured under `0188`: **24 of 26** skills carry a `⛔ Owner:` banner; the two without are the **two universal skills**, `fkit-query` and `fkit-team`. ⭐ The defect survived a `grep -q "⛔ Owner:"` audit **because `fkit-team`'s prose *describes* the banner, and prose about a marker satisfied the grep for the marker** — caught by opening the file, not by refining the pattern.
>
> ⚠️ **LINT 2026-08-13 — the heading and the count above are STALE by one; both left byte-identical.** **Measured on disk this run: 26 skill dirs.** The addition is **`fkit-heal`**, the producer-owned structure-conformance check and its consent-gated repair, landed by [[tasks/build-the-producer-owned-structure-check-skill]] (`0245`) and [[tasks/build-the-consent-gated-repair-path-inside-the-check-skill]] (`0246`), and **declared to the producer in `skills_for_role()`** — verified. **It is missing from the ownership table below**; read the table as 25 of 26 until a future pass adds the row. ⚠️ *A hard-coded census in a heading goes stale on the next skill and nothing checks it — the same class this page records elsewhere about the agent-count literal, which was removed for exactly that reason.*

| Owner | Skills |
|---|---|
| lead | `sprint-ship-loop` — the sprint-scope conductor loop ([[decisions/adr-032-fkit-sprint-ship-loop-autonomy-and-consent-model]], [[tasks/build-fkit-sprint-ship-loop-skill]], wired by [[tasks/wire-lead-sprint-ship-loop-skill-ownership-and-mirrors]]) |
| producer | `initiate-project`, `task-brief` *(renamed from `task-plan`, [[tasks/rename-task-plan-skill-to-task-brief]])*, `task-done`, `task-cancelled` *(**producer-only again** since ADR-033)*, `status`, **`heal`** *(added 2026-08-07 — the structure-conformance check + consent-gated repair; ⚠️ **any repair under `ai-agents/wiki-vault/` is routed to `fkit-wiki`, never performed by the producer**, per [[decisions/adr-005-vendor-wiki-query-skill-reads-decentralized]])* |
| coder | `plan-task`, `process-review`, `process-stateful-review`, `task-ship-loop` *([[tasks/implement-task-ship-loop-skill]])* |
| architect | `survey-project`, `inspect`, `design-spec`, `evaluate-approach`, `record-decision` |
| reviewer | `review`, `stateful-review` |
| adversarial reviewer | `adversarial-review` |
| wiki | `wiki-ingest`, `wiki-lint`, `wiki-sync` |
| everyone | `team` (roster/signpost), `query` (read-only wiki reads) |
| the six Claude-side roles *(all but the adversarial reviewer)* | `open-questions-interview` — interview the owner on what this session left unanswered ([[tasks/add-open-questions-interview-skill-for-six-roles]]) · `dumb-down` — re-explain the last answer in plain language ([[tasks/add-dumb-down-skill-for-six-roles]]) |

**The adversarial reviewer is excluded from both new skills for a structural reason, not a preference:** it reviews on Codex under a restricted allowlist (ADR-022) and has **no owner channel**. This is the task-39 finding applied — *"all agents" excluding the second model is the structural reality.*

**Role→skill ownership is declared in exactly one place: `skills_for_role()`** — extracted into `claude/skills-for-role.sh` and read by both the launcher and the `PreToolUse` skill-ownership hook that now enforces it at any spawn depth ([[decisions/adr-012-skill-lockdown-is-session-scoped-frontmatter-dropped]], [[decisions/adr-018-pretooluse-skill-ownership-hook-replaces-consult-skills-exception-list]]).

### Runtime topology — one process, one role, no orchestrator *daemon*
There is no fkit daemon, no root agent, no session broker, no message bus. **Claude Code owns the session lifecycle**; fkit is a launcher and a set of prompts. Two roles at once means two terminal tabs — deliberately not automated. Role routing is an `if/else`: **no LLM sits in the path that decides which role you get.**

> **The `fkit-lead` conductor is not a counter-example.** Since [[decisions/adr-031-fkit-lead-becomes-the-orchestrating-front-door]] lead can *drive* the team — but it is an ordinary **in-session agent** spawning typed peers via the Agent tool. A role that orchestrates introduces **no daemon, broker or bus**. Its flagship application is the lead-owned `fkit-sprint-ship-loop`, which ships a sprint by spawning bounded workers and relaying every owner decision live through the lead session ([[decisions/adr-032-fkit-sprint-ship-loop-autonomy-and-consent-model]]).

**The hook layer is now four scripts** (`claude/*.sh`, wired by `build_settings()` and verified against the tree 2026-07-26): `skill-ownership-hook.sh` (`PreToolUse`, ADR-018 — the role lock), `turn-completion-hook.sh` (`Stop`, ADR-030 — the turn-completion contract), `askuserquestion-marker-hook.sh` (`PreToolUse` — the turn-scoped marker feeding the Stop hook's check A), and `shiploop-marker-hook.sh` (`UserPromptExpansion` — the authoritative ship-loop skip signal, [[tasks/transcript-independent-ship-loop-skip-signal]]).

Sessions are **role-locked**, and cross-role work is a **consult**, never a role switch — see [[systems/role-locked-sessions]]. Install, the launcher, and self-update: [[systems/install-and-self-update]]. The Codex second opinion: [[systems/review-and-model-diversity]].

### Backlog at `df30d27`

The standing Backlog board added two unranked rows. `0557` proposes automatic selection of a distinct OpenAI model for Codex adversarial review. `0562` proposes delegating single-task shipping from Codex Lead to Coder. Both await scheduling. The board also retains the six narrower cleanup tasks `0509` and `0511`–`0515`.

### Data model — everything is a file in git
There is no database. The **`ai-agents/` tree is the entire coordination state**: `knowledge-base/` (see [[systems/knowledge-base-structure]]), `sprints/`, `tasks/{backlog,done,cancelled}/`, and `wiki-vault/` (this wiki).

**A task is a FOLDER, keyed by a permanent global ID** *(since [[decisions/adr-029-a-task-is-a-folder-keyed-by-a-permanent-global-id]], migration shipped 2026-07-21 by [[tasks/migrate-tasks-to-folder-structure-and-update-tooling]])*. The old shape — a task was one file, `tasks/<board>/<slug>.md`, with its plan, worklog and review ledger scattered across three *separate top-level directories* keyed by a slug that could change — **is gone.** Now:

```
ai-agents/tasks/<board>/<NNNN>-<slug>/
├── brief.md      REQUIRED — the task itself
├── plan.md       optional  — the owner-approved plan (ADR-020)
├── worklog.md    optional  — worklog + owner-decision log
├── review.md     optional  — the two-party review ledger
└── assets/       optional
```

- **`<NNNN>` is a permanent four-digit global ID** — `0001`…`9999`, zero-padded, allocated `1 + max` across all three boards, **never reused, never renumbered.** It fixes the old collision where Sprint 1 and Sprint 2 each had a "task 46": sprint-scoped priority was never a unique identifier. The ID also carries in an **`## ID` brief field**; the folder name is authoritative and `dashboard.sh` lints the two with an **`id-mismatch`** drift kind.
- **There is NO registry file.** The owner ruled against a stored index ([[decisions/adr-029-a-task-is-a-folder-keyed-by-a-permanent-global-id]] Decision 8) — a third carrier that can drift. Authority is the folder name plus `## ID`; allocation is `1 + max` from the tree (one `ls`), lookup is one `grep`.
- **`review.md` is a two-party ledger**, written by reviewer *and* coder — the loop-prevention memory carrying decision state and **accepted residuals** across review rounds so settled tradeoffs are not re-litigated. It **lives inside the task folder now**; the old `reviews/<slug>.md` top-level directory no longer exists.
- **`plan.md` and `worklog.md`** are the coder ship-loop's artifacts ([[decisions/adr-020-per-task-plan-and-worklog-artifacts]] — whose §6 folder end-state ADR-029 executes): git-tracked, **not** wiki-ingested. `plan.md` is the loop's autonomy boundary; `worklog.md` is the worklog + owner-decision log → the ready-for-done report. *(The loop is built and live — [[decisions/adr-019-autonomous-coder-ship-loop-default-autonomy-owner-gates]], [[tasks/implement-task-ship-loop-skill]].)*
- **The movers now `git mv` the whole folder**, so a close carries the brief *and* its plan, worklog and ledger as one unit — the old shape moved the brief and orphaned the other three. **Only the producer may run them** (ADR-033 — see Gotchas).
- **`## Owner` is a mandatory brief field**, alongside `## ID` and `## Status` — exactly one fkit role, from a closed vocabulary of the **seven live roles** (`conventions/task-owner-vocabulary.md`; the not-yet-built eighth is explicitly **not** a valid owner). Positioned immediately after `## Status`, populated at creation by `fkit-task-brief`, and rendered by `dashboard.sh` as its own board column between Filename and Next step. Added by [[tasks/add-owner-field-to-brief-schema-and-task-brief-skill]], backfilled across 108 briefs by [[tasks/backfill-owner-field-into-existing-briefs]], rendered by [[tasks/render-owner-column-in-fkit-status]].
- **A brief's dependency has one canonical form**, `- **Depends on:** …` in `## Notes`, with nothing between the `**` and the label (`conventions/dependency-declaration-form.md`). Decoration there made the declaration invisible to `dashboard.sh`, which then rendered a false **`ready`** — hand-corrected for seven consecutive status runs. The parser now emits a LOUD `⟨derive: UNPARSEABLE — see brief⟩` instead of fabricating readiness ([[tasks/teach-dashboard-to-resolve-notes-dependencies]]).
- **The three absorbed top-level dirs — `ai-agents/reviews/`, `plans/`, `worklogs/` — are gone.** Two review ledgers were sprint-keyed, not task-keyed, and had no task folder to fold into; they moved to `ai-agents/sprints/reviews/`.
- **Consuming projects are not migrated** ([[decisions/adr-029-a-task-is-a-folder-keyed-by-a-permanent-global-id]], deferred) — [[decisions/adr-015-additive-launch-convergence-no-migration-mechanism]] converges additively and cannot rewrite an existing project's old-layout tasks. That reconciliation is its own future task and ADR.

> ⭐ **SYNC 2026-09-30 (`a351cb6`→`3915417`) — this markdown store is DECIDED TO BE REPLACED, and nothing is built yet.** [[decisions/adr-052-aiboard-merges-into-fkit-as-its-built-in-board-the-single-store-for-tasks-and-sprints]] (accepted 2026-09-30) merges aiboard into fkit as a **built-in board**: a separate Node module `board/`, one command **`fkit board`** and a web page, becoming the **single store** for every project's tasks and sprints — still plain markdown in git, but **status becomes which folder a task is in** (`backlog/`, `in-progress/`, `done/`, `cancelled/`), sprints become `sprints/<status>/sprint-N/sprint.md` folders, the sprint's task list is **shown, not stored**, every close carries a **close record** set by the board, and the line-3 banner grammar and markdown board tables retire. ⛔ **It only takes effect in a project once that project is CONVERTED** by a shipped converter (trial run first, owner reads it, owner commits) — **fkit itself stays on the structure described above until ADR-052's phase 6**, and every phase starts only on the owner's word. ⚠️ **Node becomes a hard requirement** at phase 5 (today one fail-open hook uses it). The only board code in the repo today is the **read-only reader** `bin/fkit-board.mjs` (`npm run board`) and `bin/board-narrow.mjs` — see [[tasks/make-the-read-only-aiboard-reader-the-board-the-owner-actually-reads]] — which retire at phase 8. Background: [[tasks/sprint-11-fkit-aiboard-convergence]] and [[decisions/adr-051-one-store-for-tasks-aiboard-is-the-gated-destination-the-reader-is-the-interim]].

Generated and gitignored per project: `.fkit/settings/<role>.json` (the hook wiring), `.fkit/state/` (turn- and session-scoped hook markers — `askuq-<session_id>`, `shiploop-<session_id>`), `.fkit/interview` + `.fkit/intake.md`, `.fkit/tmp/adversarial-prompt.md`, and the fkit-managed `.claude/agents/fkit-*.md` + `.claude/skills/fkit-*/` copies.

> ⚠️ **Dated update 2026-10-23 (sync `96c7263`→`5ccf2c2`; the line above is left byte-identical).** (1) `.fkit/tmp/adversarial-prompt.md` is no longer one fixed file — each review run writes its **own** prompt file under `.fkit/tmp/` (task `0385`) → [[tasks/give-the-codex-adversarial-prompt-a-task-keyed-path]]. (2) **`fkit board` exists now — but as the interim read-only reader, not ADR-052's built-in board:** [[decisions/adr-058-the-read-only-board-reader-ships-to-every-fkit-user-as-fkit-board-ahead-of-the-merge]] (task `0536`) ships `bin/fkit-board.mjs` to every user, view only, Node needed for that command only. (3) **ADR-052 phase 2 is built:** the Node `board/` module (model, store, sprints, CLI, server) passed its parity gate against Python aiboard on 2026-10-23 → [[tasks/port-aiboard-to-node-in-board-the-adr-052-phase-2-tasks-0417-0423]]. It is not shipped and not yet fkit's store; the markdown tree above is still the store. (4) fkit's own tests now follow [[decisions/adr-057-fkits-tests-cover-shipped-script-behaviour-only]]; the **shipped** prompts tell every project to follow **its own** test rules (task `0528`).

## Gotchas / Known Issues
- **Edit `claude/`, never `.claude/`.** `claude/fkit-claude-init.sh` does an `rm -f` + `cp` of the `fkit-*` agents and skills on **every single launch**. An edit made in `.claude/` is silently destroyed — no warning, no diff.
- **`prove-red.sh` now runs on every `npm test`** *(corrected 2026-07-19)* — ADR-026 Decision 4's gate shipped on 2026-07-18, though **the ADR itself, dated the next day, still says it hasn't**; see the LINT WARNING on [[systems/testing-and-verification]]. The mutation-testing-library question is **closed**: no library can mutate shell ([[decisions/adr-026-no-mutation-testing-library-prove-red-stays-hand-rolled]]). Still open: R2's **no-op-mutation** mode, which the gate does not catch.
- **Dual-home parity is now BUILT, and ADR-027's premise about it was overruled** *(updated 2026-08-02; this line previously read "six fkit-authored files are drifted … the reconciliation and parity test are **scoped, not built**", which is no longer true).* The reconciliation ([[tasks/reconcile-dual-homed-file-drift-live-vs-scaffold]], task `0132`) and the mechanical test ([[tasks/build-dual-home-parity-test]], task `0133`) both landed 2026-08-01/02. ⚠️ **But the drifted scaffold `conventions/*` files were never "stale copies":** the sweep found five of the six are deliberate, de-fkit-ified **audience-adapted rewrites**, and the owner ruled 2026-08-01 (**Option B**) that audience-adapted is a legitimate **third kind** — **byte-aligning live → scaffold is rejected as a product regression**, because it would ship fkit's own incident narrative and 4 verified-broken relative links into every new project. **ADR-027 still says otherwise on disk**; amending it is task `0186`, **open**. Also newly on the record: **`decisions/` and `reports/` are outside the dual-homed surface — no ADR is ever a drift event.** The authoritative exception list is `test/dual-home-parity-exceptions.mjs` ([[decisions/adr-027-dual-home-parity-is-a-dev-time-convention-plus-test]]).
- **Verification is partial, no longer absent.** *(Updated 2026-07-16.)* For most of fkit's life there was **zero** automated verification — the only check, `omnigent/validate-bundles.sh`, **died with the Omnigent removal**, and [[decisions/adr-003-ci-runs-validate-bundles]]'s CI never landed. **`claude/fkit-claude.sh` is now covered** by the launcher-contract suite (`npm test`) — the argv contract plus the hook-wiring shape; the **per-role skill matrix moved to `test/skill-ownership-hook.test.js`** when task 43 retired the session-scoped 7×21 `skillOverrides` matrix ([[decisions/adr-014-how-fkit-tests-itself]], [[decisions/adr-018-pretooluse-skill-ownership-hook-replaces-consult-skills-exception-list]], [[systems/testing-and-verification]]). **`install.sh` still has none, and there is still no `.github/`** — so the `curl | sh` entry point, the highest-blast-radius file in the repo, remains unverified. **The risk is reduced, not closed.**
  - ✅ **Dated correction 2026-08-13 (the `0282` resync; the sentence above is left byte-identical). Half of it is now false and half is still true, and the halves must not be collapsed.** ⚠️ **This reverses the owner's earlier `"No CI planned."` ruling:** `.github/workflows/test.yml` landed with [[tasks/gate-releases-so-an-untested-tree-cannot-ship]] (`0256`, 2026-08-12) and runs `npm test` on every push to `main` and every pull request, alongside a blocking `npm test` gate inside `bin/release.mjs`. ✅ **So "there is still no `.github/`" is FALSE.** ⛔ **"`install.sh` still has none" is STILL TRUE** — `install.sh` coverage and `shellcheck` were **explicitly out of `0256`'s scope**, as their own briefs. **The `curl | sh` entry point remains unverified; the risk is still reduced, not closed.** See [[systems/testing-and-verification]] §"CI and the release gate".
- **Single-vendor concentration is accepted, not a defect.** There is no fallback runtime. A finding of the form *"fkit only runs on one vendor's CLI"* is [[decisions/adr-009-claude-code-native-is-the-only-runtime]], not a bug.
- **`fkit --resume` is gone** *(fixed 2026-07-13; this page previously described the live bug).* The blanket unrecognized-arg passthrough silently resumed *any* session — a coder session included — under the **lead's** lockdown: *the user got their conversation back and their role taken away, with no warning.* Removed by [[tasks/remove-fkit-resume-passthrough]]; a stray arg with no named role is now a **usage error**, and the removal is **pinned by a test**.
- **No agent commits or pushes unprompted.** A **prompt rule in every agent definition — not a sandbox.** It is the one place fkit's boundaries depend entirely on instruction-following. **Reaffirmed, not amended, on 2026-07-18**: the owner considered an eighth agent (`fkit-git`) with an agent-invocable `commit-push` skill, briefly ruled for it, then reversed within the same session — an agent that pushes whatever is uncommitted, unattended, is the highest-risk surface for leaking secrets to a remote. **fkit will not gain a commit/push agent** ([[decisions/adr-023-fkit-git-agent-is-not-built]]). *(ADR-023's "the team stays seven" is **no longer current** — a different eighth role was authorized the next day by [[decisions/adr-028-fkit-gains-an-eighth-role-a-sandboxed-e2e-tester]]. **The commit/push ruling itself is untouched**; only the count claim moved.)*
- ⚠️ **fkit has two roles that READ code and zero that RUN it — every review is static.** The reviewer admits it in its own output vocabulary: `fkit-review/SKILL.md:113` emits **`(validation-gated)`** — *"I read this and it looks right, but somebody has to actually run it"* — and *"did you test it?"* is a pure **coder self-report** (`fkit-coder.md:112-113`). [[decisions/adr-028-fkit-gains-an-eighth-role-a-sandboxed-e2e-tester]] rules to close this with a **tester seat holding sandbox authority**, over the architect's and producer's recommendation. **Nothing is built**, so the hole is open today.
- ⚠️ **The task movers are PRODUCER-ONLY — reversed twice, currently back to one role** *(ADR-025 opened them 2026-07-18; [[decisions/adr-033-task-movers-are-producer-only-reversing-adr-025]] closed them again 2026-07-23)*. **Only `fkit-producer` may run `/fkit-task-done` and `/fkit-task-cancelled`.** Every other role — wiki, coder, reviewer, architect, lead — **routes its closes through the producer** and closes nothing itself. Verified against the tree 2026-07-26: `claude/skills-for-role.sh` grants both movers to `producer` and to no other role.
  > ⭐ **SYNC 2026-09-16 — THERE ARE NOW FOUR MOVERS, NOT TWO, AND SPRINT PLANS ARE GOVERNED THE SAME WAY.** The bullet above is left byte-identical and its rule is **unchanged and extended, not amended**. `/fkit-sprint-done` and `/fkit-sprint-cancelled` joined the pair in Sprint 8 ([[tasks/build-the-producer-only-sprint-movers]]), **producer-only from their first line**, hook-enforced by the same `skills_for_role()` mapping. ⛔ **A sprint plan now moves between `sprints/`, `sprints/done/` and `sprints/cancelled/` ONLY through them**, and a close with no owner present carries the same `(agent-closed — not owner-verified)` marker. ⭐ **Sprint 8 was the first board in this project's history closed by a mover instead of by hand** — [[tasks/sprint-8-give-sprints-the-lifecycle-tasks-already-have]]; Sprint 9 followed — [[tasks/sprint-9-settle-architecture-mds-truth-and-sweep-the-citation-rot]].
  > **This one is structural, unlike ADR-025's.** The [[decisions/adr-018-pretooluse-skill-ownership-hook-replaces-consult-skills-exception-list]] `PreToolUse` hook **denies** a mover call from any non-producer identity **at any spawn depth**. *"A role cannot close its own task under its own identity"* is now a fact of the runtime, not prose. Landed by [[tasks/route-coder-ship-loop-close-to-producer]] → [[tasks/route-sprint-ship-loop-close-to-producer]] → [[tasks/revert-task-movers-to-producer-only]], in that order (rerouting the loops before removing the grant, or they would be hook-denied).
  > ⚠️ **It restores separation of the closing *identity*, NOT prevention.** ADR-025 established that *"spawn a producer and ask it to mark done"* is *"the doer marks its own work done with an extra hop"* — a spawned producer has no owner channel and its `⛔ Owner:` banner is advisory. **That is still true.** A determined doer can still spawn a producer to close. Read the marker accordingly; **do not "harden" past the ADR** — that residual is accepted and named.
  > ⚠️ **The marker still does not reach the board.** `dashboard.sh` matches the marker *prefix*, so `✅ Done (agent-closed — not owner-verified)` collapses to a plain `done`, is filtered off the open board, and counts in the roll-up as an ordinary close. **`/fkit-status` cannot tell you which closes were agent-performed, and nothing counts them.** Unchanged by ADR-033, and **amplified** by the sprint loop, which can turn a whole board green in one run ([[decisions/adr-032-fkit-sprint-ship-loop-autonomy-and-consent-model]]). Accepted and recorded, **not a defect to file**.
  > ⚠️ **Both ship-loops now end at a producer hand-off, not a green board.** [[decisions/adr-019-autonomous-coder-ship-loop-default-autonomy-owner-gates]]'s §Decision 5 self-close is **amended away**; its plan gate is untouched. The coder's autonomy narrows and the orchestrator gains one producer-spawn per task — both stated as costs, not hidden.
  > ⚠️ **The wiki flags, it does not close.** [[tasks/investigate-making-wiki-task-completion-visible-to-the-board]] recommended the wiki self-close; the owner declined and made the rule universal instead. The wiki's completion signal is an explicit *"task N ready to close"* at the end of its report.
  > **A standing finding this reversal produced: a grep for one phrasing is not an inventory.** The `skills-for-role.sh` mirror checklist missed **four sites — three agent system prompts (`fkit-producer.md`, `fkit-coder.md`, `fkit-lead.md`) and the universal rules block (`claude/scaffold/universal-rules.md`)** — and the verification sweep had both a **path** gap and a **phrasing** gap, each shipping a real defect into the working tree. See [[tasks/revert-task-movers-to-producer-only]].
  > ✅ **Corrected 2026-08-02 — this line previously read *"missed **four system prompts** and the universal rules block"*, which counts FIVE sites and is wrong by one.** [[tasks/investigate-the-skill-ownership-fact-inventory-gap]] (task `0142`, report Part 7) recorded the discrepancy against the brief's and the sprint plan's *"three"* and **could not settle it**, because settling it looked like it needed the `0124` sweep its brief forbade, and `0124`'s folder has **no `worklog.md`**. It did not: `0124`'s **brief's own amendment history** is the primary record. **Three** is the count after the **first** scope amendment (2026-07-25); `fkit-lead.md` was added by the **third** the same day, found by task `0123`. An enumeration of every `claude/agents/fkit-*.md` path named anywhere in `0124`'s folder returns **exactly three** files. The error was most likely taking the brief's phrase *"a **fourth** system prompt"* — whose own count already included the rules block — and then adding the rules block again. ⚠️ **Residual:** if `0124`'s sweep found a site it never wrote into its brief, no record of it survives.
- **Two of the four known laundering paths are worth naming when reading any board:** the *confused optimist* (the coder genuinely believes it is done; **the normal failure, not an exotic one**) and an un-audited `cancelled/` — an agent that cannot finish a task can now make its own obligation disappear.
- ⚠️ **"Owner-verified" is a label, and after conversion it changes meaning** *(sync 2026-09-30)*. Today a producer close with the owner present yields plain `✅ Done`. Under [[decisions/adr-052-aiboard-merges-into-fkit-as-its-built-in-board-the-single-store-for-tasks-and-sprints]], in a **converted** project only a close the owner makes **himself in the board's web page** is owner-verified — a producer close with him present, or a command from his own terminal, is agent-closed (ruled against the architect's recommendation). Either way it is **a label, not proof**: no channel here tells a human from an agent (one OS uid), and **the git commit stays the one real human checkpoint** — [[decisions/adr-049-owner-verified-close-requires-a-verified-human-principal-no-channel-supplies-one]]. And no fkit hook can see a file write: the registered hooks match `Skill`, `AskUserQuestion`, `Agent|Task`, `Stop` and `UserPromptExpansion` only — so the four movers' writes were never guarded, only their invocation ([[decisions/adr-050-prose-is-not-a-transaction-how-the-four-movers-are-executed]]).
- ⚠️ **A compaction cuts each re-attached skill to ~20,000 characters** *(observed, not documented — `reports/2026-09-27-eval-keeping-ship-loop-conductors-from-bloating.md` §1.3)*. After a 2026-09-18 compaction, `fkit-sprint-ship-loop` (~39.8k chars) lost **~50%** — including **all its Hard rules** — and `fkit-task-ship-loop` (~23.4k) lost ~15%. The universal rules block and the agent's system prompt are not in the summarised conversation, so the **universal** hard rules survive (inferred, not tested); the **loop-specific** ones are at risk. ⛔ **Owner ruling 2026-09-28: he manages context by hand; no fkit change and no brief** — auto-compaction options, a progress file and a self-restarting session were all rejected (his own words: *"it looks like a workaround"*). Usage advice only: prefer `/clear` between tasks, give `/compact` focus instructions, and re-run the loop command after a manual compaction so the full skill text reloads.
- **No secrets in any artifact.** Nothing fkit produces may carry a credential — all of it goes to git.

> ⭐ **Dated resync 2026-10-10 (sync `3915417`→`79a7dbf`) — Sprint 10 changed five things on this page, without rewriting it** ([[tasks/sprint-10-the-0472-0482-batch]]):
> - **Codex is optional but recommended** ([[decisions/adr-054-codex-is-optional-but-recommended-the-claude-only-second-opinion-is-a-flagged-mode]], amending ADR-009 §2): without it the second opinion falls back to a
>   Claude-only pass, **loudly flagged NOT model-diverse**. *"One runtime: Claude Code native + Codex"* above stands;
>   Codex is no longer a required install.
> - **The lead never diagnoses** (task `0498`; a dated note on ADR-031): it answers *"is this expected?"* from spec,
>   brief, wiki or ADR with **1–2 fact lookups**; the first code-level *"why"* goes to a spawned coder (tripwire: a
>   second file read to explain a behaviour, or any log read to explain a failure). One owner override, labelled.
>   The lead row in the roles table predates this. → [[tasks/make-the-lead-hand-a-code-level-why-question-to-a-spawned-coder-instead-of-tracing-code-itself]]
> - **A spawned coder writes under one marker from either driver** ([[decisions/adr-055-a-spawned-coder-writes-under-one-declared-approval-marker-from-either-driver]]) — the sprint loop or the lead as conductor;
>   four fields; on the lead path the owner's approval quoted verbatim with date and channel. Commit/push never
>   covered (`0497`, open, asks whether they should be).
> - **Opt-in plan review** ([[decisions/adr-056-opt-in-plan-review-per-sprint-loop-run-off-by-default]]): `/fkit-sprint-ship-loop --plan-review`, default off. The task folder's reserved
>   names are now `brief.md`, `plan.md`, **`plan-review.md`**, `worklog.md`, `review.md`, `assets/`
>   (`ai-agents/tasks/README.md`).
> - **Placement questions name their knock-on** — a new convention (task `0495`): an option that puts a task in a
>   sprint or re-points a dependency says which open tasks would then wait, and on which sprint; and `dashboard.sh`
>   now emits `drift depends-on-later-sprint` → [[tasks/make-a-later-sprint-blocker-visible-0492-0495]]
> - ⚠️ **Proposed, NOT accepted:** [[decisions/adr-053-owner-involvement-capture-closed-format-launcher-only-hook-log]] (owner-involvement capture). Nothing is built; `0485` (B0, the owner's
>   acceptance) blocks `0486`–`0491`.

## History — fkit formerly ran on Omnigent
fkit originally shipped as [Omnigent](https://omnigent.ai) agent bundles under `omnigent/`. [[decisions/adr-008-claude-code-native-port-alongside-omnigent]] added the Claude Code native port **alongside** it (dual-runtime, hand-mirrored); [[decisions/adr-009-claude-code-native-is-the-only-runtime]] superseded that and made Claude Code native + Codex the **only** runtime. `omnigent/` was deleted in Sprint 2 ([[tasks/sprint-2-remove-omnigent]]).

This is recorded because it explains things that would otherwise look arbitrary: why four retired verbs (`omnigent`, `claude`, `reconnect`, `restart-team`) **fail loudly** rather than being silently dropped; why self-update notifies rather than auto-updates; and why ADR-008 is kept rather than deleted — it is the record of *why fkit left Omnigent*.

## Open questions
1. ~~**Does the `PreToolUse` hook payload expose the calling subagent's identity?**~~ **Answered: yes** — verified against the running Claude Code binary (`agent_type`/`agent_id`, at any spawn depth). The consult-path skill boundary is now **structurally enforced**, not advisory: [[decisions/adr-018-pretooluse-skill-ownership-hook-replaces-consult-skills-exception-list]], implemented by [[tasks/implement-pretooluse-skill-ownership-hook]]. See [[systems/role-locked-sessions]].
2. ~~**What is the intended verification story?**~~ **Answered** by [[decisions/adr-014-how-fkit-tests-itself]]: a black-box process contract at the repo root, zero devDeps, never shipped to consumers. **What remains open is narrower** — `install.sh` e2e and a CI workflow are deferred to Sprint 3, and *"does a red suite gate `Done`?"* is still an owner call.
3. ~~**Is `fkit --resume` worth keeping at all?**~~ **Answered: no.** The owner ruled **removal**, rejecting both of the coder's proposed fixes (*persist the role* / *require a role*). The question is **closed** — do not reopen it, and do not build a replacement.
4. ~~**What is the consent model for the one destructive act still on the table** — clearing the `.fkit/` Omnigent orphans?~~ **Answered: announce-only** (owner, 2026-07-17), and the cleanup is now **Done** ([[tasks/remove-fkit-omnigent-orphan-residue]]). `.fkit/settings` is live lockdown state and must never be touched.

## Related

- [[tasks/turn-the-latest-report-into-an-html-infographic]]
- [[tasks/give-the-owner-a-clear-action-in-the-first-reply]]
- [[decisions/adr-066-owner-requested-retry-of-failed-codex-confirmation-forms]]
- [[tasks/launch-lead-directly-with-bare-fkit]]
- *Added 2026-09-30 (sync `a351cb6`→`3915417`):* [[decisions/adr-052-aiboard-merges-into-fkit-as-its-built-in-board-the-single-store-for-tasks-and-sprints]] — the decided replacement for the markdown store (not built) · [[decisions/adr-049-owner-verified-close-requires-a-verified-human-principal-no-channel-supplies-one]] · [[decisions/adr-050-prose-is-not-a-transaction-how-the-four-movers-are-executed]] · [[decisions/adr-051-one-store-for-tasks-aiboard-is-the-gated-destination-the-reader-is-the-interim]] · [[tasks/sprint-11-fkit-aiboard-convergence]] · [[tasks/make-the-read-only-aiboard-reader-the-board-the-owner-actually-reads]]
- [[systems/role-locked-sessions]]
- [[systems/install-and-self-update]]
- [[systems/review-and-model-diversity]]
- [[systems/knowledge-base-structure]]
- [[systems/testing-and-verification]]
- [[systems/launch-convergence-and-init]]
- [[systems/subagent-runner-connectivity]]
- [[decisions/adr-014-how-fkit-tests-itself]]
- [[decisions/adr-015-additive-launch-convergence-no-migration-mechanism]]
- [[decisions/adr-016-claude-md-and-agents-md-are-the-shared-instructions-layer]]
- [[decisions/adr-017-skills-may-ship-executables-invoked-via-bash-not-the-exec-bit]]
- [[decisions/adr-018-pretooluse-skill-ownership-hook-replaces-consult-skills-exception-list]]
- [[decisions/adr-019-autonomous-coder-ship-loop-default-autonomy-owner-gates]]
- [[decisions/adr-020-per-task-plan-and-worklog-artifacts]]
- [[decisions/adr-022-tools-unrestricted-except-adversarial-reviewer]]
- [[decisions/adr-023-fkit-git-agent-is-not-built]]
- [[decisions/adr-024-ship-loop-owner-question-timeout-is-not-built]]
- [[decisions/adr-025-spawned-agents-may-invoke-the-task-movers]]
- [[decisions/adr-030-stop-hook-enforces-turn-completion-contract]] — a **second** hook (`Stop`) decided 2026-07-19 to enforce interactive questions and a "What's next?" close. **Built 2026-07-23** (task 0127) — `claude/turn-completion-hook.sh` (`Stop`) + `claude/askuserquestion-marker-hook.sh` (`PreToolUse` marker) now in the tree; check A's signal comes from the marker, not the transcript (Addendum — 2026-07-23)
- [[tasks/implement-spawned-invocation-for-task-movers]]
- [[decisions/adr-026-no-mutation-testing-library-prove-red-stays-hand-rolled]]
- [[decisions/adr-027-dual-home-parity-is-a-dev-time-convention-plus-test]]
- [[decisions/adr-028-fkit-gains-an-eighth-role-a-sandboxed-e2e-tester]]
- [[tasks/investigate-mutation-testing-library-adoption]]
- [[tasks/investigate-dual-home-parity-live-vs-scaffold]]
- [[tasks/design-spawned-invocation-consent-model-for-task-movers]]
- [[tasks/refresh-architecture-docs-for-tool-relaxation]]
- [[tasks/add-open-questions-interview-skill-for-six-roles]]
- [[tasks/add-dumb-down-skill-for-six-roles]]
- [[tasks/add-speak-in-simple-terms-output-style]]
- [[tasks/restructure-coder-report-summary-then-interview]]
- [[tasks/add-backlog-board-default-for-unsprinted-task-briefs]]
- [[tasks/report-backlog-board-in-fkit-status-on-request-only]]
- [[tasks/filter-fkit-status-board-to-open-tasks]]
- [[tasks/design-fkit-git-agent-and-consent-model]]
- [[tasks/implement-fkit-git-agent-and-commit-push]]
- [[tasks/design-ship-loop-timeout-auto-proceed]]
- [[tasks/implement-ship-loop-timeout-auto-proceed]]
- [[tasks/record-shared-instructions-reversal-adr]]
- [[tasks/relax-tool-allowlists-except-adversarial-reviewer]]
- [[tasks/implement-task-ship-loop-skill]]
- [[tasks/rename-task-plan-skill-to-task-brief]]
- [[tasks/remove-fkit-omnigent-orphan-residue]]
- [[tasks/implement-pretooluse-skill-ownership-hook]]
- [[tasks/converge-ai-agents-additively-on-launch]]
- [[tasks/add-no-secrets-rule-to-fkit-lead]]
- [[tasks/stop-agents-asserting-unchecked-repo-state]]
- [[decisions/adr-009-claude-code-native-is-the-only-runtime]]
- [[decisions/adr-010-role-locked-sessions-and-skill-lockdown]]
- [[decisions/adr-005-vendor-wiki-query-skill-reads-decentralized]]
- [[decisions/adr-002-archive-pre-omnigent-design-docs]]
- [[decisions/adr-011-package-json-stays-with-scripts-npm-under-scoped-name]]
- [[tasks/sprint-2-remove-omnigent]]
- [[tasks/sprint-1-ship-the-onboarding-sequence]]
- [[decisions/adr-001-package-json-stays-metadata-only]]
- [[decisions/adr-004-fixed-role-based-titles-for-consult-spawns]]
- [[decisions/adr-006-symlink-vendored-query-skill-not-copy]]
- [[decisions/adr-007-plain-copies-plus-sync-script-and-drift-check-for-vendored-query-skill]]
- [[decisions/adr-013-knowledge-base-root-holds-the-living-canon]]
- [[tasks/add-ci-validate-bundles]]
- [[tasks/add-task-plan-skill-to-producer]]
- [[tasks/build-fkit-reconnect-tooling]]
- [[tasks/delete-omnigent-directory]]
- [[tasks/fix-claude-agents-md-placeholder-text]]
- [[tasks/give-every-agent-direct-wiki-query-access]]
- [[tasks/harden-task-movers-against-closed-sprint-link-rot]]
- [[tasks/remove-adversarial-reviewer-eager-spawn]]
- [[tasks/restore-plan-mode-in-plan-task]]
- [[tasks/rewrite-docs-post-omnigent]]
- [[tasks/wiki-sync-post-omnigent]]
- [[decisions/adr-029-a-task-is-a-folder-keyed-by-a-permanent-global-id]] — a task is a folder `tasks/<board>/<NNNN>-<slug>/` under a permanent global ID; `plans/`, `worklogs/` and `reviews/` absorbed. The largest structural change to this data model in the project's history — **migration shipped 2026-07-21** ([[tasks/migrate-tasks-to-folder-structure-and-update-tooling]]); *(this line previously still read "decided, not built" — corrected 2026-07-26)*
- [[decisions/adr-031-fkit-lead-becomes-the-orchestrating-front-door]] — ⚠️ **lead becomes a conductor**; reverses ADR-010 §Decision 3. The plan gate on the orchestrated path is **prose, not a write-wall**
- [[decisions/adr-032-fkit-sprint-ship-loop-autonomy-and-consent-model]] — the sprint-scope loop; live owner-relay, agent-closed by default
- [[decisions/adr-033-task-movers-are-producer-only-reversing-adr-025]] — ⚠️ **the movers are producer-only again**, hook-enforced; reverses ADR-025
- [[tasks/design-fkit-lead-as-orchestrating-front-door-and-sprint-ship-loop]] · [[tasks/evolve-fkit-lead-into-orchestrating-conductor]] · [[tasks/build-fkit-sprint-ship-loop-skill]] · [[tasks/wire-lead-sprint-ship-loop-skill-ownership-and-mirrors]] · [[tasks/update-launcher-menu-help-for-conductor]] · [[tasks/amend-project-brief-for-lead-conductor]] · [[tasks/refresh-architecture-doc-for-lead-conductor-and-stale-lock]] · [[tasks/add-sprint-ship-loop-to-stop-hook-skip-set]] — the lead-conductor chain
- [[tasks/route-coder-ship-loop-close-to-producer]] · [[tasks/route-sprint-ship-loop-close-to-producer]] · [[tasks/revert-task-movers-to-producer-only]] — the ADR-033 landing sequence
- [[tasks/investigate-making-wiki-task-completion-visible-to-the-board]] — the trigger for ADR-033
- [[tasks/add-owner-field-to-brief-schema-and-task-brief-skill]] · [[tasks/backfill-owner-field-into-existing-briefs]] · [[tasks/render-owner-column-in-fkit-status]] · [[tasks/teach-dashboard-to-resolve-notes-dependencies]] — the brief-schema + board cluster
- [[tasks/add-adr-030-prose-half-to-universal-rules]] · [[tasks/transcript-independent-ship-loop-skip-signal]] — the ADR-030 prose half, and the hook layer's fourth script
- [[tasks/reorder-launcher-menu-lead-first-and-rename-label]] · [[tasks/retire-team-room-in-docs-and-agent-definitions]] — lead becomes menu 1; "team room" retired
- [[tasks/wiki-resync-eighth-role-after-source-docs-land]] — the resync whose premise was wrong, and the "an ADR is a dated record, not a status board" lesson
- [[tasks/decide-whether-fkit-needs-a-tester-agent]]
- [[tasks/design-task-folder-structure-and-id-scheme]]
- [[tasks/assign-global-task-ids-and-create-registry]]
- [[tasks/compress-universal-rules-output-style-section]] — task 79, the universal-rules compression
- [[tasks/extend-mover-reference-sweep-to-the-knowledge-base]] — task 81, the mover KB-sweep fix + ADR-number guard
- [[tasks/repair-task-links-outside-the-wiki-after-migration]] — task 77, the post-migration doc-link repair
- [[tasks/wiki-sync-backlog-board-introduction]] — a batched wiki-sync task (discharged by the migration sync)
- [[tasks/wiki-sync-dumb-down-skill]] — a batched wiki-sync task (discharged by the migration sync)
- [[tasks/wiki-sync-filtered-fkit-status-board]] — a batched wiki-sync task (discharged by the migration sync)
- [[tasks/wiki-sync-fkit-status-output-variant-removal]] — a batched wiki-sync task (discharged by the migration sync)
- [[tasks/wiki-sync-open-questions-interview-skill]] — a batched wiki-sync task (discharged by the migration sync)
- [[tasks/wiki-sync-task-plan-rename]] — a batched wiki-sync task (discharged by the migration sync)
- [[tasks/repair-stale-adr-029-stop-hook-links-in-the-vault]] — task 80, the ADR-029/030 vault link repair
- [[tasks/wiki-sync-task-folder-migration]] — task 78, the post-migration vault re-description
- [[tasks/decide-whether-to-drop-the-numeric-prefix-from-task-folder-names]] — task 0102: the `<NNNN>-<slug>` folder model **re-examined and kept**; the priority cell is the number that changes
- [[tasks/wiki-ingest-lead-conductor-and-adrs-031-032]] — task 0117, which verified this page's conductor description rather than rewriting it
- [[tasks/wiki-resync-for-the-lead-rename-and-menu-reorder]] — `0141`, which corrected this page's "team room / menu 7" claims
- [[decisions/adr-035-a-mid-board-insertion-is-not-the-owner-ruled-re-rank-exception]] — **a mid-board insertion is NOT the owner-ruled re-rank exception** — forced by arithmetic, not policy
- [[decisions/adr-036-the-skill-ownership-site-inventory-is-a-declared-registry]] — **the skill-ownership site inventory is a declared registry**, not a remembered checklist
- [[tasks/convert-skill-descriptions-to-block-scalars-and-guard]] — task `0136` — every skill `description:` to a `>-` block scalar, plus the repo's first `SKILL.md` frontmatter guard
- [[tasks/decide-how-an-owner-records-a-merit-ordering]] — task `0174` — the merit-ordering ruling; **the task that became its own proof case**
- [[tasks/reclaim-rules-block-budget-headroom]] — task `0130` — the rules-block compression pass, and the owner's ≥400 B standing headroom target
- [[decisions/adr-037-a-skill-rule-binds-a-spawned-worker-unless-the-instruction-relays-an-owner-ruling]] — **ADR-037** — a skill rule binds a spawned worker unless the instruction relays a named owner ruling; the precedence ladder, complete, for the first time. ✅ **The worker-side clause is now IN the universal rules block** (`0190`, 2026-08-04), so it reaches every spawned worker of every role on every turn — ⚠️ **the driver-side clause reaches no driver** (`0191`)
- [[tasks/decide-whether-a-spawn-instruction-may-override-a-skill-rule]] — task `0158`, the investigation behind ADR-037
- [[tasks/add-adr-037s-worker-side-precedence-clause-to-the-universal-rules-block]] — task `0190` — ⚠️ **the rules-block cap is `RULES_MAX=4352`, not 4096**, on an owner-signed ADR-016 bump; **every turn in every consuming project pays the extra bytes**
- [[tasks/add-adr-037s-driver-side-clause-to-the-sprint-ship-loops-hard-rules]] — task `0191` — ⚠️ **canonical-vs-runtime gap, worth generalizing:** an edit to `claude/skills/**` binds nobody until `fkit-claude-init.sh` refreshes the gitignored `.claude/` copy the session actually loads
- [[tasks/decide-whether-process-review-is-always-the-coder-or-the-architect-gains-the-skill]] — task `0200` — **a loop step's role is fixed by the skill the step runs, not by the deliverable's author**; the `route-don't-widen` pattern reaffirmed; the ADR it awaited (`0222`) was recorded 2026-08-06 as ADR-038
- [[tasks/decide-what-the-sprint-driver-does-when-a-spawned-worker-dies]] — task `0167` — what the driver does when a spawned worker returns nothing: **read disk, classify into three states, escalate on partial**
- [[tasks/decide-the-construction-that-satisfies-the-verbatim-carry-requirement]] — task `0162` — what *carry the approved plan verbatim* means: a **copy over a durable artifact**, never a recall over conversation state
- [[tasks/write-plan-md-at-plan-approval-in-the-sprint-loop-and-add-its-artifact-table]] — task `0202` — the sprint driver now writes `<task-folder>/plan.md` at plan approval
- [[tasks/amend-the-sprint-loops-honor-the-adrs-rule-with-the-faithful-carry-construction]] — task `0203` — ***a faithful carry is a copy operation over a durable artifact, never a recall over conversation state***, now written into the loop with a both-legs presence check
- [[tasks/add-an-exit-table-row-for-a-failed-build-verify-review-spawn-in-the-sprint-loop]] — task `0208` — the exit row for a spawn that does not land, and the orphaned-`plan.md` rule moved out of a task worklog **no future driver reads**
- [[tasks/sprint-3-close-the-rank-integrity-loop]] — ⚠️ *Corrected 2026-08-14:* this read *"the active board since the 2026-08-06 rollover"*. Sprint 3 was **archived 2026-08-07** at `ai-agents/sprints/done/sprint-3.md`; Sprint 2 is archived at `ai-agents/sprints/done/sprint-2.md`
- [[tasks/decide-whether-sprint-2-rolls-over-to-a-fresh-board]] — task `0185` — the owner-ruled rollover itself: board archived, 341 + 12 links re-pointed, fresh board at `P1`, no closed rank renumbered
- [[tasks/narrow-the-re-rank-exception-an-insertion-is-not-a-re-rank]] — task `0181` — ADR-035's narrowing written into `/fkit-task-brief` step 5: an insertion is never a re-rank
- [[tasks/build-the-closed-rank-immutability-guard]] — task `0182` — `test/closed-rank-immutability.test.js`, the board-history guard (⛔ not continuous protection: no CI runs it). ✅ *Corrected 2026-08-13: CI **does** now run it (`0256`), but the `⛔ not continuous` verdict survives on a narrower reading — its leg 2 sees `HEAD`↔`HEAD^` only, so a multi-commit push still hides a middle-commit breach. See [[systems/testing-and-verification]].*
- [[tasks/gate-releases-so-an-untested-tree-cannot-ship]] — task `0256` (2026-08-12) → **CI exists** (`.github/workflows/test.yml`) **and** a blocking `npm test` gate in `bin/release.mjs`. ⚠️ **Reverses the owner's earlier "No CI planned." ruling.** Neither gate replaces the other: installs track `main`'s HEAD, not a tag, and **CI never sees the working tree `git add -A` ships**
- [[tasks/make-the-lockdown-guard-case-test-filesystem-independent]] — task `0283` (2026-08-13) → fkit's **first-ever CI run went red** (708/709) and found a real **test** defect: an assertion that was really asserting *"the filesystem folded case for me"*, invisible on macOS
- [[tasks/sprint-4-ship-the-use-ready-self-healing-update]] — the structure-check and consent-gated self-heal board; **archived unverified**
- [[tasks/sprint-5-fix-what-a-real-project-found]] — 🔒 **CLOSED and archived** at `ai-agents/sprints/done/sprint-5.md`: the first defect a real downstream project reported in shipped fkit code, plus release hygiene. ⚠️ *Corrected 2026-08-14:* this read *"🟢 **the ACTIVE board**"*; task `0294` archived it. ⛔ **There is no active board at all right now** — `bash claude/skills/fkit-status/dashboard.sh select-active ai-agents/sprints` returns **`active none`**, with `backlog.md` (identity `Backlog`) the only candidate and `Backlog` never eligible. **All 17 rows keep `(agent-closed — not owner-verified)`; archival verifies nothing**
  > ⚠️ **Dated correction 2026-08-22 — the *"no active board at all right now"* clause above is FALSE as of 2026-08-14; the line is left byte-identical.** [[tasks/sprint-6-repair-the-record-the-board-rests-on]] opened that day and is the active board, 19 rows, ranks restarting at `P1`. **`active none` was true only for the gap between Sprint 5's archival and Sprint 6's opening.** ⛔ The rest of the line — the 17 agent-closed rows, and archival verifying nothing — is unaffected.
  > > ⚠️ **Further dated note 2026-08-29 — the 2026-08-22 note above is itself now dated; both lines are left byte-identical.** Sprint 6 has since been **archived** to `ai-agents/sprints/done/sprint-6.md`, so *"is the active board, 19 rows"* describes 2026-08-22 — it finished at **21 rows, all closed**. ⛔ *"Archival verifies nothing"* holds for Sprint 6 too, and doubly: its archival carries **no owner ruling at all**.
- [[tasks/sprint-6-repair-the-record-the-board-rests-on]] — ⚠️ *Added 2026-08-22:* 🟢 **the ACTIVE board**, opened 2026-08-14 on a triage of all 108 then-open rows. ~~**7 of 19 rows closed, all agent-closed.**~~ ⚠️ *Corrected 2026-08-29 (lint) — the count is left readable as the 2026-08-22 record:* **the board is now 21 rows, all 21 closed**, and ⛔ **it is still the ACTIVE board because nothing archived it** — no `🔒 CLOSED` banner, still at `ai-agents/sprints/sprint-6.md`, still returned by `select-active`, measured this run. ⚠️ It opened **unranked** — the first board in this project ever to — because the producer that opened it had no owner channel, and was ranked the same day by owner ruling
  > ✅ **Dated correction 2026-08-29 (later the same day, after the lint above) — the *"still the ACTIVE board because nothing archived it"* clause is now FALSE; the line is left byte-identical.** Something archived it: the board moved to `ai-agents/sprints/done/sprint-6.md`, gained a `## 🔒 CLOSED — 2026-08-29.` banner, and `select-active` **no longer returns it** — re-measured this run. ⭐ **The lint's finding was correct when made and was discharged, not withdrawn.** ⚠️ **This archival is the first of the six with no owner ruling behind it** — the archiving producer had no owner channel (ADR-021), so read it as agent-performed and **not owner-verified**; ⛔ all 21 row closes stay `(agent-closed — not owner-verified)`.
- [[tasks/pressing-enter-at-the-role-menu-should-open-the-lead]] — task `0302` (2026-08-21): pressing **Enter** at the role menu now opens the **lead**, making the interactive path agree with the headless default
- [[tasks/rewrite-the-false-no-ci-paragraph-and-fabricated-citation-in-fkit-wiki-lint]] — task `0280` (2026-08-15): a **false "no CI" claim and a fabricated citation** removed from the wiki role's own shipped lint procedure
- [[tasks/verify-the-codex-half-of-the-comment-stripping-canary]] — task `0177` (2026-08-16): **`codex-cli 0.145.0` does NOT strip HTML comments from `AGENTS.md`** — the rules-block wrapper is free on the Claude side and **paid in full on the codex side**
- [[decisions/adr-040-a-plan-s-sprint-identity-is-a-whole-h1-segment-never-a-substring]] — *a wrong identity is strictly worse than no identity*; **prose containment is not identity**
- [[decisions/adr-041-the-active-sprint-is-selected-by-resolved-identity-not-by-filename-glob]] — the `sprint-*.md` glob **retired**; `Backlog` is never eligible
- [[decisions/adr-042-a-codex-review-is-reasoning-only-and-reports-must-say-so]] — what the Codex second opinion guarantees, **bounded**: reasoning, not measurement
- [[tasks/record-adr-038-a-loop-steps-role-is-fixed-by-the-skill-the-step-runs]] — task `0222` — ADR-038 recorded: **a loop step's role is fixed by the skill the step runs**
- [[tasks/design-the-post-update-structure-check]] — task `0241` — the owner-ruled post-update structure-check design, and the sanctioned ADR-015 re-raise
- [[tasks/retire-the-sprint-glob-in-fkit-status-skill]] — `0266`: `/fkit-status` stops globbing filenames and asks `dashboard.sh` for each candidate's identity — **one grammar, one implementation**
- [[tasks/repair-the-five-live-ownership-fact-defects]] — *added 2026-08-29:* `0188`, whose findings **R4** and **D2** falsified two claims in this page's §The 25 skills paragraph; the correction is the ⚠️ SYNC block there
- *Added 2026-09-16 (sync `b4a1a52`→`c59f4d7`):* [[tasks/sprint-8-give-sprints-the-lifecycle-tasks-already-have]] · [[tasks/sprint-9-settle-architecture-mds-truth-and-sweep-the-citation-rot]] — the two boards ingested in this pass; ⭐ **the skill count is now 28 and there are four movers, not two**
- *Added 2026-09-16 (sync `b4a1a52`→`a351cb6`):* [[tasks/architecture-md-prose-repair-9-1-inventory-occurrence-b-and-9-5]] — task `0392`, which made `architecture.md` §9.1 and §9.5 true. ⛔ **It is also why the §1/§3 count defect above is NOT a criticism of that row**: its scope was §9.1 and §9.5, and **§1–§7 was outside every Sprint 9 row's scope**
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`):* [[decisions/adr-053-owner-involvement-capture-closed-format-launcher-only-hook-log]] · [[decisions/adr-054-codex-is-optional-but-recommended-the-claude-only-second-opinion-is-a-flagged-mode]] · [[decisions/adr-055-a-spawned-coder-writes-under-one-declared-approval-marker-from-either-driver]] · [[decisions/adr-056-opt-in-plan-review-per-sprint-loop-run-off-by-default]] — the four Sprint 10 decisions
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`):* [[tasks/sprint-10-the-0472-0482-batch]] — the sprint
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`):* [[tasks/make-the-lead-hand-a-code-level-why-question-to-a-spawned-coder-instead-of-tracing-code-itself]] · [[tasks/make-a-later-sprint-blocker-visible-0492-0495]] — the lead never diagnoses; later-sprint blockers made visible
- *Added 2026-10-14 (sync `79a7dbf`→`baf6a4e`):* [[tasks/answer-a-question-typed-into-a-question-dialog-in-full-and-do-not-re-ask-in-the-same-turn]] — `0504`: every Claude-side role prompt now carries an *Asking the owner* paragraph (the standing option, byte-exact), and a non-choice reply is never consent
- *Added 2026-10-23 (sync `96c7263`→`5ccf2c2`):* [[decisions/adr-057-fkits-tests-cover-shipped-script-behaviour-only]] · [[decisions/adr-058-the-read-only-board-reader-ships-to-every-fkit-user-as-fkit-board-ahead-of-the-merge]] · [[tasks/give-the-codex-adversarial-prompt-a-task-keyed-path]] · [[tasks/port-aiboard-to-node-in-board-the-adr-052-phase-2-tasks-0417-0423]]
- [[tasks/reduce-redundant-code-comments-on-demand]]
- [[tasks/run-comment-reduction-across-fkit]]
