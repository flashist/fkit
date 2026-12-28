# ai-agents/

The working structure the fkit agents collaborate on. This folder tree is generic;
its *contents* are project-specific.

| Folder | Purpose |
|---|---|
| `knowledge-base/conventions/task-status-vocabulary.md` | **The only valid task statuses** — Backlog · In progress · Blocked · Done · Cancelled · Moved. Nothing else is valid. |
| `sprints/` | Sprint plans (`sprint-N.md`) + the unranked `backlog.md` board for unsprinted work. A plan carries its own status in a **line-3 banner** — `🔲 Backlog` · `🔄 In progress` · `✅ Done` · `⛔ Cancelled` — and *"current sprint"* means **every** plan reading `🔄 In progress`. `Done` plans move to `sprints/done/` and `Cancelled` ones to `sprints/cancelled/`, **only** via the `/fkit-sprint-done` / `/fkit-sprint-cancelled` skills (never by hand). A plan with no line-3 banner resolves to `unresolved` and is never reported as active — add a banner to your open plans after upgrading. See [`sprint-status-vocabulary.md`](knowledge-base/conventions/sprint-status-vocabulary.md). |
| `tasks/` | One **folder per task** — `<board>/<NNNN>-<slug>/` holding `brief.md` (+ optional `plan.md`, `plan-review.md`, `worklog.md`, `review.md`, `assets/`), moved between `backlog/`, `done/`, and `cancelled/` via the `task-done` / `task-cancelled` skills (never by hand). The per-task **review ledger** (`review.md`) carries decision state across review rounds so settled tradeoffs are not re-litigated. See `tasks/README.md`. |
| `knowledge-base/` | Project knowledge not easily derived from the code. The root holds **exactly two** documents — `PROJECT.md` (the prose brief) and `architecture.md`; everything else is filed by kind into `conventions/` (standing rules), `decisions/` (ADRs), `incidents/`, `reports/`, `history/`. See [ADR-013](knowledge-base/decisions/adr-013-knowledge-base-root-holds-the-living-canon.md). |
| `wiki-vault/` | A structured wiki (Karpathy LLM-wiki pattern). `schema.md` = conventions/templates, `index.md` = catalog, `log.md` = activity log, `wiki/` = the pages. Maintained by the **fkit-wiki agent** — no other agent edits it. |

Review requires two usable passes on the current changes, including a separate fresh
read-only adversarial pass. With shared or unverified models, carry the partial warning
and reason above findings through handoff. Authorized Producer closure continues.
Missing or unusable passes and other blockers still prevent delegated closure.
Start fresh sessions after updating.

## How fkit keeps this folder up to date

Every `fkit` launch tops this tree up **additively**: any folder or file the current scaffold has and
this project does not, fkit creates — announcing it once, on the launch it happens, and staying silent
otherwise. That is how a project scaffolded before a path existed gains it, with no migration to run.

> **fkit never writes to a path that already exists here.** Create-if-absent only — no overwrite, no
> move, no delete, ever, inside `ai-agents/`.

Two consequences follow directly from that rule, and both are deliberate:

- **Content drift is not fixed.** A file you edited (this README included) is a path that already
  exists, so fkit steps over it forever. You will not receive later scaffold improvements to a file you
  already have. The safety and the limitation are the same property. Not fixed *unattended*, that is —
  the sanctioned path exists on demand: the launch notice names diverging paths, and `/fkit-heal` in a
  producer session shows what diverged and offers the consent-gated repair (untouched-stale files
  only; never a move, rename, or delete; never silent). Deliberate drift is recorded per path in
  `ai-agents/.fkit-accepted-drift` — tracked, like the keep-out file — which silences the launch
  notice only.
- **A rename gets you both.** fkit compares the scaffold to the disk and keeps no history, so it cannot
  tell a rename from a deletion and recreates the original alongside yours. An inherent limit of any
  stateless mechanism, not a bug.

To stop fkit creating a path, list it in **`ai-agents/.fkit-keep-out`** — one scaffold-relative path
per line, an entry covering everything beneath it, `#` comments ignored. **Commit it**: it is tracked
so it survives a clone, which is exactly what an opt-out under gitignored `.fkit/` would not do.
