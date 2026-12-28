# fkit

[![test](https://github.com/flashist/fkit/actions/workflows/test.yml/badge.svg)](https://github.com/flashist/fkit/actions/workflows/test.yml) [![version](https://img.shields.io/github/package-json/v/flashist/fkit?label=version)](VERSION) [![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

![fkit teaser: in a coder session, /fkit-review is denied, because your coder can't review its own code](docs/media/fkit-teaser.gif)

**An agent team for software projects, with one front door.** Run `fkit` to talk directly
to the **lead**. It routes you to the right role, answers questions from the project wiki, or
drives the team itself — up to shipping a sprint's tasks from brief to closed — and brings each
decision to you as it comes up. Behind it, seven roles: a **producer**, a **coder**, a **reviewer**,
an **adversarial reviewer**, an **architect**, a **wiki librarian**, and the **lead**.

## Why fkit

When one AI session plans, writes **and** reviews its own code, the review isn't independent — the
blind spot that wrote a bug is the one that approves it. fkit splits the work into roles that
**cannot** run each other's procedures: the coder can't review, only the producer can close a task,
and the reviewer requests a fresh read-only second opinion. Review stops being a promise
and becomes a rule — with a review ledger per task, a knowledge base (decisions, design specs, reports)
and a wiki, all in an `ai-agents/` folder inside your project.

## Install & run

From this checkout, start the team with an authenticated Codex CLI, Node.js and Bash.

```sh
./bin/fkit                          # open Lead in this project
./bin/fkit lead --root /path/to/project
./bin/fkit settings                 # see the model selected for each role
```

To use the command in other projects, install this checkout once.

```sh
./install.sh --local
cd /path/to/project
fkit                                # open Lead after any first-run intake
fkit coder                          # open the coder directly
fkit board                          # view tasks and sprints
```

On a machine with Node.js, install the CLI with `npm install -g @openai/codex` and
authenticate with `codex login`. All seven roles can run on Codex. Existing projects
reuse their briefs, sprint boards, review ledgers and wiki. [Codex runtime details](codex/README.md).

## A first session

`fkit <role>` opens the named role directly, even in a new project.
Bare `fkit` in a brand-new project follows these steps.

1. sets up the shared project scaffold and role skills;
2. asks six quick questions in the terminal (*fkit — quick project intake*; Enter skips one);
3. opens the **producer**, which runs `$fkit-initiate-project`: it interviews you, has the
   **architect** survey the code, and writes `ai-agents/knowledge-base/PROJECT.md` and `architecture.md`;
4. opens the **lead** in the same tab once you exit the finished producer session.
5. Give the lead a goal (*"add CSV export to the reports page"*); it has the producer file a **brief**
   under `ai-agents/tasks/backlog/`.
6. Build it: `fkit coder`, then `$fkit-task-ship-loop <path-to-brief>`. You approve the plan once; the
   coder builds and tests, the **reviewer** (own pass + Codex) records findings in the task's
   `review.md`, and the **producer** closes the task into `ai-agents/tasks/done/`.

With two usable reviews, a shared or unverified model gets a prominent partial-review warning.
Work continues, including authorized Producer closure. A missing or unusable review still
blocks delegated closure. Start fresh sessions after updating. See the
[review rules for existing work](codex/README.md#model-selection).

For a whole sprint, ask the lead to run `$fkit-sprint-ship-loop`.

## See it in action

https://github.com/user-attachments/assets/9e0a753b-dc74-447c-8089-34f7bf22900b

## The team

| Agent | Role |
|---|---|
| **fkit-producer** | product / sprint planning, task briefs, status — and the **only** role that may close tasks and sprints |
| **fkit-coder** | implementation — the **sole** source-write authority; `$fkit-task-ship-loop` takes one brief to ready-to-close |
| **fkit-reviewer** | code review — its own pass and a separately launched adversarial pass |
| **fkit-adversarial-reviewer** | the read-only second opinion. A shared or unverified model is flagged as partial |
| **fkit-architect** | architecture, design specs, ADRs, feasibility |
| **fkit-wiki** | the project wiki — the **exclusive** gateway for writes (reads are direct, via `$fkit-query`) |
| **fkit-lead** | the front door — routes you, answers wiki questions, and **drives the team** when you hand it a goal; `$fkit-sprint-ship-loop` ships a whole sprint |

An eighth role, a sandboxed e2e tester, is authorized but not built yet. `$fkit-team` shows who does what.

Codex enables the selected role’s skills and checks ownership when the role loads a procedure.
Ask the lead to consult another role by name. Ordinary consultations allow two hops.
Only the producer closes work, with the existing agent-closed marker. [Role and review controls](codex/README.md).

## Key terms

- **Brief** — a task's spec: `ai-agents/tasks/<state>/<id>-<slug>/brief.md`.
- **Ship loop** — brief → plan → build → review → closed, for one task or a whole sprint.
- **Sprint** — a board of tasks in `ai-agents/sprints/`; unsprinted tasks sit on the Backlog board.
- **Review ledger** — the task's `review.md`: findings, responses and accepted trade-offs, kept across
  rounds so settled points stay settled.
- **Consult** — `@fkit-<role> <question>` inside a session; the answer comes back to you.
- **Role-locked session** — `fkit <role>`: a session that can run only that role's skills.
- **Lead** — the front door: routes you, or drives the other roles toward your goal.
- **Producer** — plans sprints, writes briefs, and is the only role that closes tasks.
- **ADR** — an Architecture Decision Record, in `ai-agents/knowledge-base/decisions/`.
- **Wiki librarian** — `fkit-wiki`, the only role that writes the wiki (`ai-agents/wiki-vault/`).

## Updating

| Situation | What happens |
|---|---|
| Normal `fkit` launch | A throttled check (hourly by default) **tells** you when a newer version is out; it never updates itself |
| `fkit update` | Updates the installed fkit only, not your projects |
| Next `fkit` launch in a project | Refreshes the managed Claude resources and Codex procedures under `.agents/skills/fkit-*/` |
| Project not re-launched since the update | Keeps its old agents and skills, and nothing tells you. Run `FKIT_SETUP_ONLY=1 fkit` there |
| Inside a checkout of the fkit repo | No update check; `fkit update` refuses (use `git pull`); runs the checkout's own `claude/` |

A launch prints one warning line when your `ai-agents/` tree or root `CLAUDE.md` / `AGENTS.md`
differs from what your fkit version ships. `$fkit-heal` in a producer session shows each file and
repairs only what you approve, diffs in view, deleting nothing. Changed one on purpose? List it in
`ai-agents/.fkit-accepted-drift`. Upgrade notes: [`CHANGELOG.md`](CHANGELOG.md).

## Configuration

| Variable | Default | What it does |
|---|---|---|
| `FKIT_SHARE` | `~/.local/share/fkit` | Installer: where fkit's files go |
| `FKIT_BIN` | `~/.local/bin` | Installer: where the `fkit` command goes |
| `FKIT_REPO` / `FKIT_REF` | `flashist/fkit` / `main` | Install and update source |
| `FKIT_NO_UPDATE_CHECK=1` | off | Never check for updates |
| `FKIT_UPDATE_INTERVAL_MIN` | `60` | Minutes between update checks (`0` = every launch) |
| `FKIT_SETUP_ONLY=1` | off | Set the project up, then exit (non-zero if setup failed) |
| `FKIT_NO_SELF_HOST=1` | off | In a checkout of this repo, use the installed fkit, not the checkout's `claude/` |
| `FKIT_CLEANUP_DRY_RUN=1` | off | List the old-runtime files fkit would delete from a project; delete nothing |
| `FKIT_AIBOARD` | — | `fkit board`: serve this aiboard `index.html` instead of fkit's copy |

Installer variables go **after** the pipe (`curl … | FKIT_SHARE=… sh`). `fkit update` reuses the
source and paths you installed with; set a variable on `fkit update` only to change one.

## Uninstall

```sh
rm -rf ~/.local/share/fkit ~/.local/bin/fkit     # fkit itself (or your FKIT_SHARE / FKIT_BIN)
# in each project (removes symlinked fkit-* entries, not their targets; skipped if .claude is a link):
[ -L .claude ] || find .claude/agents -maxdepth 1 -name 'fkit-*.md' -exec rm -rf {} +
[ -L .claude ] || find .claude/skills -maxdepth 1 -name 'fkit-*' -exec rm -rf {} +
rm -rf .fkit
```

Per project, remove the generated `.agents/skills/fkit-*/` directories carrying the
`fkit-codex-generated` marker. Also remove fkit's managed `.gitignore` entries and the `<!-- fkit:begin-rules -->` …
`<!-- fkit:end-rules -->` block in `CLAUDE.md` and `AGENTS.md` (or the whole file, if fkit created
it). **`ai-agents/` is your own work** — briefs, decisions, the wiki — so keep or delete it as you
like; fkit never removes it. Drop the `~/.local/bin` `PATH` line if you added it only for fkit.

## Setting up a project by hand

`fkit` does this for you. Manually: copy `ai-agents/`, `CLAUDE.md` and `AGENTS.md` from
[`claude/scaffold/`](claude/scaffold/) into your project and fill in the placeholders (a project that
already has them needs nothing). The role lock comes from the `fkit` launcher — a session opened with
plain `codex` or `claude` uses its ordinary session settings.

## Web board

**Automatic access defaults to on for eligible sessions.** Only macOS Codex CLI
0.177.4 can join after a successful text-only turn in an initialized checkout.
A text-only role greeting can qualify. FKit leaves hook trust unchanged and opens no tab.
After a completed text-only greeting, Lead may show a clickable **AI Board** link
when answering your next message. It checks once and silently skips the link
if your session's board is still starting, busy or unverified. The link can expire
before you click it. Codex history may retain the message and tool result.

Run `fkit settings` to see the preference and its source.
Save `fkit settings --auto-board off` or `fkit settings --auto-board on` before or after
setup. The choice applies to future launches and rejoining across all roles.
Exit existing sessions to end their automatic access. See [session limits](docs/board.md#session-limits).

**Anyone on local loopback can read registered projects without authentication.**
The projects share one browser origin, including names, paths, cards, briefs and worklogs.

Run `fkit board` in a trusted project, open the printed link and leave that terminal running.
Run the same command in another project to add it to the **Project** picker. Each tab shows one
project's **read-only** tasks and sprints. Ctrl+C in the first manual terminal clears all manual
registrations. If it started the server, the server stops and automatic sessions can rejoin.
If automatic serving started first, only projects with live automatic sessions keep their links.
Run the command again in each project to restore manual access.

The reader needs Node.js and trusts other local processes. It listens on IPv4 loopback, port 8585.
Use the same fkit install and port to share. For a busy port or a custom page, use `--port 0` to
start a separate server. In this checkout use `npm run board`.
See [the board guide](docs/board.md) for options and limits.

## Contributing

Issues and PRs welcome — see [`CONTRIBUTING.md`](CONTRIBUTING.md). fkit is developed with fkit, so
this repo's own `ai-agents/`, `CLAUDE.md` and `AGENTS.md` are its working files, not part of the
product. Tests: `npm test`. Releases: [`RELEASING.md`](RELEASING.md). Design decisions are ADRs in
[`ai-agents/knowledge-base/decisions/`](ai-agents/knowledge-base/decisions/).

## Roadmap

**Planned, not built yet:** the board becomes fkit's built-in, single store for every project's tasks
and sprints. Everything above describes fkit as it is today.

## License

[MIT](LICENSE) © 2026 Mark Dolbyrev
