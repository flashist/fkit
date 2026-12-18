---
name: fkit-reduce-comments
description: >-
  Only on explicit request, plan and safely remove redundant code comments from named project
  files or directories. Preserve behavior, required comments and existing edits. Report counts and checks.
---

# Reduce redundant code comments

> ## ⛔ Owner: the **coder**
> Run only as `fkit-coder`. Other roles must delegate planning to a typed coder.
> Lead conducts the approval and handoff. Only the coder edits source.

**Argument:** `$ARGUMENTS` — one or more literal project-relative files or directories.
Example in `fkit coder` — `$fkit-reduce-comments src`. Require an explicit request for `.` to
cover the project. Never infer root from an empty argument, alias or glob. Ask for missing
or ambiguous scope before proceeding. No automatic sweep during ordinary edits.

Start a fresh request at step 1. A Build worker starts at step 2 with the carried plan.
For interrupted work use only the read-only recovery and reporting instructions in steps 4–5.

## 1. Plan read-only

Follow `fkit-plan-task` with the brief or inline request, including its applicable review,
presentation and recording gates. Include the following in the plan **before** plan review.
Write nothing during planning. A plan-only worker returns the complete plan and stops.
Return questions as `NEEDS-DECISION` to the driver when spawned.

1. Read root instructions, project docs, conventions, tooling and applicable ancestor and
   nested rules, including local documentation requirements. Resolve the physical project
   root. Walk without following links, including parent components. Skip absolute paths,
   traversal, links (including hard links), escapes, special files and uncertain ownership.
   Deduplicate overlapping paths. List exact first-party code files and exclusions. Exclude
   prose, prompts, managed, generated, vendored and dependency files. Inspect excluded files
   read-only where needed for rules, references or checks.
2. Freeze a reproducible baseline. Record the scope enumeration recipe and membership,
   exact paths, kinds, relevant metadata, and SHA-256 of raw **working bytes** per target.
   Include applicable rules, inbound references and check inputs, even ignored or out-of-scope
   fixtures, configs, dependencies and scripts. Include missing inputs and discovery rules so
   additions are detected. For large input trees give a deterministic digest recipe over sorted,
   unambiguously framed path, type, mode and content hashes. Never publish secrets.
3. Record repository identity, HEAD (including unborn), index entries and dirty state including
   untracked targets. For example, use read-only Git with optional locks disabled, hash
   `git ls-files --stage -z` and `git status --porcelain=v1 -z --untracked-files=all` outputs,
   and capture index flags and separate staged/unstaged ranges for each target. Account for
   expected workflow records separately and precisely. Never mask changes to relevant inputs.
   Where Git is absent record that fact and freeze the working inventory directly.
4. Specify intended removals, protected cases, exact non-repairing check commands, tool versions,
   inputs, isolation, comparison and recovery steps. Name a unique private off-tree location
   for before/after evidence, scratch naming and how a successor can identify every writer
   and helper. Agree a **single-writer window** in the plan through final checks, application
   and recovery for all targets, scope membership, rules, check inputs and index. For example,
   use a dedicated checkout with other writers paused, including editors, watchers and Git jobs.
   All competing saves must wait. A last-second read, atomic rename or lock ignored by others
   cannot enforce this. Describe the cooperation required.
5. Check remaining context and transport limits for the complete plan, report and any verbatim
   handoff with room for instructions, approval marker, quote and applicable pointer. Codex
   consult prompts are limited to 1,000,000 UTF-16 code units and usable context may be smaller.
   For Lead task-folder carry check the pointer path and SHA-1 compatibility before asking
   (`git rev-parse --show-object-format` and `git hash-object --stdin` on the proposed plan).
   Stop on incompatible carry. If the handoff won't fit, request narrower scope **before
   approval** and replan. Never truncate.

## 2. Require approval

- Direct session — present the entire plan and obtain explicit live approval covering the
  scope and window before edits. A request to plan, a question or silence grants no approval.
- From `fkit lead` — require a fresh Build worker told to run this skill on the same scope.
  Enforce the coder's ADR-055 marker — caller `fkit-lead`, full approved plan verbatim
  (including files, commands and fingerprints), actual approval quoted with date and channel,
  and Build role. Require the applicable task-folder paste and matching blob pointer too.
  Trust the relay as declared. It cannot authenticate the owner. Preserve the existing
  sprint-loop marker rules when that driver calls. No abbreviated scope substitute here.
- Missing or defective authorization, changed scope or missing baseline — no writes. Name the
  failed field. Never silently adopt a new baseline. Changes need a fresh plan and approval.

## 3. Prepare and validate off-tree

1. Re-enumerate and compare **all** frozen inputs after approval. On drift stop. If inputs
   cannot safely be captured and checked, report the gap and leave affected work unapplied.
   Create private disposable copies from current bytes, including dirty and untracked work.
   Keep pristine before images and final candidate images separate from check runs. Preserve
   both through verified handoff with a path and digest inventory available after worker loss.
2. Prepare a minimal comment-only candidate. Search the project for citations, named anchors, tooling
   consumers and line references before removal. Remove clear narration, name repetition and
   obsolete history regardless of author. Keep required public docs, licences, notices,
   shebangs, directives, cited anchors, essential warnings and non-obvious reasons. Skip hunks
   overlapping existing edits. For new untracked files use the frozen contents as the baseline.
   Keep doubtful cases with reasons. Leave clean files byte-identical.
3. Compare every hunk to its frozen original. Use available local parsers or tokenizers plus
   language-aware reading. Verify unchanged code, protected text, literals (including regexes,
   templates and heredocs), token boundaries, significant whitespace, encoding, line endings
   and line-sensitive behavior such as automatic semicolon insertion or line macros. Avoid
   regex-only deletion. Skip unsafe hunks. Revalidate the exact final candidate.
4. Confirm exclusivity before final validation and maintain it continuously through recovery.
   Without it report the candidate unapplied. Screen commands, hooks and transitive scripts
   for fixes, writes, shared state and external effects. Run identical applicable non-repairing
   checks on equivalent **separate disposable copies** of baseline and candidate, including
   relevant dirty inputs. Isolate each run's home, temp, caches, outputs and repository state
   from live files and other runs. Avoid shared links and live Git metadata. Skip unsafe
   commands with reasons. Never count a repair, auto-fix or run on repaired bytes as evidence.
   Compare exits, outputs and side effects. Check copies against their intended inputs.
   Any failure (including baseline), drift, unexpected difference or insufficient safety
   evidence stops application, even if a repair would pass.

## 4. Apply only validated differences

- Keep the window. Before any live write record writer and helper identities, scratch paths
  and image hashes privately at the planned location. Record exits as they occur. Prefer
  synchronous writes without detached helpers. If you lose exclusivity, stop immediately.
- Before **each** live write (including scratch creation and replacement) and at completion,
  repeat the entire frozen comparison, allowing only verified own changes so far. Track bytes, metadata,
  dirty state and any own scratch paths. Skip changes that cannot preserve required metadata.
  Use a private exclusive same-directory temporary file and whole-file atomic replacement.
  Verify each installed file against its candidate. Never stage, reset, reformat or touch clean
  files. Verify the final scoped diff against frozen working bytes, including untracked files,
  and confirm the index and unrelated edits survived.
- On ordinary partial failure stop forward writes. Under uninterrupted exclusivity, reverse
  only your replacements whose exact postimages still match, using the same checks and atomic
  method. Recheck before each recovery write and at completion. If safety is uncertain or
  another writer intervened, preserve their work, stop and report any remaining changes.
- **Worker lost or forced stop** — assume partial application. Keep other writers paused.
  Confirm all write-capable processes including helpers exited before reconciliation or
  releasing the window. Use evidence accessible in real recovery, e.g. recorded process
  identities with start times and observed exits for a fully known writer set. CLI exit,
  cancellation or a test harness's private PID is insufficient. Uncertain termination means
  **blocked**. Once stopped, Lead sends a fresh coder a read-only comparison without a write
  marker, or the direct coder resumes read-only. Check both saved images against the approved
  baseline and recorded candidate digests. Classify each live path as applied, untouched,
  divergent or unknown. Missing or suspect evidence means unknown. Inventory leftover scratch
  files. Never replay, restore or clean up automatically. Require fresh approval for further
  writes. Dispose of private copies safely only after resolution and verified handoff.

## 5. Report and hand off

Give one complete report, including on no-op or stopped runs. Mark unavailable evidence
explicitly. Include rules, requested and actual scope, exclusions, uncertainties and reasons,
safe examples, and this comparison over the **same files** including unchanged ones.

| File | Before | Live after | Removed (net) | Evidence |
|---|---:|---:|---:|---|
| Each path | count | count | difference | line inventories or exact recount command |
| Total | sum | sum | difference | method and coverage |

Count each physical line containing actual comment text or a comment delimiter once. Include
inline, protected and multiline comments. Exclude literal data and blank lines without comment
text or delimiters. Use language-aware counts. Never turn unknowns into zeros.

Separate candidate results from live observations. Give exact commands, outcomes, failures,
skips, gaps, drift, recovery and remaining changes. Pass the cleanup-only comparison from
frozen working bytes to live files to the independent reviewer alongside normal working-tree
scope. Git diff alone mixes in existing work and can omit untracked files. Keep normal review,
relay, fix approval and handoff gates. Retain private evidence through verified handoff, then
dispose of it safely once resolved.
