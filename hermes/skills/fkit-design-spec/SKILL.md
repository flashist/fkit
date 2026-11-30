---
name: fkit-design-spec
description: >-
  Produce a technical design spec for a feature or change — components, interfaces, data flow,
  trade-offs, and (optionally) interface stubs — grounded in the existing codebase. This is the
  design the coder implements from. Saved to ai-agents/knowledge-base/reports/ — never the wiki.
  Makes no commits and writes no full implementation.
---

# Design Spec

**Project file operations.** Use the Hermes `fkit_record` tool for `design`.
Call `describe` with `fields.operation` for the parameters. Reuse the same `request_id` on retry.
Treat file-edit steps and shell examples below as the expected effects of this operation.
Use the returned paths to verify and report the result. On error, stop and resolve the cause.


> ## ⛔ Owner: the **architect**
> This is the fkit-architect's own procedure. Execute it **only** if you are the architect — running as the
> `fkit-architect` agent or in a `fkit architect` session.
>
> **Any other role: do not execute this.** Ask instead:
> ```
> @fkit-architect Design a spec for <feature>
> ```


Turn a feature or change into a concrete **technical design** the coder can implement from — grounded
in how the system is actually built, not in assumptions.

**Argument:** `$ARGUMENTS` — what to design (a feature name, a change, or a path to a task/brief).

> **Boundaries.** You write the spec to `ai-agents/knowledge-base/reports/` (or reference it from a
> related task under `ai-agents/tasks/`) — **never the wiki** (`ai-agents/wiki-vault/` is fkit-wiki's),
> and **never the knowledge-base root**, which holds only `PROJECT.md` and `architecture.md`. You
> **design**, you don't implement: interface/type stubs to anchor the design are fine; full working
> code is the coder's job.

## Step 1 — Ground the design in the codebase

- Read the relevant existing code and any architecture material under `ai-agents/knowledge-base/`
  (e.g. `architecture.md`). Trace the real call paths the change will touch; read the tests as the
  behavior spec. Cite `path:line`.
- Note the existing patterns, conventions, and prior decisions this design must fit or deliberately
  deviate from.

## Step 2 — Nail down goals and constraints (ask, don't assume)

Ask the owner whatever you need: the goal and success criteria, hard constraints (performance,
compatibility, deadlines, dependencies), what is explicitly out of scope, and who will implement it.
Do not proceed with unresolved assumptions — surface each one.

## Step 3 — Write the design spec

Save to `ai-agents/knowledge-base/reports/YYYY-MM-DD-design-<feature-slug>.md`, dated by when the work
was done. Adapt these sections:
- **Goal & context** — what this enables and why now; the success criteria.
- **Constraints & scope** — hard constraints, and explicit in/out-of-scope boundaries.
- **Proposed design** — the components and their responsibilities; how they fit the existing
  architecture (cite `path:line`); a diagram (ASCII/mermaid) where it clarifies structure.
- **Interfaces & contracts** — the key signatures, types, API shapes, or schema changes. Present these
  as fenced code (or, if it genuinely helps, as **stub files** — see Step 4).
- **Data & state** — new/changed data models, where state lives, migration concerns.
- **Control & data flow** — the main flow(s) end to end, including error/edge paths.
- **Alternatives considered** — brief: what else was weighed and why this was chosen (if the decision
  is significant, recommend recording it via the `fkit-record-decision` skill).
- **Impact & risks** — blast radius, backward-compat, performance, security, technical debt.
- **Testing strategy** — how the implementer should prove it works; key cases and harness caveats.
- **Open questions** — anything unresolved, flagged rather than guessed.

## Step 4 — Optional: scaffold interface stubs (only if it clarifies the design)

If — and only if — concrete stubs would anchor the design better than prose, you may write **interface
/ type / signature stubs** into the source tree: interfaces, type definitions, function signatures with
one-line doc comments ([`code-comments.md`](ai-agents/knowledge-base/conventions/code-comments.md)),
or a skeleton file. Keep them to **contracts, not logic**
(`throw new Error("not implemented")` / `TODO(coder)` bodies). Never write the working implementation —
that's the coder's. List every stub file you created in the report.

## Step 5 — Report

Summarize: the spec file written (path), any stub files scaffolded, the core design decision and its
main tradeoff, and the open questions. **Make no commits.** If the design should live in the wiki, note
that **fkit-wiki** should ingest it — you do not write the wiki.
