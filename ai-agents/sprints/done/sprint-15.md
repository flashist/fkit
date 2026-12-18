# Sprint 15 — AI Board Improvements

> ## ✅ Done — 2026-12-17. Closed by /fkit-sprint-done (agent-closed — not owner-verified).

## 🎯 The goal

Use the installed `fkit board` command to open multiple projects through one local server. A project
picker and stable project links let the owner work across boards without managing a port per project.

## Status

| Status | Priority | Task | Brief |
|---|---|---|---|
| ✅ Done (agent-closed — not owner-verified) | P1 | **Serve project boards from one local fkit server** *(Owner `fkit-coder`. Depends on nothing.)* | [`0549-serve-project-boards-from-one-local-fkit-server`](../../tasks/done/0549-serve-project-boards-from-one-local-fkit-server/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P2 | **Investigate automatic AI Board availability at FKit startup** *(Owner `fkit-architect`. Depends on 0549.)* | [`0553-investigate-automatic-ai-board-availability-at-fkit-startup`](../../tasks/done/0553-investigate-automatic-ai-board-availability-at-fkit-startup/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P3 | **Show the working project's AI Board link at Lead startup** *(Owner `fkit-coder`. Depends on 0556.)* | [`0554-show-the-working-projects-ai-board-link-at-lead-startup`](../../tasks/done/0554-show-the-working-projects-ai-board-link-at-lead-startup/brief.md) |
| ✅ Done (agent-closed — not owner-verified) | P4 | **Make AI Board available during active FKit sessions** *(Owner `fkit-coder`. Depends on 0553. Blocks 0554.)* **On by default. Users can disable it in FKit settings. The owner approved plan 12 for implementation with checks and review.** | [`0556-make-ai-board-available-during-active-fkit-sessions`](../../tasks/done/0556-make-ai-board-available-during-active-fkit-sessions/brief.md) |

## ⚠️ Notes for the driver

- **Execution order is 0553 → 0556 → 0554.** Lead delivered the 0553 findings. On 2026-12-17
  the owner initially approved scoping 0556 only. Private loopback remains unverified.
- Later that day the owner chose to enable AI Board by default during eligible interactive
  sessions in initialized projects, with no extra prompt and an option to disable it in FKit settings.
- At 2026-12-17 11:49:11 UTC the owner [approved plan 12](../../tasks/done/0556-make-ai-board-available-during-active-fkit-sessions/plan-review.md)
  via AskUserQuestion and authorized implementation of 0556 with checks and review.
- **0556 closure (2026-12-17, owner via Dot, relayed by Lead).** The owner accepted automatic
  activation after a successful top-level text-only turn in eligible initialized projects on
  macOS with Codex CLI 0.177.4. Use manual `fkit board` elsewhere. Linux, Claude, other CLI
  versions and form-only turns do not activate the board. The [0556 worklog](../../tasks/done/0556-make-ai-board-available-during-active-fkit-sessions/worklog.md)
  records 2/2 installed synthetic smoke checks after R16. Authenticated checks were earlier.
  The full plan §§13–15 checks were not repeated. The owner initially held 0554.
- **0554 pickup (2026-12-17).** The owner separately requested 0554. Lead verified the
  0553 report, separate 0556 approval and installed activation evidence in the scope above.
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

The owner requested a startup feasibility decision and a conditional Lead message. At that point,
no auto-start implementation was authorized or filed.

⚠️ Priority P2 is append rank, NOT a merit ranking — flagged for owner confirmation.
**On merit this belongs directly below 0549**, because 0553 needs the shared server's actual behavior.

⚠️ Priority P3 is append rank, NOT a merit ranking — flagged for owner confirmation.
**On merit this belongs directly below 0553**, because 0554 also needs verified delivery of the approved startup behavior.

## Addendum — task 0556 added out of band (2026-12-17)

After Lead presented the 0553 report, the owner requested a separate Sprint 15 brief for
active-session availability only. At filing, implementation still needed approval. 0556 waits on 0553
and 0554 now waits on 0556, all in Sprint 15. Existing ranks and statuses stand.

⚠️ Priority P4 is append rank, NOT a merit ranking — flagged for owner confirmation.
**On merit this belongs directly below 0553**, because 0554 needs verified automatic availability.
