# Check comment reductions before approval

## ID
0560

## Sprint
Sprint 16

## Priority
6

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

On 2026-12-22 the owner agreed in live Lead chat («Согласен, делай», relayed by Lead) to
find problems that change the proposed edits during planning, before asking for approval or
asking anyone to pause Git. Build on [0559](../../done/0559-simplify-the-comment-reduction-workflow/brief.md).

[0552 Build 19](../../done/0552-run-comment-reduction-across-fkit/worklog.md#build-19--stopped-before-application-2026-12-22)
stopped after approval and the single-writer pause, before application. ID 332's K275 rewrite
lost “pre-existing gap, not this task's to close”. Open briefs 0217 and 0532 rely on that
wrapped quotation. The two spot tests alone did not preserve that exception. Independently, a
control missed the restored duplicate at D3611 and failed to justify retaining the valid
no-number constraint alongside the stale fallback claim at D2202. Full span counts and a
later paired comparison could not establish that each clause had been assessed.

## What to build

- Move decisions about what to cut, rewrite or keep into read-only planning in
  `claude/skills/fkit-reduce-comments/SKILL.md`. Align the direct coder and
  `claude/agents/fkit-lead.md` handoff. Finish the checks below before presenting a plan
  for approval or requesting any Git or other writer pause. Planning must work without
  exclusivity. Surface unresolved issues without requesting either.
- Check every proposed deletion and exact replacement in the combined candidate against
  actual consumers, including out-of-scope references, wrapped or partial quotes, anchors,
  tooling and governing rules. Distinguish operative dependencies from historical mentions.
  Preserve required meaning and wording. Retain doubtful text or resolve conflicts within
  scope and recheck the revised candidate. Never silently expand scope to repair consumers.
- Complete applicable selection and repeat-pass checks, including any required independent
  assessments and controls on the actual before and candidate images. Preserve independence,
  neutral context and evidence for distinct clauses. Reconcile disagreements against facts.
  Missing coverage, failed controls or unresolved decision-changing findings prevent
  presentation. A second opinion on a subset cannot erase a miss. Keep checks proportionate
  to the request without imposing 0552's particular review setup on every cleanup.
- Bind the plan, decisions and evidence to the exact scope, before bytes, final candidate,
  relevant input membership and contents, rules, references, control context, checks and
  Git state. Make this verifiable across a fresh Build handoff. Recheck currency before
  presentation, before requesting the pause and under the window. Preserve full plan review,
  explicit live approval, window confirmation and verbatim Lead carry under ADR-055.
- With matching inputs, verify the binding and use the approved decisions once. Do not
  repeat costly subjective selection in the window. Keep real hunk, behavior and protected
  text verification, isolated baseline and candidate tests, pre-write checks, dirty work,
  index and metadata protection, safe application, recovery and independent final review.
  Keep 0559's narrow checker correction rules. Never drop or substitute an approved edit
  during Build. Missing proof, drift or genuine failure stops application. Reconcile safely
  and end the pause as soon as safe. Replan and rerun affected checks outside the window
  for changed inputs or decisions, then obtain fresh approval before further writes.

## Verification steps

1. Exercise both direct coder and Lead plan-only → fresh Build paths in disposable projects
   with realistic code, existing tests, external consumers and staged, unstaged and untracked
   work. Record the event order, actual checks, evidence identities and any simulation limits.
   Show no project edits or pause during planning and no approval request for a failed plan.
2. Reproduce a wrapped scope exception lost in a plausible rewrite and a cut that breaks an
   anchor. Separately exercise a missed restored duplicate and a mixed true/stale clause
   despite complete span counts. Use real independent controls where required. Show each
   failure blocks early, then verify a corrected candidate that preserves the valid clause.
3. On unchanged inputs show the approved bytes reach application on both paths, selection
   runs only during planning, and normal checks run on both disposable copies. Verify final bytes,
   protected text, unrelated work, index and review evidence. Exercise invalid Lead carry.
4. Change only a consumer or add a new reference after planning. Separately change target
   bytes, candidate or evidence after approval and introduce drift during the pause. Show
   stale results cannot authorize writes, changed plans require fresh checks and approval,
   and genuine test failure or lost exclusivity still triggers the required stop or recovery.

## Notes

- **Depends on:** 0559
- **Blocks:** nothing
- **On merit this belongs directly below 0559**, because it completes that workflow change
  before any separately approved retry of 0552. Priority 6 is append rank. No dependency change for 0552.
- Procedure only. Leave 0552 paused and all its records and prior edits intact. No live
  cleanup, permanent test additions, weaker checks or relaxed approval and review gates.
