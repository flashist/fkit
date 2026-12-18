# Serve several project boards from one local reader

**Source**: `ai-agents/tasks/done/0549-serve-project-boards-from-one-local-fkit-server/brief.md`
**Status**: done
**Sprint/Tag**: Sprint 15 · task `0549`

## Goal

Run the installed `fkit board` in each project and switch between their read-only boards without managing a port per project.

## Key Changes

The first default launch owns the reader. Later compatible launches register explicitly selected roots. Each project has one picker entry and a stable link for that server lifetime. Tabs can select projects independently. The projects retain separate files, task IDs and Backlogs. Explicit `--root` and `--port` remain available.

## Outcome

The installed manual runs reported in `ai-agents/knowledge-base/reports/2026-12-17-eval-ai-board-startup.md` confirmed reuse, simultaneous joins, fresh links after restart and refusal of unrelated listeners. Those runs used synthetic projects without a browser. A linked task folder exposed another project’s data despite a healthy check. The read-only picker leaves the writable migration separate. (agent-closed — not owner-verified)

## Related

- [[tasks/sprint-15-ai-board-improvements]]
- [[tasks/sprint-14-port-aiboard-to-node-adr-052-phase-2]]
- [[tasks/investigate-automatic-ai-board-availability-at-fkit-startup]]
