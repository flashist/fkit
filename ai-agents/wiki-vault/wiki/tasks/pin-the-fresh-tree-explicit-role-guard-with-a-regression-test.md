# Check that explicit `fkit coder` opens only Coder on a fresh Codex project

**Source**: `ai-agents/tasks/done/0382-pin-the-fresh-tree-explicit-role-guard-with-a-regression-test/brief.md`
**Status**: done
**Sprint/Tag**: Sprint 18 · 0382 · P2 · fkit-coder

## Goal

Prove that an explicit `fkit coder` opens only Coder on a fresh Codex project, even when first-run intake is available.

## Key Changes

The interactive fixture in `test/codex-runtime.test.js` starts without a project brief or intake answers. It checks for an executable questionnaire, counts invocations directly and checks the complete session log. A missing intake file alone could mean that the shell lacked a terminal.

The launch must exit 0 without a picker, make zero questionnaire calls and record exactly one interactive session locked to Coder. The project stays uninitialized.

## Outcome

Done (agent-closed — not owner-verified). The 2026-12-25 retargeting covers Codex only. The original Claude guard from `0379` still lacks regression coverage. Changing that guard reopens the finding.

## Related

- [[tasks/sprint-18-launcher-improvements]]
- [[tasks/launch-lead-directly-with-bare-fkit]]
- [[tasks/investigate-lead-board-response-order]]
- [[tasks/stabilize-the-lead-board-lookup-timing-fixture]]
- [[systems/testing-and-verification]]
- [[systems/role-locked-sessions]]
- [[tasks/start-the-lead-session-not-the-producer-after-a-fresh-projects-cold-start]]
