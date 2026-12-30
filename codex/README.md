# Fkit on Codex

## Start Lead

Codex is the primary runtime. Use Node.js, Bash and a signed-in Codex CLI
(stable 0.165.0 or newer). Choose the command that matches your setup.

| Where you run fkit | Command | What it selects |
|---|---|---|
| This checkout with its local wrapper | `fkit-codex lead` | Runs the checkout’s launcher with the project’s role settings. |
| Root of an fkit checkout | `./bin/fkit lead` | Runs that checkout directly, regardless of what’s on your PATH. |
| Project using a current installation | `fkit lead --runtime codex` | Selects Codex for this Lead session only. |

`./install.sh --local` installs `fkit`. The separate `fkit-codex` name is a local
convenience. Older wrappers can forward to the checkout when run here and behave
differently elsewhere. Check support with `fkit --help` in the target project.

Without saved settings, every role uses Codex. Otherwise `fkit lead` follows the
project default and any Lead override. Append `--preview` to a launch command to
check the selected role and runtime without opening a session. Bare `fkit --preview`
shows Lead even in a new project, where Producer runs first and may use a different
runtime. Add `--runtime codex`
on a direct role launch to select Codex explicitly. This leaves saved settings and worker choices unchanged.
See [model selection](#model-selection) and the [Claude alternative](../claude/README.md).

Examples below use the current installed `fkit`. Substitute `./bin/fkit` in a checkout.
To target another project, use `./bin/fkit lead --root /path/to/project`.
Bare interactive `fkit` opens Lead without a role picker in an initialized project.
In a new project it runs intake and opens Lead after successful Producer initialization.
An explicit role skips intake. `fkit coder --no-plan-review` opts out of the additional
plan review for that session.

## Roles and procedures

The launcher reads the seven role definitions and skill ownership map in `claude/`.
Setup refreshes generated procedures in `.agents/skills/fkit-*/`. Ask for a procedure
by name in the role session, or select an enabled skill with Codex's `$` picker.
The `fkit_roles` MCP server checks the caller's fixed role on every skill request.
In a Lead session, `$fkit-status` asks the Producer for a status report and
`$fkit-wiki-sync` asks the Wiki role to sync. Both accept their usual arguments.

### Save a report for offline reading

In a fresh Lead, Producer, Coder, Architect, Reviewer or Wiki session, enter
`$fkit-html-info` alone after a report. The session uses the latest complete chat report,
including a relay, skips acknowledgements and asks if the source is missing or ambiguous.
It redacts sensitive text before calling the installed Bash renderer, then returns a new
local path under `.fkit/` or explains why it could not save. In a Git worktree the destination
must be ignored. No reruns, publishing or project record changes. Workers are instructed
never to export. Role checks exclude the adversarial reviewer from loading the skill.

Run `fkit setup` or refresh on startup. Codex refuses an unmarked
`.agents/skills/fkit-html-info/SKILL.md` or a nonempty directory missing that file.
Keep personal files outside generated skill directories. Refresh replaces managed helpers,
and Claude replaces reserved `.claude/skills/fkit-*/` directories.

### Reduce redundant code comments

Start `fkit coder` and enter `$fkit-reduce-comments src`. Supply project-relative files or
directories. Use `.` only to request the whole project. In `fkit lead` say “Remove redundant
code comments in src.” Lead delegates planning to a coder and shows you the full plan.
On both routes the coder checks exact edits, references and any required independent
assessments while writers continue. Normal plan review settings apply. Review the edits,
file list, local rules, checks and private recovery location before approving the full plan.

After explicit live approval and handoff checks, separately confirm when editors, watchers
and Git jobs are paused. Lead sends the unchanged plan, your exact approval, evidence and
window confirmation to a fresh coder. Lead task-folder delegation requires SHA-1 Git plan
carry. The coder rechecks inputs, verifies the approved edits and tests disposable baseline
and candidate copies before applying. Changed inputs or edits need a new plan and approval
outside the pause. If interrupted, keep writers paused until all helpers stop and the coder
reconciles the files. Further writes need fresh approval. Expect per-file counts, exclusions,
preserved comments, failures and gaps, plus independent final review.

**Upgrade note.** If you already own `.agents/skills/fkit-reduce-comments/SKILL.md` without
the generated marker, Codex setup or startup refuses to overwrite it. Preserve and relocate
your skill under a different name yourself before retrying. Claude reserves
`.claude/skills/fkit-*/` and offers no such protection there.

### Project conversation language

Open an interactive Codex Lead with `fkit lead` and select `$fkit-language` in the
skill picker. On interfaces that pass through procedure names you can also ask for
`/fkit-language`. The Lead shows the saved choice. Choose English (the default),
Russian, or the custom option and type another language name or tag. Cancel at
either step to keep your setting. Reopen the skill and choose English to reset.

If forms are unavailable or delivery fails, wait for the choices in chat and reply
with one language. The explanation option or a typed question gives you a chat
explanation. Reply with a choice or ask to see the options again. Dismissing the
question leaves the setting unchanged.

The Lead acknowledges a successful save in the chosen language. New Codex role
sessions and consults pick it up at launch. Other running sessions keep their own
language, including form labels. Roles localize handoffs while preserving required
verbatim originals, evidence, commands and machine markers. For localized next steps
the Codex Stop hook accepts a standalone `<!-- fkit-next -->` immediately before
a bold heading or Markdown heading. English can still use `What's next?`.

The first save creates `.fkit/owner-language.json` in the selected project (including
`--root`). A missing preference means English. If the file is unreadable, malformed
or a symlink, new sessions use English and the skill reports the problem without
overwriting it. Concurrent saves use the last complete replacement. Model settings
are separate. The preference leaves project documents, Claude, terminal setup and
intake, host controls and third-party UI in their existing languages.

Explicit `fkit setup` and interactive Codex Lead launches install this procedure.
Only the interactive root Codex Lead has its tool. The server checks the current
form receipt or pending chat token once. The Lead interprets custom text and
checks that a chat answer is fresh and unambiguous.

### Consults

A consult starts a fresh CLI process. If it takes more than 30 seconds, the caller
receives a run ID and calls `fkit_wait` until the worker returns. The ID belongs to
the current role session. Set `cancel: true` on a wait to stop its worker. Closing
the session also stops its workers. Nested reviews use the same protocol.

### Consult timelines

Codex consults through MCP and `fkit consult` can record a timeline in the project's
ignored `.fkit/consult-timeline/` directory. Look for the run UUID from `Diagnostic:`
in a numbered slot, then open the matching `.jsonl` file. The record includes UTC,
elapsed milliseconds, the role, the run UUID, and lifecycle events in observation order.
Sibling run metadata links nested consults to their parent. The journal and diagnostic
exclude prompts, answers, paths, command arguments, and raw process or tool output.

A reported deadline has a cutoff event followed by cleanup events and a frozen snapshot.
The snapshot gives the last observed work and its age, complete or partial child counts,
and whether final output had arrived at expiry. Known calls still appear when totals
are unknown. Unobserved causes stay unknown. The current Codex launcher supplies no
complete list of nested dispatcher and shell launches, so it cannot confirm aggregate
counts without additional observation. MCP polling and request timeout policy still apply.

Retention runs when a consult tries to record. Eligible settled journals are kept for up to
seven days, with at most 200 eligible records. Live or unverifiable owners and linked
evidence can defer pruning. The store admits at most 256 slots of up to 64 KiB of data
each, including metadata. A full, unavailable, tracked, or insufficiently ignored store
can skip recording and reports incomplete coverage. Consults continue.

Ordinary consults allow two hops and reject
cycles. The reviewer's second opinion can run at either depth. Its Codex session uses
a read-only sandbox, with external MCP servers and plugins disabled. A reviewer may
write its ledger. Wiki ownership and the coder's planning write restriction are
enforced by the role instructions. The dispatcher checks plan carry before delegation.

An interactive root can request owner confirmations through MCP forms. Only if form support
is absent before asking may the role list the decision choices in chat and wait for
an answer there. Workers return questions to their caller as `NEEDS-DECISION`.
In Codex CLI, `/hooks` shows the optional role and turn
reminders that require local hook trust. The dispatcher checks skills independently.

### Recovering a failed confirmation

If delivery fails or is uncertain, a form times out, an RPC fails or the reply is
unusable, the role pauses dependent work. It immediately explains in your active
language what failed and what is paused, without copying raw errors or owner data.

> The confirmation form failed. I received no answer or approval, so implementation
> is paused. Reply “Retry” here and I’ll reopen the same form. You can stay in this session.

Under [ADR-066](../ai-agents/knowledge-base/decisions/adr-066-owner-requested-retry-of-failed-codex-confirmation-forms.md),
each failure needs a new explicit retry request. Once the previous request ends, the
interactive root reopens the full original question with identical choices and fresh
IDs, even if custom text failed. Answer the new form. Retry grants no consent.
There is no automatic retry, replay or chat approval after failure. The role checks
live scope, task, plan, review, authority, records, status and decisions as applicable
before retry and again before continuing. Drift, conflicts or missing evidence stop work.

Cancellation, decline and refusal end the decision without a retry offer. For an explanation
request or typed question, the role explains in chat and ends the turn. It answers further
questions the same way. Even after a retry, a chat “yes” on the next turn means the role
must repeat the same form and wait for its answer before dispatch. Only if form support
was absent before asking can chat settle the decision. Selecting custom
text alone grants nothing. The typed answer is used verbatim. Required exact-plan
approvals still apply. Standalone forms stay untimed by the server. Language selection
keeps its separate single-use pending chat token. After a language explanation, a clear
chat choice with that token sets only the language. No confirmation form is needed.
Private diagnostics never allow retry.
This recovery leaves the underlying cause of intermittent failures unresolved.

### Private owner form diagnostics (offline prototype)

**Live use is blocked.** The reserved `fkit lead --diagnose-owner-form` option
requires an independently verified private handoff. This build supplies none.
The Codex launcher refuses the option before project setup, board lookup or
client launch. There is no viewer command, setting, environment switch or tool
argument to enable it. Launch metadata alone cannot arm the server.

The prototype targets one interactive English Codex Lead session in an
initialized, isolated synthetic project. It requires a physical root, a ready
reader, advertised form support and no other work. The only eligible standalone
`fkit_ask_owner` arguments are

```json
{
  "question": "Synthetic form check. No decision. Which sample is visible?",
  "options": ["Blue square", "Green circle", "Explain more, then ask again"],
  "explanation": "Explain more, then ask again"
}
```

The custom choice opens the usual text step. Workers, language changes and
ship loops are excluded. Unexpected or overlapping traffic ends observation
permanently. Normal dispatch continues. A standalone form stays untimed.
Loop forms keep 300000 ms per step and the MCP tool timeout stays 660 seconds.

Each displayed row contains only the step, elapsed monotonic milliseconds,
sequence and a fixed outcome. No identifiers, arguments, answers or error text
enter the rows. Diagnostics add no event file, chat export, console output,
hook or journal entry. The offline supervisor allows three seconds for setup.
It unlinks an owner-only FIFO and removes its temporary directory before
handoff. Separate readiness and heartbeat signals guard the reader. The
observer and viewer each have a 90-second ceiling. Transfer stops at 64 rows
or 4096 bytes, with at most 128 bytes per line. A blocked or partial write,
loss of contact, expiry, shutdown or failure ends observation. Discard pending
data, close the descriptors and clear the private display. Never cancel the
form or kill its host for cleanup.

Assume **INCOMPLETE** unless the viewer validates a continuous sequence through
cleanup and completion followed by clean end of stream. A blank or lost display
is inconclusive. Even COMPLETE covers only local branches. A write cannot prove
receipt or display. Missing ingress cannot establish what the client did.
Offline simulations, 31-second yields and 300.012 seconds establish no incident cause.

A same-user reader opened before unlink can still take records. The disposable
simulation passes descriptors directly. Stock Codex starts MCP separately.
Live use requires proof of exclusive handoff, single use across restarts,
isolated client storage, a dedicated non-recording terminal without retained
history and reliable cleanup even on crashes. An abrupt setup death can leave
a directory or FIFO. Clearing a screen cannot prove erasure. No extra client,
permissions or substitute log may bridge these gaps.

**Later exercise only.** After those proofs, offline checks and independent
review, obtain separate owner authorization for one exact synthetic exercise,
limit, viewer and isolated environment. The owner starts the viewer and isolated
stock terminal. Interactive Lead explains the agreed non-decision input and
issues the one standalone form. No real decision, fabricated authority, worker
form or `shipLoop`. The owner uses a separate stopwatch and records only
visibility (visible, absent, uncertain), gesture (keyboard, pointer, none,
uncertain) and dismissal (closed, still visible, uncertain). Keep clocks
independent. Coder may interpret only separately authorized sanitized evidence.

Stop on uncertainty, refusal, cancellation, unexpected traffic or cutoff.
No retry, replay, chat fallback, restart or queue probe. Leave unresolved forms
unresolved. Neither a custom selection, a question nor an explanation grants
approval.

## Ship loops

ADR-064 applies to interactive Codex Lead driving `fkit-sprint-ship-loop` with Codex Coder
and interactive Codex Coder driving `fkit-task-ship-loop` directly. Give the driver execution
authority for the exact work. One task never authorizes a sprint. The driver presents the
complete final plan and review package once and continues when every required check passes
and no owner choice remains. A plan-only request ends at presentation. Request manual
confirmation to retain the approval step. Claude Coder, ordinary Lead delegation, standalone
planning and comment cleanup keep their explicit gates. Resolve 0562's explicit approval
conflict before future single-task delegation.

Activate the loop with `fkit_skill` before planning or forms, even after direct selection.
The driver asks unresolved choices one at a time. For loop forms use the active skill name
as `shipLoop` in `fkit_ask_owner`. The five-minute limit applies per form step.
Apply the confirmation recovery rules above only within the same live loop. Repeat all
resume checks before retry and continuation. Scope expansion, special permissions, Git and owner-only closure need
separate authority.

The sprint driver checks eligibility, skips vault deliverables and stops on Architect or
Producer Plan/Build routing gaps. It checks the effective Coder runtime before planning and
each dispatch. Codex Lead sprint Coder calls supply `expectedRuntime` to `fkit_consult`. The live Lead
server binds each Codex Build or Process-review intent once to its generated worker ID in
`.fkit/state/ship-<root>-<task>-<attempt>.json`. Workers receive parent run and policy
separately from their own run ID. Missing results or unmatched intents require reconciliation.
For review-on dispatch use the sprint skill's unfenced review record, exact outcome and
final pass lines for the reviewed blob. Keep partial coverage labels.
Use the exact default-on switch and completed mode line for review-on records. Use the
same opt-out string for review and outcome when off. For bound Codex writing workers
record the single leading return marker as result, or `EXIT N` for a returned nonzero
exit. The server compares this to the collected response. A reconciled failure requires
a fresh eligible attempt. Codex Lead supplies the parent and policy for Claude Coder
planning under the explicit approval gate.
The checks are instructional and non-atomic. Parallel work can still race on link rewrites.

### Single-task loop

In an interactive Codex coder session, select `fkit-task-ship-loop` or ask for that procedure with
one task-folder brief. `/fkit-task-ship-loop <brief>` names the same procedure. The loop checks the
launcher-supplied mode first and refuses headless launches and spawned consults before reading the
brief or planning. This boundary is instructional. Standalone planning and verification remain
available to workers under their own procedures.

Add `--no-plan-review`
to skip plan review for that invocation; `--plan-review` is a harmless no-op. A session started with
`fkit coder --no-plan-review` stays opted out. Conflicting or unknown flags stop before planning.
The loop checks that a task folder's four-digit ID matches its brief and identifies one task across
Backlog, Done and Cancelled. A fresh run requires a brief under `ai-agents/tasks/backlog/`.
A missing, conflicting or duplicate ID stops the loop before planning.

Both loops require a valid review switch and matching policy versions across launch, skills
and workers. Missing or conflicting evidence stops the run. The nested planner returns the
full draft, questions, attachments and record without writing. Each revision repeats required
review. Check each pasted draft with `git hash-object --stdin` and match the final reviewed
or frozen opt-out bytes through presentation, persistence and handoff. Preserve each
fkit-plan-task round with its draft blob, classification, votes and any Codex result, including
verbatim findings and banners. An earlier draft rejected before approver agreement needs all
assigned votes. Codex is due after agreement. Match the final summary to the last round and report partial coverage
if any round was partial.

Before release, rejection and failure leave task artifacts, source and statuses untouched.
At release the driver archives prior plan bytes in fenced worklog history, saves `plan.md`,
appends one review-on attempt and records authority in `worklog.md`. Include the original
execution request, scoped answers, channels and UTC, and either actual approval or the policy
basis. Record the exact off reason when opted out. A live review for that same attempt conflicts
with the opt-out. Verify persistence, then set and verify
In progress in both brief and board row. Resume only in the same live run with matching
evidence, resolved decisions and unchanged relevant inputs. Stop on conflicts or partial writes.

The close-out packet names the plan-review state and actual plan-pass mode separately from the code
review's coverage. Incomplete or unverified model diversity stays visibly partial. Plan review cannot
replace code review or authorize an agent close. Worker switch rules and
producer-only task movers still apply. Verify this sequence in a fresh session; source or preview
inspection alone is not live acceptance evidence.

Before asking the producer to close a task, the loop saves its dispatch intent in the worklog.
To resume an interrupted close after the folder moved, use the current Done brief. The loop
checks the matching worklog entry and close-out packet. Without the producer's report, it inspects
the close read-only, including any declared parent epic, and reports its findings to the owner.
After a move verify the producer's report and pre-close evidence read-only. Reverse only
verified mover locator edits for comparison. Record completion outside the moved task.
Retry close only after the call ends and the folder is confirmed unmoved. Stop on uncertain
writers or mismatches.

## Board preference

`fkit settings [--root PATH]` shows the physical project root, automatic board preference
and source. Add `--auto-board off` or `--auto-board on` to save before setup without
changing role models or language. The default is on for the checkout across both runtimes.
Changes apply to new sessions and rejoining. Exit existing sessions to end their access.

**Only macOS Codex CLI 0.177.4 can join automatically.** The optional
`codex/board-session.mjs` observer checks the live root CLI in the initialized
checkout and its newly opened journal. The same root turn must have matching user
and assistant items and a successful `task_complete` with nonempty text. Tool calls,
owner forms, Stop hooks and Claude cannot establish readiness.

A text-only role greeting can qualify. The observer leaves hook trust unchanged
and does not inspect Codex configuration. A `HookPrompt` after a blocked Stop
requires a new assistant item before completion of the same turn. Codex can
report `task_complete` even if a hook failed. Missing evidence or a missing
observer leaves the role usable.

In eligible interactive Codex sessions, both `fkit` and `fkit lead` can expose
the preapproved, read-only `fkit_board_link` tool. The greeting stays text-only.
Only after a completed, nonempty, visible text greeting should Lead try once
when answering the next owner message. The tool checks the existing live claim
and public project reads within one 1.5-second budget. It cannot start or renew
the board. Pending startup, failed verification, interruption or unavailable
capacity means silent omission. Timing and clickable display are instructions.
The link may expire before display or use. Native history may retain both the
tool result and reply. Lead must keep links out of project files and worker prompts.

Manual `fkit board` serving is independent. All projects share one browser origin.
Anyone on local loopback can read their names, paths, cards, briefs and worklogs
without authentication. See [board access and limits](../docs/board.md).

## Model selection

`fkit settings` shows effective models. With no project model IDs, every role uses the current
CLI default, including both reviewers. The settings file and its default model field
are optional. When the project selects a model for the review pair, fkit uses
the bundled catalog to select a complementary model when needed. It prefers an adversarial model
different from the selected reviewer and coder. An explicit adversarial override wins.

The dispatcher reports the requested selector and the runtime model separately. The nested
server knows only the primary request. Compare the leaf's reported identity with actual
same-run evidence, including the enclosing reviewer's result. Leave unknowns explicit.
Settings, aliases, different processes, CLI names and reasoning effort prove no diversity.
Immediate and waited results treat consultation failures as errors. Reviewers check relevance.

Require a primary review and a separate fresh read-only adversarial review of the current
changes. Each needs grounded findings or an explicit scoped clean conclusion. Record each
pass's behavioral commands and results separately. Reasoning alone earns no measurement.
With both usable, shared or unverified models mean 🟡 Partial review. Put
⚠️ [NOT model-diverse — INCOMPLETE] and the reason above findings and carry both through the
ledger, worklog, handoff and sprint summary. No diversity-only retry, pause, extra approval or
direct Producer session. Otherwise authorized Producer closes continue with the verified
`(agent-closed — not owner-verified)` marker. A separate usable fallback counts with its label.
Missing or unusable reviews still block delegation, as do other unmet gates.

**Start a fresh session once to load updated instructions.** Ship policy `ADR-064/v3`
rejects mixed generations. Subsequent form failures require no restart.
Never migrate earlier authority. On separately authorized resumption cite the [2026-12-28
owner ruling](../ai-agents/knowledge-base/decisions/adr-065-shared-or-unverified-review-models-warn-without-blocking.md)
and the specific conflicting clause. For 0557 this includes “owner-only close decision”
and “no automatic closure”, for 0567 “withhold agent closure”, for 0569 “retain the agent
closure gate” and for 0570 “withhold agent closure”. Recheck the current passes and record
only the diversity restriction as superseded. Preserve earlier records, selection requirements,
failed checks, missing-pass stops, live-use limits and separate permissions.

```sh
fkit models
fkit configure --role-model adversarial-reviewer=MODEL_ID
fkit configure --effort high --role-effort wiki=low
fkit settings
fkit reviewer --preview
fkit coder --prompt-file task.md
```

Choose a model ID from `fkit models`. Settings are local to the project in
`.fkit/model-settings.json`. Existing role overrides carry forward. `--runtime`
on a launch selects only the current session. `configure --role-runtime ROLE=claude`
selects Claude for a specific role and requires its CLI and login.

## Project data and installation

`fkit setup` runs the shared scaffold initializer and refreshes the Codex procedures.
Owner text outside the managed rules blocks, existing task and sprint records, and
wiki content follow the same preservation rules as the Claude launcher. A conflicting
user-owned Codex skill stops setup and reports its path.

Run `./install.sh --local` to install this checkout's command and resources for other
projects. `FKIT_BIN` and `FKIT_SHARE` select the installation directories. For a
local installation, `fkit update` refreshes from the recorded checkout. Remote-ref
installations continue to follow their recorded repository and ref.
