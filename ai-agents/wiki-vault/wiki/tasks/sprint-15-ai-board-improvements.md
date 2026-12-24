# Sprint 15 — AI Board Improvements

**Source**: `ai-agents/sprints/done/sprint-15.md`
**Status**: done
**Sprint/Tag**: Sprint 15 · closed 2026-12-17

## Goal

Open several projects through one installed `fkit board` server, with a picker and a stable link for each project while it runs.

## Key Changes

The dependency order was `0549` → `0553` → `0556` → `0554`. The shared manual reader came first. The startup study led to separate approval for active-session availability. The owner separately requested the link message after the initial hold. Lead checked the installed evidence before pickup.

## Outcome

The archived board and all four rows are done (agent-closed — not owner-verified). Commit `5e3c17d` still showed the sprint in progress with `0556` and `0554` in Backlog. The archive first appeared in the working tree and is now recorded at `df30d27`.

The owner accepted automatic activation for eligible initialized projects on macOS with Codex CLI 0.177.4 after a successful top-level text-only turn. It defaults on and can be disabled in FKit settings. Use `fkit board` manually elsewhere. The Lead link depends on live project verification. The two final synthetic checks covered enabled and disabled activation. Authenticated checks ran earlier and the full plan checks were not repeated.

## Related

- [[tasks/serve-project-boards-from-one-local-fkit-server]]
- [[tasks/investigate-automatic-ai-board-availability-at-fkit-startup]]
- [[tasks/sprint-14-port-aiboard-to-node-adr-052-phase-2]]
- [[tasks/make-ai-board-available-during-active-fkit-sessions]]
- [[tasks/show-the-working-projects-ai-board-link-at-lead-startup]]
