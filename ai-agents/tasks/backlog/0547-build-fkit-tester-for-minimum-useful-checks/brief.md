# Build FKit Tester to propose and run minimum useful checks

## ID
0547

## Sprint
Sprint 12

## Priority
17

## Status
🔲 Backlog

## Owner
fkit-coder

## Context
The owner approved this build brief in the lead TUI on 2026-12-04, after Designer in Sprint 12. [ADR-028](../../../knowledge-base/decisions/adr-028-fkit-gains-an-eighth-role-a-sandboxed-e2e-tester.md) authorizes the dedicated tester seat; closed decision task `0024` is evidence of the ruling, not implementation. Apply the ruling to the current Hermes runtime. Keep ADR-028 Decision 7 (fkit's own regression gate first) visible: verify the existing CI and nightly prove-red lane before starting; see its dated `0529`/`0530` notes. Follow-up B1 recommends an early feasibility check; use existing evidence if available, otherwise use the smallest benign local check, and surface a material blocker rather than loosening constraints.

## What to build
1. Ship a directly invokable `fkit tester` role in the current Hermes install/launcher with its own role guidance. The lead routes the target and agreed behavior; the Tester proposes the verification strategy, runs the minimum useful checks on the current machine, observes and reports. Stop when the agreed behavior is demonstrated; add checks only for a concrete gap, failure or risk.
2. Preserve ADR-028's source-write boundary (including test code; fixes belong to `fkit-coder`), and do not add a `.fkit/validate` contract. Keep project consent, native-tool approvals and interactive verification preflight intact. If consent, operator, observer or required live approval is missing, hold that check and report the gap; do not substitute a passing self-report.

## Verification steps
1. On the current Mac, invoke the installed `fkit tester` against a benign local target or disposable copy at a known revision. Give it agreed behavior and access scope, not a test strategy. Observe the Tester choose and run the minimum useful check(s), report the observed result, stop once the behavior is demonstrated, and leave source/test code unchanged.
2. Check that an interactive action without the required setup or approval is held and reported as unverified; use the existing preflight and supported approval route for any actual interactive run. No exhaustive test matrix or other-platform rehearsal required.

## Notes
- **Depends on:** [0546](../0546-return-designer-proposals-directly-to-the-calling-role/brief.md)

⚠️ Priority 17 is append rank, NOT a merit ranking — flagged for owner confirmation.

**On merit this belongs directly below 0546**, because Tester follows Designer in the approved delivery order but has its own launcher, runtime behavior and acceptance. Knock-on: Tester waits on Designer in Sprint 12, not on a later sprint. Placement approved in the lead TUI on 2026-12-04; filing does not start the work.
