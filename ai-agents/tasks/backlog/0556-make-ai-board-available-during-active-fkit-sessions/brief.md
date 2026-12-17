# Make AI Board available during active FKit sessions

## ID
0556

## Sprint
Sprint 15

## Priority
4

## Status
🔲 Backlog

## Owner
fkit-coder

## Context

**Scoping only. Do not implement without separate owner approval.** On 2026-12-17 the
owner chose active sessions and requested this Sprint 15 brief through Lead. See the
[decision](../../done/0553-investigate-automatic-ai-board-availability-at-fkit-startup/worklog.md)
and [0553 assessment](../../../knowledge-base/reports/2026-12-17-eval-ai-board-startup.md).
0553's installed checks covered manual serving on shared loopback.
Private network isolation and automatic session behavior remain unverified.

0549 keeps explicit registrations for the server's lifetime. Automatic access must end
per project. A healthy board also served another project's data through a linked task
folder in 0553. Safe access and cleanup are part of the same availability guarantee.

## What to build

- Make the intended project's board available automatically once a real top-level interactive
  role is ready in a valid, initialized project with consent for local access. Setup, onboarding,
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

1. With the installed launcher, compare consenting interactive launches with refusal, a fresh
   project, ambiguous roots, excluded commands and failed role startup. Check access only for
   eligible sessions. Delay or fail the reader and verify prompt role interaction and no tab.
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
- Leave the mechanism, consent terms, eligibility and readiness criteria, linked-data safeguards,
  manual coexistence and recovery guarantees to owner-approved planning. No idle grace or redesign.
- 0554 alone displays the URL. It stays unstarted until separate owner approval, implementation
  and verification of auto-start. A dashboard status alone cannot satisfy this gate.
