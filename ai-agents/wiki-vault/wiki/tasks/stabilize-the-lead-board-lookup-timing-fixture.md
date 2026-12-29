# Stabilize the Lead board lookup timing fixture

**Source**: `ai-agents/tasks/done/0565-stabilize-the-lead-board-lookup-timing-fixture/brief.md`
**Status**: done
**Sprint/Tag**: Sprint 18 · 0565 · P5 · fkit-coder

## Goal

Keep the ping inside the pending Lead board lookup while testing strict reply order, single-use access and cleanup.

## Key Changes

The later trace in the brief explains one failure. Synchronous sibling work kept the fixture busy. A waiting marker appeared at 53 ms and the poll accepted it at 6,130 ms, past the 1,500 ms timeout. Lookup reply 3 had already gone out before ping 4 was sent. In isolation, ping went out at 55 ms and reply 4 arrived first. The server responded promptly in both traces.

In `test/codex-runtime.test.js`, the case runs as a top-level test outside the concurrent role-session group. It stays in the normal suite with the original deadlines and strict order. The repair leaves runtime behavior, cancellation, child cleanup and the offline Claude check (R1) intact.

## Outcome

Done (agent-closed — not owner-verified). The repair cleared the dependency for `0555`, `0382` and `0144`. Instrumentation can change scheduling. The trace cannot establish the precise blocker or mode in the earlier uninstrumented failures. Idle-Mac timing and CI remain unverified.

## Related

- [[tasks/sprint-18-launcher-improvements]]
- [[tasks/investigate-lead-board-response-order]]
- [[tasks/launch-lead-directly-with-bare-fkit]]
- [[tasks/pin-the-fresh-tree-explicit-role-guard-with-a-regression-test]]
- [[tasks/pin-the-team-team-room-rejection-with-cli-contract-tests]]
- [[systems/testing-and-verification]]
