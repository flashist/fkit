# Run comment reduction across FKit

## ID
0552

## Sprint
Sprint 16

## Priority
3

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

Use [0550](../../done/0550-reduce-redundant-code-comments-on-demand/brief.md) on FKit itself. Run after
0551 in the planned order, with only 0550 required. The earlier pilot (0507) and cleanups (0508,
0510) provide a comparison method. Six narrower Backlog tasks still cover portions of this tree.

## What to build

- Inventory first-party code across the repository, including launchers, Codex, Claude scripts,
  skill executables, board, tests and configuration. Record a fresh baseline. Exclude agent and
  skill prose, planning records, generated copies and vendored code. Explain any other exclusions.
- Map 0509 (dashboard), 0511 (bin tools) and 0512–0515 (test groups) to current files. Check their
  latest scope and evidence requirements. Respect the 0512 group first within overlapping test
  work. Avoid duplicate edits and leave all six records, placements and dependencies intact.
- Run the shipped workflow over the inventory. Cut redundant commentary substantially while
  preserving required text, important reasons, referenced anchors and behavior. Report what each
  older brief still needs, including any unresolved scope conflict, for separate owner review.

## Verification steps

1. Record the actual invocation, files covered or skipped, comment counts by area and total before
   and after, counting method, absolute and percentage change, and representative removals and
   retained reasons. Use the same file set for both counts.
2. Review the diff for comment-only changes. Check strings, fixtures, heredocs, directives, legal
   notices and inbound references. Confirm a repeat pass leaves cleaned files stable.
3. Compare baseline and final results of `npm test` and the extra checks for affected paths in
   `CONTRIBUTING.md`. Exercise affected behavior where coverage is missing. List failures and gaps.
   Verify the six older records are unchanged and each overlap has a coverage or residual note.

## Notes

- **Depends on:** 0550
- **Blocks:** nothing
- **On merit:** as ranked
- 0551 sets the preferred order only. This run neither closes nor supersedes older tasks.
