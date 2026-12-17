# Sprint 15 — AI Board Improvements

> ## 🔄 In progress — 2026-12-16.

## 🎯 The goal

Use the installed `fkit board` command to open multiple projects through one local server. A project
picker and stable project links let the owner work across boards without managing a port per project.

## Status

| Status | Priority | Task | Brief |
|---|---|---|---|
| ✅ Done (agent-closed — not owner-verified) | P1 | **Serve project boards from one local fkit server** *(Owner `fkit-coder`. Depends on nothing.)* | [`0549-serve-project-boards-from-one-local-fkit-server`](../tasks/done/0549-serve-project-boards-from-one-local-fkit-server/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P2 | **Investigate automatic AI Board availability at FKit startup** *(Owner `fkit-architect`. Depends on 0549.)* | [`0553-investigate-automatic-ai-board-availability-at-fkit-startup`](../tasks/done/0553-investigate-automatic-ai-board-availability-at-fkit-startup/brief.md) |
| 🔲 Backlog | P3 | **Show the working project's AI Board link at Lead startup** *(Owner `fkit-coder`. Depends on 0556.)* **DO NOT START until owner-approved auto-start is implemented and verified.** | [`0554-show-the-working-projects-ai-board-link-at-lead-startup`](../tasks/backlog/0554-show-the-working-projects-ai-board-link-at-lead-startup/brief.md) |
| 🔲 Backlog | P4 | **Make AI Board available during active FKit sessions** *(Owner `fkit-coder`. Depends on 0553. Blocks 0554.)* **Scoping only. Separate owner approval required before implementation.** | [`0556-make-ai-board-available-during-active-fkit-sessions`](../tasks/backlog/0556-make-ai-board-available-during-active-fkit-sessions/brief.md) |

## ⚠️ Notes for the driver

- **Execution order is 0553 → 0556 → 0554.** Lead delivered the 0553 findings. On 2026-12-17
  the owner approved scoping 0556 only. Private loopback remains unverified.
- **Do not implement 0556 without separate owner approval.** It covers active sessions only.
- **0554 now depends directly on 0556.** Keep it unstarted until Lead confirms separate owner
  approval and evidence that auto-start is implemented and verified, even if the dashboard says
  ready. If a decision or delivery is missing, incomplete, declined or cancelled, skip 0554 and
  return it to the owner via Lead for disposition.
- The owner authorized planning Sprint 15 and filing one brief in the `fkit lead` session on
  2026-12-12. The remaining capacity is open for later briefs.

## Addendum — task 0549 filed with the new sprint (2026-12-12)

⚠️ Priority P1 is append rank, NOT a merit ranking — flagged for owner confirmation.
**On merit this belongs first**, because it delivers the sprint goal and has no other row to order against.

## Addendum — tasks 0553–0554 added out of band (2026-12-16)

The owner requested a startup feasibility decision and a conditional Lead message. No auto-start
implementation is authorized or filed.

⚠️ Priority P2 is append rank, NOT a merit ranking — flagged for owner confirmation.
**On merit this belongs directly below 0549**, because 0553 needs the shared server's actual behavior.

⚠️ Priority P3 is append rank, NOT a merit ranking — flagged for owner confirmation.
**On merit this belongs directly below 0553**, because 0554 also needs verified delivery of the approved startup behavior.

## Addendum — task 0556 added out of band (2026-12-17)

After Lead presented the 0553 report, the owner requested a separate Sprint 15 brief for
active-session availability only. Implementation remains unapproved. 0556 waits on 0553
and 0554 now waits on 0556, all in Sprint 15. Existing ranks and statuses stand.

⚠️ Priority P4 is append rank, NOT a merit ranking — flagged for owner confirmation.
**On merit this belongs directly below 0553**, because 0554 needs verified automatic availability.
