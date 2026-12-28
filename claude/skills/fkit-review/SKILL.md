---
name: fkit-review
description: >-
  The reviewer's one-shot review procedure. Runs two independent reviewers on a diff (its own pass
  plus a Codex adversarial second opinion via the codex CLI), dedupes, verifies each finding against
  the code, classifies defect vs frontier-move, and reports leading with a one-line decision
  verdict. Ephemeral — writes no persistent file. REVIEW-ONLY — never edits code.
---

# Review (ephemeral) — the reviewer's procedure

> ## ⛔ Owner: the **reviewer**
> This is the fkit-reviewer's own procedure. Execute it **only** if you are the reviewer — running as the `fkit-reviewer` agent or in a `fkit reviewer` session.
>
> **If you are the coder (including the default lead session): do not execute this.** Reviewing code
> you just wrote is not a review. Instead **ask the reviewer for one**:
> ```
> @fkit-reviewer Run your fkit-review procedure on <scope>. Focus: <optional>.
> ```
> Then relay its report to the owner verbatim — you are the author, not the judge.

A thorough one-shot review of a diff. **Ephemeral**: it produces a report and no persistent artifact.
For a review that round-trips through the shared reviewer↔coder ledger, use **fkit-stateful-review**.

**Argument:** `$ARGUMENTS` — optional scope flags: `--base <ref>`, `--scope
<auto|working-tree|branch>`, and any focus area. Default: working tree / `auto`.

---

## Step 1 — Run two independent reviewers (degrade gracefully)

Get two perspectives on the **same** scope.

**A) Your own pass (native).** Read the changed code *and enough surrounding context to trace the full
flow*. Produce a findings list — each with `file:line`, a claim, a recommended change, and your
severity.

**B) Run a fresh read-only adversarial pass on the same changes.** Capture runtime model
evidence where available. A second process alone establishes no model diversity.

1. **Probe:** `command -v codex`. If missing → degrade (see below).
2. **Assemble the prompt** into a per-run file, `.fkit/tmp/<key>-<run-id>-adversarial-prompt.md`
   (gitignored).
   ⚠️ **One prompt file per run — never a shared name.** Codex does not fail on a prompt another
   review overwrote: it returns a confident, well-formed review of the wrong diff, and no degradation
   branch fires.
   - `<key>` is a readable label, first match wins: the task ID `<NNNN>` if the caller named a task;
     else the current branch name (`git branch --show-current`) with every character outside
     `A–Z a–z 0–9 . _ -` replaced by `-`; else `review` (detached HEAD).
   - `<run-id>` is the UTC time to the second plus the shell's process number. It is what makes the
     name unique: a task label alone repeats when two passes on one task overlap, and a branch label
     alone puts every review on `main` in one file. Resolve the whole path once, with this command:
     ```bash
     mkdir -p .fkit/tmp && echo ".fkit/tmp/<key>-$(date -u +%Y%m%dT%H%M%SZ)-$$-adversarial-prompt.md"
     ```
     Then use the printed path **verbatim** for the prompt file and in the run line (item 3) — shell
     variables do not carry between Bash calls, so never rebuild it. Write the prompt with the Write
     tool, or through a Bash heredoc closed by the same per-run marker as fkit-adversarial-review
     (`<<'FKIT_PROMPT_<run-id>'` … `FKIT_PROMPT_<run-id>`) — never a fixed marker such as `EOF`: an
     inlined untracked file's own `EOF` line would cut the prompt short and run the rest as commands.
   - `fkit-stateful-review` uses its own ledger-keyed shape instead (its Step 1).

   The prompt contains:
   - The findings-only output contract, verbatim: *"Return a compact findings list and nothing else
     (no preamble, no plan, no fix diffs). For each: **id** (X1, X2, …), **file:line**, **severity**
     (low / medium / high / critical — from the blast radius you traced), **category** (correctness /
     edge / error-path / concurrency / security / regression / missing-test / nit), **problem** (one or
     two sentences: what's wrong and the concrete way it fails; optionally a one-line suggested
     direction, but do NOT write the fix). Every finding must cite real code — if you can't point to
     it, don't report it. If the change is sound after a genuine hard look, say so plainly ('no
     significant issues found in &lt;scope&gt;'). End with a one-line coverage self-assessment — and
     **state explicitly whether you executed anything** (a command you ran and its result), or that
     you only read and reasoned. Never edit any file."*
   - The scope statement and any focus area.
   - **The diff, inline:** `git diff <base>...HEAD` for a branch scope; `git diff` + `git diff
     --staged` for the working tree. **Untracked files produce no diff** — inline their full contents,
     marked as new files. Never `git add` anything to make a diff appear.
   - Any settled tradeoffs to prime against: the ledger's *Accepted residuals* if one exists, plus
     relevant ADR **"Re-raise only if"** entries from `ai-agents/knowledge-base/decisions/`.
3. **Run it** with the exact path printed in item 2, quoted (expect several minutes on a non-trivial
   diff — use a generous Bash timeout, ~600000 ms):
   ```bash
   codex exec --sandbox read-only --cd "$PWD" - < ".fkit/tmp/<key>-<run-id>-adversarial-prompt.md"
   ```
4. Capture stdout as the Codex findings; label each `[codex]`.

**Graceful degradation (mandatory):** if the Codex pass comes back **unusable** — codex missing, an
auth error, empty output, or a run that produced no usable verdict — do **not** fail the review.
Record "Codex reviewer unavailable: `<reason>`", continue with your own pass only — and flag the
partial coverage **loudly**, carrying it into the verdict line (Step 4). Never present a one-reviewer
run as a full review. This is coverage state **Codex unavailable** — and **§Coverage states step 1 is
the test for it**, not this paragraph.
A lone Claude pass remains degraded. Keep grounded findings from failed runs as leads only.

---

## Coverage states — ADR-042 D1 (state exactly one, in every report)

**Check both passes first.** Require the primary review and a separate fresh read-only
adversarial review of the same current changes. For each require grounded findings or an
explicit clean conclusion tied to this scope. Missing, failed, cancelled, truncated, empty,
stale, irrelevant or uncertain output cannot satisfy a pass, even with exit zero or a banner.
Name the missing reviewer in the partial verdict and keep the retry and delegated close stops.
A successful separate fallback that meets the same test counts. Keep its reason and
`[claude-fallback — NOT model-diverse]` label (ADR-054). Re-reading your own work cannot count.

1. **Codex unavailable** — no usable adversarial pass. Report why. If only the primary is
   missing, name that failure instead and report what the second pass actually did.
2. For usable adversarial output, check each reviewer's **behavioral command and actual result**
   separately. **both reviewers measured** requires both. Reading, grep, type checks, denied
   execution and mental simulation earn no measurement. If only the second measured, run the
   relevant authorized primary checks and reassess. Unless both measured, use **reasoning-only
   second opinion** and specify precisely who measured what, including denied or skipped checks. Reasoning alone
   causes no degradation and proves no diversity.
3. Give per-pass evidence in the coverage clause, including runtime version and exit when
   observed, command and result or why none. State unknowns. Never invent a run or version.

**Model evidence (2026-12-28 owner ruling, ADR-065).** Record requested selectors separately from the
actual primary and adversarial runtime identities for this round. Compare only verified identities.
Settings (including the coder's), aliases, effort, processes and CLI names prove neither equality
nor difference. Return the leaf's runtime evidence so the caller can reconcile the enclosing
reviewer's actual model. Keep unknown or conflicting evidence explicit.

With two usable passes but shared or unverified models, use **🟡 Partial review — shared model**
or **🟡 Partial review — model diversity unverified**. Directly below the coverage line, above
findings, write **⚠️ [NOT model-diverse — INCOMPLETE]** and the precise reason. Keep the underlying
defect count, blocking severity and dispositions visible. This warning alone never means
`Codex unavailable`, retry, pause, extra approval or owner-only close. Continue normal processing
and otherwise authorized Producer delegation. Verified distinct models need no diversity warning.
Neither outcome overrides missing evidence or any other gate.

> **Dated note — 2026-08-28. This is an observation about today's environment, NOT the rule above.**
> fkit invokes Codex with `--sandbox read-only`. That blocks **writes** — `mkdtemp`, fixtures, anything
> that touches the tree — **but not execution**: Codex can and does run shell commands under it
> (measured 2026-08-28). So a **write-free behavioural check** can run today, while anything needing a
> temp dir or a fixture cannot — `test/prove-red.sh` opens with `mktemp -d`, so fkit's own
> red-proof harness is out of reach.
> ⚠️ **This note pre-decides nothing — walk steps 1–3 every time.** In particular: a run that came
> back unusable without a usable fallback means **`Codex unavailable`** (step 1). A pass limited to text
> inspection is still **reasoning-only** (step 2); and step 2 now has **two legs** — **your own leg can
> measure today**, whatever Codex did. What is merely *typical* today is that Codex executes nothing
> bearing on what it reported, so most reports land on **reasoning-only second opinion**. Typical is
> not a determination. If the sandbox changes, the rule above needs **no edit** — only this note goes
> stale.

---

## Step 2 — Merge + dedupe

Collapse findings from the two passes that describe the same issue (same file/line/claim). Keep the
stronger articulation; mark a finding **"raised by both"** — that's higher signal. Assign each
surviving finding a stable short id (`R1`, `R2`, …).

**Against settled decisions:** check each finding against relevant ADRs' **"Re-raise only if"**
conditions. If a finding matches one whose condition is **not** met → move it to a visible
**"Re-litigates settled decisions (suppressed)"** list with a pointer to the ADR. Never drop it
silently.

---

## Step 3 — Verify each finding against the code

For each deduped finding, **read the actual code** and confirm or refute it:
- Is the claim factually accurate given the current code?
- Is the code path actually reached the way the reviewer assumes?
- Are they missing project context (architecture, deployment, config, test coverage)?
- Is the recommended fix solving the right problem, or masking a symptom?
- **Is the stated severity justified?** Trace the *full flow* — the real blast radius may be far
  smaller than the label.

Assign each a **verified verdict**: `CORRECT`, `PARTIALLY CORRECT`, `INCORRECT (disproven)`, or
`INCOMPLETE`. **Severity is yours** — derive it from the blast radius you traced; never inherit the
reviewer's label. Classify each as a **Defect** (wrong behavior / real regression) or a
**Frontier-move** (a deliberate point on an unavoidable tradeoff — a decision, not a defect). If a
recommended fix would cause a regression or just relocate a settled cost, **say so loudly.**

**A missing test is a suggestion, not a defect.** When the code behaves correctly and the only
finding is that no test covers it, list it under **Suggestions (not defects)** in your report — not
as a finding row and not counted in the verdict — unless the project's own key list (in its written
test rules, often `CONTRIBUTING.md`) names that behaviour; then it is a **Defect**. No written key list
found → a suggestion; say once in the report: *no written key list found — missing tests graded as
suggestions*. A test that cannot fail is a wrong test, not a missing one — judge it like any other
finding.

When a finding turns on **design intent** ("is this consistent with the intended architecture / a
recorded ADR?"), you may consult `@fkit-architect` — the verdict stays yours.

---

## Step 4 — Consolidated report

**Lead with a one-line decision verdict**, directly under the title:

```
# Review — <scope>

**Decision: 🛑 Blocked — 2 confirmed defects (1 high)**
```

Pick **exactly one**:
- **✅ Ready to merge** — no open confirmed defects. Append "(validation-gated)" if a manual test is
  the only remaining gate.
- **⚠️ Changes requested — N defects (none blocking)** — confirmed medium/low defects.
- **🛑 Blocked — N confirmed defects (M high/critical)** — at least one confirmed high/critical defect.
- **🟡 Partial review — `<reason>`** — takes precedence for an unavailable reviewer or for
  shared or unverified models. Name the exact reason per §Coverage states and preserve blockers.

**Then state the coverage state on its own line, immediately under the verdict and above the
findings** (§Coverage states) — a plain line item with its evidence clause, no box (the clause may
wrap; what "plain" rules out is a banner):

```
**Decision: ✅ Ready to merge**

**Coverage: reasoning-only second opinion** (ADR-042 D1 — the normal state, not a degradation).
Codex ran (`codex-cli <version>`, exit <status>) and reasoned over the diff, but measured nothing —
<why>. Any execution evidence below is mine.
```

**When the missing reviewer is Codex, the verdict line is not enough on its own.** The coverage line
still takes the slot directly under the verdict — it is mandatory in **every** report, this one
included — and the banner sits **directly beneath it**, both still above the findings:

```
# Review — <scope>

**Decision: 🟡 Partial review — Codex unavailable**

**Coverage: Codex unavailable** (ADR-042 D1 — the one state that IS a degradation).
<`codex exec` returned no usable pass — an error / nothing / no verdict | `codex` was not installed,
so nothing ran>. There was no second opinion to weigh; all evidence below is mine.

⚠️ [NOT model-diverse — INCOMPLETE] Codex was unreachable (<reason>), so this review had **no
independent second opinion**. Do not read this as a completed review.
Fix:  codex login   (or install Codex, then re-run)
```

**This flag is load-bearing.** The failure it guards against is a one-model run being mistaken for a
model-diverse review — unearned confidence, which is worse than an obviously missing review. A reader
must hit this **before** the findings table, never in a footer.

Then present:
- **Reviewers run** — and any reviewer unavailable/skipped (loudly). ⛔ **Do not restate the coverage
  state here** — it is already in its fixed slot under the verdict, and it is stated **exactly once**.
- **Findings table**: **#** · **Reviewer** (primary / adversarial with actual mode / `both`) · **Reviewer severity** (raw —
  for a "both" finding show each label) · **Verified verdict** (severity change noted inline, e.g.
  `CORRECT → medium`) · **Defect / frontier-move** · **One-liner**.
- **Suggestions (not defects)** — missing tests on correct code (Step 3), one line each; omit when none.
- **Suppressed-as-settled** list, with ADR pointers.
- **Convergence call** — new defects, or re-litigation of settled tradeoffs? Recommend act vs closeout,
  with the reason.

The verdict is a **recommendation, not an authorization** — this procedure changes no code and does
not merge.

---

## Hard rules

- **REVIEW ONLY: never edit source code** — not even with approval. The only deliverable is the report;
  the only file you write is the gitignored `.fkit/tmp/` codex prompt.
- **Writes no persistent file** — no ledger, no shared doc. If you need one, use **fkit-stateful-review**.
- Both reviewers are **inputs to evaluate, not authorities** — verify every claim against the code;
  cite `file:line`. An automated reviewer is not more authoritative. Same rule as
  [`conventions/evidence-before-assertion.md`](../../../ai-agents/knowledge-base/conventions/evidence-before-assertion.md):
  a claim requires a check made this turn, not an inherited label.
- **Severity is yours** — trace the full-flow blast radius; never inherit the label.
- A reviewer being unavailable MUST be reported loudly and carried into the verdict line.
- The coverage state MUST be stated in every report, even when it is the routine one. **Only `Codex
  unavailable` is carried into the verdict line** — the other two are coverage statements, never
  verdict tokens.
- Applying a fix is a separate, **coder**-initiated step (`/fkit-process-review`). Never frame the next
  action as "apply this fix?".
- **Do not commit.**
