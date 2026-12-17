# Investigate automatic AI Board availability at FKit startup

## ID
0553

## Sprint
Sprint 15

## Priority
2

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-architect

## Context

**Investigation only. Report through Lead, then STOP for the owner's explicit go/no-go.**
Start the investigation when this task is picked up after
[0549](../../done/0549-serve-project-boards-from-one-local-fkit-server/brief.md) delivers shared serving and
project links. The owner wants the working project's board available without manually starting a
server. Opening a browser tab is unnecessary. Today 0549 calls for explicit registration and
server-lifetime state. Automatic registration changes when a project becomes locally accessible.

## What to build

- Deliver a feasibility report based on the actual installed behavior of 0549. Identify which
  launches should participate, how to select and register only the intended valid root, and how to
  confirm its link while preserving local-only, host-checked, read-only access and project isolation.
- Compare viable options with manual launch. Cover cold start, reuse, simultaneous starts and
  duplicate prevention. Explain who owns a long-lived background server, what happens when one of
  several projects or sessions exits, and how idle shutdown, final exit, orphans, stale registrations,
  crashes and restarts work. Distinguish a running board from an unrelated listener.
- Assess startup cost and failure impact on the FKit session, recovery and manual fallback. Give
  evidence, unknowns, effort, tradeoffs and one recommendation, including a no-go if warranted.
- Have Lead present the results and recommendation directly to the owner and request an explicit
  decision. **Stop there.** Neither filing nor completing this investigation authorizes implementation.
  Only after a go may separate implementation work be scoped to the owner's actual decision.

## Verification steps

1. Check that the report cites observed 0549 behavior and separates it from proposals. Trace each
   option through two sessions in one project, a second project, overlapping launches, partial and
   final exits, idle expiry, abrupt termination, restart and an occupied port.
2. For each case identify which board is reachable, what remains running and how the session fares.
   Check invalid roots and unavailable service. Label untested assumptions.
3. Verify Lead delivered the findings and the decision request to the owner. Record whether a
   decision was received. No implementation, speculative build brief or automatic handoff to 0554.

## Notes

- **Depends on:** 0549
- **Blocks:** 0556
- **On merit:** as ranked
- On 2026-12-17 the owner approved scoping 0556 only via Lead. 0554 still requires separate owner
  approval and implemented, verified auto-start. Silence, refusal or cancellation leaves that gate closed.
