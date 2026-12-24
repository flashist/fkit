# Knowledge-Base Structure

**Layer**: shared
**Key files**: `ai-agents/knowledge-base/PROJECT.md`, `ai-agents/knowledge-base/architecture.md`, `ai-agents/knowledge-base/conventions/README.md`, `ai-agents/knowledge-base/conventions/code-comments.md`, `ai-agents/knowledge-base/decisions/`, `ai-agents/knowledge-base/incidents/README.md`, `ai-agents/knowledge-base/reports/README.md`, `ai-agents/knowledge-base/history/README.md`

## Summary
`ai-agents/knowledge-base/` is fkit's durable project memory, and it is **filed by kind**. Its root holds **exactly two documents** — `PROJECT.md` (*what we are building*) and `architecture.md` (*how it is built*) — the project-defining pair. Everything else lives in a folder that says what kind of thing it is.

The folder grew organically and drifted: at one point its root held eight loose files of four different kinds, so a reader landing there **could not tell the live rules from the spent paperwork**. [[decisions/adr-013-knowledge-base-root-holds-the-living-canon]] settled the convention.

## Architecture

| Path | Kind | Written by |
|---|---|---|
| `PROJECT.md` | The prose product brief. **Root.** | producer (`initiate-project`) |
| `architecture.md` | The technical survey. **Root.** | **architect** (`survey-project` / `inspect`) |
| `conventions/*.md` | **Standing rules the project reads on a normal run and obeys.** Prescriptive, maintained in place, **never dated**. | whoever owns the convention; **new ones need the owner** |
| `decisions/adr-NNN-*.md` | ADRs — settled decisions: *why* the rule is what it is. | **architect** (`record-decision`) |
| `incidents/YYYY-MM-DD-*.md` | Postmortems of **fkit's own runtime/tooling** — not product bugs. | any session |
| `reports/YYYY-MM-DD-*.md` | Dated artifacts of work performed — audits, verifications, evaluations, executed plans. | any session; evaluations from the **architect** |
| `history/` | Superseded **design docs** — docs that no longer describe reality. **Archive, don't delete.** Narrow; *not* the general archive. | architect |

### The distinction that is the whole point

|  | records | answers |
|---|---|---|
| **`conventions/`** | **what the rule is** | "how must I do this?" |
| **`decisions/`** (ADRs) | **why the rule is what it is** | "why was it done this way — and may I change it?" |
| **`reports/`, `incidents/`** | **what happened, once** | "what did we find / what broke, on that day?" |

- A **convention** is *prescriptive and current*. It is **maintained in place** — when it stops being true you **edit it**, you don't append to it.
- An **ADR** is a *decision record*: reasoning and rejected alternatives, **immutable** once accepted. An ADR may *create* a convention; it never *is* one. **If you have to read an ADR to know how to format a status report, the convention is missing.**
- A **report** or **incident** is a record of a moment and is **never promoted** into `conventions/`. If a report's conclusion hardens into a rule, the rule gets written as its **own** convention document, and the report stays where it is as the evidence behind it.

### The governing principle: records don't go stale, designs do
An audit, a verification, an evaluation, a plan, an incident — **none of them become false when the system they describe is removed.** They stay true; they happened. So they are **never relocated once filed**. `history/` is for **superseded design docs only** ([[decisions/adr-002-archive-pre-omnigent-design-docs]]), and it stays closed at the four it already holds.

This principle caught a real error: the knowledge-base hygiene pass had improvised its own routing rule and would have swept an evaluation, a verification, the audit, the plan **and the 2026-07-10 incident** into `history/` — **emptying `incidents/` on the day it was formalized.**

### The checkable forms
- **`ls knowledge-base/*.md` returns exactly two names.**
- **A dated filename never lives at the root or in `conventions/`** — a dated name means "a record of a moment".

### Two more conventions, added 2026-07-22 — seven now (verified against the tree 2026-07-26)

The section below describes the **five** in force to 2026-07-19. Two were added with the brief-schema and board work:

- **`task-owner-vocabulary.md`** — the sibling of `task-status-vocabulary.md` for the *other* mandatory brief field. **`## Owner` is mandatory, exactly one fkit role, populated at creation**, positioned immediately after `## Status`, and drawn from a **closed set of the seven live roles**. ⚠️ It carries an explicit guard: the **not-yet-built eighth role is not a valid owner** — *"do not assign a task to a role that does not exist."* The owner is a **role, not a session**, and it does not change because another role consulted. *"If a value you need isn't here, amend this doc — not invent one inline."* See [[tasks/add-owner-field-to-brief-schema-and-task-brief-skill]].
- **`dependency-declaration-form.md`** — one home, one form for a brief's dependencies: `- **Depends on:** …` in `## Notes`, **nothing between the `**` and the label**. Written because decoration in that position made a real dependency **invisible to `dashboard.sh`**, which rendered a false **`ready`** that the producer hand-corrected for seven consecutive status runs. `dashboard.sh` now emits a LOUD `⟨derive: UNPARSEABLE — see brief⟩` rather than fabricating readiness — **a safety net, not a licence**, and explicitly **not prose-proof**. See [[tasks/teach-dashboard-to-resolve-notes-dependencies]].

> ⚠️ **`dependency-declaration-form.md` is MISSING from `claude/scaffold/`** — verified 2026-07-26. That is a live [[decisions/adr-027-dual-home-parity-is-a-dev-time-convention-plus-test]] violation of the second kind (a convention governing how the *agents* work should be dual-homed), so **consuming projects inherit the exact misreport class the convention exists to prevent.** `dual-home-parity.md` is correctly absent from the scaffold — it is the fkit-repo-only one. Reconciliation is scoped, still-open work.
>
> ✅ **RESOLVED 2026-08-01 by [[tasks/reconcile-dual-homed-file-drift-live-vs-scaffold]] (task `0132`)** — the paragraph above is left byte-identical as the record of the 2026-07-26 state. The convention now ships in `claude/scaffold/ai-agents/knowledge-base/conventions/`, so consuming projects receive it. ⚠️ **It is deliberately NOT byte-identical to the live copy — it ships GENERALIZED, by owner ruling.** `0132`'s own verification step demanding byte-identity is **superseded by that ruling, not met, and must stay that way**; copying the live file over the scaffold copy re-introduces the regression.

### An eighth convention, added 2026-07-27 — `priority-is-rank-not-identity.md` *(re-measured 2026-08-01)*

**`priority-is-rank-not-identity.md`** — *A sprint board's Priority cell is board **rank**, written `P<n>`. A task's identity is its task-folder name's `NNNN` prefix, and nothing else.* Filed by [[tasks/implement-task-folder-name-scheme-change]] (`0103`) as part of the Option C ruling, **dual-homed**, and needing the owner's **explicit separate sign-off** — a convention is a standing rule on every future run, which is a different consent from the ruling that produced it. It was deliberately **not** written earlier: filing it before `P<n>` existed would have put every board row in violation of a rule on the day it was filed.

It is **enforced in three places**: `dashboard.sh`'s `⟦FACTS⟧` id ladder (folder ID first, Priority cell only as fallback), a `dashboard-contract` red-proof that holds one variable and moves the other in both directions so an implementation whose id merely *correlated* with the folder fails, and `fkit-task-brief` at write time.

⚠️ **It shipped ambiguous and needed an owner ruling to read on the day it shipped.** Its `## What NOT to rewrite` frozen-history clause never said which of two notations it governed — the **board-cell** form `124 (0150)` or the **prose** form `0150 (124)`, which differ only in ordering. The ruling (board-cell only) was transcribed into the page by [[tasks/disambiguate-the-frozen-history-clause]] (`0161`). **Prose only and unenforced — nothing tests a convention page's wording for clarity.**

> ✅ **DISCHARGED 2026-08-02 — the gap below is closed.** `conventions/README.md` now indexes `dependency-declaration-form.md` in its table, and the file is present in both homes. Closed by [[tasks/reconcile-dual-homed-file-drift-live-vs-scaffold]] (task `0132`), which updated the README in both homes as its step 4. The flag is left standing below as the record of what was measured on 2026-08-01.
>
> ⚠️ **A NEW gap, measured 2026-08-01 and not previously recorded: `dependency-declaration-form.md` is absent from `conventions/README.md` entirely.** The live tree holds **8** convention documents; the README's index table lists **7**, and `dependency-declaration-form` is not named anywhere in that file — not in the table, not in the prose. So the convention created by [[tasks/teach-dashboard-to-resolve-notes-dependencies]] is **missing from the scaffold *and* from its own index**, which is how a reader arriving at `conventions/` would learn it exists. **`ai-agents/knowledge-base/` is outside the wiki role's write scope — flagged, not touched.** *(Counted by enumerating both directories and the README's table rows, then classifying each; not inferred from a subtraction.)*

**Scaffold parity, re-measured 2026-08-01:** live holds 8 conventions, the scaffold 6. `dual-home-parity.md` is correctly absent (fkit-repo-only). `priority-is-rank-not-identity.md` **is** present in both. **`dependency-declaration-form.md` remains the one genuine drift** — unchanged since 2026-07-26.

> ✅ **Re-measured 2026-08-02 — the drift is gone: live holds 8 conventions, the scaffold 7**, the only absence being `dual-home-parity.md`, which is **correctly** absent (fkit-repo-only). **Every convention that should be dual-homed now is.** ⚠️ **But "dual-homed" no longer means "byte-identical" across the board.** Task `0132` established a **third kind** by owner ruling 2026-08-01 — **audience-adapted**: a de-fkit-ified rewrite for a consuming project's reader, sitting alongside ✅ must-match and ⛔ never-sync. **Five of the six scaffold `conventions/*` files are that kind, not stale copies**, and byte-aligning them is **rejected as a product regression** (it would ship fkit's own incident narrative and 4 verified-broken relative links downstream). The authoritative list is now `test/dual-home-parity-exceptions.mjs` — **26 entries, each with its own specific reason** — mechanically enforced by [[tasks/build-dual-home-parity-test]]. **`decisions/` and `reports/` are outside the surface entirely: no ADR is ever a drift event.**

### A ninth convention, added 2026-08-21 — `durable-citation-anchors.md` *(measured 2026-08-22)*

**`durable-citation-anchors.md`** — *A coordinate is safe to cite when the citer controls or freezes the target's revision. It is unsafe when a third party edits the target after you write.* ⭐ **Line numbers are for findings against a revision; names are for cross-references into living documents.** Ruled by the owner 2026-08-01 from `0160`'s durable-citation report; the page transcribing that ruling landed **2026-08-21**.

**Measured 2026-08-22:** live holds **9** conventions, the scaffold **8** — the only absence is `dual-home-parity.md`, correctly (fkit-repo-only). `durable-citation-anchors.md` is present in both and **byte-identical**, and `conventions/README.md` now lists **three** must-match dual-homed pages (`task-owner-vocabulary`, `priority-is-rank-not-identity`, `durable-citation-anchors`) where it previously listed two.

⭐ **The highest-value rule on the page applies to every case at once, including the ones where the line number is correct: never cite a line number naked.** Pair every `path:NNN` with a quoted fragment or its heading. A naked pointer that has drifted is **indistinguishable** from one that has not; a paired one is **self-correcting**. *"The rider does not make a wrong number right. It makes a drifted number recoverable."*

Its table rules five target kinds — `path:NNN` is **correct** for a source/test/skill file and for a file under review; **wrong** for a coordination document others append to (sprint plans, task briefs, an append-only log); a **task** is always its folder-name `NNNN`; a **board position** is `P<n>` and only as rank.

### A tenth convention, and the counts re-measured *(2026-09-16, sync `b4a1a52`→`a351cb6`)*

⭐ **`sprint-status-vocabulary.md`** — *the four valid sprint statuses, what "current sprint" means, and the one way to resolve it* — landed from [[tasks/teach-the-roles-what-current-sprint-means]] (`0339`) under ADR-047, as the deliberate sibling of the task vocabulary. **Every measurement below was taken first-hand this run; none is inherited.**

| Measure | 2026-08-22 | **2026-09-16** |
|---|---|---|
| Live `conventions/*.md` (excluding `README.md`) | 9 | **10** |
| Scaffold copies | 8 | **9** |
| The one legitimate absence | `dual-home-parity.md` | **`dual-home-parity.md`** — still correct, fkit-repo-only |
| `conventions/README.md` index rows | 9 | **10** |
| `test/dual-home-parity-exceptions.mjs` entries | 26 | **28** (18 file + 10 directory) |
| Must-match byte-identical pages | 3 | **3** — ✅ **all three re-verified byte-identical on disk this run** |

✅ **Every convention that should be dual-homed is**, and the index row count now matches the directory. ⭐ **The exceptions module gained `.fkit-accepted-drift`** as a `live-only` row from [[tasks/add-dual-home-paritys-missing-accepted-drift-row-and-correct-its-count]] (`0389`) — *a shipped copy would pre-mute launch notices in every consuming project.*

> ⚠️ **A NEW asymmetry, measured here and recorded nowhere else: the `0390` path-form sweep lands DIFFERENTLY on the two dual-home kinds, and one of them pays for it.**
>
> Measured 2026-09-16 — `claude/scaffold/ai-agents/knowledge-base/conventions/` holds **zero** bare `claude/skills/…` or `claude/agents/…` paths, while the **live** copies still hold **15** across five files. ⭐ **For an *audience-adapted* page that is exactly right and is not drift**: the scaffold ships `.claude/…` because that is what a consuming reader has, and the live copy keeps `claude/…` because that is what an fkit developer has. **`task-status-vocabulary.md` is this kind and legitimately differs.**
>
> ⛔ **But a *must-match byte-identical* page cannot have it both ways.** `priority-is-rank-not-identity.md` is that kind, so `0390` had to sweep **both** homes — and its live copy now tells an fkit developer that the rule is enforced in **`.claude/skills/fkit-status/dashboard.sh`**. ⚠️ **Verified on disk: that file exists but is gitignored (`.gitignore:17`) and is destroyed and recreated on every launch** (see §9.4 of `architecture.md` and [[systems/launch-convergence-and-init]]); the **source** is `claude/skills/fkit-status/dashboard.sh`.
>
> ⛔ **This is not asserted to be a defect, and it is not asserted to be correct** — it is the **accepted cost of byte-identity meeting a path form that means different things in the two homes**, and ⭐ **no record anywhere states which way it should resolve.** `0390`'s own page records a *third* class it flagged for triage and deliberately did not rewrite; **this is a fourth, and it is surfaced here rather than repaired, because the vault does not edit `knowledge-base/`.**
>
> ✅ **Sync 2026-09-30 (`a351cb6`→`3915417`):** a row now exists — **`0401`** (*decide how a must-match dual-homed page resolves the `claude/` vs `.claude/` path-form asymmetry*), filed on an owner ruling of 2026-09-16, `🔲 Backlog`. ⛔ Not yet decided.

⚠️ **The page warns that its own one-question shortcut — *"a claim about a read revision, or a pointer for a later reader?"* — is a first cut, not the whole test, and applied alone gets one row wrong in the UNSAFE direction.** Both conditions must be read together; the second (*is the target a document a third party edits under me?*) is the one a writer skips, and it is what makes the coordination-document row categorical.

⚠️ ~~**Its task, `0171`, is still `🔄 In progress` on [[tasks/sprint-6-repair-the-record-the-board-rests-on]] (`P2`) as of 2026-08-22, although the page is on disk and committed.**~~ ✅ *Corrected 2026-08-22 (later the same day):* **`0171` has CLOSED** — `✅ Done (agent-closed — not owner-verified)`, closed by a spawned producer with no owner channel, so ⛔ **no human has verified it**. See [[tasks/write-the-durable-citation-anchors-convention-page]]. ⛔ **Nothing enforces the form** — [[tasks/repair-the-three-decay-shapes-across-the-open-backlog-briefs]] removed the day's seed and said so plainly: *"the decay can return tomorrow."* ⚠️ **That is unchanged by the close:** the guard is task `0176`, still **open**, and the page's own *Where this is enforced* section says so.

### An eleventh convention — `placement-questions-state-the-knock-on.md` *(measured 2026-10-10, sync `3915417`→`79a7dbf`)*

⭐ **A placement question names its knock-on** — before the owner picks an option that puts a task in a sprint or
re-points a dependency, **each option's own description** says which open tasks would then wait, and on which sprint:
*"`<task>` and N tasks behind it would then wait on Sprint M."* Owner ruling 2026-10-05 (*"Say the knock-on in
questions"*), scope 2026-10-08 (*"Always (Recommended)"* — same-sprint waits included). A spawned worker writes
`knock-on: none (checked)` so a relayer can tell a checked zero from a forgotten one; "(Recommended)" never excuses
it. ⛔ **Prose only — nothing checks a question's text mechanically.** From task `0495` → [[tasks/make-a-later-sprint-blocker-visible-0492-0495]].

| Measure | 2026-09-16 | **2026-10-10** |
|---|---|---|
| Live `conventions/*.md` (excluding `README.md`) | 10 | **11** |
| Scaffold copies | 9 | **10** |
| `conventions/README.md` index rows | 10 | **11** |
| Must-match byte-identical pages | 3 | **4** — the new page joins `task-owner-vocabulary.md`, `priority-is-rank-not-identity.md`, `durable-citation-anchors.md`; ✅ **all four re-verified byte-identical on disk this run** (`cmp`) |

⚠️ The exceptions-module count (28 on 2026-09-16) was **not** re-measured this run.

### A twelfth convention — `asking-the-owner.md` *(measured 2026-10-14, sync `79a7dbf`→`baf6a4e`)*

⭐ **How a question is put to the owner** — explain first, in chat, short enough to stay visible above the dialog;
every `AskUserQuestion` carries the standing option `Explain more, then ask again` (last, once); and **a reply that
is not a choice** — a typed question, a request for more information, or a pick of the standing option — **is not
an answer and not consent**: answer it in full in chat, open no new question that turn, re-ask on the owner's next
message. Workers return at most 3 options so the relayer can add the standing one. Owner ruling 2026-10-10 (ship
the option to every user). ⛔ **Prose plus a presence test** (words, not obedience) and a reworded Stop-hook message
— a heuristic by design. From task `0504` →
[[tasks/answer-a-question-typed-into-a-question-dialog-in-full-and-do-not-re-ask-in-the-same-turn]].

| Measure | 2026-10-10 | **2026-10-14** |
|---|---|---|
| Live `conventions/*.md` (excluding `README.md`) | 11 | **12** |
| Scaffold copies | 10 | **11** |
| `conventions/README.md` index rows | 11 | **12** |
| Must-match byte-identical pages | 4 | **5** — the new page joins the four; ✅ **all five re-verified byte-identical on disk this run** (`cmp`) |

⚠️ The exceptions-module count was again **not** re-measured.

> ⭐ **Also in this window (2026-10-10):** a 2026-07-18 producer handoff, stray at the repo root, was **moved — not
> deleted —** to `reports/2026-07-18-handoff-fkit-status-filtered-board.md` by `0478` (owner ruling: move under
> `ai-agents/`). And task `0472` added dated correction notes to five `reports/` files and ADRs 033/049/052 — the
> append-only, text-left-byte-identical pattern this page describes. → [[tasks/tidy-fkits-documents-after-adr-052-machine-paths-stale-pointers-adr-049-oqs]]

### Current comment rule at `df30d27`

The conventions catalog and `code-comments.md` now direct authors to use clear structure and precise names by default, even in heavily commented files. The October rule below records the earlier wording. Public visibility alone no longer calls for a doc comment. Optional public docs explain a contract the signature cannot express.

Keep an essential reason to one or two lines. Use a named or ID-based pointer for longer explanations. Fix or remove stale comments in the same edit. Preserve legal notices, technical directives, required anchors and full project-mandated documentation. This applies to source, scripts, tests and configuration. Existing comments outside an edit require separate cleanup. Enforcement is through shared rules, the coder prompt and review. The catalog still lists this convention among the six requiring byte-identical copies.

### A thirteenth convention — `code-comments.md` *(measured 2026-10-15, sync `baf6a4e`→`96c7263`)*

⭐ **Code comments say WHY, never WHAT** — at most 1–2 lines; a longer reason goes to the knowledge base with a one-line
pointer **by name or ID, never by line number**; no history or name-repeating comments; fix or delete a comment your
change makes wrong, in the same edit; one-line doc comments unless the function is genuinely complex. **Covers code,
not prose** (Markdown docs and agent/skill prompt files are not held to it); new and edited code only — existing
comments are separate, comments-only cleanup (Backlog `0507`–`0515`). **A project's own written comment rules win**, and
*"match the surrounding code"* never means comment density. Owner ruling 2026-10-10, option (c). Also a one-line hard
rule in the shared rules block and a bullet in `fkit-coder.md`. ⛔ **Prose plus a wording pin** — nothing checks
obedience. From task `0506` → [[tasks/add-a-why-not-what-code-comment-rule-and-remove-the-rules-that-contradict-it]].

| Measure | 2026-10-14 | **2026-10-15** |
|---|---|---|
| Live `conventions/*.md` (excluding `README.md`) | 12 | **13** |
| Scaffold copies | 11 | **12** |
| `conventions/README.md` index rows | 12 | **13** |
| Must-match byte-identical pages | 5 | **6** — the new page joins the five; ✅ **all six re-verified byte-identical on disk this run** (`cmp`) |

⚠️ The exceptions-module count was again **not** re-measured.

> ⭐ **Also in this window:** `dependency-declaration-form.md` gained a section, **`## How the board reads the IDs`**, in
> both homes (audience-adapted — the scaffold uses neutral IDs): only exact 4-digit IDs are read; `— soft, not hard`
> after an ID marks it soft; known misses, including a link into a folder whose slug says `soft` → write the ID and its
> mark, then the link, then the mark again (owner ruling 2026-10-14). → [[tasks/document-how-depends-on-lines-are-read-in-the-dependency-declaration-form-page]].
> And ADR-019, ADR-026 and ADR-052 gained dated notes from task `0496` — the append-only pattern again, with every
> original line byte-identical. → [[tasks/fix-nine-stale-line-cites-and-claims-found-during-sprint-10]]

### The 2026-10-23 sync — no new convention; two shifts *(sync `96c7263`→`5ccf2c2`)*
- **`conventions/dual-home-parity.md` changed one sentence:** its cases 10–13 *"are no longer proved red in `test/prove-red.sh` — cut by ADR-057 §D3"*. The parity test itself stays, as a named exception of [[decisions/adr-057-fkits-tests-cover-shipped-script-behaviour-only]]. Convention count not re-measured this run (no file added or removed under `conventions/` in the window).
- **Two new ADRs:** ADR-057 (test scope) and [[decisions/adr-058-the-read-only-board-reader-ships-to-every-fkit-user-as-fkit-board-ahead-of-the-merge]]. ⚠️ ADR-057 was drafted **`proposed` holding open owner questions**, by owner ruling — a recorded departure from `/fkit-record-decision` Step 1 (*"an ADR records a decision, not an open debate"*); it became append-only on acceptance.
- **Reports in the window:** 13 back-filled plan-review trial logs (`reports/2026-10-20-plan-review-trial-<NNNN>.md`) and the two sprint-retro research reports — records, filed under `reports/` as the governing principle says.
- ⚠️ **The written link and citation rules lost their tests** (ADR-057 §D6): *"a link is a pointer, a `path`+line cite is a claim"* now lives only as a written rule — the pointer half in `fkit-task-done`'s link-repair rule, the claim half in `durable-citation-anchors.md`.

### The merit statement — added to `priority-is-rank-not-identity.md`, 2026-08-21

A new `## The merit statement` section, **dual-homed byte-identically**, recording how an owner records an ordering that board rank can no longer carry. **Two shapes only** — `- **On merit:** immediately above 0154 — <reason>` or `- **On merit:** as ranked` — **relative never absolute · folder ID only, no `P<n>` token · advisory, board rank still binds · `as ranked` required, not optional**, because an explicit no-op is what makes **absence detectable**. It also names the **three carriers** and which of them binds: rank carries reading order, the merit statement carries preference (**not binding**), and `Depends on` / `Blocks` carries correctness order (**binding, and it outranks reading order**). ⚠️ Its `brief-missing-merit` guard is recorded as **"Specified, not built yet."** See [[tasks/record-the-canonical-merit-statement-form-in-the-convention-page]].

### The conventions in force *(the original five)*
`conventions/README.md` indexes **five**: **`task-status-vocabulary.md`** (the six valid statuses, and who may set each), **`status-report-format.md`** (the shape of a status briefing), **`evidence-before-assertion.md`** (added 2026-07-16 — *a claim about repo/project state must come from a check made this turn*), **`one-skill-one-output.md`** (added 2026-07-17 — *for any subject a skill produces one complete output; arguments select subjects and inputs, never output variants*, [[tasks/record-one-skill-one-output-convention]]; litmus — does the argument change *what the skill works on* (a parameter, allowed) or *what the same work looks like when reported* (a variant, forbidden)?), and — added 2026-07-19 — **`dual-home-parity.md`**.

**`dual-home-parity.md` is the first fkit-repo-only convention**, created by [[decisions/adr-027-dual-home-parity-is-a-dev-time-convention-plus-test]]: *an fkit-authored file living in both `ai-agents/` and `claude/scaffold/ai-agents/` must be edited in both, in the same change.* It carries the **fkit-authored vs project-specific** litmus — `PROJECT.md`, `wiki-vault/index.md` and `wiki-vault/log.md` have deliberately-placeholder scaffold copies and **must never be synced**, since copying them would ship fkit's own project data into someone else's repo.

**It is deliberately *not* dual-homed itself**, and that is the general rule it makes explicit: **a convention governing fkit's own development is fkit-repo-only; a convention governing how the agents work is dual-homed.** The other four are all the second kind. `conventions/README.md` marks it with a `†` footnote for exactly this reason — which is also why that README's index table is a permanent, intentional divergence between the two homes.

**`status-report-format.md` was amended 2026-07-18** ([[tasks/filter-fkit-status-board-to-open-tasks]]): its *"show the real status of every task, including cancelled/moved rows — a board that hides its dead rows lies about scope"* bullet was **reversed** to **show open work only**, with the roll-up line (which counts every task and ends `— of M`) as the stated mitigation, plus a carve-out that **a row with drift on it always shows, whatever its marker says**.

**`evidence-before-assertion` exists because `status-report-format`'s scope was too narrow.** `status-report-format.md` was written after *"a status report was once improvised from memory and fabricated a number that looked precise and was false"* — but it governs `/fkit-status` only, and **it did not govern the moment an agent decides whether work exists**, which is exactly where the same failure recurred three times in one session. **The convention was right; its scope was too narrow.** See [[tasks/stop-agents-asserting-unchecked-repo-state]].

## Gotchas / Known Issues
- **`decisions/` has no README on purpose**: the `adr-NNN-<slug>` sequence *is* the convention.
- **The scaffold shipped a README promising five `knowledge-base/` folders and created one** — so a fresh project's agents were told to file into four folders that did not exist on disk. **ADR-013 made the decision; the scaffold simply never implemented it.** Fixed for **new** projects only ([[tasks/fix-scaffold-knowledge-base-folders]]); existing projects need convergence, which is still backlog.
- **The two conventions-README copies (live vs scaffold) diverge on the "enforceable somewhere" item**, and **that may be correct** — the dropped text is repo-specific and a fresh project has neither the `claude/` layout nor the file it cross-references. Tracked as [[tasks/align-conventions-readme-enforcement-item-live-vs-scaffold]].
- **The ADR "Re-raise only if" field is load-bearing** — it is what stops future reviews re-litigating a settled decision.
- **The task status vocabulary is a closed set**: `Backlog` · `In progress` · `Blocked` · `Done` · `Cancelled` · `Moved`, **plus the two agent-closed variants** added 2026-07-19 — `✅ Done (agent-closed — not owner-verified)` and the same qualifier on `⛔ Cancelled`. **No other value is valid** — not "Not started", not "WIP", not "Todo". `Done` and `Cancelled` are **skill-gated**: set only via `/fkit-task-done` and `/fkit-task-cancelled`, and **only `fkit-producer` may invoke them** ([[decisions/adr-033-task-movers-are-producer-only-reversing-adr-025]]). Every other role — wiki, coder, reviewer, architect, lead — **routes its closes through the producer** and closes nothing itself. **This one is structural, not prose:** the [[decisions/adr-018-pretooluse-skill-ownership-hook-replaces-consult-skills-exception-list]] `PreToolUse` hook **denies** a mover call from any non-producer identity **at any spawn depth**. *(History: ADR-025 opened the movers to every role but the adversarial reviewer on 2026-07-18; ADR-033 closed them again on 2026-07-23.)* ⚠️ **The agent-closed marker is prose and unenforced, and `/fkit-status` does not surface it** — `dashboard.sh` collapses it to a plain `Done`, so an agent-closed row is indistinguishable on the board and must be found by opening the sprint plan or the brief. **ADR-033 does not restore prevention** — it restores separation of the closing *identity*; a determined doer can still spawn a producer to close, and only a producer session with the owner present yields an owner-verified close. If a status you need isn't there, **amend the convention — don't invent a value inline.**
  - ⭐ **Sync 2026-09-30 (`a351cb6`→`3915417`) — `Blocked` was WIDENED by owner ruling on 2026-09-18.** The cell read *"Started, cannot proceed"*; it now reads *"Cannot proceed — **started or not**"*. **The test is *"can the work proceed?"*, not *"has it started?"*** — a task nobody may pick up yet is `🚧 Blocked` (as `0383` was while held, and as `0405` is now, waiting on ADR-052 phase-3 tasks). ⚠️ **But a decision gate INSIDE a task is not a blocker**: if a session could pick it up today and its first act would be to settle that gate, it stays `🔲 Backlog`. Ask whether *some session could start this today*.
  - ⚠️ **Sync 2026-09-30 — in a CONVERTED project, "only a producer session with the owner present yields an owner-verified close" stops being true.** Under [[decisions/adr-052-aiboard-merges-into-fkit-as-its-built-in-board-the-single-store-for-tasks-and-sprints]], only a close the owner makes in the board's web page is owner-verified, recorded as a close-record field the board sets from the door. Until conversion (fkit included, until phase 6) the text above holds.
- **⚠️ Six fkit-authored files are drifted between the live and scaffold trees right now** (`README.md` and four of the five conventions, incl. `conventions/README.md` and the just-amended `status-report-format.md`). Consuming projects have **not** received those amendments. The reconciliation and the mechanical parity test are both scoped but **not yet built** — until then `dual-home-parity.md` is enforced by reading it. See [[decisions/adr-027-dual-home-parity-is-a-dev-time-convention-plus-test]].
  > ✅ **Updated 2026-08-02 — both are built, and the framing above is superseded.** The bullet is left byte-identical as the record of its ship date. The reconciliation ([[tasks/reconcile-dual-homed-file-drift-live-vs-scaffold]]) and the parity test ([[tasks/build-dual-home-parity-test]]) landed 2026-08-01/02. ⚠️ **The six files still differ — all six — and that is now CORRECT, not drift.** They are **audience-adapted rewrites**, and the owner ruled byte-aligning them **a product regression**. The "six drifted files" figure was stale **in kind, not in count**, and its underlying defect is its **evidence**: *a `diff` count cannot distinguish a stale copy from a deliberate adaptation.* **ADR-027 still says otherwise on disk** — amending it is task `0186`, **open**.
- **Skills read these conventions as live contracts.** When ADR-013 moved them into `conventions/`, product source under `claude/` still pointed at the old paths, and two shipped skills broke — **silently**, because a skill that cannot find its contract document falls back to its own inline copy. That is exactly the drift the conventions exist to remove. See [[tasks/repair-knowledge-base-paths-in-product-source]].
- **The drift rate is real.** The task brief that prompted ADR-013 listed six loose root files; by the time it was picked up there were **eight**.

## Related
- *Added 2026-09-30 (sync `a351cb6`→`3915417`):* [[decisions/adr-052-aiboard-merges-into-fkit-as-its-built-in-board-the-single-store-for-tasks-and-sprints]] — changes the status vocabulary's carriers and the owner-verified rule at conversion · ⭐ **`reports/` gained a record of a technique deliberately NOT adopted:** `2026-09-18-the-calibration-probe-recorded-not-adopted.md` — leaving a known defect in a document to measure a reviewer. Owner ruling 2026-09-18: **recorded, not adopted as convention**, so it lives in `reports/` (not `conventions/`, not `incidents/`) and no skill or checklist may acquire it; an agent that uses it anyway must say so to whoever receives the document
- [[tasks/task-cancelled-flips-brief-own-status-header]]
- [[tasks/task-done-flips-brief-own-status-header]]
- [[systems/fkit]]
- [[systems/launch-convergence-and-init]]
- [[decisions/adr-013-knowledge-base-root-holds-the-living-canon]]
- [[decisions/adr-002-archive-pre-omnigent-design-docs]]
- [[decisions/adr-015-additive-launch-convergence-no-migration-mechanism]]
- [[tasks/stop-agents-asserting-unchecked-repo-state]]
- [[tasks/align-conventions-readme-enforcement-item-live-vs-scaffold]]
- [[tasks/fix-scaffold-knowledge-base-folders]]
- [[tasks/design-version-to-version-migration-mechanism]]
- [[tasks/wiki-sync-post-omnigent]]
- [[tasks/design-deterministic-dashboard-for-fkit-status]]
- [[tasks/repair-broken-links-in-closed-sprint-plans]]
- [[tasks/formalize-knowledge-base-incidents-folder]]
- [[tasks/knowledge-base-hygiene-post-omnigent]]
- [[tasks/repair-knowledge-base-paths-in-product-source]]
- [[tasks/enforce-task-status-vocabulary]]
- [[tasks/add-status-skill-to-producer]]
- [[tasks/record-one-skill-one-output-convention]]
- [[tasks/amend-subagent-disconnect-incident-doc]]
- [[tasks/bake-architecture-pointer-into-scaffold-templates]]
- [[tasks/sprint-2-remove-omnigent]]
- [[tasks/ship-one-skill-one-output-convention-in-scaffold]] — the convention's scaffold delivery
- [[decisions/adr-027-dual-home-parity-is-a-dev-time-convention-plus-test]] — the fifth convention, and the drift it records
- [[decisions/adr-025-spawned-agents-may-invoke-the-task-movers]] — why `Done`/`Cancelled` stopped being owner-only; ⚠️ **since reversed**
- [[tasks/implement-spawned-invocation-for-task-movers]] — task 64, which shipped that reversal and added the agent-closed vocabulary rows
- [[decisions/adr-033-task-movers-are-producer-only-reversing-adr-025]] — ⚠️ **`Done`/`Cancelled` are producer-only again**, hook-enforced. `task-status-vocabulary.md`'s "Set by" column was one of the sites the revert's regex sweep **could not match** (a verbless noun phrase) — see [[tasks/revert-task-movers-to-producer-only]]
- [[tasks/add-owner-field-to-brief-schema-and-task-brief-skill]] · [[tasks/backfill-owner-field-into-existing-briefs]] · [[tasks/render-owner-column-in-fkit-status]] — the sixth convention, `task-owner-vocabulary.md`, and its rollout
- [[tasks/teach-dashboard-to-resolve-notes-dependencies]] — the seventh convention, `dependency-declaration-form.md`; ~~⚠️ **missing from the scaffold**~~ ✅ **shipped to the scaffold 2026-08-01, generalized rather than byte-identical** (task `0132`)
- [[tasks/reconcile-dual-homed-file-drift-live-vs-scaffold]] — task `0132`, the reconciliation: the exception-list module, and **the sweep that disproved ADR-027's premise**
- [[tasks/build-dual-home-parity-test]] — task `0133`, the mechanical enforcement of the rule this page describes
- [[tasks/investigate-the-skill-ownership-fact-inventory-gap]] — task `0142`, which found live defects in `architecture.md` and the scaffold's `CLAUDE.md`, **and left every one of them live by design**
- [[tasks/investigate-making-wiki-task-completion-visible-to-the-board]] — the report that produced ADR-033; a `reports/` record whose recommendation the owner overruled
- [[tasks/refresh-architecture-doc-for-lead-conductor-and-stale-lock]] · [[tasks/amend-project-brief-for-lead-conductor]] — the architect/producer split over the KB's two root docs, ADR-013 style
- [[tasks/retire-team-room-in-docs-and-agent-definitions]] — why ADR-010's now-false text was **deliberately not rewritten**: a decision record holds history, and the sanctioned fix is a dated correction note
- [[tasks/filter-fkit-status-board-to-open-tasks]] — the 2026-07-18 amendment to `status-report-format.md`
- [[tasks/report-backlog-board-in-fkit-status-on-request-only]] · [[tasks/add-backlog-board-default-for-unsprinted-task-briefs]] — the Backlog board these conventions now also govern
- [[tasks/restructure-coder-report-summary-then-interview]] — the coder's report shape, aligned to `status-report-format`
- [[decisions/adr-026-no-mutation-testing-library-prove-red-stays-hand-rolled]] — the sibling "manual audit → automated gate" ruling
- [[systems/testing-and-verification]]
- [[tasks/investigate-dual-home-parity-live-vs-scaffold]] — task 49, the dual-home drift across the conventions and README
- [[tasks/refresh-architecture-docs-for-tool-relaxation]] — task 58: the architect-owned refresh of the KB's own root docs after ADR-022
- [[tasks/assign-global-task-ids-and-create-registry]] — task 75: where the ID allocation procedure is written down
- [[tasks/extend-mover-reference-sweep-to-the-knowledge-base]] — task 81, the mover KB-sweep fix + ADR-number guard
- [[tasks/repair-task-links-outside-the-wiki-after-migration]] — task 77, the post-migration doc-link repair
- [[tasks/implement-task-folder-name-scheme-change]] — `0103`, which filed the `priority-is-rank-not-identity` convention
- [[tasks/disambiguate-the-frozen-history-clause]] — `0161`, the same convention page's own ambiguity
- [[tasks/decide-the-durable-citation-form-for-mutable-coordinates]] — `0160`, whose follow-up 1 adds a dual-homed `durable-citation-anchors` convention
  > ✅ **Dated note 2026-08-22 — the convention page LANDED 2026-08-21** and is dual-homed byte-identically; the bullet above is left byte-identical. See the ninth-convention section above. ⚠️ ~~**Its task `0171` is nonetheless still `🔄 In progress`**~~ ✅ *Corrected later the same day, 2026-08-22:* **`0171` CLOSED** — `✅ Done (agent-closed — not owner-verified)`, ⛔ **not owner-verified**, [[tasks/write-the-durable-citation-anchors-convention-page]]. The page shipping ahead of the row's close is unchanged as a fact — it stood that way for a day.
- [[tasks/write-the-durable-citation-anchors-convention-page]] — `0171`, the task that wrote the ninth convention page (dual-homed, `sha256` `2ef1f155…`, 233 lines) and repaired **23** displaced ADR citations with it; ⛔ closed agent-closed 2026-08-22, and ⛔ **the page is still enforced by nothing** (`0176`, open)
- [[tasks/record-the-canonical-merit-statement-form-in-the-convention-page]] — `0178`, the merit-statement grammar added to `priority-is-rank-not-identity.md`
- [[tasks/repair-the-three-decay-shapes-across-the-open-backlog-briefs]] — `0306`, the corpus-wide repair of the three ways a brief's own text rots
- [[tasks/append-a-dated-correction-note-to-adr-010]] — task `0143` — **the knowledge-base correction-note form**: ⚠️ drift / ⛔ reversal, placed **below** the claim, original left byte-identical, additions only, no `:NNN` into a mutable file, legend in a `- **Corrections:**` header item
  > ✅ **Dated note 2026-08-03 — this form now governs the VAULT as well.** Owner ruling, live via `AskUserQuestion` in a `/fkit-sprint-ship-loop` driver session, superseding the vault's own opposite wording (*"banner above claim"*, [[tasks/wiki-resync-for-the-lead-rename-and-menu-reorder]], `0141`). The bullet above is left **byte-identical** — its scope widened, its content did not. ⚠️ **`log.md` is outside the ruling**: append-only with no exceptions, so a correction there is a new dated entry, never a note at the claim.
  >
  > ✅ **And an ACCEPTED naming collision, ruled the same day — do not re-raise it and do not sweep.** *"Banner"* names both the **superseded** correction-note placement and a **live** device the vault still uses: page-top `⚠️ STALE` / supersession / collision blocks, and the skills' `⛔ Owner:` banners. The owner ruled the two uses **distinguishable in context**. ⛔ **Scope: the *naming* overlap only** — it does not re-open the placement ruling and does not bless *"banner above claim"* as a correction-note form, which stays superseded.
  >
  > ✅ **Dated note 2026-08-22 — the form is now IN THE SKILL, not only in these two task records.** [[tasks/teach-record-decision-the-dated-correction-note-form]] (`0198`, shipped 2026-08-15) added `## Correcting an accepted ADR — the dated correction note` to `claude/skills/fkit-record-decision/SKILL.md`, `+111 / −0`. ⭐ **That section is now the ONLY normative source for the git-based append-only proof** — `git diff --numstat` (expect `N  0`) plus `git diff -U0 <file> | grep '^-' | grep -v '^---'` (expect nothing). ⚠️ The earlier weaker guard `grep '^-[^-]'` **misses a deleted markdown list line** and was replaced for that reason; ⚠️ the replacement still **drops a deleted line whose text begins with `---`**, a recorded residual.
- [[tasks/correct-adr-010s-skills-for-role-source-of-truth-claim]] — task `0195` — the same form extended, and the owner's ruling that the header item gains a **continuation line** rather than being edited in place
- [[tasks/annotate-the-old-form-completion-flags-in-the-vault-log]] — task `0211` — **owner-ruled 2026-08-03: the vault's `log.md` is append-only with no exceptions.** A correction is a new dated entry naming its target by folder ID and durable anchor; originals stay byte-identical. Plus **"describe, don't quote"** — quote unsubstituted templates, never live paths, so a correction cannot itself become a dead pointer
- [[tasks/tighten-the-wiki-completion-flag-block]] — task `0173` — the wiki completion flag becomes folder-ID-only, and `:NNN` coordinates are banned from it outright
- [[tasks/update-the-docs-for-the-structure-check-capability]] · [[tasks/wiki-ingest-of-the-structure-check-design-report-and-companion-adr]] — tasks `0248`/`0249` (2026-08-07): ⚠️ **the clearest worked example of the knowledge-base / vault write boundary forcing a task split.** The design bundled docs and the vault ingest as one unit; **they have different exclusive write authorities and a brief carries a single mandatory `## Owner`**, so the wiki half became its own brief — the only place that filing departed from the design's unit boundaries, with its cause recorded rather than inferred
- [[tasks/repair-the-moved-folders-own-self-locators-in-task-done]] — *added 2026-08-29:* `0325`, which gave `/fkit-task-done` its self-locator repair rule and the locator-vs-frozen-evidence distinction (*"a historical record's claims are frozen; its links are not"*)
- [[tasks/remediate-the-dead-brief-paths-in-closed-review-ledger-headers]] — *added 2026-08-29:* `0168`, the 67-header backfill of the same class
- [[tasks/record-that-0250-discharged-0188s-d1-and-warn-off-the-reordering]] — *added 2026-08-29:* `0324`, and ⛔ **the accepted gap it names: a brief and a board row have NO header bullet to warn a reader, so a dated correction note below a live instruction can be missed and the instruction executed**
- [[tasks/widen-task-done-to-repair-a-brief-that-contradicts-a-landed-close]] · [[tasks/build-wiki-flag-convention-test]] — *added 2026-08-29:* `0229`, which opened the only sanctioned repair path for a brief whose status contradicts a landed close (⛔ hand-editing stays barred); `0154`, the first test that reads a `SKILL.md` body, pinning the wiki completion-flag convention
- *Added 2026-09-16 (sync `b4a1a52`→`c59f4d7`):* [[tasks/teach-the-roles-what-current-sprint-means]] — task `0339`: ⭐ **a new convention page, `sprint-status-vocabulary.md`**, the sibling of the task one
- *Added 2026-09-16 (sync `b4a1a52`→`c59f4d7`):* [[tasks/the-two-citation-sweeps-architecture-md-and-the-repo-wide-adr-line-class]] — task `0393`: the repo-wide `ADR-NNN:LINE` sweep across `knowledge-base/`, and ⭐ **the `mentioned` class that must be left byte-identical**
- *Added 2026-09-16 (sync `b4a1a52`→`c59f4d7`):* [[tasks/sprint-9-settle-architecture-mds-truth-and-sweep-the-citation-rot]] — the board that made `architecture.md` say only true things
- *Added 2026-09-16 (sync `b4a1a52`→`a351cb6`):* [[systems/backlog-convergence-and-the-k-measurement]] — ⭐ **a `reports/` record ingested for the first time in this vault's history.** No wiki page before it carried a `reports/` file as its `**Source**`; every earlier report reached the vault *through* its originating task page. ⚠️ **This one had no task to hang from** — it was written by a spawned producer on a direct owner ruling — and it demonstrates this page's own rule from the other side: ⛔ **a report is never promoted into `conventions/`**, but it is not thereby unfileable
- *Added 2026-09-16 (sync `b4a1a52`→`a351cb6`):* [[tasks/sweep-the-repo-only-claude-path-form-out-of-installed-facing-prose]] — task `0390`, whose sweep produced the must-match vs audience-adapted asymmetry recorded above
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`):* [[tasks/make-a-later-sprint-blocker-visible-0492-0495]] — `0495`, the eleventh convention
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`):* [[tasks/tidy-fkits-documents-after-adr-052-machine-paths-stale-pointers-adr-049-oqs]] — dated corrections across `reports/` and three ADRs
- *Added 2026-10-14 (sync `79a7dbf`→`baf6a4e`):* [[tasks/answer-a-question-typed-into-a-question-dialog-in-full-and-do-not-re-ask-in-the-same-turn]] — `0504`, the twelfth convention (`asking-the-owner.md`)
- *Added 2026-10-15 (sync `baf6a4e`→`96c7263`):* [[tasks/add-a-why-not-what-code-comment-rule-and-remove-the-rules-that-contradict-it]] — `0506`, the thirteenth convention (`code-comments.md`) · [[tasks/document-how-depends-on-lines-are-read-in-the-dependency-declaration-form-page]] — `0501`, the reading-rules section in `dependency-declaration-form.md` · [[tasks/fix-nine-stale-line-cites-and-claims-found-during-sprint-10]] — `0496`, dated notes on three ADRs
- *Added 2026-10-23 (sync `96c7263`→`5ccf2c2`):* [[decisions/adr-057-fkits-tests-cover-shipped-script-behaviour-only]] · [[decisions/adr-058-the-read-only-board-reader-ships-to-every-fkit-user-as-fkit-board-ahead-of-the-merge]] · [[tasks/clean-up-existing-code-comments-pilot-launcher-init-heal-0507-0508-0510]] — the comment rule applied to existing code
- [[tasks/make-code-comments-exceptional-in-coder-instructions]]
- [[tasks/reduce-redundant-code-comments-on-demand]]
