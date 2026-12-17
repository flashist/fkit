# Fkit on Codex

From the checkout, run `./bin/fkit` or `./bin/fkit lead --root /path/to/project`.
The CLI uses your Codex login. The first launch in a new project runs the producer's
intake and opens the lead when project initiation finishes. In an initiated project,
Enter selects the lead from the role menu. `fkit coder --no-plan-review` opts out of
the additional plan review for that session.

## Roles and procedures

The launcher reads the seven role definitions and skill ownership map in `claude/`.
Setup refreshes generated procedures in `.agents/skills/fkit-*/`. Ask for a procedure
by name in the role session, or select an enabled skill with Codex's `$` picker.
The `fkit_roles` MCP server checks the caller's fixed role on every skill request.
In a Lead session, `$fkit-status` asks the Producer for a status report and
`$fkit-wiki-sync` asks the Wiki role to sync. Both accept their usual arguments.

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

An interactive root can ask owner questions through MCP forms. If the client
cannot show a form, the role lists the choices in chat and waits. Workers return
questions to their caller. In Codex CLI, `/hooks` shows the optional role and turn
reminders that require local hook trust. The dispatcher checks skills independently.

## Single-task loop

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

The loop runs planning and its review first, then presents banners, the complete plan and review
record for one final owner decision. The no-write gate is instructional in Codex on both paths.
Before that gate, reviewers continue checking supported revisions while the plan improves. The
owner decides any point the team cannot resolve, and the resulting draft goes through review.
If the owner requests an edit at the final gate, the loop shows the exact revision for approval
and labels it `not re-reviewed` unless the owner asks for a fresh review.
The nested plan procedure does not ask again or persist a second attempt. After real approval the
loop saves `plan.md`, appends one review-on attempt to `plan-review.md`, and opens the worklog with
the actual answer, channel and time. An opted-out run records its off reason without a review attempt.
Rejection creates no plan/review/worklog artifacts and changes no status; older artifacts stay intact.

The close-out packet names the plan-review state and actual plan-pass mode separately from the code
review's coverage. Incomplete or unverified model diversity stays visibly partial. Plan review cannot
replace code review or authorize an agent close. Worker switch rules and
producer-only task movers still apply. Verify this sequence in a fresh session; source or preview
inspection alone is not live acceptance evidence.

Before asking the producer to close a task, the loop saves its dispatch intent in the worklog.
To resume an interrupted close after the folder moved, use the current Done brief. The loop
checks the matching worklog entry and close-out packet. Without the producer's report, it inspects
the close read-only, including any declared parent epic, and reports its findings to the owner.
On other post-approval exits the loop finalizes the worklog if it can save it and reports any
write failure.

## Model selection

`fkit settings` shows effective models. With no project model IDs, every role uses the current
CLI default, including both reviewers. The settings file and its default model field
are optional. When the project selects a model for the review pair, fkit uses
the bundled catalog to select a complementary model when needed. It prefers an adversarial model
different from the selected reviewer and coder. An explicit adversarial override wins.
A shared model, unverifiable diversity or an unusable pass produces a visibly partial
review and leaves closure to the owner. A read-only second opinion can count as measured
only when its output records a behavioral check and result.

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
