# Investigate proportionate verification across FKit projects

## ID
0548

## Sprint
Sprint 12

## Priority
18

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-architect

## Context
The owner reports that FKit proposes too many checks and gets stuck repeating them across projects. In the Designer work, the intended outcome was one real assignment through normal FKit use, with a useful proposal returned to the caller. Instead, verification set up a disposable copy and offline profile, dealt with a Python cache guard and repeated native approval steps, checked temporary configuration and release integrity, then proposed separate provider or credential setup. The offline evidence was valid for what it checked; it did not show that a real assignment had run. Required security checks and native approvals were not the defect.

`hermes/roles/tool-use.md` already sets a proportionate default and `hermes/setup.py` already includes it in generated role guidance. Find why that default did not govern verification decisions in practice. This is shared FKit work for consuming projects, not a Designer fix, a change to one installed Lead profile, or a prerequisite for the separate Tester build. Preserve project-specific test requirements and [ADR-057](../../../knowledge-base/decisions/adr-057-fkits-tests-cover-shipped-script-behaviour-only.md) for fkit’s own test suite.

## What to build
Produce a short evidence-backed investigation and recommendation, not an implementation. Trace where verification is planned, handed off, expanded, and reported. Identify where the original acceptance criterion was lost or where setup checks became blockers. Recommend the smallest change to shared FKit behavior that addresses the cause; another copy of the rule is not sufficient without evidence that it would change decisions.

The recommended behavior must state the observable outcome early and choose the shortest safe, representative end-to-end check through the normal workflow, on the owner’s current machine, using the existing environment and provider and agent-operated controls when supported. Distinguish required gates from optional confidence checks. Add a check only for a concrete failure, risk, explicit scope, or project requirement, and say what it resolves. Do not repeat equivalent checks or block on optional preparation. Stop once the agreed outcome is demonstrated. On failure, investigate that failure first, then return to the original criterion; if blocked, state precisely what was verified and what was not. Keep required review, project consent, native approvals, and isolation where materially needed. Setup-only evidence never passes a runtime criterion.

## Verification steps
1. Cite the shared guidance and the workflow or handoff evidence behind the finding. Distinguish observed causes from hypotheses. Explain why the recommendation should work across consuming projects rather than only for Designer.
2. Define two observable acceptance scenarios for a follow-up fix, not a test matrix: **normal path**, a benign task in another consuming project reaches one representative owner-visible outcome through normal use and stops; **real blocker**, a missing required approval or material safety constraint holds the affected action, and the report distinguishes setup evidence from the exact runtime outcome still unverified. For each, specify the evidence and what would fail. These are acceptance designs, not authorization to launch anything.

## Notes
- **Depends on:** nothing

⚠️ Priority 18 is append rank, NOT a merit ranking — flagged for owner confirmation.

Owner requested a cross-project investigation into overlong verification using the Designer run as evidence, not as the scope. Filing does not start work.

**On merit this belongs directly below 0545**, because it can inform verification across projects without waiting for Designer or Tester, while keeping the existing plan-review work ahead of it. Knock-on: none; no dependency links or existing rows change.

**Accepted investigation — 2026-12-08, live Lead Hermes TUI (MSK).** Owner ruling: «Принять выводы и поручить Producer закрыть 0548». This accepts the investigation, not a runtime pass or approval to start 0549. Source: Architect consult `deleg_89c698d7`.

- **Finding:** The shared guidance already calls for one representative check (`hermes/roles/tool-use.md:9–17`, packaged by `hermes/setup.py:113–117`). The plan and Verify handoff do not require the same acceptance criterion at dispatch and verdict (`hermes/skills/fkit-plan-task/SKILL.md:50`, `hermes/skills/fkit-sprint-ship-loop/SKILL.md:162`); the task ship loop asks at close-out, after execution. This is a shared handoff gap, not a Designer-only defect. The recommendation is not yet proven in a consuming project.
- **D13 evidence:** Offline checks did not demonstrate live delivery; the first real handoff omitted the child identity receipt. Later, a confirmed local Coder → Designer reply still did not prove delivery through the normal FKit terminal → Lead workflow. Lead session `local-6020fb82b3825e35b40fadafab7e48a8af05125c7104a9571502d669fc426122`, anchors 27945/28022, 29318/29365, 29437, 29446, 29456–29464.
- **Recommendation:** Carry the agreed criterion (who, normal route, observable result and proof), exact target revision, and actual same-run evidence through the existing handoff; compare them before issuing a verdict. Use the shortest safe representative check and stop once the agreed result is shown. Keep required review, consent and native approvals distinct from optional confidence checks. Setup proof is not runtime proof.
- **Normal-path acceptance design (not run):** In another consuming project, record the criterion in the actual task and observe a useful reply in the same normal FKit terminal → Lead chat. Keep that same-run proof and stop. A substitute route, missing proof, or an equivalent repeat fails.
- **Required-blocker acceptance design (not run):** With required native approval unavailable, record that the affected action was held and distinguish any setup evidence from the exact live reply still unverified. Bypassing approval, counting setup as runtime proof, or blocking on optional preparation fails.

