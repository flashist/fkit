# Turn the latest report into an HTML infographic

## ID
0573

## Sprint
Sprint 19

## Priority
4

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

In live Lead chat on 2026-12-29 the owner said they had typed the same request
3–5 times because long terminal reports are hard to read. Their exact wording
was “Generate an infographis HTML with this report”. They asked for
`$fkit-html-info` in the [current sprint](../../../sprints/sprint-19.md).

## What to build

Typing `$fkit-html-info` alone in the current chat turns the latest clear
report into a local HTML infographic. No copying, retyping or rerunning the
report. Ordinary replies stay unchanged.

Proposed defaults

- Follow [fkit-dumb-down](../../../../claude/skills/fkit-dumb-down/SKILL.md)
  across interactive Lead, Producer, Coder, Architect, Reviewer and Wiki
  sessions. Enable actual Codex skill discovery and execution after normal
  setup or refresh. Keep the read-only adversarial reviewer excluded.
- Skip acknowledgements. If several reports are plausible, ask which one by
  title. If none is available, ask for the report. Create nothing until clear.
- Lead with the takeaway and any action needed. Choose visuals that fit the
  evidence, such as a comparison table for alternatives or a timeline for
  events. Preserve facts, units, sources, uncertainty, failed and skipped
  checks, and required wording and placement of warnings. Keep partial review
  flags and their reasons above findings. Never invent numbers for a chart.
- Save one self-contained, offline-readable HTML file in a permitted local
  output location. Use a fresh filename, render supplied text inertly, omit
  secrets and flag redactions. No network requests, publishing or changes to
  project records. Return a short link or path to the saved file. If saving
  fails, explain the blocker without claiming success.

## Verification steps

1. In fresh sessions check the `$` picker and invocation for each listed role
   and exclusion for the adversarial reviewer. Verify normal replies stay unchanged.
2. After two successive reports and a short acknowledgement, run only
   `$fkit-html-info`. Follow the returned link offline at wide and narrow
   widths. Check the latest report's figures, warnings, failed and skipped
   checks against the source. Try a qualitative report without metrics.
3. Try ambiguous and missing reports. Expect clarification and no file.
   Repeat a clear request with markup and a mock secret. Check the first file
   survives, markup stays inert, sensitive text is absent and no requests
   leave the page. Try an unwritable location and check for a clear failure.

## Notes

- **Depends on:** nothing
- **Blocks:** nothing
