# Investigate safe live activation of Codex owner form diagnostics

## ID
0570

## Sprint
Backlog

## Priority
Unscheduled

## Status
🔲 Backlog

## Owner
fkit-coder

## Context

On 2026-12-28 Lead relayed the owner's live Codex chat request, “Prepare
0569 for closure and create the live activation follow-up task.” This brief
covers only the follow-up. [0569](../../done/0569-add-private-live-diagnostics-for-codex-owner-forms/brief.md)
delivered a disabled offline prototype. Its [review](../../done/0569-add-private-live-diagnostics-for-codex-owner-forms/review.md)
verified R1 and R2 offline. **🟡 Partial review — Codex unavailable**.
Model diversity remains unverified. The default suite still had 78 failures.

The [offline evidence](../../done/0569-add-private-live-diagnostics-for-codex-owner-forms/worklog.md)
includes two counterexamples. A second reader running as the same user opened
the named pipe (FIFO) before unlink and took a record. Abrupt death during
setup left the FIFO and directory behind. The direct handoff in simulation
bypassed stock Codex, which starts the MCP server separately. Live use stays
blocked. Neither local writes, missing replies, simulated failures nor timings
establish what the client displayed or why earlier forms failed.

## What to build

Produce one offline feasibility report for Lead. Can the exact synthetic
exercise in the [runtime guide](../../../../codex/README.md) meet **all**
of the following conditions under existing permissions? For each condition
give reproducible evidence, the platform and client version it covers, and
what remains unproved. Distinguish documented guarantees from simulation.

1. Only the intended owner viewer can read records. Account for pre-opened
   same-user readers, replacement and inherited or duplicated descriptors.
   Owner-only modes and unlink alone failed this test.
2. Prove exclusive transfer from launcher through stock Codex to the intended
   MCP server for exactly one invocation. A competing server, duplicate,
   reconnect or restart at any stage must never recover or reuse activation.
   A flag, launch metadata or direct child fixture cannot prove this.
3. Isolate client storage from real projects, sessions and histories. Prove
   the owner can privately read the result on a dedicated non-recording
   display without retained scrollback, history or capture, even after a
   crash. Clearing the screen alone is insufficient.
4. Prove bounded cleanup even if setup stalls or dies immediately after
   resource creation. Cover each handoff stage, viewer, observer and
   supervisor loss. Require no surviving helpers, descriptors, buffers,
   transport paths or display residue. Never kill the form host for cleanup.

Stop at any failed or unprovable condition. Report the blocker, untested
conditions and minimum missing evidence. Keep activation unavailable even
if all offline checks pass. Return findings for owner review before scoping
implementation. No delivery repair, production changes, extra client,
permission expansion or substitute logging.

## Verification steps

1. Use disposable offline synthetic fixtures and a simulated display only.
   Compare a valid control with both recorded counterexamples. Simulate
   interrupted setup, concurrent access, restart and replay. Show who can
   read each record, whether a second activation is possible and what
   survives each exit. Mark any unverified stock-client boundary explicitly.
2. Verify exactly four fields at collection, transfer and display — step,
   relative monotonic elapsed milliseconds, sequence and fixed outcome
   category. Reject extra or malformed fields. Exclude identifiers, payloads,
   answers, raw errors, secrets and owner data. Check for zero event files,
   console output, chat exports or changes to MCP output, hooks and journals.
3. Check the original three-second setup deadline through activation, 250 ms
   heartbeat, 1.5 s silence limit, independent 90 s observer and viewer limits,
   64 rows, 128 bytes per line and 4096 bytes total. At each boundary check
   nonblocking behavior. On overflow, partial or blocked transfer, disconnect,
   cutoff, shutdown or failure, discard buffers and verify cleanup. Require
   INCOMPLETE unless the full valid sequence includes cause-specific removal,
   withdrawal when required, settlement, cleanup, completion and clean EOF.
4. Compare diagnostics off and simulated observation for menu and custom
   text. Verify default silence, exact invocation and ready reader only,
   permanent disarm on mismatch, overlap or unexpected traffic, and no
   workers, language forms or loops. Preserve answers, dispatch, stale reply
   handling, cancellation and withdrawal. Observation must never settle,
   cancel or extend a form. Standalone stays untimed, loop steps retain
   300000 ms and the tool timeout stays 660 s. Neither step may authorize
   work on refusal, error, uncertainty, cancellation or expiry.

## Notes

- **Depends on:** nothing
- **Blocks:** nothing
- 0569 supplies evidence. Moving or closing it grants no permission and is
  unnecessary for this investigation. Filing starts no work. No inherited
  plan, approval, verification permission, loop resume or fresh loop.
- No live client or form under this task. Any later live exercise requires
  all proofs, offline verification, independent review and separate explicit
  owner authorization for the exact synthetic input, limit, viewer and
  isolated environment. Retain the partial-review flag and withhold agent
  closure when model diversity is unverified or a usable second opinion is
  missing.
- Only the owner starts the viewer and stock terminal. Only interactive
  Codex Lead may issue the single agreed standalone non-decision form.
  No real decision or approval. Keep owner stopwatch observations separate
  from diagnostic time. Interpret only separately authorized sanitized
  evidence. Stop on uncertainty, refusal, cancellation, error, unexpected
  traffic or cutoff. Leave unresolved forms unresolved. No retry, replay,
  fallback, restart or queue probe.
