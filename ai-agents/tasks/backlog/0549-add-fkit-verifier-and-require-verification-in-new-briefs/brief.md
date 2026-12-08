# Add FKit Verifier and require Verification in new briefs

## ID
0549

## Sprint
Sprint 12

## Priority
19

## Status
🔲 Backlog

## Owner
fkit-coder

## Context
The Designer D13 run showed that a successful local step did not prove delivery through the ordinary FKit terminal → Lead workflow. Task 0548 found a shared handoff gap: carry the agreed acceptance criteria, exact target revision, and evidence from the same run from dispatch through verdict. Setup evidence is not runtime proof. Apply this across consuming projects and to code and non-code deliverables; do not reopen Designer or Tester.

Owner ruling — 2026-12-08, live Lead Hermes TUI (MSK): «Подготовить первую версию с прямым вердиктом, без автоматического закрытия по фоновому ответу». This selects v1 scope, not approval to edit or build.

The Architect consult (`deleg_ea79e8f4`) found that joined `delegate_task` on installed Hermes `5e8a1382ec` returns the original result, including route, exit, and truncation information, to the direct caller. A later background notification drops structured fields that supported reads cannot recover. This removes Draft F's receipt-transport blocker from v1 scope; it does not prove that the shipped FKit path offers direct delivery to every caller or that the path has passed a live check. V1 does not require background proof recovery or a Hermes update.

## What to build
1. Ship a discoverable `fkit-verifier` through the ordinary FKit install and native invocation path. The eligible agent accountable for the deliverable calls Verifier directly where that path returns the original structured verdict to that same caller. This is not Coder-only and applies to non-code deliverables; Lead is neither a required relay nor the default caller. Preserve ordinary caller eligibility and delegation depth limits. No special MCP route, permission grant, or workaround. If direct delivery is unavailable, or the original structured result is missing or unusable, report verification as unconfirmed and say why. A background notification alone never marks work complete or triggers automatic closure.
2. Verifier answers only whether the agreed task is complete. The caller supplies the brief, agreed criteria, exact target or revision, and available evidence from the same run. Return `Complete` only when evidence demonstrates every required criterion. Otherwise return `Not complete` with the exact unmet criteria, distinguishing failed checks from missing or blocked evidence. A successful local sub-step, setup check, or implementer report does not prove a shipped user-visible outcome. Use the shortest safe representative check through the normal workflow and stop once the agreed outcome is demonstrated. Preserve required review, owner gates, project consent, native approvals, and interactive preflight. Verifier is read-only: no implementation, edits to scope or criteria, review substitution, status changes, or closure. Producer alone retains the existing movers and verification labels; a verdict is not approval to close.
3. Require meaningful `## Verification steps` when creating new briefs in the ordinary producer flow. Keep the existing field and heading. Canonical single and batch creation must reject missing or blank Verification without writing a brief or board row. The producer rejects vague placeholders and records the observable outcome and, where relevant, who checks it, through which normal route, and what evidence counts. Consult the relevant role before filing when needed to make the criterion checkable; escalate only genuine owner decisions. Do not backfill legacy briefs or rewrite agreed criteria to fit the result. Report an unusable legacy criterion as a gap, not a pass.

## Verification steps
1. First check the normal delivered path: on the current machine, use the shipped FKit install in a benign consuming project. Have one eligible, accountable non-Lead caller discover and invoke Verifier through the ordinary native path. Observe one agreed user-visible outcome through its normal workflow. Confirm that the same caller receives the original structured verdict directly, with the native route, exit, and truncation information intact and evidence tied to each criterion and the exact target revision. Expect `Complete` only after the agreed outcome is shown; then stop. If direct delivery is unavailable, record the blocked check; do not substitute a local route or a later notification. Use lightweight checks for role and depth limits and unchanged write authority, not a live launch per role.
2. Check that a successful local sub-step without proof of the agreed runtime outcome returns `Not complete` and names the exact missing criterion. If required approval is unavailable, show that the affected action stays held and the runtime outcome is reported as unverified. With only a background notification, show that verification remains unconfirmed and no status or closure changes. Do not require background proof recovery. Neither verdict replaces review or any existing gate.
3. Through ordinary producer creation, check both canonical single and batch operations: missing or blank Verification is rejected with no brief or board row written. For a brief whose criterion needs peer input, show that the producer obtains that input before filing and that the filed brief contains the agreed, checkable criterion. Existing briefs remain unchanged.

## Notes
- **Depends on:** [0548](../../done/0548-investigate-proportionate-verification-across-fkit-projects/brief.md)

⚠️ Priority 19 is append rank, NOT a merit ranking — flagged for owner confirmation.

**On merit this belongs directly below 0548**, because its findings inform the direct Verifier handoff and the new-brief contract without reopening Designer or Tester. Knock-on: 0548 is done, so the dependency is satisfied; no open task gains a wait.

