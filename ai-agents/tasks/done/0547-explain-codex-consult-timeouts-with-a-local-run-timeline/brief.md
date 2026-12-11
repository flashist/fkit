# Explain Codex consult timeouts with a local run timeline

## ID
0547

## Sprint
Sprint 12

## Priority
P16

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

During planning for [0544](../../backlog/0544-turn-plan-review-on-by-default-in-fkit-task-ship-loop/brief.md), the coder's three review calls returned. The parent reached its 600-second deadline before returning a final answer. The Lead could establish this only by reconstructing the run. The reason for the silence after the final review is unknown. In `codex/server.mjs`, the same deadline runs during nested calls. When a child exits unsuccessfully with empty output, the fallback in `codex/diagnostics.mjs` can appear under `Startup` even after the child has done work.

The owner requested a sprint brief after discussing the Lead's proposal on 2026-12-10. A developer examining the next such failure should be able to tell which calls ran, what completed, and what ended the parent from local diagnostics alone.

## What to build

- Record an ordered, project-local timeline for Codex role consultations, including nested reviews. Give each run an opaque ID and link it to its parent. Record the role, UTC time and elapsed time for request acceptance, successful process launch, observed child-call starts and finishes, deadline expiry, termination signals, and closure of the process and its streams. Record whether a final response arrived.
- Distinguish a deadline, explicit cancellation, parent shutdown, spawn failure, output limit, and ordinary successful or failed exit. Preserve the initiating reason when a subsequent signal or close event arrives. Record the exit code and signal separately when observed.
- Return a short failure summary from the same events. For a timeout, show the deadline, the last observed work and its age when time expired, completed and outstanding nested calls at expiry, and whether a final response arrived. Keep cleanup events chronologically visible. If the runner cannot observe the cause of a pause, say it is unknown.
- Use an explicit allowlist of diagnostic fields. Keep the journal in Git-ignored project-local storage with a documented, bounded retention policy. Exclude prompts, answers, command arguments, paths, tool payloads, raw stdout/stderr, and secrets from both the journal and diagnostic summary.

## Verification steps

1. Use a local stub with a short test deadline. Have the parent start successfully, complete a nested consult, then stall with empty final output. Using only the journal and summary, reconstruct the linked calls, their order, the completed review, the time since last work, timer expiry, signal and closure. Confirm the summary reports a timeout, zero outstanding calls and no final answer. The cause of the stall stays unknown.
2. Point the same fixture at a missing executable. Confirm it reports a launch failure and records neither a successful launch nor deadline expiry.
3. Exercise cancellation, parent shutdown, output limit, success and nonzero exit. Check the recorded initiating reason, exit code and signal wherever available. Leave a nested call open at expiry in one run and verify it appears as outstanding even if cleanup closes it later.
4. Seed the fixture's inputs, tool output and streams with distinct synthetic markers. Check the allowed fields and verify neither the journal nor diagnostic summary contains the markers or local paths. Confirm Git ignores the journal and the documented retention bound holds across repeated runs. The fixture needs no model or transcript.

## Notes

- **Depends on:** nothing
- One deliverable covers the timeline and the summary derived from it. Both must explain the same run from the same observations.
- 0544 supplied the incident. Its recovery, changes to timeout or retry policy, a live UI and remote telemetry are outside this task.
- P16 is the append rank at filing. On merit, this would go immediately before 0544 so a repeat of its planning failure has usable diagnostics. Either task can proceed independently.
