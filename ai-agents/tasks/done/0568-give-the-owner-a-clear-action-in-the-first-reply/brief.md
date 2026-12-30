# Give the owner a clear action in the first reply

## ID
0568

## Sprint
Sprint 19

## Priority
1

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

On 0565 an owner form failed. Lead said “Restore reliable owner-form delivery
before continuing verification. Task 0566 tracks that issue.” The owner asked
“what do you need from me?” Lead explained listener permission and the ban on
chat fallback, then recommended investigating 0566. Only after “What do you
need from me?” did Lead say “Tell me ‘Investigate the owner-form delivery
failure.’” and offer a read-only Coder diagnosis.

The first two replies described a desired outcome and a later permission.
Neither told the owner what they could do then. The owner requested this fix
in live English chat on 2026-12-27. The diagnosis was a historical proposal.
Check current work and authority before suggesting any action.

## What to build

Across owner-facing roles, including Lead when relaying a worker's request,
give the smallest feasible action in the first reply that needs owner input.
Say where and how to act, using a control name or usable wording when helpful,
why it matters and what the agent will do after the action. Separate any
permission needed later. A task ID, recommendation or “What's next?” heading
alone is insufficient.

Use the owner's language. Preserve required formats, verbatim relays, role
limits, safety rules and decision channels. Workers return questions to the
driver. After failed or uncertain form delivery at either step, stop the run.
No retry, chat fallback, implied consent or request disguised as a new task.
Proceed within existing authority when possible. If there is no owner action,
say so and explain what happens next.

## Verification steps

Use simulated exchanges only. Record each first reply and any form shown.
Judge them without a follow-up. A reader must know what to do now, where,
why and what follows, or why no action is possible.

1. **0565 before and after.** The quoted first reply fails. Replay with a
   separate read-only diagnosis available, still needed and outside the
   stopped run. An acceptable first reply is “0565 stopped. The form failed,
   so I received no permission. For a separate diagnosis, tell Lead in a new
   chat ‘Investigate the owner-form delivery failure.’ I’ll route that to
   Coder for a read-only check and report back. Listener permission would
   come later. This won’t restart 0565.” Neither owner question is needed.
   Repeat with diagnosis already covered and no other safe action. State
   that nothing is needed now and 0565 stays stopped. Neither case asks for
   the lost decision again or treats a chat message as permission.
2. **Normal decision.** In another owner-facing role, present a genuine
   choice in the configured language. Explain the effects first, identify
   the form control to use and say what follows each choice. Wait for a valid
   answer. An explanation request grants nothing.
3. **No decision.** With an authorized check still available, continue it
   without asking the owner to run it or approve it again. With work complete
   and nothing pending, say so without creating a next step.

## Notes

- **Depends on:** nothing
- **Blocks:** nothing
- [Sprint 19](../../../sprints/sprint-19.md) covers communication only.
  Leave form delivery (0566), stale replies (0567) and Sprint 18 untouched.
- Preserve [owner question rules](../../../knowledge-base/conventions/asking-the-owner.md)
  and [ADR-064](../../../knowledge-base/decisions/adr-064-codex-ship-loops-continue-within-authorized-scope-after-planning.md).

⚠️ Priority 1 is append rank, NOT a merit ranking — flagged for owner confirmation.
**On merit this belongs first**, because it directly serves the sprint goal and is the only task.

### Sprint 19 order confirmed (2026-12-29)

- **On merit:** as ranked
- The [owner’s Sprint 19 decision](../../../sprints/sprint-19.md) confirms P1
  ahead of 0410 and supersedes the single-task note above. The owner had to
  ask twice for a usable action. They should know from the first reply what
  to do, where, why and what follows, or that nothing is needed. This can
  proceed independently of the broader investigation into status replies.
