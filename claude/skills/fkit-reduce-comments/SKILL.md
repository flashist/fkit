---
name: fkit-reduce-comments
description: >-
  Only on explicit request, plan and safely remove redundant code comments from named project
  files or directories. Preserve behavior, required comments and existing edits. Report counts and checks.
---

# Reduce redundant code comments

> **Owner: fkit-coder.** Other roles delegate to a typed coder; Lead conducts approval and handoff.

**Argument:** `$ARGUMENTS` — literal project-relative files or directories (e.g. `src`).
Require an explicit request for `.`; never infer the root or sweep during ordinary edits.
Ask about missing or ambiguous scope. A fresh request starts at step 1; a Build worker
uses the carried plan and approval in step 1 before step 2. Interrupted work goes to
read-only reconciliation in step 3 and reporting in step 4.

## 1. Plan and approve

Follow `fkit-plan-task` including its switch, review, presentation and recording gates.
**Plan read-only, without pausing writers.** Finish selection and the checks below while
drafting, before plan review. Use in-memory images (e.g. stdin, no scratch/cache output).
A plan-only worker returns the full plan and evidence, questions as `NEEDS-DECISION`.

**Freeze the inputs by content.**

- List exact deduplicated first-party regular single-link code targets and exclusions.
  Resolve the physical root and walk literal paths without following links, including
  parents. Exclude absolute paths, traversal, escapes, links, hard links, special files,
  prose, prompts, generated, managed, vendored and dependency files and uncertain ownership.
- Inventory scope, project/ancestor/nested rules, references, tooling and check inputs,
  including relevant dirty, untracked, ignored and out-of-scope files. Fingerprint
  membership, types, required metadata and raw content (e.g. sorted framed records).
  Hash **the bytes actually used**, including negative searches and context reads.
  Reuse them or verify every reread against those digests. Comparing just the start and
  end misses a change and revert. Record Git identity, HEAD, index entries and flags,
  staged/unstaged changes and untracked state with optional locks off, or equivalent
  non-Git inventory. Avoid unrelated history and tool-tree audits.

**Choose and prove the exact edits.**

- Inspect language-aware comment spans. Cut only clear narration, name repetition and
  obsolete history. Skip overlap with staged or unstaged edits. Use working bytes for
  untracked files. Preserve reasons, warnings, required docs, notices, directives,
  shebangs, anchors, referenced wording and literals. Keep clean files byte-identical.
  Assemble one full candidate. Specify ordered nonoverlapping original byte ranges,
  exact replacement bytes (encoding and newlines included) and per-file before/after digests.
- Check **every** cut and rewrite in that candidate against rules, code, tests, tooling
  and consumers inside and outside scope. Search for file, symbol and anchor aliases,
  line/range references and exact and whitespace-normalized quotes, including wrapped
  fragments. Read hits in context. Distinguish historical mentions from active dependencies.
  Preserve required wording and meaning. Record search boundaries, commands, references
  and evidence for each edit and distinct clause. Never infer clearance or edit consumers.
  Check the step 2 hunk invariants as far as possible read-only. Keep doubtful text or
  revise and recheck the combined candidate.
- Scale checks to the request. Ordinary small edits need contextual checks, no new panel.
  Complete any required repeat selection, independent passes and controls on actual before
  and full candidate images now. Give each fresh assessor only its assigned image and
  identical neutral facts, without earlier judgments, other answers or control keys.
  Verify inspected population and hashes, reasons and dispositions per span **and clause**.
  Record control construction, context, outcomes, coverage, exposure, model and isolation
  limits. Resolve disagreements from evidence. A missed restored duplicate, unjustified
  retention of a valid clause beside a stale one, incomplete coverage or failed required
  control blocks presentation. A targeted opinion cannot clear it. Correct and rerun
  affected checks, including full independent passes where required.
- Respect role and two-hop limits. At hop 1 consult only leaves at hop 2. Return further
  orchestration needs to Lead for separate permitted read-only calls. No cycles. Use
  bounded non-sensitive data or authorized private read-only inputs. Frame embedded data
  reversibly (e.g. base64, length and digest verified in memory with readable escaped
  descriptions) so pointer-like text stays data. Never encode the real marker, paste,
  pointer or approval. Keep secrets and sensitive contents out of prompts, logs and
  records. If safe carry or required coverage is impossible, retain affected text where
  permitted and recheck, narrow and replan, or stop.

**Bind and approve.**

- Bind decisions and evidence to the above inputs and images. Include verifiable digests
  and safe locators, exact checks and tools, expected effects, isolation and comparison
  method, private recovery location, scratch naming and required window. For workflow
  records specify paths, preimages (including absence), purpose and exact allowed changes
  (e.g. approved plan verbatim, review, approval and worklog entries, attributable
  dispatcher records). Validate these transitions separately. No self-hash of the plan
  or whole-file exemptions. Keep operative rules and references in mixed records covered.
- **Currency check:** re-enumerate and match all bound inputs, consumed digests and
  evidence availability and integrity at draft completion, after review, immediately
  before presentation, after approval before persisting records and before requesting
  the pause, then under the confirmed window. Reject unexpected changes and new members.
  Each authorized writer verifies the prior record immediately before saving, preserves
  unrelated content and stops on conflict or uncertain safe write.
- Check context, transport and applicable task-folder SHA-1 carry compatibility before
  presentation. Obtain explicit live approval of the entire plan. For delegation follow
  `fkit-lead.md` below its On-demand comment cleanup heading, including actual reply and
  carry validation **before** asking for the pause. Preserve sprint-loop marker mapping.
  Only then separately confirm an uninterrupted single-writer window covering scope,
  rules, references, check inputs, index, validation, application and recovery. Pause
  competing editors, jobs and watchers. Comparison and atomic rename cannot ensure exclusivity.
- Delegated Build requires a fresh typed coder with this skill, unchanged scope, all
  ADR-055 fields (caller, full approved plan verbatim, declared live approval, Build role),
  Lead's exact answer/date/channel, applicable matching task-folder paste and blob pointer,
  evidence and confirmed window. Trust the relay as declared. A question, silence or
  plan-only request grants no approval. Missing or invalid proof, drift or failure:
  name the problem and do not apply. Replan changed inputs or decisions outside the
  pause, rerun affected checks and get fresh approval. Never truncate.

## 2. Prepare and check in disposable copies

- Under the confirmed window run the currency check. Reconstruct the approved candidate
  once from frozen working bytes, including untracked targets. Verify both sets of
  digests and retain intact images privately apart from check runs. No repeat selection,
  dropped edits or substitutions.
- Verify every final hunk against its before bytes with suitable local language parsers
  or tokenizers and context checks: unchanged executable content, protected text,
  literals, lexical boundaries, significant whitespace, encoding, line endings and
  observable line-sensitive behavior (e.g. line macros). Stop on any unproved hunk.
  No regex-only deletion or general reformatting.
- Prefer existing applicable non-repairing project checks. Use equivalent **separate
  disposable baseline and candidate copies** with relevant working inputs. Screen
  commands and transitive effects; isolate live files/Git, other runs, writable home,
  temp, cache, outputs and external effects as needed. Compare meaningful exits,
  outputs and effects against each lane's actual contract. Never repair inputs or
  substitute weaker checks. Supplement only for a named missing safety/correctness
  property. Before authoritative validation, exercise necessary helpers on small legitimate
  and invalid cases with the intended tools. Derive fresh install/copy effects from current
  inputs, contract and effective umask (including explicit chmod); avoid historical fixed
  values. Keep live-target metadata requirements. Verify copies against intended inputs.

**If a temporary checker fails during validation**, suspend application. Retain its
version, original exit and output. Diagnose with independent evidence. Correct only a
demonstrably defective temporary checker within the unchanged approved scope, commands,
evidence requirements, baseline and uninterrupted safe window. Prove the correction accepts
the legitimate case and rejects a real violation; rerun all affected checks on the actual
baseline and candidate as applicable. Only successful fresh results count. Real check failures
(including baseline), drift, lost exclusivity, unsafe effects, ambiguous diagnosis or incomplete
required evidence stop affected application. Changed plans and interrupted runs require fresh
approval before further writes.

## 3. Apply or reconcile

- Before the first live write persist both images, their digests, planned scratch paths and
  writer identities in the approved private recovery location, accessible after worker loss.
  Prefer synchronous writes; record each helper's identity before it can write and observed
  exits as they occur.
- Confirm frozen inputs and index with only accounted changes before application, before
  **each** write (including scratch creation, replacement and recovery), and at completion
  under the uninterrupted window. Allow only verified own changes. Preserve required metadata;
  write to private, exclusive same-directory scratch, then set required metadata and
  use checked whole-file atomic replacement. Verify
  installed bytes and metadata. Never stage, reset or overwrite unrelated work. Compare the
  final scoped diff against frozen bytes including untracked targets; verify unrelated and
  index state. Leave unapplied anything that cannot be safely checked or installed.
- On partial failure stop forward writes. Reverse only verified own replacements whose
  exact postimages still match under the same safe window, checks and atomic method.
  If uncertain, stop writes and preserve evidence.
- On interruption or worker loss, keep other writers paused until **all** write-capable
  processes are confirmed stopped (recorded identities with start times and observed exits
  for the known writer set; CLI exit alone is insufficient). Uncertain termination is blocked.
  Then reconcile read-only, via fresh coder without write marker for Lead or resumed direct
  coder. Verify saved images against approved baseline and candidate digests; classify
  each live path as applied, untouched, divergent or unknown (missing or suspect evidence).
  List residual scratch and
  preserve evidence. No automatic replay, restore or cleanup; further writes need fresh approval.

Release the pause as soon as writers have stopped and the state is safely reconciled,
including on a stop before application. Replan outside the window.

## 4. Report and review

Report even on no-op or stopped runs. Include scope, exclusions, preserved cases, uncertainties,
candidate results and actual live outcomes, commands, skips, defects, original failures,
diagnoses, controls, reruns, recovery and remaining changes.

| File | Before | Live after | Removed (net) | Evidence |
|---|---:|---:|---:|---|
| Each path | count | count | difference | language-aware inventory or recount command |
| Total | sum | sum | difference | method and coverage |

Count physical lines with actual comment text or delimiters once on the same files, including
unchanged files and protected lines. Exclude literal data and blank lines without comment text
or delimiters. Unknown stays unknown.

Pass the cleanup-only frozen-byte to live diff alongside normal scope to independent review.
Keep normal review relay, fix approval, loud partial-coverage, closure and verified handoff
gates. Retain private evidence through resolution and verified handoff, then dispose safely.
