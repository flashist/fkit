# Warn without blocking when review model diversity is unverified or shared

## ID
0571

## Sprint
Backlog

## Priority
Unscheduled

## Status
🔲 Backlog

## Owner
fkit-coder

## Context

Owner ruling in live Codex Lead chat, 2026-12-28, relayed verbatim by Lead

> "- Partial review: When independent model diversity isn't verified, only the owner can close the task directly in a Producer session." - this is not supposed to be the case, when the indepemendent model diversity isn't verified, humans don't have to talk to the producer "directly", warn the human about it, but don't prevent workflow from running and don't make it a blocker for the whole work. Change any instructions to make sure fkit is working like that from now on.

The [0569 ledger](../../done/0569-add-private-live-diagnostics-for-codex-owner-forms/review.md)
records two usable passes and behavioral checks, yet an unknown primary model
selector triggered the unavailable-review close rule. The ruling supersedes that
rule only for usable passes with shared or unverified models. Preserve ADR-042
coverage evidence, ADR-054 fallback disclosure, ADR-064's other stops and ADR-033
Producer authority. Nothing here decides 0569's readiness or permits live use.

## What to build

- Separate review usability, model diversity and measured behavior in future
  Codex and Claude sessions. Require both passes on the current scope, including
  a separate read-only adversarial pass. Keep grounded findings. Report actual
  identities where known, requested models separately, unknowns explicitly and
  each reviewer's checks and results. Separate processes or settings alone prove
  no diversity. Reasoning alone earns no measured coverage.
- With both passes usable but models shared or diversity unverified, put
  `⚠️ [NOT model-diverse — INCOMPLETE]` and the precise reason above findings.
  Keep a visible partial verdict through ledgers, worklogs, handoffs and owner
  reports. Never claim a missing pass or full coverage on that basis. Continue
  normal processing and sprint progression without a diversity-only retry, error,
  pause, direct Producer session, extra approval or owner-only close. When all
  ordinary conditions hold, allow the authorized delegated Producer move via
  `/fkit-task-done` with `(agent-closed — not owner-verified)` and verify it.
- Preserve real missing or unusable review handling, including existing retries
  and stops. A warning cannot excuse red verification, unresolved defects,
  judgment calls, missing approvals, stale evidence or a failed handoff.
  Keep role, mover, plan review and close verification boundaries intact.
- Align canonical roles and procedures in `claude/agents/` and `claude/skills/`
  across review, stateful review, processing, planning, both ship loops and
  Producer close guidance. Check fallback paths and Lead relays. Cover generated
  prompts and skills in `codex/materialize.mjs`, dispatcher messages and control
  flow in `codex/server.mjs` (including `isError` and waited results), and any
  downstream decisions based on partial labels. Match shipped scaffolds,
  manifests as applicable, active project guidance and root, Codex and Claude
  READMEs. Verify fresh output from the sources.
- Explain how future sessions apply the dated ruling to older open work.
  0557, 0567, 0569 and 0570 carry conflicting close instructions. At resumption
  identify the superseded diversity clause, check current evidence and retain
  every independent restriction. Record the distinction prospectively. Leave
  prior briefs, plans, approvals, ledgers, worklogs and historical decisions intact.

## Verification steps

1. Use an isolated synthetic 0569-like task with green checks, resolved findings,
   required approvals, unknown primary selector and a usable, untruncated second
   pass with exit zero and recorded probes. Repeat with known shared models.
   Check immediate and waited responses, banner placement, partial verdict,
   evidence and no diversity-only tool error. Trace both loop routes through
   simulated marked Producer closure and onward sprint work without owner input.
2. Repeat with verified distinct models. Check measured versus reasoning-only
   evidence independently. Confirm a valid partial plan review stays partial
   and never substitutes for required code review.
3. Remove either required pass or supply failed, cancelled, empty, truncated,
   stale or irrelevant output. Verify the applicable stop and no delegated
   close even alongside a diversity warning. Separately exercise red tests,
   outstanding findings, judgment, absent approval and unauthorized mover.
   Check each retains its own gate.
4. Compare freshly generated and canonical instructions, messages and active
   docs for both clients. Check an older brief with mixed restrictions. Verify
   only the diversity restriction yields. Update the shared-model expectation
   in `test/codex-runtime.test.js`, run applicable checks and `npm test` under
   ADR-057, and report failures and unverified paths separately.

## Notes

- **Depends on:** nothing
- **Blocks:** nothing
- 0557 concerns model selection. 0569 is an example only. Preserve unrelated
  work, including 0555–0570. No model, settings or sandbox changes, real forms,
  live loops, task moves, historical rewrites, secrets, commits or pushes.
