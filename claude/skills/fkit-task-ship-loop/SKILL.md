---
name: fkit-task-ship-loop
description: >-
  The coder's autonomous brief-to-hand-off loop. Takes one backlog task from its brief through plan
  → build → verify → stateful review → ready to close, running autonomously after the applicable
  release gate and stopping for the owner at the "important questions". Since
  ADR-033 it closes nothing itself: its terminal act is routing the close to the producer, which
  writes the agent-closed marker. Session-only; refuses a spawned/headless invocation.
---

# Task Ship-Loop (coder side)

> ## ⛔ Owner: the **coder**
> **Check the launcher-supplied runtime mode first.** Only an interactive `fkit coder` session with
> the owner reachable may run this procedure.
>
> **Refuse immediately** in a headless invocation, a spawned consult, or any other role. Report
> “The task ship-loop requires an interactive `fkit coder` session.” End the turn before parsing
> arguments, reading the brief, resolving the review switch, loading the planner, consulting anyone,
> or writing anything. This invocation returns only the refusal, with no plan.
>
> To ship a task, open a coder session and run the loop there:
> ```
> fkit coder
> /fkit-task-ship-loop <brief-path>
> ```

> ## ⚠️ This skill closes nothing itself — it hands the close to the producer.
> **Read what that does and does not fix.**
> Since [ADR-033](../../../ai-agents/knowledge-base/decisions/adr-033-task-movers-are-producer-only-reversing-adr-025.md)
> the task movers are **producer-only** and hook-enforced (ADR-018). The loop's terminal act is to
> **route the close to `fkit-producer`** — it never invokes `/fkit-task-done` itself. The **producer**
> writes `✅ Done (agent-closed — not owner-verified)`.
>
> **Understand what that composes into.** ADR-019 sold this loop's autonomy on **two** human gates: plan
> approval up front, and an owner-only close at the end. ADR-025 removed the second one, and **ADR-033
> did not restore it** — it moved the close to a different *agent*, not to a human. What ADR-033 buys is
> separation of the closing **identity**: the coder can no longer flip its own board green under its own
> identity, and the runtime denies it if it tries. What it does **not** buy is prevention — ADR-033
> §The limit says so plainly: a coder that spawns a producer to close is still *"the coder marks its own
> work done with an extra hop"* (ADR-033 §The limit, quoting ADR-025). Laundering path **L1 — "the
> confused optimist"** survives, one hop longer.
>
> **Claude retains the mandatory human plan gate.** Codex follows ADR-064 below. Treat every doubt
> about scope as a reason to stop, not a reason to proceed — there is no second checkpoint to catch what
> you get wrong here.

## Direct interactive Codex release

Codex ship policy: ADR-064/v3

On either entry route, including direct selection, first call
`fkit_skill({name: "fkit-task-ship-loop"})` to activate the loop before planning or asking.
Only in the actual interactive Codex Coder session, apply the matching runtime release instructions
and these overrides throughout. Keep the existing Claude gate and other workflows. Check the exact
invocation, owner authorization, task, board, dependencies and deliverable before starting. Require
one valid launcher switch. Stop on missing, mixed or contradictory switch or policy evidence.
Invocation --no-plan-review overrides a valid default-on session. Session off stays off and
--plan-review is a no-op. Keep the resolved reason through the run.

1. Use the identity, eligibility, grounding and nested planning steps below. For Codex, reread
   the relevant brief, board row, dependencies and records before release, writes, dispatch and
   resume. Stop on changes, conflict, competing ownership or missing evidence. Only the driver
   asks unresolved decisions. Pass `shipLoop: "fkit-task-ship-loop"` to each loop form.
   Stop on missing passes, refusal, decline or cancellation. On failure at either form step
   (including the five-minute timeout per step, uncertain delivery, RPC errors and unusable
   replies), pause dependent work and immediately offer the owner an explicit retry under
   ADR-066. Only on a fresh request after the previous form ends, reopen the full identical
   decision in this live loop with fresh IDs. No chat fallback or implied consent. Require the
   actual answer. For explanation requests or typed questions, explain in chat and end the
   turn. Answer further questions the same way. On the next decision turn repeat the same
   form and wait for its answer, even after retry or a chat “yes”. Only if form support was
   absent before asking may chat settle the decision.
   Before retry and again before continuing, recheck scope, task, plan, review,
   authority, records, status and decisions. Stop on drift, conflict or missing evidence.
   Keep the full plan package, exact bytes and review checks. Repeat required reviews on
   every revision. Preserve each fkit-plan-task round and its exact pass blobs, findings and banners.
   Keep the review partial if any round was partial. Preserve the board drift report and the owner's placement decisions.
2. Step 3 presents the complete final package once. Plan-only stops there. If manual confirmation
   or an explicit gate applies, wait for actual approval. Otherwise continue on the original
   live execution authority without a generic approval question. Stop on ambiguity. The gate is
   instructional. No source, task artifact or status writes before release, including failure
   and rejection. Keep previous records.
3. Step 4 follows the runtime release order. Preserve and verify prior plan history, then write
   the exact plan, append the review attempt when on, and append worklog authority before either
   status edit. Include the plan blob in the review attempt. Verify both status changes before
   Build. Any failed write stops. Record the release basis in the evidence packet, including any
   actual approval, channel and UTC. Use the released plan as the in-plan boundary throughout.
4. On resume require the same live run, matching evidence and resolved decisions. Never fall
   back to an earlier gate to repair a missing or conflicting record. Apply the close checks
   in step 9 with the runtime's read-only moved-folder rule, including after a partial move.
   Record verified completion outside the moved folder in .fkit/state under root, task and
   attempt. Keep the producer intent and retry only after a confirmed unmoved folder and an
   ended call. Stop on uncertain writer, inconsistent evidence or failed recovery.
   On a guarded Done resume inspect read-only, including the declared parent and all mover
   changes. Require the same live run and recorded intent. A missing report stops completion.

These rules replace conflicting switch, plan-approval, revision, failed-write, resume, status
and reporting instructions below in Codex only. Keep verification, review and judgment stops.

## Code review and close eligibility

Require both the primary and a fresh separate read-only adversarial pass on the current changes.
Each must return grounded findings or an explicit scoped clean conclusion. A separate usable
fallback counts with its label. Missing, failed, cancelled, empty, truncated, stale or irrelevant
passes still require the unavailable-review path. A single Claude pass cannot count as two.

Compare actual runtime models for this round, including the enclosing reviewer result.
Keep selectors separate and unknowns explicit. With both passes usable but shared or unverified
models, carry 🟡 Partial review and ⚠️ [NOT model-diverse — INCOMPLETE] with the precise reason
above findings from ledger through processing, worklog, handoff and owner report. Preserve severity,
dispositions and each pass's behavioral commands and results or reasoning only (ADR-042).
No diversity-only retry, pause, extra approval, direct Producer session or owner-only close.
Keep every other gate, including green checks, resolved findings, judgment stops and approvals.
Proceed with the authorized Producer `/fkit-task-done` handoff. Verify required intent, move,
report and `(agent-closed — not owner-verified)` before counting a close.

On authorized resumption of older work, cite the conflicting clause and the 2026-12-28 owner
ruling. Recheck current evidence and record only diversity withholding as superseded. Retain
all independent restrictions including live-use limits. Never rewrite history or migrate authority.

## Overview

This skill runs one backlog task **from brief to ready-to-close** with **minimal owner involvement**. The
owner starts the loop and may **walk away** after release; the loop ships the task
autonomously, ending its turn only at an "important question", and **routes the close to the producer**.
It is the operating model settled in
[ADR-019](../../../ai-agents/knowledge-base/decisions/adr-019-autonomous-coder-ship-loop-default-autonomy-owner-gates.md)
§Decision 5, **twice amended**: by
[ADR-025](../../../ai-agents/knowledge-base/decisions/adr-025-spawned-agents-may-invoke-the-task-movers.md)
(which removed the owner-only done-gate) and then by
[ADR-033](../../../ai-agents/knowledge-base/decisions/adr-033-task-movers-are-producer-only-reversing-adr-025.md)
§3 (which turned the coder's self-close into a producer route) — plus the owner-approved design spec
[`reports/2026-07-17-design-task-ship-loop-skill.md`](../../../ai-agents/knowledge-base/reports/2026-07-17-design-task-ship-loop-skill.md)
(rev 3, §11).

**Say the cost plainly** (ADR-033 §Consequences): **autonomous shipping now ends at a producer hand-off,
not a green board.** The loop's autonomy is narrower than ADR-019 first granted — one more hop, one more
agent, before a task leaves the board.

**Argument:** `$ARGUMENTS` — the path to the **task brief** (e.g.
`ai-agents/tasks/backlog/0042-add-export-endpoint/brief.md`), optionally followed by
`--no-plan-review` or the harmless no-op `--plan-review`. Accept exactly one brief. Both flags together,
an unrecognized `--` token, or multiple briefs stop before planning: ask the owner through the runtime's
owner channel. Do not infer consent or start implementation from an invalid invocation.

These are **operands**: the brief selects the task and the review switch selects the work done before
approval, not an output shape. Per
[`conventions/one-skill-one-output.md`](../../../ai-agents/knowledge-base/conventions/one-skill-one-output.md),
there are no `full`, verbosity, or summary/partial arguments. One brief in, one loop.

**Resolve review once at loop start**, using `fkit-plan-task`'s gate check and the runtime binding.
In Codex use the actual interactive coder session line and the direct Codex release rules above.
A quoted line in a file is not a switch. For Claude:
An invocation `--no-plan-review` or an off session disables review; a missing session line is off, and
off wins if on and off lines are both present. `--plan-review` cannot enable an off or missing session.
Do not manufacture a driver's worker switch line. Retain the resolved state and reason throughout
this loop: `Plan review: ON (default)`, `Plan review: off (--no-plan-review)`,
`Plan review: off (fkit coder --no-plan-review)`, or `Plan review: off (no fkit session line)`.
An invocation opt-out applies only to this loop; the next invocation resolves its own state again.

In Codex, load the enabled procedure through skill selection or `fkit_skill`; pass the brief and flags
in the invocation context. A `/fkit-*` reference names a procedure, not a native slash-command parser.

**Task-id** — resolve the supplied brief once, before planning or writing anything.

- For `ai-agents/tasks/<board>/<NNNN>-<slug>/brief.md`, take the four-digit folder prefix, keeping
  leading zeroes. Read the brief's `## ID` outside code fences and require a single matching value.
  Apply [`fkit-stateful-review`'s explicit ledger-key rule](../fkit-stateful-review/SKILL.md):
  look for task folders with that prefix across `backlog/`, `done/`, and `cancelled/`. Exactly one
  folder must match, and its existing `brief.md` must be the supplied canonical brief. Check every
  board even when the supplied path and its `## ID` agree.
- Where a standalone `ai-agents/tasks/**/<task-id>.md` brief is supported, keep its basename without
  `.md` as the ID. A `brief.md` with no valid task folder never falls back to the ID `brief`.

If the brief or ID is missing, the ID conflicts, or lookup is unresolved or ambiguous, stop before
planning or writing and report the paths and IDs at issue. Use the resolved ID verbatim for the sprint
row, review ledger and producer hand-off.

After the identity check across all three boards, require a canonical brief under `backlog/` before
entering or re-entering planning or build. An explicit resume of an interrupted close uses the
current canonical `done/` brief. It can enter only step 9 confirmation or half-landed close handling
when its worklog contains the finalized evidence packet and the exact matching step 9 dispatch-intent
entry outside any code fence.
For all other `done/` inputs and every `cancelled/` input, report the lifecycle folder and stop
before planning or writing.

## What makes this autonomous — and what still stops (read first)

Require the owner's actual execution request for this task. The loop carries the review **rigor**
under its own discipline — it does **not** weaken
`fkit-process-stateful-review`'s per-round gate, which is byte-unchanged and still in force for every
use of it **outside** this loop. Autonomy here is bounded, not blanket:

- **Plan gate.** Claude requires up-front approval. Codex uses the instructional release rule above
  on both reviewed and opted-out paths. The owner may walk away after release.
- **Between gates the loop proceeds without waiting.** "Walk away" is ordinary in-session turn-taking:
  at an important question the loop **ends its turn and idles** until the owner returns to the terminal.
- **Autonomy is bounded by fix *shape*, not verdict.** The loop applies a change without asking **only
  if** it is (a) verified `CORRECT`, **and** (b) mechanical/localized, **and** (c) inside the approved
  plan's design — **or** it is an **obvious winner** (one option clearly dominates on the merits *and*
  stays within the approved plan's intent). **When in doubt about the shape, it stops.**
- **Session-only.** Apply the opening owner guard before starting this procedure.

## Durable state — the loop does NOT trust its own memory

A SKILL.md holds no memory across turns or context compaction, and this loop runs long autonomous
stretches. It anchors to durable, git-tracked, task-id-keyed files and **re-derives its position on
every resume** ([ADR-020](../../../ai-agents/knowledge-base/decisions/adr-020-per-task-plan-and-worklog-artifacts.md)):

Since ADR-029 these artifacts live **inside the task folder** alongside `brief.md`:

| File | Written by the loop | Holds |
|---|---|---|
| `<task-folder>/plan.md` | at release | the exact implementation plan — **the boundary the loop's autonomy is measured against** |
| `<task-folder>/plan-review.md` | at release, review-on path only | append-only review attempts, separate from implementation scope; the loop alone persists its attempt |
| `<task-folder>/worklog.md` | at release, grows P2–P5 | worklog + owner-decision log (every important question asked, **every obvious winner chosen while the owner was away**) → the finalized close-out report and step 9 producer dispatch intent |
| `<task-folder>/review.md` | reviewer + coder (existing ledger) | the two-party review findings/verdicts — a **separate** file (different ownership); not merged into the worklog |

`<task-folder>` = `ai-agents/tasks/<board>/<NNNN>-<slug>/` — the same folder that holds `brief.md`.

- These artifacts are **git-tracked, left in the working tree; the owner commits — never the loop.** The
  folder already exists (the brief is in it); just write the file beside `brief.md`.
- They **move with the folder** when the **producer's** `/fkit-task-done` (or `-cancelled`) relocates the
  task — they are reserved names inside it, not separate top-level records. None is wiki-ingested; none is
  a task brief.
- **Fail-safe on resume:** in Codex stop on missing evidence. In Claude if the loop cannot establish from these files that a gate was passed, it
  **returns to the nearest owner gate** — it never infers a plan approval it cannot evidence.
- **Status write = both locations:** every status transition writes the brief's `## Status` **and** the
  sprint-plan row in the same step. In Codex stop on a half-written status. In Claude finish it.
  **One carve-out — a half-landed close:** follow step 9's status-write limits and report the
  observed disagreement to the owner.

---

## The loop, numbered

> **⛔ STOP** steps are owner gates. Step 3 releases the task under the applicable rule. The loop
> ships the task and **hands the close to the producer**.

1. **Ground.** Read the brief at `$ARGUMENTS`; resolve the task-id. Read the wiki (`/fkit-query`),
   `ai-agents/knowledge-base/architecture.md`, and any ADR whose **"Re-raise only if"** bears on the
   work. *(Autonomous.)*
2. **Clarify & plan.** If the brief is ambiguous on design/scope, consult **@fkit-architect**
   (design/structure) or **@fkit-producer** (scope/requirements) at **hop 1** — state "hop 1 of 2" and
   surface any open questions they return. Run **`/fkit-plan-task`** with the brief and the invocation's
   review flag, if any, in the same coder session. Preserve the resolved session opt-out precedence.
   Declare the **single-task-loop caller context**: this nested call prepares the plan and, when on,
   performs its existing review flow; it returns the complete presentation and record to step 3.
   It must not independently request final approval or persist a review attempt.
   Reuse classification-appropriate approvers, leaf rules and the adversarial pass. Follow the
   2026-12-10 owner amendment to [ADR-056](../../../ai-agents/knowledge-base/decisions/adr-056-opt-in-plan-review-per-sprint-loop-run-off-by-default.md):
   resolve supported amendments, including adversarial findings, and keep reviewing the revised
   draft while it improves, regardless of round count. Ask the owner only when the team cannot
   recommend a choice. Record the actual ruling, date and channel, then revise, obtain approval from
   the assigned approvers and run the adversarial pass on the revised draft before the final gate.
   A failed, missing or unusable required pass stays incomplete. Record actual model identities and
   retain all incomplete/partial banners and findings verbatim. This does not grant workers a review
   switch or implementation permission. No source, task artifact or status write occurs here; the
   Codex gate is instructional. *(Autonomous up to the gate, except for unresolved decisions.)*
3. **Plan presentation and applicable gate.** First render the sprint plan that holds this task's row (the board its
   `## Sprint` names) with `bash .claude/skills/fkit-status/dashboard.sh <plan>`; find the row and any
   `drift depends-on-later-sprint` record by the resolved task-id. Present such a record with the
   plan — its blocker, that blocker's sprint worded by `reason`, and for a `via=` record the row it
   waits through — as the owner's decision; do not resolve it. If no sprint plan holds the row, the
   render fails, or it carries
   `drift unresolved-plan-sprint`, say the check did not run — never that there is no record. (A task
   on the Backlog board has nothing to check.) Then present, in order: incomplete/partial banners,
   the matching `Plan review:` line, the complete plan and open questions, and, with review on,
   the three attachments (approvers/classification; changes/reasons; verbatim adversarial findings
   with separate coder checks) and full `===PLAN-REVIEW RECORD BEGIN/END===` block.
   In Codex describe `Release gate: instructional; no writes before release` and follow the
   direct Codex release rules above. The following approval and revision rules apply to Claude.
   Complete the required step 2 reviews before requesting approval on the review-on path. On that
   path, if the owner requests an edit to the plan already presented at this gate, follow
   [ADR-060 Decision 4.6](../../../ai-agents/knowledge-base/decisions/adr-060-plan-review-on-by-default-in-coder-sessions-by-a-launcher-session-line-with-no-plan-review-opt-outs-provisional.md).
   Unless the owner explicitly asks for a fresh review, show `revised after owner feedback — not re-reviewed`
   and add `Owner revision: <owner's words quoted> — not re-reviewed` to the pending review record.
   Keep the earlier review findings and make clear which text they cover. If the owner explicitly
   asks for review of the revision, run the step 2 review flow on that text and present its actual
   coverage, preserving any incomplete/partial banners. In all cases, present the exact revised
   text and its coverage at step 3 and wait for a new explicit decision. An opted-out run retains
   its off reason and creates no review attempt.
   Ask through the runtime's real owner channel and wait for the actual answer. A question,
   explanation request, cancellation, or missing answer is not approval.
   **If the owner rejects it, stop** — a fresh task stays `🔲 Backlog` (In progress is *not* set).
   Write no new plan, review attempt or worklog, change no status, and leave earlier artifacts intact.
   Report `plan-review record not persisted (plan rejected before approval)`.
   *After approval, the owner may walk away.*
4. **Persist the plan, mark In progress & build.** In Codex use the release sequence above.
   In Claude, on real approval, write the approved plan verbatim
   to `<task-folder>/plan.md` — the durable autonomy boundary. With review on, append exactly one
   `## Attempt N — <date>` to `<task-folder>/plan-review.md`, preserving existing attempts: the
   presented record block, `Presented: <UTC>`, and `Owner decision: <actual answer>, <actual channel>,
   <UTC>`. The gate description is instructional in Codex; native Claude events are not evidence.
   The loop owns this persistence; the nested plan procedure writes no duplicate attempt. With review
   off, create no review attempt; retain the exact off reason in the worklog and evidence packet.
   If saving the approved plan fails, report it and stop before implementation. If only appending the
   review record fails after the approved plan is durable, record that failure in `Problems:` in the
   worklog and report, and continue the approved work (ADR-060 Decision 5). On resume preserve any
   landed record and do not append the same attempt twice. Never invent a successful persistence.
   Set `🔄 In progress` in **both** the brief `## Status` **and** the sprint row. Open
   `<task-folder>/worklog.md` with the actual approval answer, channel, time and review-state line.
   In both runtimes implement the released plan with minimal, idiomatic diffs, logging notable decisions and
   **every obvious winner** chosen. *(Autonomous.)*
5. **Verify.** Run the checks this change needs: map the changed paths to the project's checks (its
   own "what changed → what to run" table if it has one, e.g. in `CONTRIBUTING.md`); when unsure, run
   the project's default test command — nothing beyond it; name which checks ran and
   which were skipped, and why — a skipped check is not a passed one. Use sub-agents where they help. On failure: diagnose → fix → re-verify. **Budget: 3 no-progress
   cycles** → **⛔ STOP** with a `🚧 Blocked — verification: <what fails>` worklog. A fix that needs a
   decision beyond the plan → **⛔ STOP**. *(Autonomous within budget.)*
6. **Review.** Spawn **@fkit-reviewer** → **`/fkit-stateful-review`** (working tree, task-id; **hop
   1**). Then apply the **method** of `fkit-process-stateful-review` (do **not** run that skill's owner
   gate — this loop's authorization replaces it): verify each finding against the code, classify defect
   vs frontier-move, loop-check against Accepted residuals **and** ADR "Re-raise only if" conditions,
   write your verdicts to the *Coder response* section of the ledger.
   - **Apply autonomously:** mechanical, in-plan `CORRECT`-defect fixes, and obvious winners.
   - **⛔ STOP** for any **judgment call**: a frontier-move / recording a residual, a regression or
     review oscillation, a disputed severity that changes scope, a broad/behavior-changing fix, or
     anything **outside the approved plan** (a new architecture/scope decision → owner,
     `fkit-coder.md` §Consulting a teammate — *"But: a genuinely NEW architecture decision goes to the
     OWNER."*).
   - **Missing or unusable reviewer?** Name the failed pass (`Codex unavailable` for the
     second). Re-request review up to **3 attempts total**. If still missing, finish the report
     and flag the failure loudly in the worklog. **Do not route the close**. Put it to the owner.
7. **Re-verify & loop.** **If any code changed in step 6, return to step 5.** Repeat steps 6–7 until
   the ledger is **closed-out with the last verify green.** Non-convergence (the loop-check fires) →
   **⛔ STOP** with the convergence call and a `🚧 Blocked — review not converging` worklog.
8. **Finalize the report.** Complete `<task-folder>/worklog.md` into the close-out
   **evidence packet** (see below) — evidence for the owner to judge, **not** a done-verdict.
9. **Route the close to the producer — never close it yourself.** The movers are **producer-only**
   (ADR-033 §1) and the ADR-018 `PreToolUse` hook **denies** a mover call from the coder identity at any
   spawn depth, so **do not invoke `/fkit-task-done`**.

   - **Do not route a degraded run.** If either required review is missing or unusable (step 6), or any verification
     is red, or a residual is unresolved — **⛔ STOP** and put the close to the owner instead. Routing
     work you already know is weak launders it through the producer; the extra hop is not a second
     judgment (ADR-033 §The limit).
   - **Cancelling is different — do not route it either.** If the loop concludes the task should be
     **cancelled** rather than done, **⛔ STOP and ask.** `cancelled/` is audited by nobody, and an
     agent retiring its own unfinishable obligation is the one move with no detection path at all
     (ADR-025 §Consequences) — a producer spawn does not fix that.
   - **Record the hand-off before dispatch.** Once these checks pass, append
     `Producer close dispatch intent: <NNNN>-<slug> (step 9)` to the finalized worklog, using the
     resolved ID and canonical folder name. Keep earlier entries and reuse this entry for the
     existing retry. Verify it was saved before spawning **@fkit-producer** (**hop 1**, no cycle).
     If saving fails, report the failure and stop without dispatching, using the post-approval
     hand-off failure status. Ask the producer to close the finished task, naming the brief path,
     task-id and evidence packet. The **producer** runs the mover and writes
     `✅ Done (agent-closed — not owner-verified)` in the brief and every board row (ADR-033 §5).
     The intent travels with the folder. It records readiness to dispatch and confers no
     authority to move the task or claim the producer ran.
   - **Confirm the close landed, then report.** The producer's own close-out report enumerates **every**
     doc it touched (`fkit-task-done` step 7): board rows, the brief's own `## Status`, any parent epic
     slice, `backlog.md`, in-body `**Status:**` lines, and every re-pointed href — including under
     `sprints/done/`, `sprints/reviews/` and the knowledge-base. **Read that report**, and cross-check
     it against the state you can see (folder now under `done/`; brief `## Status` and sprint row read
     Done **with** the marker). A three-location spot-check on its own cannot see a partial close —
     **do not claim a close you did not verify.** Then report the close, the marker, and the evidence
     packet to the owner.
     On a guarded Done resume without the producer's report, the producer may still be writing.
     Keep this recovery read-only. Read the moved brief's `## Parent / Epic` as in
     `fkit-task-done` step 2 and include the declared parent explicitly in the steps 4–5 sweep
     for stale statuses and hrefs. Report any declared parent that could not be inspected.
     Report the exact stale locations observed, or what you checked if the close is still
     unverified without a specific mismatch. **⛔ STOP** for the owner without re-spawning or
     writing a status, href or worklog.
   - **If the close half-landed, work out WHICH half first — only one case is an agent's to fix.**
     - **The folder never moved** (the producer failed before relocating it): after the call has
       ended, **re-spawn @fkit-producer once**, naming what is missing. The mover runs normally
       from a `backlog/` folder. If the folder still has not moved after the re-spawn, write
       `🚧 Blocked — hand-off incomplete: <what disagrees>` in **both** locations. If it moved,
       check the close against the moved-folder rules below before writing any status.
     - **The folder moved but a status or href is stale:** **only the owner can repair this.**
       `/fkit-task-done` step 1 **stops** a spawned producer on a folder already under
       `ai-agents/tasks/done/`. Its owner-verification and contradicted-close exceptions require
       the owner. `✅ Done` is skill-gated and must **never** be hand-edited. Do **not** re-spawn the
       producer for this case: report the exact stale status or href. When the producer call is
       known to have ended, write `🚧 Blocked — hand-off incomplete: <what disagrees>` only where
       an open-work status is stale. Leave every landed `✅ Done` and stale href for the owner and
       **⛔ STOP**. A report-free Done resume follows the read-only rule above.
     - Where a status write is allowed, the loop writes **only** its own `🚧 Blocked` marker.
       The producer writes `✅ Done`, and a landed close is the owner's.

**A pre-release exit** (invalid arguments, rejection, or planning/consult failure) writes no task
artifacts or status changes; report the reason and stop. **A post-release early exit** (step 5
budget, step 7 non-convergence, a consult dead-end) sets `🚧 Blocked — <reason>` in **both locations**,
subject to step 9's limits. Record the reason and finalize the worklog if it is writable.
If the worklog cannot be saved, report the exit reason and the write failure. On a report-free
Done resume, report the outcome to the owner without writes. **End the turn** — the owner returns
to it. **On resume, re-derive position from the durable artifacts.** In Codex apply the live
evidence checks above. In Claude fail safe to the nearest owner gate. No path ends in silence.

---

## The owner-contact contract

### STOP for the owner — the "important questions"
1. **Plan approval** (step 3) — required in Claude and for explicit gates in Codex.
2. **Blocking ambiguity in the brief** that changes *what* gets built.
3. **A genuinely new architecture/scope decision** the plan didn't anticipate — a change of direction.
4. **Review judgment calls** (step 6): a frontier-move / accepting a residual, a regression or review
   oscillation, a disputed severity that changes scope, a broad/behavior-changing fix, or a fix outside
   the approved plan.
5. **A close the loop should not route itself** (step 9): a degraded run (missing or unusable pass, red
   verification, unresolved residual), a conclusion that the task should be **cancelled**, or a producer
   hand-off that did not land.
6. **A dead-end** it can't resolve (verification it can't get green within budget; a consult that
   returns nothing usable).

**A placement or dependency question names its knock-on.** When a stop's options put a task in a
sprint (or on the Backlog board) — a follow-up, a re-scope — or re-point a `Depends on:`
link, each option says which open tasks would then wait on which sprint, the recommended option too:
[`conventions/placement-questions-state-the-knock-on.md`](../../../ai-agents/knowledge-base/conventions/placement-questions-state-the-knock-on.md).

### The "obvious winner" override
Do **not** manufacture an important question out of a no-brainer. Where one option **clearly dominates
on the merits** *and* stays **within the approved plan's intent**, **pick it and proceed** — and
**record it in the worklog's decision log** so the owner sees exactly what was chosen while away. The
boundary: a genuine tradeoff with no dominant option, or any choice that **changes direction/scope**,
is **not** a winner — it stops (items 2–4). **When in doubt, stop.**

### Proceed autonomously (no stop)
Grounding; implementing the approved plan; verify cycles within budget; verifying/classifying review
findings; applying mechanical in-plan `CORRECT`-defect fixes and obvious winners; consulting agents
within the hop budget.

### The close-out evidence packet — the finalized `<task-folder>/worklog.md`
Evidence for the owner to judge, **not** a done-verdict. Contains, at minimum:
- **Task filename · problems encountered · lessons learned · open questions.**
- **Owner-decision log** — every important question asked and every obvious winner chosen while the
  owner was away (the autonomy audit trail).
- **Plan review** — the resolved `Plan review:` line and actual adversarial plan-pass mode, or the
  exact off reason. Record the release basis, actual approval if required, channel/time and the persisted review attempt when
  present. This plan evidence is separate from the code review's coverage and close eligibility;
  it cannot supply a missing independent code review or weaken its owner-close gate. A shared model,
  unknown diversity or unusable pass retains the runtime's loud partial-review flag.
- **Review ledger** — path, verdict line, all findings resolved/dispositioned, **and the coverage
  state** — one of ADR-042's three (`fkit-review/SKILL.md` §Coverage states), with its evidence clause.
  Reasoning alone proves neither measurement nor diversity and adds no close gate. Preserve
  the separate diversity warning and distinguish it from a missing or unusable pass.
- **Verification evidence, concrete** — commands + pass/fail, and which checks were skipped and why,
  **from the run after the final code change**, not "verification passed."
- **The brief's `## Verification steps`, walked and ticked** — each criterion met/unmet.
- **Files touched / change surface** — the diff scope (frames the later wiki sync's delta).
- **Residuals / deferrals** and **recommended follow-up tasks** — *named only*; the loop does **not**
  file briefs (producer's job) and does **not** write the wiki (fkit-wiki's job).
- **Commit state** — explicit (`git status`; the loop never commits).

---

## Failure & exit behavior — never a silent stall

| Terminal state | Trigger | The loop does |
|---|---|---|
| **Handed off to the producer → closed** | ledger closed-out **and** last verify green, with eligible code-review coverage | finalize worklog → save dispatch intent → spawn **@fkit-producer** to close → confirm the close landed → report the close and its marker |
| **Back to Backlog** | owner rejects the plan (step 3) | status stays `🔲 Backlog` (In progress not set); report the rejection (no pre-approval worklog); STOP |
| **Blocked — verification** | step 5 budget (3 no-progress cycles) hit | `🚧 Blocked — verification: <what fails>` (both locations); finalize worklog; STOP |
| **Blocked — review non-convergence** | step 7 oscillation (loop-check fires) | surface the convergence call; `🚧 Blocked — review not converging`; STOP |
| **Blocked — needs a decision** | a fix/plan question beyond the plan | surface; `🚧 Blocked — awaiting decision: <q>`; STOP |
| **Blocked — consult dead-end** | a hop-2 open question can't be answered | surface; `🚧 Blocked — <q>`; STOP |
| **Blocked — hand-off didn't land** | dispatch intent could not be saved, the producer spawn failed or was denied, or the close is partial | **intent could not be saved** → no spawn, `🚧 Blocked — hand-off incomplete: <why>` in **both** locations; **dispatch failed before the move** → after the call ends, re-spawn **@fkit-producer** once, then if still unresolved use the same marker in **both** locations; **folder moved** → apply step 9's owner-report rules. A report-free Done resume is read-only. STOP when unresolved |
| **Proceeds, flagged — but does NOT route the close** | Either pass still unusable after 3 attempts | finish the work and the report, name the missing or unusable pass loudly, then **STOP** and put the close to the owner |

**Invariants:**
- `🔄 In progress` is set **only after release** (a pre-release exit leaves `🔲 Backlog`).
- On an **early exit, `🔄 In progress` is correct, not stale** — work started, close-out pending.
- On **resume**, re-derive status from the durable artifacts and apply step 9's limits. In
  Codex report and stop on stale status.
- Every post-release exit records its outcome and finalizes the worklog if writable, subject to
  step 9's read-only recovery and Codex evidence stops. A pre-release exit creates no worklog. The loop **never sets
  `✅ Done` at all** — only the **producer** it routes to does, via
  `/fkit-task-done` and always with the agent-closed marker. Hand-editing a status to Done is forbidden
  on every path.

---

## Hard rules

- **Session-only.** Follow the opening owner guard.
- **The plan gate is unremovable — and it is still the ONLY human checkpoint.** ADR-025 removed the
  owner-only close and ADR-033 **did not bring it back** (it moved the close to the producer, another
  agent). No code before the applicable release gate (step 3).
- **Autonomy is bounded by fix shape** (mechanical + in-plan `CORRECT`, or an obvious winner). Every
  judgment call and every direction/scope change **stops**. **When in doubt, stop.**
- **You close nothing yourself.** Neither mover is yours — both are producer-only (ADR-033 §1) and
  hook-denied to the coder identity. Your terminal act is a **producer hand-off** (step 9); the producer
  writes the `(agent-closed — not owner-verified)` marker. A **cancel** is never routed either: it
  **stops for the owner** — `cancelled/` is audited by nobody, so an agent retiring its own obligation has
  no detection path.
- **Never route a degraded run.** Missing or unusable pass, red verification, or an unresolved residual ⇒ finish
  the report and **hand the close to the owner**. Pushing work you already know is weak through a
  producer spawn is the exact failure the removed gate used to catch — the extra hop is not a second
  judgment (ADR-033 §The limit).
- **`fkit-process-stateful-review` is used by *method*, not invoked-and-overridden**, and is
  byte-unchanged; the review ledger's *Reviewer findings* section is reviewer-owned — never edit it.
- **Re-verify after any post-review code change** before handing the close off (step 7).
- **Neither required pass can be skipped** — up to 3 attempts total, then flag and withhold delegation.
- **Do not commit or push** — leave every edit (source, plan, worklog, ledger) in the working tree; the
  owner commits.
- **Never write `ai-agents/wiki-vault/`** — ever.
- **Record every autonomous choice** in the worklog decision log, so the owner's absence is auditable.

## Usage

```
/fkit-task-ship-loop ai-agents/tasks/backlog/0042-add-export-endpoint/brief.md
/fkit-task-ship-loop ai-agents/tasks/backlog/0042-add-export-endpoint/brief.md --no-plan-review
```
