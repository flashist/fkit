# Simplify the comment reduction workflow

## ID
0559

## Sprint
Sprint 16

## Priority
5

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

The owner agreed in live Lead chat on 2026-12-19 («Согласен, делай», as relayed by Lead) to
radically simplify the reusable workflow before returning to 0552. Build 14 stopped on Ruby
setup, Build 15 on an incorrect installed-permissions assumption despite 22 successful runtime
commands, and Build 16 on a helper that required equal historical line counts despite legitimate
whole-line deletions. See [0552's plan](../../done/0552-run-comment-reduction-across-fkit/plan.md) and
the retained private attempt reports. The last two stops were demonstrated checker defects;
the underlying required evidence still needed completion.

[0558](../../done/0558-prevent-false-stops-in-comment-reduction-verification/brief.md) improved
helper preparation but retained the unconditional stop during actual validation. Use its current
canonical skill and change-log updates as inputs. Make a short, practical cleanup procedure
whose ordinary path is proportionate to the approved code scope and its actual risks.

## What to build

- Simplify `claude/skills/fkit-reduce-comments/SKILL.md` as one shared procedure for direct
  coder and Lead-delegated use. Retain explicit path scope, read-only planning, full owner
  approval, verbatim delegated approval and carry, and the role boundaries. Use the current
  working files and relevant rules/check inputs as the baseline. Protect staged, unstaged and
  untracked user work, unrelated files and required metadata. Keep exclusive access for live
  application and recovery, drift detection, safe application and interruption reconciliation.
- Remove only clearly redundant comments. Preserve meaningful explanations, required docs,
  legal notices, tool directives, anchors, literals and other protected text in accordance with
  `code-comments.md` and local rules. Use suitable language-aware comparisons to establish
  unchanged executable content and behavior, including significant whitespace and line-sensitive
  constructs. Keep uncertain cases. Report before/after counts on the same scope, evidence and gaps.
- Prefer existing applicable project tests and run them safely on equivalent disposable baseline
  and candidate inputs. Require supplemental checks only for concrete remaining evidence needs.
  Remove routine whole-history Git validation, historical count assumptions, elaborate environment
  audits and other redundant checks. Scope input and isolation checks to what affects safety and
  correctness; retain necessary checks for real risks. No changes to normal project tests or their
  required coverage.
- Permit correction of a demonstrably defective temporary checker during an authorized run within
  the unchanged approved scope, safety constraints, baseline and evidence requirements. Retain
  the original failure and diagnosis, establish the correction against legitimate and invalid cases,
  and rerun affected checks on the actual candidate and baseline as applicable before counting
  success. No bypass, silent waiver, or diagnostic-as-pass. Genuine required-check failures, drift,
  unsafe effects or inconclusive evidence still stop application. A changed approved plan or an
  interrupted run still requires fresh approval for further writes. No repeated owner approval
  solely for a proven temporary helper defect when the approved plan and safe window still hold.
- Keep independent review, honest partial-coverage reporting and closure gates. Update the change
  log as required. No new infrastructure, general ship-loop redesign or live project comment cleanup.

## Verification steps

1. Compare the old and new procedure and show a materially simpler ordinary plan and execution
   path in a small disposable project, with the applicable existing tests passing for baseline
   and candidate. Show that redundant comments are removed while executable code, protected
   content, existing dirty changes (including an untracked target) and unrelated work survive.
   Demonstrate the same scope and approval contract for direct and delegated use.
2. Reproduce the relevant false-stop classes in small disposable cases: legitimate installation
   permissions under umask and whole-comment-line deletions. Examine the Ruby setup stop and
   reproduce the relevant setup behavior where feasible. Show that a demonstrated checker defect can be
   corrected and the affected checks rerun successfully under the unchanged approved plan,
   preserving the original failure evidence. Explain any case that cannot be reproduced.
3. Exercise disposable cases of changed executable content or protected text, a genuine
   test failure, drift and unsafe or inconclusive verification. Confirm that each prevents
   affected application and that lost exclusivity or interruption still follows recovery rules.
   Demonstrate that a corrected checker detects real violations. Retain normal independent
   review and report any unavailable or partial evidence. Use temporary demonstrations under
   ADR-057, with existing applicable project checks intact.

## Notes

- **Depends on:** 0558
- **Blocks:** nothing
- **On merit this belongs directly below 0551**, because the workflow simplification should ship
  before the paused 0552 resumes; 0558 is already closed. Priority 5 is append rank. This is
  sequencing advice rather than a new dependency or rank for 0552.
- Leave 0552 paused and preserve all its records, existing dependencies, previous cuts and
  evidence. Obtain separate approval for its eventual resumption. Preserve the older overlapping
  tasks and unrelated work. No live cleanup or permanent test additions in this task.
