# Sprint 16 — Reducing Code Comments

> ## ✅ Done — 2026-12-24. Closed by /fkit-sprint-done (agent-closed — not owner-verified).

## 🎯 The goal

Cut redundant comments across FKit with a reusable coder workflow and keep new code clear through
meaningful names. Preserve behavior, required comments and the few explanations readers need.

## Status

| Status | Priority | Task | Brief |
|---|---|---|---|
| ✅ Done (agent-closed — not owner-verified) | P1 | **Reduce redundant code comments on demand** *(Owner `fkit-coder`. Depends on nothing.)* | [`0550-reduce-redundant-code-comments-on-demand`](../../tasks/done/0550-reduce-redundant-code-comments-on-demand/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P2 | **Make code comments exceptional in coder instructions** *(Owner `fkit-coder`. Depends on nothing.)* | [`0551-make-code-comments-exceptional-in-coder-instructions`](../../tasks/done/0551-make-code-comments-exceptional-in-coder-instructions/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P3 | **Run comment reduction across FKit** *(Owner `fkit-coder`. Depends on 0550.)* | [`0552-run-comment-reduction-across-fkit`](../../tasks/done/0552-run-comment-reduction-across-fkit/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P4 | **Prevent false stops in comment reduction verification** *(Owner `fkit-coder`. Depends on 0550.)* | [`0558-prevent-false-stops-in-comment-reduction-verification`](../../tasks/done/0558-prevent-false-stops-in-comment-reduction-verification/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P5 | **Simplify the comment reduction workflow** *(Owner `fkit-coder`. Depends on 0558.)* | [`0559-simplify-the-comment-reduction-workflow`](../../tasks/done/0559-simplify-the-comment-reduction-workflow/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P6 | **Check comment reductions before approval** *(Owner `fkit-coder`. Depends on 0559.)* | [`0560-check-comment-reductions-before-approval`](../../tasks/done/0560-check-comment-reductions-before-approval/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P7 | **Stabilize the automatic reader’s stalled transfer test** *(Owner `fkit-coder`. Depends on nothing.)* | [`0561-stabilize-the-automatic-readers-stalled-transfer-test`](../../tasks/done/0561-stabilize-the-automatic-readers-stalled-transfer-test/brief.md) |

## ⚠️ Notes for the driver

- Run 0552 after 0551 in the planned order. Only 0550 is a prerequisite.
- Map overlap with 0509 and 0511–0515 before cleanup. Preserve their records and report remaining work.

## Addendum — tasks 0550–0552 filed with the new sprint (2026-12-16)

The owner requested a reusable cleanup, independent coder guidance and a measured run on FKit.

⚠️ Priority P1 is append rank, NOT a merit ranking — flagged for owner confirmation.
**On merit this belongs first**, because 0550 enables the repository run.

⚠️ Priority P2 is append rank, NOT a merit ranking — flagged for owner confirmation.
**On merit this belongs directly below 0550**, because 0551 limits new noise before cleanup.

⚠️ Priority P3 is append rank, NOT a merit ranking — flagged for owner confirmation.
**On merit this belongs directly below 0551**, because 0552 can then apply the workflow under the new guidance.

## Addendum — task 0558 added out of band (2026-12-19)

The owner agreed in the live Lead chat to «исправить сам процесс удаления комментариев» after
0552 Build 15 stopped on an incorrect supplemental verification assumption. File the minimal
reusable procedure fix as a separate task, preserving genuine failure stops and approval gates.

⚠️ Priority P4 is append rank, NOT a merit ranking — flagged for owner confirmation.
**On merit this belongs directly below 0551**, because it should ship before any separately approved
resumption of 0552. This recommendation leaves 0552's existing row and dependency intact.

## Addendum — task 0559 added out of band (2026-12-19)

The owner agreed in live Lead chat («Согласен, делай», as relayed by Lead) to radically
simplify the reusable comment reduction workflow following the stopped 0552 attempts 14–16.
Build on the current 0558 changes, retain meaningful safeguards and normal project tests,
and demonstrate the simpler procedure on disposable cases before returning to 0552.

⚠️ Priority P5 is append rank, NOT a merit ranking — flagged for owner confirmation.
**On merit this belongs directly below 0551**, because 0558 is already closed and the simpler
workflow should ship before resuming 0552. Leave 0552 paused, with its existing row, rank,
dependency and records intact.

## Addendum — task 0560 added out of band (2026-12-22)

After 0552 Build 19, the owner agreed in live Lead chat («Согласен, делай», relayed by Lead)
to check proposed wording, cuts and selection during planning before requesting approval or
a Git pause. Apply this to direct and delegated runs. Leave 0552 paused and unchanged.

⚠️ Priority P6 is append rank, NOT a merit ranking — flagged for owner confirmation.
**On merit this belongs directly below 0559**, because it completes that workflow change
before any separately approved retry of 0552.

## Addendum — task 0561 added out of band (2026-12-24)

The owner agreed in live Lead chat («Согласен, делай», relayed by Lead) to fix the Linux
test race separately before resuming 0552. Run 0561 first. Keep 0552 paused until its
separate resumption, with its existing rank, status and dependency intact.

⚠️ Priority P7 is append rank, NOT a merit ranking — flagged for owner confirmation.
**On merit this belongs directly below 0551**, because the reader test must reliably
detect capacity and release regressions before 0552 resumes.
