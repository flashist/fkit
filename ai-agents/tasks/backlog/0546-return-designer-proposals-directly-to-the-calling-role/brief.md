# Return a useful FKit Designer proposal directly to the calling role

## ID
0546

## Sprint
Sprint 12

## Priority
16

## Status
🚧 Blocked — Owner chose to hold 0546 and keep Designer activation off (2026-12-04, lead TUI). No supported Codex route established for bounded streaming without credential refresh; no Designer-only exposure path established for coding mode.

## Owner
fkit-coder

## Context
The owner approved this build brief in the lead TUI on 2026-12-04. The Hermes working tree already contains a partial sample-only adapter (`hermes/plugin/designer.py`), a Designer prompt, and conditional registration (`hermes/plugin/__init__.py`). That scaffolding is not evidence that an installed caller gets a useful proposal: the checked-out registration flag is off. Continue the existing work; do not count a mock or registration alone as acceptance.

## What to build
1. Finish the existing Hermes path for a role to call `fkit_design_request` with supplied text and receive the proposal in the same tool call, without routing via the lead. The intended callers are all seven current fkit role profiles; do not introduce a separate owner-facing Designer seat as part of this brief.
2. Preserve the sample-only boundary: no fetching references, project edits, tool execution by Designer, or secret-bearing samples. Keep the existing release/registration safeguards; do not treat flipping a flag as proof of readiness.

## Verification steps
1. Check the intended registration and direct return path for all seven profiles; do not require seven live runs.
2. On the current Mac, from an installed `fkit lead` session, make one real `fkit_design_request` with a benign supplied sample and a concrete request. Observe the same lead receive the proposal in that call, with a specific sample detail, a recommendation and its reason; no intermediary or file relay. Record what was observed. An error, mock or successful registration alone does not pass.
3. Stop at that demonstration plus any check needed for a concrete regression or safety concern. No Docker/Linux rehearsal or exhaustive matrix.

## Notes
- **Depends on:** nothing

⚠️ Priority 16 is append rank, NOT a merit ranking — flagged for owner confirmation.

**On merit this belongs directly below 0545**, because the remaining plan-review work keeps its existing order and Designer is the first deliverable of this separate approved pair. Knock-on: the Tester implementation in Sprint 12 waits for this card; this card does not wait on another task. Placement approved in the lead TUI on 2026-12-04; filing does not start the work.
