# Reduce redundant code comments on demand

## ID
0550

## Sprint
Sprint 16

## Priority
1

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

Projects using FKit need a repeatable way to remove the noise left by AI-written comments. The
[comment convention](../../../knowledge-base/conventions/code-comments.md) covers ordinary edits.
A wider cleanup must be an explicit request. Judge comments by value without guessing authorship.

## What to build

- Ship one on-demand skill or command in installed FKit. A coder can run it directly. Lead can
  request the same operation by spawning the coder. Keep role permissions and project scope intact.
- Read the project's rules first. Remove most redundant narration, repeated names and change history
  in the requested code. Keep required documentation, legal notices, tooling directives and rare
  explanations of constraints or surprising decisions. Leave uncertain cases alone and report them.
- Preserve behavior and unrelated edits. Exclude prose, generated and third-party files by default.
  Report the scope, exclusions, comparable before/after counts, examples, and behavior checks with
  any failures or gaps. A repeat run should leave already clean code alone.

## Verification steps

1. In two disposable copies of a consuming project, include verbose code, a required public doc
   comment, a licence, a tool directive, an essential warning and comment-like text inside a string.
   Use the installed coder directly in one and Lead in the other. Confirm the spawned coder does the
   second cleanup and both runs respect the same boundaries.
2. Compare each diff with its baseline. Confirm most redundant examples are gone, protected examples
   and unrelated edits survive, and the same project checks pass before and after. Recount the
   reported totals independently.
3. Repeat on the cleaned project and check for no further churn. Change a local rule to require a
   formerly optional comment in a fresh copy and verify the cleanup honors it.

## Notes

- **Depends on:** nothing
- **Blocks:** 0552
- **On merit:** as ranked
- Choose the name and mechanism at design time. The FKit-wide run is separate.
