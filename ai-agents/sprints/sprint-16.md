# Sprint 16 — Reducing Code Comments

> ## 🔄 In progress — 2026-12-17.

## 🎯 The goal

Cut redundant comments across FKit with a reusable coder workflow and keep new code clear through
meaningful names. Preserve behavior, required comments and the few explanations readers need.

## Status

| Status | Priority | Task | Brief |
|---|---|---|---|
| ✅ Done (agent-closed — not owner-verified) | P1 | **Reduce redundant code comments on demand** *(Owner `fkit-coder`. Depends on nothing.)* | [`0550-reduce-redundant-code-comments-on-demand`](../tasks/done/0550-reduce-redundant-code-comments-on-demand/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P2 | **Make code comments exceptional in coder instructions** *(Owner `fkit-coder`. Depends on nothing.)* | [`0551-make-code-comments-exceptional-in-coder-instructions`](../tasks/done/0551-make-code-comments-exceptional-in-coder-instructions/brief.md) |
| 🔄 In progress | P3 | **Run comment reduction across FKit** *(Owner `fkit-coder`. Depends on 0550.)* | [`0552-run-comment-reduction-across-fkit`](../tasks/backlog/0552-run-comment-reduction-across-fkit/brief.md) |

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
