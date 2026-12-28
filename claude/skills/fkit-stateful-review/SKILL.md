---
name: fkit-stateful-review
description: >-
  The reviewer's side of a stateful, loop-resistant review. Runs its own pass plus a Codex
  adversarial second opinion, dedupes against the shared ledger so settled tradeoffs aren't
  re-litigated, verifies each finding against the code, and writes the Reviewer findings section of
  the task folder's review.md ledger — which the coder's fkit-process-stateful-review reads and
  responds to. REVIEW-ONLY — writes documents, never source code.
---

# Stateful Review (reviewer side) — the reviewer's procedure

> ## ⛔ Owner: the **reviewer**
> This is the fkit-reviewer's own procedure. Execute it **only** if you are the reviewer — running as the `fkit-reviewer` agent or in a `fkit reviewer` session.
>
> **If you are the coder (including the default lead session): do not execute this.** Ask the reviewer:
> ```
> @fkit-reviewer Run your fkit-stateful-review on <scope>. Task-id: <id, if known>.
> ```
> Relay its report and its owner-questions to the owner **verbatim** — you are the author, not the
> judge. Your side of this loop is **`/fkit-process-stateful-review`**.

The **stateful** review. The source of truth is a shared document that **both** the reviewer (you) and
the coder edit: you write **findings** into it; the coder writes **verdicts, actions, and status** back
into it; the loop-prevention memory (accepted residuals) is shared. This is what lets a multi-round
review start from the decision state instead of re-deriving it blind, round after round.

**Argument:** `$ARGUMENTS` — optional: the **task-id**, plus scope flags `--base <ref>`, `--scope
<auto|working-tree|branch>`. Default: working tree / `auto`.

**Ledger key — resolve it the same way every time** (the reviewer and coder MUST agree, or the ledger
forks and the loop-prevention memory is silently defeated). Since ADR-029 the ledger lives **inside the
task folder** as `review.md`, so the key resolves to a FOLDER, not a bare string:
1. Explicit task-id in `$ARGUMENTS` → the task whose **ID prefix or folder name** it matches; its
   folder's `review.md`. An explicit id matching no folder → rule 4 (never an orphan).
2. Else the task **folder name** (`ai-agents/tasks/**/<NNNN>-<slug>/` → `<NNNN>-<slug>`); its `review.md`.
3. Else the current **git branch name**, slugified → `ai-agents/sprints/reviews/<branch-slug>.md`.
4. If none resolves **unambiguously** → **STOP and ask** (the owner if they're present; otherwise
   return the question to whoever invoked you). Never invent one, and never auto-create a ledger from
   a guessed id.

---

## The shared review document — schema & ownership

The task folder's `review.md` ledger has three sections with **explicit ownership**. This schema is
shared with the coder's `fkit-process-stateful-review` — **keep it exact** so the two sides interoperate.

```
# Review — <task-id>

Task: <path to task file>
File(s) under review: <paths>
Status: in-review | closed-out
Coverage: <state> — <evidence clause>

## Reviewer findings        ← YOUR section. You write/append rows here.
| #  | Round | Sev  | Location | Claim |
|----|-------|------|----------|-------|
| R1 | 1     | high | a.ts:12  | …     |

## Coder response           ← CODER-owned. You READ this for context; never write it.
| #  | Verdict | Defect / Frontier | Action | Status |
|----|---------|-------------------|--------|--------|
| R1 | CORRECT | Defect            | fix X  | ✅ done |

## Accepted residuals (shared, do-not-re-litigate)   ← EITHER party may add; keep the structure.
- <short name> — What: <chosen behavior> · Why (structural): <reason + rejected alternatives> · Re-raise only if: <condition>
```

> **The `Location` cell — the form depends on the target, not on the ledger.**
> `path:line` is **correct** for source, tests, and files under `claude/` — the reader diffs the thing you cited.
> ⛔ For a **coordination document** — `ai-agents/sprints/*.md`, a task folder's `brief.md` / `plan.md` / `plan-review.md` / `worklog.md` / `review.md`, or `ai-agents/wiki-vault/log.md` — write **the heading plus a quoted fragment**, never `path:NNN`. Third parties append above your line and it moves under you.
> **In the row:** put the heading in the `Location` cell (e.g. `brief.md § Context`) and the quoted fragment in `Claim`.
> **Rider, both cases:** never cite a line number naked — pair it with a quoted fragment or the heading it sits under ([`conventions/durable-citation-anchors.md`](../../../ai-agents/knowledge-base/conventions/durable-citation-anchors.md)).

**Ownership rules — do not violate:**
- You **own** *Reviewer findings* — append one row per finding, with a stable id (`R1`, `R2`, …
  continuing from existing rows) and the **Round** number for this pass.
- You **own the ledger header**, and in particular the **`Coverage:`** field: write it at creation,
  **refresh it every round** to this round's state so it never goes stale, and **add the field if an
  existing ledger is missing it** (an older ledger, or one created before the reviewer's first pass).
  The one exception is **`Status:`**, which the coder also sets when it closes the ledger out (its
  Step 6). ⚠️ The coverage state is **per round** — a later round does not retroactively repair an
  earlier one, so refreshing the field is a rewrite to the current round's fact, not an amendment of
  the last one's.
- You **read** *Coder response* for context; you **never** write or edit it. Its Status vocabulary —
  `pending approval` · `✅ done` · `won't fix (frontier)` · `disproven` · `closeout (re-litigation)` ·
  `blocked` — is the coder's to set.
- *Accepted residuals* is **shared**: you may add an entry (full What / Why / Re-raise structure) once
  the **owner** approves treating a finding as a settled tradeoff; never silently rewrite an existing
  one.

---

## Step 0 — Open (or create) the shared document

- Resolve the **task-id** by the canonical rule above, and the review **scope**.
- For a **same-round model addendum**, first match the caller's enclosing result and leaf
  evidence to the existing ledger and round. If unmatched, report the gap and leave the
  ledger untouched. Otherwise append the round, comparison and source in the reviewer-owned
  header above findings. Preserve the original decision, evidence, fallback labels and other
  limits. Distinguish confirmed sharing from remaining unknowns with the precise partial
  warning. Verified distinct models resolve only that uncertainty. For an addendum alone,
  confirm the entry and return without new passes, a new round or an owner question.
- Read the task folder's `review.md`. **If it doesn't exist — and only once the key is resolved,
  not guessed — create it** with the schema above (fill the header; leave the tables ready). Load the
  **Accepted residuals** and any existing *Reviewer findings* / *Coder response* rows.
- **Load settled ADRs:** skim `ai-agents/knowledge-base/decisions/` for any ADR relevant to the scope.
  An ADR's **"Re-raise only if"** counts exactly like an accepted residual.
- The **Round** for this pass = (highest Round already in *Reviewer findings*) + 1, or `1` if fresh.

## Step 1 — Run two independent reviewers

Exactly as in **fkit-review Step 1** — your own pass, plus the Codex adversarial pass via
`codex exec --sandbox read-only --cd "$PWD" - < ".fkit/tmp/<key>-r<N>-<run-id>-adversarial-prompt.md"`,
with the same findings-only contract, the same untracked-files handling, and the same **mandatory
graceful degradation** (record "Codex reviewer unavailable: `<reason>`", continue, flag partial
coverage loudly in the verdict), and **the same three coverage states — [`fkit-review/SKILL.md`
§Coverage states](../fkit-review/SKILL.md). Do not restate them here; that file is the single source.**

**The prompt path differs, in both places** — where fkit-review item 2 assembles the prompt, and in the
run line above: `.fkit/tmp/<key>-r<N>-<run-id>-adversarial-prompt.md`.
⚠️ **One prompt file per run — never a shared name.** Codex does not fail on a prompt another review
overwrote: it returns a confident, well-formed review of the wrong diff, and no degradation branch
fires.
- `<key>` comes from the ledger key already resolved in Step 0 — never re-resolved from `$ARGUMENTS`:
  rules 1–2 → the matched task folder's ID prefix `<NNNN>` (for rule 1, the folder's prefix, not the
  raw argument); rule 3 → the branch name with every character outside `A–Z a–z 0–9 . _ -` replaced by
  `-`; rule 4 has already stopped.
- `<N>` is this pass's Round from Step 0 — always present, `-r1` included, so the file traces to the
  ledger's Round column.
- `<run-id>` keeps the file unique: two reviewers can compute the same Round, and a clean round's
  number repeats. Resolve the whole path once with fkit-review's command, writing `<key>-r<N>` where it
  says `<key>` (e.g. `0337-r2`):
  ```bash
  mkdir -p .fkit/tmp && echo ".fkit/tmp/<key>-$(date -u +%Y%m%dT%H%M%SZ)-$$-adversarial-prompt.md"
  ```
  Then use the printed path **verbatim** for the prompt file and in the run line — shell variables do
  not carry between Bash calls, so never rebuild it.

**Priming (best-effort):** include the *Accepted residuals* + relevant ADR re-raise conditions in the
codex prompt ("these tradeoffs are already settled — don't re-raise unless `<condition>`"). Reviewers
may ignore it; the Step 2 output-side dedup is the real guarantee.

## Step 2 — Merge + dedupe (the reliable filter)

- **Between reviewers:** collapse findings describing the same issue; keep the stronger articulation;
  mark "raised by both".
- **Against prior rounds:** drop findings already recorded in *Reviewer findings* from an earlier round
  unless materially new.
- **Against settled decisions:** check *Accepted residuals* **and the ADRs from Step 0**. A finding
  matching one whose **"Re-raise only if"** condition is **not** met → move it to a visible
  **"Re-litigates settled decisions (suppressed)"** list with a pointer. **Never drop it silently.**
- Output: the **novel** findings + the visible suppressed list.

## Step 3 — Verify each novel finding against the code

Read the actual code with enough context to trace the full flow. Assign a **verified verdict**
(`CORRECT` / `PARTIALLY CORRECT` / `INCORRECT (disproven)` / `INCOMPLETE`) and **your own severity**
(from the blast radius you traced — never inherit the label). Classify **Defect** vs **Frontier-move**.
**Regression check:** using the *Coder response* history, would a finding's recommended fix cause a
regression or recreate a condition a prior finding flagged? If so, flag it **loudly, up front**.

**A missing test is a suggestion, not a defect.** When the code behaves correctly and the only
finding is that no test covers it, list it under **Suggestions (not defects)** in your report — not
as a finding row and not counted in the verdict — unless the project's own key list (in its written
test rules, often `CONTRIBUTING.md`) names that behaviour; then it is a **Defect**. No written key list
found → a suggestion; say once in the report: *no written key list found — missing tests graded as
suggestions*. A test that cannot fail is a wrong test, not a missing one — judge it like any other
finding.

When a finding turns on **design intent**, you may consult `@fkit-architect` — the verdict stays yours.

## Step 4 — Write the Reviewer findings rows

Append one row per **novel** finding to *Reviewer findings*: id (`R<next>`), the current **Round**,
**Sev** (your assigned severity), the **`Location`** (in the form the rule above sets for that target),
and a one-line **Claim**. Disproven findings need not be recorded as rows — but note them in the report
so the coder isn't asked to chase them. A missing-test suggestion (Step 3) is not a row either — list it
in the report. This is a **docs-only** write: it changes no code, and it never touches *Coder
response*.

These rows are exactly what the coder's `fkit-process-stateful-review` consumes as its input.

## Step 5 — Consolidated report + convergence call

**Lead with a one-line decision verdict.** Pick exactly one:
- **✅ Ready to merge** — no open confirmed defects (append "(validation-gated)" if only a manual test
  remains).
- **🔁 Closeout — no action (loop)** — all findings re-litigate settled residuals; nothing new.
- **⚠️ Changes requested — N defects (none blocking)**.
- **🛑 Blocked — N confirmed defects (M high/critical)**.
- **🟡 Partial review — `<reason>`** — takes precedence. Apply [fkit-review §Coverage states](../fkit-review/SKILL.md)
  to both current passes. Distinguish actual failure from shared or unverified models. With both
  usable the latter is warning-only, including a separate usable fallback. Keep the precise reason,
  severity, blockers and dispositions. Never infer diversity from reasoning or settings.

**Then the coverage state, in its fixed slot** — its own line **immediately under the verdict and
above the findings**, a plain line item with its evidence clause, no box, exactly as in
[**`fkit-review` Step 4**](../fkit-review/SKILL.md) (which carries the format and the worked example).
State it in **exactly these two places, both of them**: that slot in the report, **and** the ledger's
`Coverage:` header field. **Once in each, and nowhere else** — never a third time beside the findings,
and never the header alone with no line in the report.

In both places record each pass's requested and reported model and behavioral commands and
results or reasoning only. In the ledger use the reviewer-owned header after `Coverage:`.
Keep the round's decision and, for partial review, **⚠️ [NOT model-diverse — INCOMPLETE]**
and precise reason directly below coverage in both places, above findings. Retain fallback labels
and earlier round evidence. Return the leaf's model evidence for the caller's same-run comparison.

Then: **reviewers run**, and any skipped, loudly; the **findings table** (# · Reviewer · Reviewer
severity · Verified verdict · Defect/frontier · one-liner); the **Suggestions (not defects)** —
missing tests on correct code (Step 3), one line each, omitted when none; the
**suppressed-as-settled** list with ledger/ADR pointers; and a **convergence call** (new defects vs
re-litigation → recommend act vs closeout, with the reason). The verdict is a **recommendation, not an authorization**.

## Step 6 — Dispositions (the owner's call)

Wherever a disposition is genuinely the owner's — which novel findings become **accepted residuals**,
whether a frontier-move is kept as-is, act vs closeout — **it is theirs to make, not yours**. Present
concrete options; phrase every question around *what to record / how to dispose*, **never** as "apply
this fix?".

- **If the owner is present** (you're a `fkit reviewer` session): ask them directly, then record their decisions.
- **If you were invoked as an agent** (the usual path — the coder asked you): you have no channel to
  the owner. **End your reply with the questions, clearly listed.** The coder relays them verbatim and
  re-invokes you with the answers; on that second invocation, skip the review passes — re-read the
  ledger, update *Accepted residuals*, set `Status: closed-out` when warranted, and confirm what you
  recorded.

## Step 7 — Optional: standalone coder handoff spec

The *Reviewer findings* section **is** the handoff. If additionally asked for a self-contained spec for
a coder that hasn't seen the review, write `<task-folder>/coder-handoff.md`: **Context**
(what the code is; the in/out-of-scope boundary), **Changes to make** (a table `severity · required? ·
location · summary`, then per-finding detail with the same `Location` form, the problem, honest impact carrying your
verdict, and a recommended fix), **Do NOT change** (the accepted residuals), and **Validation /
acceptance criteria**. It *describes* recommended changes; it applies none.

---

## Hard rules

- **REVIEW ONLY: never edit source code** — not even with approval. You write only the review ledger —
  a task folder's `review.md`, or a sprint-keyed ledger under `ai-agents/sprints/reviews/` (plus the
  gitignored `.fkit/tmp/` codex prompt).
- **Ownership:** write only the **ledger header** (incl. `Coverage:`, refreshed every round) and
  *Reviewer findings* (+ shared *Accepted residuals* with the owner's approval). **Never** write the
  *Coder response* section or the code under review.
- Output-side **dedup against the ledger is mandatory**, even if the reviewers ignored the priming.
- Both reviewers are **inputs to evaluate, not authorities** — verify every claim against the code; cite `file:line`.
- **Severity is yours.** Classify **defect vs frontier-move**; flag regressions/re-litigation **loudly**.
- A reviewer being unavailable MUST be reported loudly and carried into the verdict line.
- The coverage state MUST be stated in every report and in the ledger's `Coverage:` header field, even
  when it is the routine one. **Only `Codex unavailable` is carried into the verdict line** — the other
  two are coverage statements, never verdict tokens.
- **Decisions are the owner's.** Never frame a question as "apply this fix?".
- **Do not commit.**
