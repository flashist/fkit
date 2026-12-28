# Ignore malformed stale Codex owner-form replies

## ID
0567

## Sprint
Backlog

## Priority
Unscheduled

## Status
🔲 Backlog

## Owner
fkit-coder

## Context

Lead relayed the owner's live `fkit_ask_owner` answer at 2026-12-26T16:32:00Z,
"Approve the localized R1 correction and Backlog record (Rec)".

R1 in the abandoned Codex owner forms review concerns an extra `-32601` error.
After a form step ends, a late message with its ID but no result, error or
string method can reach the server's unknown-method handler. Coder reproduced
12 unwanted responses across six cases. No incorrect approval was observed.
The original review was 🟡 Partial review — Codex unavailable because model
diversity could not be verified.

This defect is separate from the launcher coverage finding R1 in 0555 and
the delivery investigation in 0566. It does not establish why delivery failed.

## What to build

Limit the correction to [owner questions](../../../../codex/owner-question.mjs)
and [server dispatch](../../../../codex/server.mjs). Silently discard malformed
late replies to a completed, timed-out or cancelled owner menu or custom text
step. Continue dispatching valid incoming requests even when they reuse that
ID. Preserve language forms, unrelated traffic and the existing repair for
withdrawal, step deadlines and cancellation cleanup.

Keep every decision gate intact. No retries, new permissions or inferred
answers. Record the plan, worklog and independent re-review in this task folder.

## Verification steps

1. Offline, cross menu and custom text with successful completion, timeout
   and outer cancellation. For each case send an ID-only reply and a reply
   with a null method. Expect zero extra responses across all 12 probes,
   no new answer or approval and no effect on another pending form.
2. In each case, verify a valid request with the same ID gets its normal
   response exactly once. Valid stale replies stay silent. Check unrelated
   requests and language forms against their original behavior.
3. Repeat the original offline form checks. Verify exact accepted answers,
   withdrawal, deadlines and cleanup. Cancellation, decline, invalid replies,
   delivery errors, uncertainty and timeout must stop dependent work at either
   step. Custom selection alone and requests for explanation grant no approval.
4. Check both modules' syntax and scoped whitespace. Repeat the same three
   focused runtime tests from the original repair. Record test names, results
   and any gaps. Obtain independent re-review of the correction and controls.
   If model diversity remains unverified, flag partial coverage and withhold
   agent closure.

## Notes

- **Depends on:** nothing
- **Blocks:** nothing
- Ordinary Lead delegation outside both ship loops. Preserve existing work,
  0565, 0566, Sprint 18 and all existing dependencies.
- Synthetic inputs only. No real forms or owner traffic, full suites,
  persistent tests, commit or push.
