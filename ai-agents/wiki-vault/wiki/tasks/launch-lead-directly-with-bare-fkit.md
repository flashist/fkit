# Launch Lead directly with bare fkit

**Source**: `ai-agents/tasks/done/0555-launch-lead-directly-with-bare-fkit/brief.md`
**Status**: done
**Sprint/Tag**: Sprint 18 · 0555 · P1 · fkit-coder

## Goal

Open Lead immediately on a bare interactive Codex launch in an initialized project. Keep first-run setup and explicit role selection intact.

## Key Changes

The public `bin/fkit` path defaults to Lead in `codex/fkit.mjs`. No role list, prompt or Enter key is needed. On a fresh bare launch, intake and Producer initialization still come first. Cancellation, failure or an uninitialized project stops the handoff to Lead.

Explicit roles bypass intake. Invalid commands still fail. The earlier Lead-first menu and Enter shortcut describe the separate Claude picker. The change concerns the public launcher, with no claim about which version a local wrapper invokes.

## Outcome

Done (agent-closed — not owner-verified). The board investigation and fixture repair preceded closure. The brief specifies terminal and installed-path checks but does not report their results.

## Related

- [[tasks/sprint-18-launcher-improvements]]
- [[tasks/pin-the-fresh-tree-explicit-role-guard-with-a-regression-test]]
- [[tasks/pin-the-team-team-room-rejection-with-cli-contract-tests]]
- [[tasks/investigate-lead-board-response-order]]
- [[tasks/stabilize-the-lead-board-lookup-timing-fixture]]
- [[systems/fkit]]
- [[systems/install-and-self-update]]
- [[tasks/reorder-launcher-menu-lead-first-and-rename-label]]
- [[tasks/pressing-enter-at-the-role-menu-should-open-the-lead]]
