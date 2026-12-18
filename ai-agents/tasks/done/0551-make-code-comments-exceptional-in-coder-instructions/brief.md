# Make code comments exceptional in coder instructions

## ID
0551

## Sprint
Sprint 16

## Priority
2

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

Task 0506 limited what comments say. The [current convention](../../../knowledge-base/conventions/code-comments.md)
still suggests one line for public functions and exports, and design-spec asks for doc comments.
The owner wants clear code to be the default even in heavily commented files.

## What to build

- Teach the coder to express intent through structure and meaningful names for classes, methods,
  functions, variables, constants and other identifiers. Omit comments when the code is clear.
- Keep a short reason only when a reader could otherwise miss an important constraint, hazard or
  workaround. Fix or remove stale comments in the same edit. Preserve legal notices, technical
  directives and project requirements, including required public API documentation. Make clear when
  a public doc comment is warranted so a length limit never becomes a quota.
- Align the coder prompt, shared rules, live and scaffold conventions and relevant design-spec
  guidance. Ensure installed Codex sessions receive consistent instructions, including after refresh.
  Keep the project's own rules authoritative.

## Verification steps

1. Compare the canonical guidance with the effective installed Codex coder instructions in both a
   fresh and an existing project. Check for contradictory public-doc or comment-density mandates,
   scaffold drift and shared rules budget violations.
2. Try a routine public function in a verbose file, a non-obvious workaround and a project that
   mandates API docs. Inspect the coder's output for meaningful names, no redundant narration,
   a short necessary reason and compliant required docs respectively. Record any exceptions.
3. Confirm the guidance works with no cleanup command installed and changes no existing project code
   merely by loading it.

## Notes

- **Depends on:** nothing
- **Blocks:** nothing
- **On merit:** as ranked
- Applies to new or edited code. Bulk cleanup belongs to 0552.
