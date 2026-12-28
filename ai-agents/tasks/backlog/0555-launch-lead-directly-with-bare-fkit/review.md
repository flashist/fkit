# Review — 0555

Task: ai-agents/tasks/backlog/0555-launch-lead-directly-with-bare-fkit/brief.md
File(s) under review: codex/fkit.mjs, test/codex-runtime.test.js, README.md, codex/README.md, docs/board.md, CHANGELOG.md, install.sh, claude/README.md, claude/agents/fkit-lead.md, claude/skills/fkit-team/SKILL.md, claude/scaffold/CLAUDE.md, claude/structure-manifest.tsv
Status: in-review
Coverage: Codex unavailable — [NOT model-diverse — INCOMPLETE] Codex 0.179.0 exited 0. The read-only pass reported gpt-6.3-astra, shared with the author. Primary Codex used the runtime default, exact model ID unverified. The leaf checked dispatch with in-memory doubles and CLI refusals. Withhold agent closure.

## Reviewer findings

| # | Round | Sev | Location | Claim |
|---|-------|-----|----------|-------|
| R1 | 1 | low | `test/codex-runtime.test.js:1332` “const bare = await open()” | The bare launch test checks Codex only. With Claude selected, no public launcher test verifies exactly one interactive `claude --agent fkit-lead` without input. The Claude case at `test/codex-runtime.test.js:137` uses “--preview” and skips dispatch. Both passes verified correct behavior with doubles. This missing regression test is a defect under `CONTRIBUTING.md:88` “the argv the launcher hands to `claude`”, ADR-057 D2.3. |

## Coder response

| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|
| R1 | CORRECT | Defect | Added an initialized bare launch with saved Claude runtime. Check no picker and exactly one interactive `--agent fkit-lead` call. | ✅ done |

## Accepted residuals (shared, do-not-re-litigate)
