# fkit on Claude Code — alternative runtime

Start with the [Codex launch guide](../codex/README.md) for the primary workflow.
On a current installation, `fkit lead --runtime claude` opens Claude directly
through the public launcher. That adapter uses the fkit MCP server for skills and
consults. It skips the role picker.

This guide describes the **standalone Claude launcher** (`claude/fkit-claude.sh`),
including its native hooks, Agent tool and role picker. Both runtimes share the
seven role definitions (`agents/`), procedures (`skills/`) and scaffold (`scaffold/`).
An **eighth** role, a sandboxed e2e tester, is authorized in
[ADR-028](../ai-agents/knowledge-base/decisions/adr-028-fkit-gains-an-eighth-role-a-sandboxed-e2e-tester.md)
but **not yet built** — seven ship today. The roles operate on the `ai-agents/` working structure — tasks, sprints, reviews,
knowledge-base, wiki-vault.

fkit once shipped a second runtime on [Omnigent](https://omnigent.ai). It was **removed** in Sprint 2:
its orchestration proved unreliable (sub-sub-agents failing to reply, dropped sessions, failed agent
connections) and it hid Claude Code's native statusbar. See
[ADR-009](../ai-agents/knowledge-base/decisions/adr-009-claude-code-native-is-the-only-runtime.md).

## The interaction model — role-locked sessions

From the fkit checkout, run the standalone script in a terminal. In an initialized
project, omitting the role opens the picker. A named role opens directly
([ADR-010](../ai-agents/knowledge-base/decisions/adr-010-role-locked-sessions-and-skill-lockdown.md)).

```sh
./claude/fkit-claude.sh
./claude/fkit-claude.sh coder
```

Each session is locked **two** ways:

1. **`--agent fkit-<role>`** — the role's system prompt (harness-enforced) — plus, for the adversarial
   reviewer alone, its `tools:` allowlist
   ([ADR-022](../ai-agents/knowledge-base/decisions/adr-022-tools-unrestricted-except-adversarial-reviewer.md)).
2. **`--settings` wiring a `PreToolUse` skill-ownership hook** (`0052` (`implement-pretooluse-skill-ownership-hook`) / ADR-018) — every `Skill`
   call is checked against the REAL invoking agent's role, and denied if that role doesn't own it.
   A foreign skill stays **visible** in the `/` menu but is **not runnable** — an accepted cost
   (ADR-018 §Decision 5). This is what makes
   *"the coder cannot run the reviewer's procedure"* a fact rather than a request — see the "skill
   lockdown" section below for the full detail.

The lock is wired in by the launcher at each launch — a session opened with plain `claude` is not
role-locked.

Want two roles at once? Open another terminal tab. (We deliberately don't automate that — spawning
terminals needs Accessibility permissions that fail worse than pressing Cmd-T.)

### The skill lockdown — the central invariant

**Role → skill ownership is declared in exactly one place:** `skills_for_role()` in
`skills-for-role.sh`, sourced by both `fkit-claude.sh` and the `PreToolUse` skill-ownership hook
below. That function is the single source of truth.

| Role | Its procedures (plus `/fkit-query` + `/fkit-team`, which everyone has; and `/fkit-open-questions-interview` + `/fkit-dumb-down` + `/fkit-html-info`, which the six Claude-side roles have — all but `adversarial-reviewer`, which reviews on Codex under a restricted allowlist). **The four movers are the producer's alone** — the two task movers (ADR-033, reversing ADR-025's grant to every role but `adversarial-reviewer`) and the two sprint movers (ADR-047 §4) — every other role routes its closes through the producer |
|---|---|
| producer | `initiate-project` · `task-brief` · `task-done` · `task-cancelled` · `sprint-done` · `sprint-cancelled` · `status` · `heal` (structure check + consent-gated repair) |
| coder | `plan-task` · `process-review` · `process-stateful-review` · `task-ship-loop` · `reduce-comments` |
| architect | `survey-project` · `inspect` · `design-spec` · `evaluate-approach` · `record-decision` |
| reviewer | `review` · `stateful-review` |
| adversarial-reviewer | `adversarial-review` |
| wiki | `wiki-ingest` · `wiki-lint` · `wiki-sync` |
| lead | `/fkit-sprint-ship-loop` (drives a sprint) — plus the shared skills; it routes and conducts |

In any of those six interactive roles, invoke `/fkit-html-info` alone to save the latest clear
report from this chat, including a relay. Ambiguous or missing reports need clarification first.
The session redacts sensitive text before rendering one private offline page directly in the
existing `.fkit/`. Git worktrees must ignore the destination. No publication, record changes or
worker exports. Worker exclusion is an instruction in addition to role-based skill checks.
Refresh with normal setup and start a fresh session. Claude replaces reserved
`.claude/skills/fkit-*/` directories on refresh. Move personal skills out of that namespace first.

A close made by a spawned agent rather than by the owner in a standalone Producer session carries an
`(agent-closed — not owner-verified)` marker.

**The lock is a wall in a session AND in a consult** (`0052` /
[ADR-018](../ai-agents/knowledge-base/decisions/adr-018-pretooluse-skill-ownership-hook-replaces-consult-skills-exception-list.md),
superseding [ADR-012](../ai-agents/knowledge-base/decisions/adr-012-skill-lockdown-is-session-scoped-frontmatter-dropped.md)
§2's "advisory in a consult" half). A `PreToolUse` hook (`skill-ownership-hook.sh`) gates every
`Skill` call against the REAL invoking agent's identity, read straight from the hook payload — a
role session's own type, or a spawned subagent's own type, at any consult depth — not the launching
session's inherited settings. That's what fixed the bug ADR-012 could only price: a consulted role
used to see whatever the *caller* could see; now it's checked against what *it itself* owns,
wherever it sits in a consult chain. Agent-definition `skills:` frontmatter still enforces nothing
(a preload hint only) and stays dropped, not generated.

The old always-on exception list (`CONSULT_SKILLS`, plus the `skillOverrides` "off" list
`build_settings()` used to generate) is retired — enforcement no longer depends on a hand-maintained
list of skills that must stay reachable from every session; a role simply reaches what
`skills_for_role()` says it owns, checked at the point of each call.

## Consult topology

```
Owner ⇄ ROLE-LOCKED SESSION  (fkit-claude.sh <role> — one role, its skills, its tools)
          │ Agent tool (synchronous consult)
          ├─→ fkit-architect   ⇄ consults fkit-producer   (product context behind a technical call)
          ├─→ fkit-producer    ⇄ consults fkit-architect  (feasibility behind a product call)
          ├─→ fkit-coder        → consults architect / producer
          ├─→ fkit-reviewer     → consults architect (design intent) ──Bash──→ codex exec
          ├─→ fkit-adversarial-reviewer ──Bash──→ codex exec          [leaf — consults no one]
          └─→ fkit-wiki         (ALL wiki writes; deep research)      [leaf — consults no one]

Consult rules: max TWO hops (messages carry "hop N of 2"; at hop 2 you answer or return an open
question), never a cycle (never consult your invoker or anyone already in the chain), and the asker
keeps the decision that's theirs. Genuinely new architecture decisions go to the OWNER.
Wiki READS: any role, directly, via /fkit-query (ADR-005 — one skill, no vendoring).
```

Agent definitions are **dual-mode**: spawned as a consult they never ask the owner (they answer and
return open questions); as a session role the owner is present, so they interview freely and run their
interactive init.

## The team

| Agent (`agents/`) | Tools | Role |
|---|---|---|
| fkit-producer | Read, Grep, Glob, Bash, Write, Edit, **Agent**, AskUserQuestion | product & sprint planning, task briefs, lifecycle. Consults the architect. |
| fkit-coder | Read, Grep, Glob, Bash, Write, Edit, **Agent**, EnterPlanMode, ExitPlanMode, AskUserQuestion | implementation — sole source-write authority. Consults architect/producer. **Not for background delegation:** its plan/fix approval gates need the owner present, so run it as a session. |
| fkit-reviewer | Read, Grep, Glob, Bash, Write, Edit, **Agent**, AskUserQuestion | two-pass review (own + Codex via CLI); writes local exports on request and review ledgers (a task folder's `review.md`, or `ai-agents/sprints/reviews/`). Consults the architect on design intent. |
| fkit-adversarial-reviewer | Read, Grep, Glob, Bash | findings-only hostile pass on Codex. **Structurally write-free; a leaf.** |
| fkit-architect | Read, Grep, Glob, Bash, Write, Edit, **Agent**, AskUserQuestion | architecture, design specs, ADRs, surveys. Consults the producer for product context. |
| fkit-wiki | Read, Grep, Glob, Bash, Write, Edit, AskUserQuestion | the wiki role — **exclusive write gateway** (ingest / lint / sync). **A leaf.** |
| fkit-lead | Read, Grep, Glob, Bash, **Agent**, AskUserQuestion | the lead & conductor — routes, and drives the team when asked (owns `/fkit-sprint-ship-loop`; [ADR-031](../ai-agents/knowledge-base/decisions/adr-031-fkit-lead-becomes-the-orchestrating-front-door.md)). |

**Two honest limits** on the tool lock: an agent with Bash can technically still write files, and
Claude Code **ignores** `Agent(type)` allowlists inside subagent definitions (they only work for a
main-thread `--agent`), so *which* peer an agent may consult, and the two-hop cap, are
**prompt-enforced**. Path-level hook enforcement is deferred hardening (ADR-010 §Options).

## The Codex adversarial pass

The second pass runs in a fresh read-only context. The reviewer (and the standalone
adversarial agent) assemble a findings-only prompt + inline diff into `.fkit/tmp/`, then run:

```sh
codex exec --sandbox read-only --cd "$PWD" - < ".fkit/tmp/<task-id>-r<N>-<run-id>-adversarial-prompt.md"
```

Each run writes its own prompt file — task and round plus a run id (UTC time and process number) for
a stateful review, a label plus a run id otherwise — because two reviews sharing one file would hand
Codex the other review's diff, and Codex reviews it without any error.

**Codex is optional but recommended.** A lone Claude review after an outage is
`🟡 Partial review — Codex unavailable` and blocks delegated closure. A separate usable
read-only Claude fallback counts with the `[claude-fallback — NOT model-diverse]` label.
Check the actual primary and adversarial models for the same run. CLI choice proves no
diversity. With both passes usable but models shared or unverified, show 🟡 Partial review
and ⚠️ [NOT model-diverse — INCOMPLETE] with the reason above findings. Continue through
otherwise authorized Producer closure without an extra approval. Record each reviewer's
behavioral commands and results separately. Start fresh sessions after updating. See
[the 2026-12-28 ruling on older work](../codex/README.md#model-selection).

Every review report also names **exactly one of three coverage states** (ADR-042 D1 — see §Coverage
states in `claude/skills/fkit-review/SKILL.md`): **both reviewers measured**, **reasoning-only second
opinion** (Codex ran and reasoned but measured nothing — the normal state today, not a degradation),
or **Codex unavailable** (the flagged partial above). Only the last one is a degradation.

Codex reads the project's `AGENTS.md` natively, which is why init drops that file.

## Install & run

Use the [installation instructions](../codex/README.md#project-data-and-installation)
for the public command. Select a Claude role with `fkit architect --runtime claude`.
For the standalone picker in another project, run the checkout’s
`claude/fkit-claude.sh` by its path from that project.

The standalone launcher runs `fkit-claude-init.sh`, which idempotently:
1. copies the `ai-agents/` scaffold (from `scaffold/` — single source of truth),
2. drops `CLAUDE.md` (team map) and `AGENTS.md` (codex reads it),
3. refreshes `.claude/agents/fkit-*.md` and `.claude/skills/fkit-*/` from here,
4. installs the `.fkit/interview` terminal intake (fresh projects → `.fkit/intake.md`),
5. gitignores the fkit-managed copies (`.fkit/`, `.claude/agents/fkit-*.md`, `.claude/skills/fkit-*/`).

In a fresh project, the standalone launcher without a role runs intake and starts
the producer for `/fkit-initiate-project` before opening Lead.

The `.claude/` copies are fkit-managed and refreshed on every init — **edit the canonical sources here
in `claude/`, never the copies.**

**Drift check.** A launch prints one stderr line when the project's `ai-agents/` tree, or its root
`CLAUDE.md` / `AGENTS.md`, diverges from what the installed version ships. The `.claude/` copies are
outside that check: each launch rewrites them, so there is nothing to diverge. `/fkit-heal` (producer)
shows the per-file verdicts and repairs **in-session, consent-gated, diffs in view**, applying only
the exact list you approve and never moving, renaming or deleting anything. A path listed in
`ai-agents/.fkit-accepted-drift` quiets the launch line; `/fkit-heal` still reports it in full.

## What deliberately does not exist

- **A team-root agent / reconnect / restart machinery** — Claude Code owns its sessions; there is
  nothing to reconnect. Those verbs existed only to paper over Omnigent orchestration failures.
- **Vendored per-agent `query` copies + sync script + drift check** — one `/fkit-query` skill serves
  every role (ADR-005; ADR-004/006/007 died with the Omnigent path).
- **`skills:` frontmatter on agent definitions** — inert for enforcement; dropped (ADR-012).
- **A hand-maintained `CONSULT_SKILLS` always-on exception list** — superseded by the `PreToolUse`
  skill-ownership hook (`0052` / ADR-018), which no longer needs one: enforcement follows the real
  caller's identity instead of a list of skills nothing is allowed to turn off.
