# Make AI Board available during active FKit sessions

**Source**: `ai-agents/tasks/done/0556-make-ai-board-available-during-active-fkit-sessions/brief.md`
**Status**: done
**Sprint/Tag**: Sprint 15 · task `0556`

## Goal

Give eligible interactive sessions read-only access to their own project without a startup prompt or browser tab.

## Key Changes

After the separate scoping decision, the owner chose default-on access with a switch in FKit settings. On 2026-12-17 at 11:49:11 UTC the owner approved plan 12 for implementation, checks and review.

The brief requires checking the physical project and its live data, rejecting cross-project links, and releasing each project’s automatic access after its last live session. Other projects and manual readers must remain available. A failed check must leave the role usable. Setup, onboarding, management, headless work, consults, workers and failed launches grant no automatic access.

## Outcome

**Owner-accepted scope on 2026-12-17.** Automatic activation requires an eligible initialized project on macOS with Codex CLI 0.177.4 and a successful top-level text-only turn. Linux, Claude, other CLI versions and form-only turns do not activate the board. Use `fkit board` manually elsewhere.

The brief reports zero open review findings through round 16 and 2/2 installed synthetic checks afterward. Default access worked and disabling it prevented activation. Authenticated checks ran earlier. The team did not repeat those or the full checks in plan §§13–15 after round 16. The final checks excluded integrated trusted hooks and private network isolation.

The initial hold on `0554` ended with the later separate owner request recorded on the archived board. (agent-closed — not owner-verified)

The committed board confirms the same activation boundary and the later separate pickup of `0554`. The brief requires project-specific cleanup, including recovery after cancellation or crashes. The final synthetic pair covers activation and opt-out.

## Related

- [[tasks/sprint-15-ai-board-improvements]]
- [[tasks/investigate-automatic-ai-board-availability-at-fkit-startup]]
- [[tasks/show-the-working-projects-ai-board-link-at-lead-startup]]
- [[tasks/stabilize-the-automatic-readers-stalled-transfer-test]]
