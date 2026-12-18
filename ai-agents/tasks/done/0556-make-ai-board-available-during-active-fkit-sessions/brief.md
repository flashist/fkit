# Make AI Board available during active FKit sessions

## ID
0556

## Sprint
Sprint 15

## Priority
4

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

On 2026-12-17 the owner first authorized Lead to scope active sessions only in Sprint 15.
See the
[decision](../../done/0553-investigate-automatic-ai-board-availability-at-fkit-startup/worklog.md)
and [0553 assessment](../../../knowledge-base/reports/2026-12-17-eval-ai-board-startup.md).
0553's installed checks covered manual serving on shared loopback.
Private network isolation and automatic session behavior remain unverified.

**Owner decision (2026-12-17, live chat with Lead).** The owner then chose option 3.
AI Board is on by default for eligible interactive FKit launches in all initialized
projects, with no opt-in or extra startup question. Users can disable automatic access
in FKit settings. Project isolation and cleanup are required.

**Owner approval (2026-12-17 11:49:11 UTC).** Via AskUserQuestion, the owner
[approved plan 12](plan-review.md) and authorized implementation of 0556 with checks and review.

0549 keeps explicit registrations for the server's lifetime. Automatic access must end
per project. A healthy board also served another project's data through a linked task
folder in 0553. Safe access and cleanup are part of the same availability guarantee.

## Accepted scope (2026-12-17)

The owner confirmed via Dot, relayed by Lead, that verified support on macOS with Codex CLI
0.177.4 is sufficient to close 0556. In eligible initialized projects, automatic activation
requires a successful top-level text-only turn. Linux, Claude, other CLI versions and
form-only turns do not activate the board. Use `fkit board` manually elsewhere.
0554 stays in 🔲 Backlog until the owner separately instructs Lead to start it.

The [review](review.md) closed with zero open findings through R16. The [worklog](worklog.md)
records earlier authenticated checks with clean and configured profiles (lines 311–317)
and the final installed smoke checks with synthetic sessions on the native CLI (lines 1026–1064).
Both synthetic checks passed (2/2), with automatic access by default and no automatic access
when disabled. After R16 the team did not repeat authenticated checks or the full plan §§13–15.
Integrated trusted hooks and private network isolation were outside the final checks.

## What to build

- Unless disabled in FKit settings, make the intended project's board available automatically
  once a real top-level interactive role is ready in a valid, initialized project. Setup, onboarding,
  management commands, headless work, consults, workers and failed launches grant no access.
  Open no tab. Slow or failed board startup must never hold up or terminate the role.
- Verify the live project page and its read-only data against the session's physical project.
  Skip ambiguous or invalid roots. Keep loopback and Host restrictions. Prevent linked folders
  or files from exposing another project's data, including links changed while serving.
- Share one compatible reader across competing starts, with one entry per project. Keep each
  project available through its last live session, including quiet sessions. Then remove its
  automatic access without disturbing other projects. Stop an unneeded automatic reader.
  Recover abandoned registrations and readers after cancellation, late completion or crashes.
- Preserve independent manual `fkit board` serving, custom pages and explicit port fallback.
  If safe sharing is impossible, skip automatic access. Leave unrelated listeners untouched.

## Verification steps

1. With the installed launcher and default settings, verify an eligible interactive launch in
   an initialized project makes its board available without opt-in or an extra startup question.
   Disable automatic access in FKit settings and repeat. Verify no automatic access when
   disabled or for a fresh project, ambiguous roots, excluded commands or failed role startup.
   Delay or fail the reader and verify prompt role interaction and no tab.
2. Start two sessions in A and one in B concurrently, then repeat on a running reader. Check
   one reader and two entries. Use matching task IDs with distinct cards, briefs and worklogs.
   Reject a healthy wrong-project link, a page with unavailable data and stale registrations.
   Check linked task and sprint data before and during serving, including an unregistered
   target. Verify no cross-project disclosure, foreign Host access or writes.
3. Exit one A session, then the last A while B stays quiet, then B. Check access and reader
   lifetime after each exit. Expired links and unscoped reads must never switch to B.
4. Cancel during cold start and join, lose a registration reply, and crash a session or reader.
   Check for late exposure, orphan cleanup within the approved bound, surviving sessions and
   fresh verification on restart. Page polling must not extend access.
5. Try manual serving first and last, including the same project, a custom page, an occupied
   port and explicit fallback. Verify manual access survives automatic exits and failed joins
   leave existing boards and unrelated listeners intact.

## Notes

- **Depends on:** 0553
- **Blocks:** 0554
- **On merit:** immediately above 0554 — the link needs verified automatic availability.
- Follow [approved plan 12](plan.md) for the settings interface and mechanism, eligibility
  and readiness checks, linked-data safeguards, manual coexistence and recovery guarantees.
  No idle grace or redesign.
- 0554 alone displays the URL. It stays unstarted until separate owner approval, implementation
  and verification of auto-start. A dashboard status alone cannot satisfy this gate.
