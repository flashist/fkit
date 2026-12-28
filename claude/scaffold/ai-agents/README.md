# ai-agents/

The working structure the fkit agents collaborate on. This folder tree is generic;
its *contents* are project-specific.

| Folder | Purpose |
|---|---|
| `sprints/` | Sprint plans (`sprint-N.md`) + the unranked `backlog.md` board for unsprinted work. A plan carries its own status in a **line-3 banner** — `🔲 Backlog` · `🔄 In progress` · `✅ Done` · `⛔ Cancelled` — and *"current sprint"* means **every** plan reading `🔄 In progress`. `Done` plans move to `sprints/done/` and `Cancelled` ones to `sprints/cancelled/`, **only** via the `/fkit-sprint-done` / `/fkit-sprint-cancelled` skills (never by hand). A plan with no line-3 banner resolves to `unresolved` and is never reported as active — add a banner to your open plans after upgrading. See [`sprint-status-vocabulary.md`](knowledge-base/conventions/sprint-status-vocabulary.md). |
| `tasks/` | One **folder per task** — `<board>/<NNNN>-<slug>/` holding `brief.md` (+ optional `plan.md`, `plan-review.md`, `worklog.md`, `review.md`, `assets/`), moved between `backlog/`, `done/`, and `cancelled/` via the `task-done` / `task-cancelled` skills (never by hand). The per-task **review ledger** (`review.md`) carries decision state across review rounds so settled tradeoffs are not re-litigated. See `tasks/README.md`. |
| `knowledge-base/` | Project knowledge not easily derived from the code. The root holds **exactly two** documents — `PROJECT.md` (the prose project brief) and `architecture.md`; everything else is filed by kind into `conventions/` (standing rules the project reads on a normal run), `decisions/` (ADRs), `incidents/`, `reports/` (dated audits, verifications, evaluations, plans), `history/` (superseded design docs). |
| `wiki-vault/` | A structured wiki (Karpathy LLM-wiki pattern). `schema.md` = conventions/templates, `index.md` = catalog, `log.md` = activity log, `wiki/` = the pages. Maintained by the **fkit-wiki agent** — no other agent edits it. |

## The standing conventions

The project's **standing law** lives in `knowledge-base/conventions/` — documents the agents read on a
normal run and **defer to**. Two ship with the scaffold:

| Convention | In force over |
|---|---|
| [`knowledge-base/conventions/task-status-vocabulary.md`](knowledge-base/conventions/task-status-vocabulary.md) | **The only valid task statuses** — Backlog · In progress · Blocked · Done · Cancelled · Moved. Nothing else is valid. |
| [`knowledge-base/conventions/status-report-format.md`](knowledge-base/conventions/status-report-format.md) | The shape of a status briefing — six beats, then the board. `/fkit-status` executes it. |

They are **yours to amend** — but amend them *there*. A convention has exactly one home; a second copy
of a rule is how the two drift apart and the project stops knowing which one is law.

## How fkit keeps this folder up to date

Every `fkit` launch tops this tree up **additively**: any folder or file the current scaffold has and
your project does not, fkit creates. That is how a project scaffolded months ago gains a path added to
fkit later, with no migration step to run. It says so on the launch it happens, and is otherwise
silent.

**The one rule it never breaks:**

> **fkit never writes to a path that already exists here.** Create-if-absent only — no overwrite, no
> move, no delete, ever, inside `ai-agents/`.

Everything in this folder is **yours**. Rename things, delete things, rewrite them; fkit will not
argue. Two consequences follow directly, and both are deliberate:

- **Your edits are never "corrected".** Once a file exists, fkit steps over it forever — including
  this README. If a later fkit improves a scaffold file, you will **not** receive that change to a
  file you already have. Content is yours; only *absence* is topped up. There **is** a sanctioned
  way to catch up when you want to: a launch prints one line naming paths that diverge from what
  the installed fkit ships (the first three, then "+N more"), and `/fkit-heal` in a producer session
  shows what diverged and offers a consent-gated repair — untouched-stale files only, never a move,
  rename, or delete, never silent.
  Divergence that's deliberate goes in `ai-agents/.fkit-accepted-drift` (a tracked sibling of the
  keep-out file below), which quiets the launch line for that path.
- **A rename gets you both.** fkit compares the scaffold to your disk and nothing else — it cannot
  tell "renamed `sprints/` to `iterations/`" from "deleted `sprints/`", so it recreates `sprints/`
  alongside yours. This is an inherent limit of any mechanism that keeps no history of your project,
  not a bug. Use the opt-out below.

### Opting out — `ai-agents/.fkit-keep-out`

Deleted `wiki-vault/` because you don't use a wiki? Say so, and fkit stops recreating it:

```
# ai-agents/.fkit-keep-out — paths fkit must never create. One per line, relative to ai-agents/.
# An entry covers that path and everything under it. `#` comments and blank lines are ignored.
wiki-vault
knowledge-base/reports
```

**Commit this file.** It lives inside `ai-agents/` — tracked — precisely so it survives a `git clone`
and applies for your whole team. A teammate's launch would otherwise resurrect the folder you
deliberately removed. It records your *intent*, not fkit's progress: there is no version cursor here,
and no notion of "which fkit release this project is at".

Review requires two usable passes on the current changes, including a separate fresh
read-only adversarial pass. With shared or unverified models, carry the partial warning
and reason above findings through handoff. Authorized Producer closure continues.
Missing or unusable passes and other blockers still prevent delegated closure.
Start fresh sessions after updating.
