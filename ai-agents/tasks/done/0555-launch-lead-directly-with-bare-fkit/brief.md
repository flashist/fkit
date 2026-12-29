# Launch Lead directly with bare fkit

## ID
0555

## Sprint
Sprint 18

## Priority
1

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

The owner always chooses Lead. The public launcher currently waits for a role selection even
though Enter already selects Lead. The earlier menu order (0139) and Enter shortcut (0302) assumed
a picker. Fresh-project intake is a separate path.

The owner sees the picker on bare `fkit-codex`. That wrapper forwards ordinary launches to this
checkout's `bin/fkit`, which delegates role selection to `codex/fkit.mjs`. The separately installed
legacy `fkit` command and local wrapper files are outside this task.

## What to build

- Make bare `fkit` enter the same role-locked Lead session as `fkit lead` without listing roles,
  prompting or waiting for a keystroke. Preserve required first-run setup and intake, proceeding
  straight to Lead on success and respecting cancellation or failure.
- Preserve all explicit roles and aliases, subcommands, options, non-interactive rules, invalid-role
  errors, project settings and role isolation. An invalid argument must never default to Lead.
- Align launcher help and current usage docs with the new default. Check menu assumptions in
  `README.md`, `codex/README.md`, the Codex runtime checks and launcher contract coverage.
  Flag any obsolete expectations in 0145 (menu picks) and implications for 0382 (explicit roles on
  fresh projects) for separate review. Leave those tasks and historical decisions intact.

## Verification steps

1. In an initialized project, start the public `bin/fkit` in a terminal with no input. Check the
   installed public launcher and the owner's `fkit-codex` path against that same revision. Verify one Lead
   session, no picker, and the same project, runtime, language, instructions and permissions as
   `fkit lead`. Check fresh intake success and cancellation separately.
2. Compare explicit `fkit lead`, `fkit coder`, `fkit producer`, every other supported role and aliases
   against the prior behavior. Check identity and permitted skills, including a denied cross-role
   request. Confirm an unknown role fails without opening any session.
3. Compare command and option routing before and after using isolated fixtures, including help,
   board, update, setup, settings, model selection, consult, preview, headless and coder review
   flags. Check non-interactive refusal without a task. Verify help no longer promises a picker.

## Notes

- **Depends on:** [0564](../../done/0564-investigate-lead-board-response-order/brief.md), [0565](../../done/0565-stabilize-the-lead-board-lookup-timing-fixture/brief.md)
- **Blocks:** nothing
- Only the default role choice changes. Keep explicit role selection available.
