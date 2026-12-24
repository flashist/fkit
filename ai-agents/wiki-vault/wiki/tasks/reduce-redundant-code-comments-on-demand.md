# Reduce redundant code comments on demand

**Source**: `ai-agents/tasks/done/0550-reduce-redundant-code-comments-on-demand/brief.md`
**Status**: done
**Sprint/Tag**: Sprint 16 · task `0550`

## Goal

Let a coder remove redundant comments on request, directly or through a Lead handoff.

## Key Changes

The brief calls for a single installed procedure. Read project rules first. Judge the value of each comment regardless of authorship. Remove narration, repeated names and change history. Preserve required documentation, legal text, directives, important reasons and uncertain cases. Exclude prose, generated and third-party material by default.

## Outcome

Done (agent-closed — not owner-verified). Architecture §4.2 lists `reduce-comments` under coder. The brief specifies disposable direct and delegated checks, independent counts, repeat stability and a changed local requirement. It gives no results for those checks. The FKit-wide pass is separate.

## Related
- [[tasks/sprint-16-reducing-code-comments]]
- [[tasks/run-comment-reduction-across-fkit]]
- [[tasks/prevent-false-stops-in-comment-reduction-verification]]
- [[systems/knowledge-base-structure]]
- [[systems/fkit]]
