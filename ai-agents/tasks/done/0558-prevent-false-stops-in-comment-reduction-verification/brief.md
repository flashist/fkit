# Prevent false stops in comment reduction verification

## ID
0558

## Sprint
Sprint 16

## Priority
4

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

The owner agreed in the live Lead chat on 2026-12-19 to «исправить сам процесс удаления
комментариев» after 0552 Build 15 stopped. The reusable procedure shipped by 0550 requires
paired checks and stops application on failed verification.

Build 15's stopped report records 22 planned runtime commands exiting 0. A supplemental
actual-effects audit exited 1 because it assumed installed permissions would exactly match
source permissions under umask 077. The subsequent read-only diagnostic found the same
0644 → 0600 and 0755 → 0700 transitions in both installations, with identical payload bytes to
their respective sources. The failed audit correctly prevented application under the existing
approved plan. See [0552's plan, §6](../../done/0552-run-comment-reduction-across-fkit/plan.md).

## What to build

- Make the smallest reusable change to `claude/skills/fkit-reduce-comments/SKILL.md` that
  prevents avoidable verification-tool failures in both direct coder and delegated cleanup.
  Prefer existing applicable project checks. In planning, justify each supplemental check by
  the specific required evidence it supplies, and omit redundant checks and speculative audits.
- Check temporary helper assumptions against the current project, tools, environment and expected
  effects early. During read-only planning inspect the intended checks and their assumptions.
  During authorized off-tree preparation, use small disposable controls where needed to establish
  that a helper accepts legitimate effects and rejects a real violation before authoritative
  validation begins. Account for expected copy or install transformations such as umask using
  the applicable contract and equivalent baseline/candidate conditions. Avoid historical fixed
  values and unnecessary permanent tooling.
- Preserve the exact-plan approval and carry gates, frozen inputs and comment-only proof,
  isolation, required metadata preservation on live targets, single-writer window, recovery,
  evidence and review rules. An actual failed check (including baseline), unsafe effect, drift,
  unexplained difference or insufficient evidence still stops application. Distinguish a faulty
  helper from a product failure in the stopped report, retaining the original outcome. Correct
  preparation issues within the approved plan only. Changes to an approved plan require fresh
  approval. Follow the existing recovery rules and obtain fresh approval before resuming an
  interrupted run. Never waive a failed actual check or count a diagnostic as a pass.

## Verification steps

1. In an isolated disposable fixture with a redundant comment and protected code, exercise the
   updated planning and preparation process. Show that existing applicable checks suffice where
   they cover the risk and that a supplemental check has a specific purpose. Use a deliberately
   faulty temporary permission checker and a legitimate installation under umask 077 to show
   that its false assumption is detected during preparation, before authoritative validation.
   Under a valid approved plan, demonstrate that expected permission changes and equivalent
   baseline/candidate results permit the validated comment-only cleanup in the fixture.
2. With the same small fixture and valid checker, inject a real unexpected permission or payload
   change, and separately a required check failure. Show that each fails, application stops,
   the original outcome is reported and no target write occurs. Also demonstrate that a faulty
   helper discovered during actual validation stops the run and cannot be silently dropped or
   retried as a pass. Confirm the approval, isolation and recovery gates still apply in direct
   and delegated use. Use temporary verification under ADR-057, without adding permanent tests.

## Notes

- **Depends on:** 0550
- **Blocks:** nothing
- **On merit this belongs directly below 0551**, because the reusable fix should ship before
  any separately approved resumption of 0552. Priority 4 is the append rank; this is ordering
  advice, with no change to 0552's recorded dependency or rank.
- Scope is the shared cleanup procedure. Leave 0550, 0552 and their records intact. Do not
  resume or retry 0552, perform a live repository cleanup, or redesign the general ship loop.
