# Stabilize the automatic reader’s stalled transfer test

## ID
0561

## Sprint
Sprint 16

## Priority
7

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

Lead traced 18 Linux runs. In all six failures the server closed the first connection and
released its 7,340,555-byte reservation before the fifth request. Pausing the client socket
can still let the server finish writing. The fifth request then fits within the 32 MiB limit.

Lead’s temporary fixture passed six runs and the full Linux suite (1053 passed, one opt-in
skip). It detected relaxed 16 MiB and 32 MiB limits and missing release on close. These are
trial results. Verify the final fixture independently.

## What to build

- Change only the existing test “automatic reader sheds incomplete headers and releases
  stalled transfers on last exit” in `test/board-reader-host.test.js` and its local fixture.
  Keep the real reader process and HTTP checks.
- Hold only the designated large responses, including the final shutdown transfer. Lead’s
  trial marked only hold requests with `Hold: yes`, flushed the successful headers and
  simulated backpressure on `ServerResponse.write`. Keep each transfer pending until
  client disconnect or shutdown. Preserve normal writes for every other response.
- Keep all assertions, limits, timeouts and coverage. No retries to mask failures, test
  exclusions, dependency changes or edits to AI Board, TCP behavior, CI or unrelated tests.

## Verification steps

1. Repeat the existing test on macOS and Linux, then run the whole reader test file and
   `npm test` on both. Record platform, Node version, run counts, failures and skips.
   Confirm each designated hold receives HTTP 200 and stays open through the capacity checks.
2. With three large transfers held, require the marked lookup to reject and capture its HTML
   HTTP 503 with exactly `{"error":"No response capacity"}`. With four held, require the
   ordinary fifth request to return HTTP 503.
3. Preserve the 44 silent or incomplete connections, two-project listing and healthy
   project’s HTTP 200. Destroy the held sockets and verify a complete successful response,
   session reuse and successful lookup. On last exit verify closure of the silent, partial
   and stalled connections and rebind the same port.
4. On separate disposable copies, relax the marked 16 MiB limit, relax the ordinary 32 MiB
   limit and omit release on socket close, one change per copy. Show the corresponding
   lookup rejection, fifth-request status and recovery checks fail respectively. Keep
   these controls out of the working tree and confirm the unmodified reader passes.

## Notes

- **Depends on:** nothing
- **Blocks:** nothing
- Owner ruling relayed by Lead on 2026-12-24 («Согласен, делай»). Ship this fix before
  separately resuming [0552](../../done/0552-run-comment-reduction-across-fkit/brief.md).
  Execution order only. Leave 0552 paused and its records intact.
