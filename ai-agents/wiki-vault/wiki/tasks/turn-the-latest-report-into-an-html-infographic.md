# Turn the latest report into an HTML infographic

**Source**: `ai-agents/tasks/done/0573-turn-the-latest-report-into-an-html-infographic/brief.md`
**Status**: done
**Sprint/Tag**: Sprint 19 · P4 · task `0573`

## Goal

Let the owner type `$fkit-html-info` in the current chat to read the latest clear report offline without copying it or rerunning work. Ordinary replies stay unchanged.

## Key Changes

On explicit invocation, interactive Lead, Producer, Coder, Architect, Reviewer and Wiki sessions may export one fresh private HTML file under `.fkit/`. The adversarial reviewer is excluded. The session skips acknowledgements, asks by title if ambiguous and requests the report if absent. Write nothing until clear.

Lead with the takeaway and action. Preserve units, sources, uncertainty, failed and skipped checks and required wording. Keep partial review warnings and reasons above findings. Choose visuals supported by the data. Redact sensitive content and flag omissions. Render text inertly. Return the saved path or report the failure. No publishing, network requests or project record edits.

`ai-agents/knowledge-base/architecture.md` §4.2 places selection and redaction with the session. The Bash helper accepts text records and checks Git exclusion in worktrees. Role checks control loading. Worker exclusion relies on instructions.

## Outcome

Done (agent-closed — not owner-verified). The brief lists checks for fresh role discovery, invocation, offline layouts, report fidelity, ambiguity, repeat exports, redaction and failed saves. It gives no final verification results.

## Related

- [[systems/role-locked-sessions]]
- [[systems/fkit]]
- [[tasks/sprint-19-clear-instructions-for-the-owner]]
