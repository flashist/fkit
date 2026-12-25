# Proceed after planning unless the owner must decide

## ID
0563

## Sprint
Sprint 17

## Priority
P1

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

Owner request, 2026-12-24, relayed by Lead

> «Я бы хотел, чтобы мое подтверждение спрашивалось только, если ко мне есть какие-то дополнительные вопросы. Можно ли так сделать? Если да, заведи задачу на реализацию этого в текущий спринт.»

Codex currently requires a final human decision even when planning has resolved every question.
This changes the plan gate in ADR-019 (direct Coder), ADR-032 (Lead sprint) and the approval
evidence required by ADR-055 (spawned Coder). Record the narrow policy change and reconcile
the affected instructions before relying on it.

**Conflict:** `0562` requires explicit final approval for future Lead delegation of a single task.
Resolve that requirement before shipping delegation. `0546` covers review defaults and verification.
`0387` concerns structural enforcement. Leave all three briefs intact.

## What to build

1. Apply one rule to Codex Lead driving `fkit-sprint-ship-loop` and direct Coder running
   `fkit-task-ship-loop` for work already authorized for execution. Keep eligibility, planning,
   independent reviews, quality checks, explicit review opt-outs and the complete plan and
   review presentation. Preserve each path's review settings and partial-coverage notices.
2. Check the brief, project records and review findings first. Ask only unresolved owner
   decisions, with a recommendation and tradeoff. Incorporate actual answers and repeat
   required reviews on revisions. Once all gates pass, continue without a generic approval
   prompt. Pause while answers are pending. Stop on cancellation, refusal or timeout.
3. Honor plan-only and manual confirmation requests. Require separate authority for expanded
   scope, special permissions, Git commit or push and any close requiring owner action.
   Preserve Producer-only closure and existing review and close gates.
4. Align both loops, nested planning, Codex runtime instructions, records and worker handoffs.
   Bind the exact final plan to its reviewed version, review outcome or opt-out reason and
   execution authority. Record the original authorization, policy basis for automatic
   continuation or explicit decision, and actual answers verbatim with channel and time.
   Keep answers scoped to their questions. Never invent approval.
5. Carry the exact plan and matching authority into Build and Process-review handoffs.
   Limit the automatic path to eligible runs above. Refuse missing, stale or conflicting
   evidence. On resume recheck scope, version, reviews and outstanding decisions before
   writes. Preserve existing records and explicit approval requirements elsewhere.

## Verification steps

1. Exercise both Codex paths with no open questions, then with a decision that changes the
   plan. Check required re-review, one presentation of the final version and no extra approval.
   Compare default review and supported opt-outs. Verify independent code review and close gates.
2. Test pending, cancelled, declined and timed-out questions, plan-only, manual approval,
   ineligible runs and scope expansion. Check that no unauthorized writes or status changes occur.
3. Compare automatic and explicit records against the handoffs. Resume with matching evidence,
   then with a changed plan, missing authority and an unanswered question. Verify safe stops
   and refusal of malformed worker instructions.

## Notes

- **Depends on:** nothing
- **On merit:** as ranked. Both paths need the same authority and evidence rules.
