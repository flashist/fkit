# Proceed after planning unless the owner must decide

**Source**: `ai-agents/tasks/done/0563-proceed-after-planning-unless-the-owner-must-decide/brief.md`
**Status**: done
**Sprint/Tag**: Sprint 17 · 0563 · fkit-coder

## Goal

Remove repeated approval requests when the owner already authorized execution and planning resolved all questions. Preserve the owner's control over scope and outstanding decisions.

## Key Changes

The brief covers the interactive Codex Lead sprint loop with Codex Coder and the direct interactive Codex Coder task loop. It requires matching rules for nested planning, reviews, runtime instructions, records, Build and Process-review. Each handoff must carry the exact final plan, its review outcome or opt-out reason and the authority for that version. Resume requires fresh checks.

The owner explicitly approved plan 12 through the live Lead form on 2026-12-25 under the previous gate. ADR-064 records authority to document the decision, implement `0563`, check and review it. Commit and push were outside that approval.

## Outcome

The archive and brief record `0563` as done (agent-closed — not owner-verified). ADR-064 was accepted on 2026-12-25. The brief specifies checks for both loops, changed decisions, opt-outs, manual and failure paths, handoffs and resume. It reports no test results, review verdict or measured coverage.

`0562` still calls for explicit approval before delegated single-task execution. Resolve that conflict before shipping the route. Review defaults and verification (`0546`) and structural enforcement (`0387`) remain separate.

## Related

- [[tasks/sprint-17-planning-improvements]]
- [[decisions/adr-064-codex-ship-loops-continue-within-authorized-scope-after-planning]]
