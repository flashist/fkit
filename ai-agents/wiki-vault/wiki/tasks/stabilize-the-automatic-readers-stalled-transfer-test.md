# Stabilize the automatic reader’s stalled transfer test

**Source**: `ai-agents/tasks/done/0561-stabilize-the-automatic-readers-stalled-transfer-test/brief.md`
**Status**: done
**Sprint/Tag**: Sprint 16 · task `0561`

## Goal

Make the existing stalled-transfer test reliably exercise capacity and release with a real reader process.

## Key Changes

In six of 18 Linux runs the first reservation was released before request five. Pausing the client still allowed the server to finish writing. The trial held designated responses after successful headers by simulating write backpressure until disconnect or shutdown. The brief scopes the change to the test and local fixture in `test/board-reader-host.test.js`.

Keep the marked rejection with three transfers held, ordinary fifth-request rejection with four, recovery and last-exit checks. The requested controls relax each limit separately and omit release on close. The board placed this fix before resuming `0552` as sequencing advice.

## Outcome

Done (agent-closed — not owner-verified). Lead’s temporary fixture passed six runs and the Linux suite with 1,053 passes and one opt-in skip. It caught both relaxed limits and missing release. These are trial results. The brief gives no final macOS or Linux fixture results.

## Related
- [[tasks/sprint-16-reducing-code-comments]]
- [[tasks/run-comment-reduction-across-fkit]]
- [[tasks/make-ai-board-available-during-active-fkit-sessions]]
