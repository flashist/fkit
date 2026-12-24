# Delegate single-task shipping from Codex Lead to Coder

## ID
0562

## Sprint
Backlog

## Priority
Unscheduled

## Status
🔲 Backlog

## Owner
fkit-coder

## Context

Owner request, 2026-12-24, relayed by Lead

> «"fkit-task-ship-loop" - если это доступно только для Coder, и выдаёт ошибку в lead, то добавь задачу, чтобы мы это пофиксили - фикс должен просто делегировать это Coder, по аналогии с fkit-status, fkit-wiki-sync».

[Codex Lead](../../../../codex/README.md) already delegates `$fkit-status` to Producer and
`$fkit-wiki-sync` to Wiki. Lead confirmed the single-task shortcut is missing. The
[Coder loop](../../../../claude/skills/fkit-task-ship-loop/SKILL.md) requires an interactive
Coder session. A spawned consult invoking it directly stops before reading the brief.
The owner wants to stay in Lead for every decision.

## What to build

- Make `$fkit-task-ship-loop` available in interactive Codex Lead with the usual single
  brief and optional flags. Delegate the work to Coder and return the outcome through Lead.
  Keep the direct interactive Coder route and the restrictions on unattended calls.
- Preserve the loop’s task identity checks, review defaults, opt-outs and invalid argument
  handling. Limit each invocation to the selected task.
- Relay owner questions and answers live through Lead. Show the complete plan, review record
  and required notices for one final owner decision. Require explicit approval of the exact
  plan before implementation. Record the actual answer, channel and time. Pause on unresolved
  decisions or lost owner contact.
- Preserve the loop’s stop, rejection and cancellation rules. Keep review with Reviewer and
  task moves with Producer. Cancellation requires an owner decision. Relay the close-out
  report with any partial coverage and the required agent-close marker.

## Verification steps

1. In a fresh interactive Codex Lead session, select the shortcut with one eligible brief.
   Follow a real run through Coder planning, review, an owner decision relayed in Lead,
   approval, build, verification, code review and eligible Producer close. Check the record
   against the owner’s answer and confirm a second eligible task stays untouched.
2. Request a plan revision, then reject it. Verify the revised plan requires approval and
   rejection leaves source, status and existing records intact with no new plan, review
   or worklog artifacts. Exercise cancellation during work and confirm work stops, the
   outcome is recorded and no automatic close or cancellation follows.
3. Compare default review, `--no-plan-review` and `--plan-review` with direct Coder runs,
   including a session opt-out. Check the reported reason and that a one-run opt-out expires.
   Conflicting or unknown flags, multiple briefs and invalid or duplicate IDs must stop
   before planning.
4. Confirm direct interactive Coder still works and headless launches and spawned consults
   still refuse the session-only loop. Verify Lead’s status and wiki shortcuts still delegate
   to their respective roles.

## Notes

- **Depends on:** nothing
- **Blocks:** nothing
