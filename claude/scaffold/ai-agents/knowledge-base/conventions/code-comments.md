# Code comments — say WHY, never WHAT

> **Default to no comments on new or edited code**, even in heavily commented files. Express intent
> through clear structure and precise names for classes, functions, methods, variables, constants and
> every other identifier.

## Why

The owner's code-comments report (task 0506, ruling 2026-10-10) identified three costs.

- **Stale comments — the biggest risk.** Code changes; comments often do not. An agent treats a comment
  as true, so an outdated one gives it confident, wrong information. A wrong comment is worse than none.
- **Token cost.** Every file read pulls its comments into context. A file that is mostly comments fills
  the context window faster and brings compaction sooner.
- **Noise.** When everything is commented, the one warning that matters gets buried.

## The rule

1. **Comment only WHY, never WHAT.** Explain an important constraint, hazard or workaround only
   when the code cannot convey it. Omit narration and comments that repeat a name.
2. **Keep an optional reason to 1–2 lines.** A longer reason goes in the knowledge base — an ADR, a
   convention, or the task's worklog — with a one-line pointer in the code. Point **by name or ID,
   never by line number** ([`durable-citation-anchors.md`](durable-citation-anchors.md)).
3. **No history comments** — "changed X to Y", "fixed bug where…", "review finding R2",
   "previously…". Git and the worklog hold the history.
4. **Public visibility alone never calls for docs.** Add optional public docs only for a non-obvious
   contract the signature cannot convey. For example, a caller may need to know that retrying a
   failed request can charge the customer twice.
5. **In the same edit, fix or remove any comment your change makes stale.**

## Scope

- **Covers code:** source, scripts, tests and config.
- **Does not cover prose documents.** Markdown docs and agent or skill prompt files are instructions,
  not code; their text is not held to this rule.
- **New and edited code, not a wholesale rewrite.** A comment in code you edit follows the rule.
  Existing comments elsewhere are left alone; cleaning them up is separate, comments-only work that
  changes no behavior.

## Precedence

- **Explicit project rules always win.** Provide required API documentation in full, regardless of
  length. Preserve legal notices, technical directives and required anchors.
- **Match local naming, structure and idioms.** Never copy comment density or rename unrelated code.

## Where this is enforced

In prose only: one line in the shared rules block (`CLAUDE.md` / `AGENTS.md`) and the coder's prompt
both point here. A reviewer may raise a violation as a finding. **Nothing checks it automatically** —
an instruction is a request, not a guarantee. If over-commenting continues, look first for a rule
somewhere that still pushes the other way, before strengthening this one.
