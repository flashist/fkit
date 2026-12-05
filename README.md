# fkit for Hermes Agent

fkit gives a software project a lead and six specialist roles. Start with the lead to take work from brief through implementation, independent review and closure. The team shares task folders, sprint boards, review ledgers and a project wiki under `ai-agents/`.

## Start working in the terminal

From your project root, run `fkit-terminal` (or `fkit`) to open the lead directly. On a new project in an interactive terminal, answer the short intake first. The lead collects any missing answers and asks you to confirm before starting the workers who write the architecture survey and project brief. Say “skip setup” to go straight to work. To open a specialist directly, use an explicit role, such as `fkit-terminal coder`.

To repeat onboarding in an existing project, run:

```sh
fkit-terminal --fresh
```

This opens a new Hermes terminal chat with the producer, who interviews you and asks for the same confirmation before dispatching workers or writing project documents. To return to the most recent producer interview for this workspace, run `hermes -p fkit-producer chat --in "$PWD" --tui --continue`. After onboarding, run `fkit-terminal lead` to start work.

## Optional Hermes Desktop launcher

From the root of the project you want to work on, run:

```sh
fkit-desktop
```

The command prepares the project and opens its lead chat in the local Hermes Desktop app. In an empty chat the lead posts a welcome with an example first task. Type your task and press Enter. On a new project the lead coordinates onboarding with the producer in the same conversation. Run the command again from the same directory to reopen that project’s chat. The installed launcher also accepts `fkit desktop`. From a source checkout, use the absolute path to `bin/fkit` followed by `desktop`.

To start a new conversation and repeat the project interview, run `fkit-desktop --fresh`.
The lead asks the first question in the new chat, even for a project with an existing brief, and asks for confirmation before starting onboarding workers.
Subsequent `fkit-desktop` launches reopen this new chat. Earlier chats remain in Hermes history.

## Install from this checkout

Use a Hermes Agent build with delegation-provider plugins and per-task profile routes. Configure your preferred provider in Hermes first. fkit requires Python 3.9+, Bash, Git and Node.js. The independent review requires a signed-in Codex CLI.

```sh
FKIT_SOURCE="$PWD" sh install.sh
export PATH="$HOME/.local/bin:$PATH"
cd /path/to/project
fkit-terminal
```

To keep another installation of fkit on your PATH, link this checkout's `bin/fkit` as `fkit-terminal` or run it by absolute path. `FKIT_BIN` and `FKIT_SHARE` select custom install directories. `fkit update` refreshes an installation from its recorded source. `HERMES_BIN` selects the Hermes executable.

Use `fkit init` to scaffold a project without starting a model session. With redirected input or output, bare `fkit-terminal` skips the terminal intake and opens the lead without starting an interview automatically.

Confirmation covers the architecture survey, project brief and eligible scaffold overview, not the launcher scaffolding or saved intake that may already exist. Wiki ingestion is a separate opt-in. The producer checks that the architect's survey exists and matches the reported version before writing the brief.

When `fkit_record` (`project`) is given an `overview`, `AGENTS.md` must have exactly one recognized `## Project Overview` heading. The operation fills the overview only if exactly one line in that section trims to `_One-paragraph overview of this project — fill in._`. Zero or multiple matching lines leave `AGENTS.md` unchanged. A missing or duplicate heading rejects the combined operation; omitting `overview` leaves `AGENTS.md` alone.

## Work with the team

| Command | Responsibility |
| --- | --- |
| `fkit lead` | Route questions, coordinate specialists, run a sprint with `/fkit-sprint-ship-loop` |
| `fkit producer` | Create briefs, prioritize, report status and close tasks or sprints |
| `fkit coder` | Plan changes, seek approval, implement and process review findings |
| `fkit architect` | Survey the code, assess designs and record architecture decisions |
| `fkit reviewer` | Review changes, run the Codex pass and maintain the findings ledger |
| `fkit adversarial-reviewer` | Challenge a plan or diff using read-only Codex and return findings |
| `fkit wiki` | Ingest, lint and synchronize the project wiki |

All 28 fkit slash commands are available in the lead chat. The lead handles its own procedures and forwards specialist requests with their arguments. For example, `/fkit-status Sprint 1` asks the producer for that sprint’s report. `/fkit-task-ship-loop` directs you to an interactive coder session. `/fkit-heal` can report findings through the lead, and repairs require approval in an interactive producer session.

Try `/fkit-team` for the roster or `/fkit-query` to look up a decision. From the shell, `fkit lead "Summarize the active sprint"` starts with a prompt. `fkit board` opens the read-only board server. [Board guide](docs/board.md)

Each role has its own Hermes profile, SOUL.md and skill catalog. The lead uses native `delegate_task` with an explicit `fkit_role`. Hermes owns child sessions and returns results to the parent. The fkit plugin enforces ownership on skill tool calls and checks a relayed plan against its recorded Git blob. The agent asks owner questions with Hermes `clarify`. Plan approval and the final “What's next?” check are instructions to the model. Project files persist across sessions, including when the owner switches profiles. [Hermes delegation](https://hermes-agent.nousresearch.com/docs/user-guide/features/delegation)

Coders review plans by default. `fkit coder --no-plan-review` turns off the second opinion on plans for that session. Owner approval still precedes implementation. Only the producer runs the four closure procedures. An agent-closed item carries the marker `(agent-closed — not owner-verified)`. Only the wiki role edits wiki pages. Roles with shell access share the project filesystem.

## Models and existing projects

The private designer is not a team role or delegation target. Its `fkit_design_request` tool is disabled pending live checks. It accepts only `sample` and `request` text and returns advice to the caller; it does not fetch references or apply edits. Supply only text suitable for the model provider.

`fkit setup --remove-private-designer` is one-time cleanup, not an uninstall or opt-out. It removes only the recognized private bundle and its directory if empty; team profiles and their configuration stay in place. The next normal setup or launch recreates an absent designer directory. If other files remain, setup refuses to claim that directory without its ownership record.

`fkit setup` installs seven profiles under the Hermes root's `profiles/` directory. Each fkit launch refreshes their shared model and provider from the default Hermes configuration. With the `openai-codex` provider, fkit uses the OpenAI model selected in `$CODEX_HOME/config.toml` (normally `~/.codex/config.toml`), including a selected Codex profile’s model. If Codex has no applicable model, fkit uses the Hermes model. New sessions pick up changes. To give a role its own model, use `hermes -p fkit-reviewer model` (substitute the role name). fkit preserves a role whose route differs from its last inherited settings. On upgrade, older roles adopt inheritance when they match the current Hermes defaults.

For custom provider definitions or profile-scoped API keys, configure that route and its credentials in each profile that uses it. Hermes handles supported shared OAuth logins. To resume, run `hermes -p fkit-lead chat --in "$PWD" --continue`. [Hermes profiles](https://hermes-agent.nousresearch.com/docs/user-guide/profiles)

Choose distinct models for coding and independent review. The reviewer flags partial coverage if Codex is unavailable, the models overlap or diversity cannot be confirmed. Refreshing fkit updates its role instructions, skills and plugin files. Plugin updates request a profile-scoped gateway reload. If the gateway reports a problem, use `hermes -p fkit-lead fkit-reload` for the affected role. Your profile configuration, credentials and sessions stay under Hermes management.

Run `fkit init` in an existing project to reuse its `ai-agents/` records. Setup adds missing scaffold paths, honors `ai-agents/.fkit-keep-out` and updates the fkit-managed rules block in `AGENTS.md`. Owner text around that block is preserved. The repository's `hermes/` directory contains the active roles, skill procedures and delegation plugin. Shared scaffold and reporting helpers live under `claude/`.

## Verification

Verification is on demand. The repository workflows are manually dispatched. The port adds no recurring tests.

[MIT license](LICENSE)

## Project record operations

In a role session, use the usual slash commands. The role passes structured fields to the
`fkit_record` tool. For example, `/fkit-task-brief` creates the task folder, writes the brief,
and adds its board row in one operation. The four close skills run as the producer.
The records remain Markdown under `ai-agents/`. Existing projects can start using the
operations on their next launch. Wiki skills use their existing workflow.

From a project's root, inspect the operations for a role:

```sh
fkit record describe --role producer </dev/null
```

For scripts, supply one JSON object on stdin and a stable request ID for each change:

```sh
fkit record task-create --role producer --request-id export-brief-1 <<'JSON'
{"title":"Export results","slug":"export-results","owner":"fkit-coder","context":"Analysts need an offline copy.","build":"Add a CSV download.","verification":"Open the download and compare its rows with the results screen."}
JSON
```

The response includes the allocated ID and changed paths. Repeat the same request ID and
input after an interruption, or call `resume` with the original role and request ID. FKit serializes record writers and stores retry information
under the project's local `.fkit/records/`. Updates that replace existing document sections
require the digest from `fingerprint`. In Hermes the tool gets its role from the active
profile. The terminal command's `--role` argument selects the workflow for local scripts.
