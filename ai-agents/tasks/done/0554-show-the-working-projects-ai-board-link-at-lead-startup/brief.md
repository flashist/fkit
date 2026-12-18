# Show the working project's AI Board link at Lead startup

## ID
0554

## Sprint
Sprint 15

## Priority
3

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

**DO NOT START until [0553](../../done/0553-investigate-automatic-ai-board-availability-at-fkit-startup/brief.md)
has reported, the owner has explicitly approved auto-start, and that implementation is working and
verified.** A completed investigation or a go alone cannot unlock this task. If the investigation
or implementation is declined, cancelled, unanswered or incomplete, leave this task unstarted and
return it to the owner via Lead for disposition. This applies even if the dashboard shows it as ready.

## What to build

- In one of the first Lead messages of a new session, show the actual clickable AI Board URL for
  the working project, using the approved startup behavior. Confirm the board is live and the link
  selects this project before displaying it. Keep the link in the session, out of project records.
- If the service is unavailable, slow, unverified or serving the wrong root, omit the link and let
  the conversation proceed. Never guess a port or path, reuse a stale link or substitute the picker.
  This task covers the message only. It must neither launch a server nor open a browser.

## Verification steps

1. Before pickup, have Lead check the report, owner decision and evidence of a working installed
   auto-start. Verify that a finished investigation alone, a no-go or cancellation fails this check.
2. Start Lead in two projects with distinct boards on the shared server. Follow each early link and
   confirm the correct project and task details. Repeat with a reused server and after restart,
   checking against the current registration each time.
3. Check failed startup, delayed readiness, a stale registration and a different project on the
   same server. Confirm there is no dead, generic or wrong link, no extra server or tab, and the
   session remains usable.

## Notes

- **Depends on:** 0556
- **Blocks:** nothing
- **On merit:** as ranked
- **Additional hard gate:** the 0553 decision covers scoping 0556 only. Require separate owner
  approval and evidence of implemented, verified auto-start. Record the implementation reference
  when available. Neither task's status proves delivery.
- **Pickup 2026-12-17.** Lead checked the [0553 delivery](../../done/0553-investigate-automatic-ai-board-availability-at-fkit-startup/worklog.md),
  separate [0556 plan 12 approval](../../done/0556-make-ai-board-available-during-active-fkit-sessions/plan-review.md)
  and [post-R16 installed checks](../../done/0556-make-ai-board-available-during-active-fkit-sessions/worklog.md).
  The owner accepted macOS with Codex CLI 0.177.4 and separately requested 0554.
  The installed synthetic checks confirmed project-specific access after a successful
  top-level text-only turn and no activation when disabled. A report alone, cancellation,
  refusal or missing implementation evidence would leave this task on hold.
