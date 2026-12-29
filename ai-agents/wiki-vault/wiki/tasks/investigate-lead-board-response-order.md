# Investigate Lead board response order

**Source**: `ai-agents/tasks/done/0564-investigate-lead-board-response-order/brief.md`
**Status**: done
**Sprint/Tag**: Sprint 18 · 0564 · fkit-coder

## Goal

Determine whether the fixture sent a ping too late or the server failed to respond during a pending Lead board lookup. The owner authorized diagnosis only.

## Key Changes

The brief reports that two busy-Mac reruns received lookup reply 3 before expected ping reply 4. The Codex runtime suite passed 44 of 45 in 121.53 seconds. The full suite had 1,056 passes, one failure and one optional skip in 131.59 seconds. R1 and `0382` passed twice. Delaying the ping offline reproduced the order. That observation alone cannot establish the cause in the suites or settle the 120-second idle-Mac budget.

The investigation called for comparing the waiting signal, ping dispatch, expiry, cancellation and replies in `test/codex-runtime.test.js` and `codex/server.mjs`. It excluded repairs and new tests.

## Outcome

Done (agent-closed — not owner-verified). The brief leaves the suite cause open and gives no final diagnosis. The owner explicitly authorized agent closure with a partial review. The subsequent trace and test-only repair belong to `0565`. All three dependent launcher tasks have since closed.

## Related

- [[tasks/stabilize-the-lead-board-lookup-timing-fixture]]
- [[tasks/launch-lead-directly-with-bare-fkit]]
- [[tasks/pin-the-fresh-tree-explicit-role-guard-with-a-regression-test]]
- [[tasks/pin-the-team-team-room-rejection-with-cli-contract-tests]]
- [[systems/testing-and-verification]]
- [[tasks/sprint-18-launcher-improvements]]
