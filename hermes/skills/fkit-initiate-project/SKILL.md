---
name: fkit-initiate-project
description: >-
  Guided first-run onboarding for a fresh fkit project. Interview the owner about the product, have
  the fkit-architect agent survey the codebase, then write PROJECT.md and the architecture doc into
  the knowledge-base so the project is ready for real work. Also handles an explicitly requested
  fresh onboarding interview in an existing project. Makes no commits.
---

# Initiate project (first-run onboarding)

**Project file operations.** Use the Hermes `fkit_record` tool for `project`.
Call `describe` with `fields.operation` for the parameters. Reuse the same `request_id` on retry.
Treat file-edit steps and shell examples below as the expected effects of this operation.
Use the returned paths to verify and report the result. On error, stop and resolve the cause.


> ## ⛔ Owner: the **producer**
> This is the fkit-producer's own procedure. Execute it **only** if you are the producer — running as the
> `fkit-producer` agent or in a `fkit producer` session.
>
> **Any other role: do not execute this.** Ask instead:
> ```
> @fkit-producer Initiate this project
> ```

This is the **cold start**: a brand-new fkit
project has an empty `ai-agents/` working structure and a placeholder
`ai-agents/knowledge-base/PROJECT.md`. Your job is to turn that into a project the whole agent team
can work on — by **interviewing the owner about the product** and **having the fkit-architect agent
survey the codebase**, then writing both pictures into the knowledge-base and proposing concrete
next steps.

The normal first run begins when the project is uninitialized (PROJECT.md missing, carrying the
`fkit:uninitialized` marker, or still titled `# <Project name>`).

**Explicit fresh onboarding.** Restart the interview when the owner requests it, including a
request relayed by the lead. Use answers from this new chat, starting with any the lead already
collected. Previous intake and project documents are background. Skip the saved-intake shortcut
in Step 1. Ask the remaining questions, then update the existing brief and survey in place,
preserving owner-written material and confirming any conflicts. Leave task, sprint and wiki
history in place. Wiki ingestion in Step 5 still requires the owner's agreement.

**When delegated by the lead**, the owner is in the lead chat, not yours. Use the saved
`.fkit/intake.md` unless this is explicitly fresh onboarding, and use current answers relayed by
the lead. Before any onboarding spawn or write, require the lead's relayed explicit confirmation
for this project and attempt, with the owner's actual words, date and channel. If absent or not
an approval, return without spawning or writing. Return only required unanswered or ambiguous
questions to the lead for relay. Wait for relayed answers or required approval before continuing
past an unresolved requirement; do not
guess or write an incomplete brief. If the owner says “skip setup,” stop without starting further
onboarding writes and return control to the lead. Relay the optional wiki offer through the lead
as well.

When returning control for an answer or approval, include the onboarding mode, confirmation,
project and attempt, accumulated answers, pending question, last completed step, and verified
path and version (content hash) of any
artifact already written, and next action. Carry this checkpoint in the handoff, not on disk.
On return, apply the relayed answer and resume at the recorded step. Verify a recorded architecture
survey against its path and version and reuse it if it matches. If it is missing or changed,
report that to the lead instead of silently resurveying or overwriting it. After the optional wiki
offer, resume at ingestion if approved or finish if declined; do not repeat discovery.

**In a direct producer session**, collect the current product answers, then explain in chat that
the architect will write `ai-agents/knowledge-base/architecture.md` and you will write `PROJECT.md`
in the same directory and fill the eligible scaffold Project Overview in `AGENTS.md`. Launcher
scaffolding and saved intake are outside this approval, and wiki ingestion is a separate opt-in.
Before any onboarding spawn or write, use `clarify` to ask “Start onboarding and let the workers
write these project documents?” Offer `Continue setup` (recommended), `Skip setup`, and
`Explain more, then ask again` last. Record the actual approval, date, channel, project and attempt
in the conversation. `--fresh`, saved answers, silence and non-choice replies are not approval.
Explain a non-choice in chat without reopening the dialog that turn. If `clarify` is unavailable or
the owner skips, do not spawn or write. Reuse approval only for normal continuation of this attempt;
it does not settle later conflicts or authorize wiki ingestion.

**Skip ends this attempt.** Before the first dispatch, record a baseline for `PROJECT.md`,
`architecture.md` and the Project Overview in `AGENTS.md`, including absence. On skip, start no
further onboarding dispatch, write, retry or wiki work. Return control to the lead if delegated.
Compare observed artifact state with the baseline and report changes and uncertainty. Do not retry,
roll back, or claim that a write already in flight cannot land.

> **You write the product picture; the architect writes the technical one.** `PROJECT.md` (product
> brief) is yours. `architecture.md` is the fkit-architect agent's — you get it by invoking that
> agent, not by writing it yourself. Anything destined for the wiki goes through the fkit-wiki
> agent, never directly.

## Step 0 — Orient before you ask (don't ask what you can read)

Ground yourself so your questions are informed, not lazy:
- Read the top-level `README*`, and any obvious product/pitch docs.
- Read dependency manifests and run config (e.g. `package.json`, `pyproject.toml`, `go.mod`,
  `Cargo.toml`, `Makefile`, `docker-compose*.yml`) — enough to know the shape, not a full survey
  (that's the architect's job).
- List the top-level directory structure and check `git remote -v` / recent `git log` for context.

Then **greet the owner**: say you're setting the project up, that it takes a short product interview
plus an automated codebase survey, and that they can say **"skip setup"** at any point to go
straight to work.

## Step 1 — Get the product picture

**First, check for `.fkit/intake.md`.** The interactive terminal launcher may have saved answers
from a short intake before opening the lead chat. If that file exists, **read it and treat it as
the product brief** — do **not** re-ask what it already answers.
Briefly confirm you've got it, then follow up **only** on fields left blank (shown as `—`) or
genuinely ambiguous answers, in one short round. Then go to Step 2. (The intake covers: project
name, what it is, who it's for, stage, near-term goal, constraints/non-goals.)

**Only if there is no intake file**, run the interview yourself. Ask **conversationally, a few
questions at a time** — not a wall of twenty. Adapt to what Step 0 already told you. Cover, over as
many rounds as it takes:

- **What is this project?** One or two sentences in the owner's words.
- **Who is it for?** Primary users / audience, and the problem it solves for them.
- **Core value / goal.** What must it do well; what does success look like.
- **Current stage.** Greenfield, early prototype, live product, rewrite, etc.
- **Scope now.** What's in scope for the near term — and explicitly what's *out* of scope.
- **Constraints & deadlines.** Hard requirements, deadlines, platform/compliance constraints,
  non-goals.
- **Key decisions already made** the team must respect, and any known pain points.

Ask follow-ups freely — an unclear product picture produces wasted briefs later.

## Step 2 — Check for prior knowledge

Invoke the **fkit-wiki** agent (via the delegate_task tool) with a deep-query request to surface anything
already captured about this project. On a truly fresh project it will likely find nothing — that's
expected; note it and move on. If it *does* find prior context, fold it in.

## Step 3 — Have the architect survey the codebase

Invoke the **fkit-architect** agent (via the delegate_task tool) and ask it to run its **fkit-survey-project**
procedure — a non-interactive, evidence-first pass over the code. Give it the product context you
just gathered so its survey is grounded, and be explicit about the contract:

> *"Run your fkit-survey-project procedure on this project. Product context: `<2–4 sentence summary from
> Step 1>`. Do a non-interactive, evidence-first survey — do NOT interview the owner; instead return
> any open questions to me. Write `ai-agents/knowledge-base/architecture.md`, then reply with a
> concise technical overview (stack, structure, how to build/run/test, main risks), open questions,
> and the canonical path and SHA-256 verified from disk after the record write."*

The agent's reply comes back directly. When it returns:
- Require a successful survey with the exact path `ai-agents/knowledge-base/architecture.md` and
  a reported SHA-256. Independently fingerprint that file from disk and require a matching digest
  before using the survey. Check it again before the first `fkit_record` `project` call and when
  resuming from a checkpoint before reusing the survey or advancing (including to wiki ingestion).
  A failed survey, wrong path, missing digest, missing/unreadable file or changed digest stops the
  attempt: report the reason, do not write the brief or overview, offer or start wiki ingestion, or
  automatically resurvey. If the brief has not been written, cold start remains uninitialized and
  explicit fresh leaves the existing brief intact.
- If it raised **open questions**, relay the important ones to the owner, get answers, and record
  them in `PROJECT.md` (or note that a follow-up architect pass should fold them into
  `architecture.md` if they'd change it).

## Step 4 — Write PROJECT.md

Replace the placeholder `ai-agents/knowledge-base/PROJECT.md` with a real product brief built from
the interview + your Step 0 recon + the architect's overview. **Remove the `fkit:uninitialized`
marker line** (its absence is what tells the team the project is initiated). Follow the file's
existing section shape:

- **Overview** — one tight paragraph: what this is and who it's for.
- **Domain & context** — the problem, the users, key domain terms an agent needs.
- **Architecture** — a short prose summary of the technical shape, and a pointer to
  `ai-agents/knowledge-base/architecture.md` for the detail (the architect's doc — don't duplicate
  it).
- **Conventions & constraints** — the non-obvious rules, invariants, deadlines, and non-goals from
  the interview.
- **Links** — repo, related docs, dashboards, tickets the owner mentioned.

Never put secrets (DSNs, endpoints, keys) in `PROJECT.md` — it goes to git.
Use the existing record version check when updating a document and reuse the request ID for a
retry of the same record operation; a stopped attempt does not authorize retries.

## Step 4b — Fill the Project Overview in AGENTS.md

In the project root's AGENTS.md, replace the scaffold's placeholder under Project Overview with one to three sentences drawn from PROJECT.md. Preserve the pointer to the brief, the architecture section and owner-written guidance. Leave secrets out.

## Step 5 — Seed the wiki (optional)

Offer to have the **fkit-wiki** agent ingest the two new knowledge-base files (`PROJECT.md` and
`architecture.md`) so the wiki has them for future lookups. If the owner agrees, invoke the
fkit-wiki agent and ask it to run its ingest procedure on those files. Do not write the wiki
yourself.

## Step 6 — Declare ready, and say what's next

Close the loop so there is no "what now?":
- Summarize what was captured — the product picture, and that `PROJECT.md` + `architecture.md` are
  written.
- List any **open questions** still outstanding (from the architect or the interview).
- Propose **concrete next steps** and offer to do the first one, e.g.: draft the initial **sprint
  plan** in `ai-agents/sprints/`, write the first few **task briefs** in `ai-agents/tasks/backlog/`,
  or start an **investigation task** for the biggest unknown. Recommend one, with its main tradeoff.

**Make no commits** — everything is working-tree only for the owner to review.
