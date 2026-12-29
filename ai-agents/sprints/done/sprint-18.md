# Sprint 18 — Launcher improvements

> ## ✅ Done — 2026-12-29. Closed by /fkit-sprint-done (agent-closed — not owner-verified).

## 🎯 The goal

Make launching FKit faster and more predictable.

## Status

| Status | Priority | Task | Brief |
|---|---|---|---|
| ✅ Done (agent-closed — not owner-verified) | P1 | **Launch Lead directly with bare fkit** *(Owner `fkit-coder`. Depends on 0564.)* | [`0555-launch-lead-directly-with-bare-fkit`](../../tasks/done/0555-launch-lead-directly-with-bare-fkit/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P2 | **Check that explicit `fkit coder` opens only Coder on a fresh Codex project** *(Owner `fkit-coder`. Depends on 0564.)* | [`0382-pin-the-fresh-tree-explicit-role-guard-with-a-regression-test`](../../tasks/done/0382-pin-the-fresh-tree-explicit-role-guard-with-a-regression-test/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P3 | **Check that Codex rejects `team` and `team room` without opening a session** *(Owner `fkit-coder`. Depends on 0564.)* | [`0144-pin-the-team-team-room-rejection-with-cli-contract-tests`](../../tasks/done/0144-pin-the-team-team-room-rejection-with-cli-contract-tests/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P4 | **Investigate Lead board response order** *(Owner `fkit-coder`. Depends on nothing.)* | [`0564-investigate-lead-board-response-order`](../../tasks/done/0564-investigate-lead-board-response-order/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P5 | **Stabilize the Lead board lookup timing fixture** *(Owner `fkit-coder`. Depends on nothing. Blocks 0555, 0382 and 0144.)* | [`0565-stabilize-the-lead-board-lookup-timing-fixture`](../../tasks/done/0565-stabilize-the-lead-board-lookup-timing-fixture/brief.md) |

## ⚠️ Notes for the driver

In this checkout, installed bare `fkit` forwards to `bin/fkit` through self-hosting. Bare
`fkit-codex` reaches it directly. Keep local wrappers and the separate Claude picker unchanged.
Preserve intake on fresh bare launches and honor explicit roles without a picker or intake.

0382 and 0144 cover independent Codex paths in the existing `test/codex-runtime.test.js`.
Neither covers the original Claude regression gap. The older reference to 0144 in
[0145](../../tasks/backlog/0145-pty-driven-menu-pick-coverage-for-the-launcher/brief.md) describes
its former scope. 0145 stays unscheduled on the [Backlog board](../backlog.md).

## Addendum — Sprint 18 planning (2026-12-25)

In live Codex chat the owner replied "Ok, I agree with you, do it" to Lead's recommendation
"I recommend planning Sprint 18 around launcher improvements." The owner confirmed 0555 first.
This approval covers planning only.

In the same Codex Lead session on 2026-12-25, the owner answered via `fkit_ask_owner`,
"Retarget 0382 and 0144 to Codex and add both to Sprint 18 (recommended)". Lead relayed
the ruling to Producer. Both rows append in the proposed order. No open tasks depend on them.

Under [ADR-057 §§D2–D3, D10](../../knowledge-base/decisions/adr-057-fkits-tests-cover-shipped-script-behaviour-only.md),
keep default `npm test` within 120 seconds. No new test files, prove-red cases or mutations.

- ⚠️ Priority 2 is append rank, NOT a merit ranking — flagged for owner confirmation.
  **On merit this belongs directly below 0555**, because 0382 protects explicit role selection
  alongside the change to the default launch.
- ⚠️ Priority 3 is append rank, NOT a merit ranking — flagged for owner confirmation.
  **On merit this belongs directly below 0382**, because 0144 covers invalid arguments outside
  the normal launch path.

## Addendum — task 0564 added out of band (2026-12-26)

Lead relayed two owner decisions via `fkit_ask_owner` on 2026-12-26.

- 11:24:01 UTC — "Requeue both (Rec)". 0555 and 0382 return to 🔲 Backlog for fresh
  attempts. Preserve their work and attempt 1 records. Keep R1.
- 11:28:29 UTC — "Sprint 18 first (Rec) — 0555, 0382 and 0144 wait on this Sprint 18 investigation".
  Run 0564 first. Diagnose only. No repair authorized. Existing ranks stand.

⚠️ Priority 4 is append rank, NOT a merit ranking — flagged for owner confirmation.
**On merit this belongs first, directly above 0555**, because all three launcher tasks
need the board failure explained before they proceed.

## Addendum — task 0565 added out of band (2026-12-26)

Lead relayed the owner's live `fkit_ask_owner` ruling at 2026-12-26T13:01:17Z.

> How should we handle 0565, the test-only board timing repair?
>
> Add and ship 0565 first in Sprint 18, then continue 0555, 0382 and 0144, which will wait on it (Rec)

Run 0565 first. The briefs for 0555, 0382 and 0144 now add 0565 to the completed
0564 dependency shown in their original rows. No other open tasks wait on them.
Keep R1 and prior 0382 work. Earlier verification permissions do not extend to 0565.

⚠️ Priority 5 is append rank, NOT a merit ranking — flagged for owner confirmation.
**On merit this belongs directly below 0564**, because the repair follows the investigation
and must run before all three open launcher tasks.
