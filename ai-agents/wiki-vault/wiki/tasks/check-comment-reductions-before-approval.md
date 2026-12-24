# Check comment reductions before approval

**Source**: `ai-agents/tasks/done/0560-check-comment-reductions-before-approval/brief.md`
**Status**: done
**Sprint/Tag**: Sprint 16 · task `0560`

## Goal

Resolve proposed cuts, rewrites and retentions during read-only planning before approval or a Git pause.

## Key Changes

Build 19 stopped before application. A rewrite lost a scope exception quoted by `0217` and `0532`. A control missed a restored duplicate and failed to justify a valid constraint beside a stale claim. Span counts alone could not establish clause-level coverage.

The brief requires direct and delegated planning to check exact edits against actual consumers, including wrapped quotes and anchors. Resolve independent findings and repeat-pass checks before presenting the plan. Bind decisions to scope, bytes, inputs, rules, references, evidence and Git state. Recheck before presentation, before a pause and inside the exclusive window. Apply only the approved decisions. Preserve behavior checks, recovery and final review. Changed inputs or decisions require replanning and fresh approval.

## Outcome

Done (agent-closed — not owner-verified). The brief specifies disposable direct and fresh delegated Build scenarios, failed controls and drift checks. It reports the earlier stop without final demonstration results.

## Related
- [[tasks/sprint-16-reducing-code-comments]]
- [[tasks/simplify-the-comment-reduction-workflow]]
- [[tasks/run-comment-reduction-across-fkit]]
