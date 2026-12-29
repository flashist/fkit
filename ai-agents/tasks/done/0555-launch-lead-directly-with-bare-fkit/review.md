# Review — 0555

Task: ai-agents/tasks/done/0555-launch-lead-directly-with-bare-fkit/brief.md
File(s) under review: codex/fkit.mjs, test/codex-runtime.test.js, README.md, codex/README.md, docs/board.md, CHANGELOG.md, install.sh, claude/README.md, claude/agents/fkit-lead.md, claude/skills/fkit-team/SKILL.md, claude/scaffold/CLAUDE.md, claude/structure-manifest.tsv
Status: closed-out
Coverage: reasoning-only second opinion — ADR-042 D1, attempt 2 round 2. Both passes inspected current code and tests. Neither ran behavioral commands.

**Decision: 🟡 Partial review — primary runtime model unverified. No open 0555 defect.**

⚠️ [NOT model-diverse — INCOMPLETE] The leaf reported gpt-6.3-astra. Its dispatcher knows only the primary request. Compare with the enclosing Review result for this run. Both passes usable, no fallback. Diversity alone requires no retry, approval or closure hold.

- Sprint 18 · ADR-064/v2 · root `61532c69-0018-4e8f-ad87-1bd9f5958e53` · 0555 attempt 2 round 2 · plan `a5a210caca984b0f044f05d508c8a4b1b1727e56`. Retained 0555 hunks from `c393891` through `ac56f51` match current files. Excludes 0382, 0565, diagnostics and policy edits.
- Primary `0338bd87-485c-49bf-b961-4230b3a074e0` · requested (runtime default) · actual unknown here · reasoning only. No defect in direct Lead dispatch, argument validation, intake, board eligibility, role isolation, help, docs, scaffold or regression tests including R1.
- Fresh read-only [codex] leaf `d66ea18a-077d-481e-aa86-e24f9aded98f` · Codex 0.180.0 · requested (runtime default) · actual gpt-6.3-astra per returned header · exit 0, cancelled false, truncated false · reasoning only. “No significant issues found in retained 0555 changes” and “R1 resolved”.
- Separate plan history stays partial. All nine static reviewers across three rounds reported gpt-6.3-astra per `plan-review.md` § Attempt 2, “Common pass evidence”.
- Owner resumed “Recover 0565 and continue Sprint 18.” via Codex chat 2026-12-28T18:46:06Z. On current evidence, the 2026-12-28 ruling (ADR-065 §6) supersedes only “Withhold agent closure” in the original review header (formerly line 6) and `worklog.md` § Decision log · Process-review · attempt 1 · round 1. Preserve earlier board failures, timing limits, exhausted Verify permissions, live-use restrictions and all independent gates including Producer-only closure.

**Historical round 1 header, preserved verbatim**

> Coverage: Codex unavailable — [NOT model-diverse — INCOMPLETE] Codex 0.179.0 exited 0. The read-only pass reported gpt-6.3-astra, shared with the author. Primary Codex used the runtime default, exact model ID unverified. The leaf checked dispatch with in-memory doubles and CLI refusals. Withhold agent closure.

**Same-round model addendum · 0555 · attempt 2 · round 2 · 2026-12-28 · ADR-065**

**🟡 Partial review — confirmed shared model. No open 0555 defect.**

⚠️ [NOT model-diverse — INCOMPLETE] Lead supplied the enclosing result for primary `0338bd87-485c-49bf-b961-4230b3a074e0`. Its actual Model was `gpt-6.3-astra`, matching the fresh read-only leaf `d66ea18a-077d-481e-aa86-e24f9aded98f` (`gpt-6.3-astra`). This resolves the earlier uncertainty about the primary model. Both requested `(runtime default)`. Both ran Codex 0.180.0, exited 0, cancelled false, truncated false. Both usable, reasoning only, no fallback. Warning only. All other limits and dispositions stand.

## Reviewer findings

| # | Round | Sev | Location | Claim |
|---|-------|-----|----------|-------|
| R1 | 1 | low | `test/codex-runtime.test.js:1332` “const bare = await open()” | The bare launch test checks Codex only. With Claude selected, no public launcher test verifies exactly one interactive `claude --agent fkit-lead` without input. The Claude case at `test/codex-runtime.test.js:137` uses “--preview” and skips dispatch. Both passes verified correct behavior with doubles. This missing regression test is a defect under `CONTRIBUTING.md:88` “the argv the launcher hands to `claude`”, ADR-057 D2.3. |

### Round 2 · Attempt 2 · 2026-12-28

No novel findings or settled items suppressed. Both passes confirm R1 resolved. The public fixture sends no menu answer (`test/codex-runtime.test.js:1194–1202`, “stdin.end(input)”). The saved-Claude case checks exactly one interactive Lead call, no picker, no print mode and “native-owner” (`test/codex-runtime.test.js:1351–1369`). The implicit role stays unset for intake until dispatch through the common path (`codex/fkit.mjs:589,637–653`, “options.role ?? 'lead'”, “return run”). Recommend closeout through normal processing.

Verify alone reported launcher 63/0/0, intake 6/0/0 and `npm test` 1057/0/1 (pass/fail/skip), all exit 0. Board lookup, R1 and 0382 passed. The opt-in benchmark skipped. Wall time 133.25 s exceeds 120 s by 13.25 s on a loaded Mac. Idle-Mac and CI timing, exact ping timing, distinct-root redirection and live behavior remain unverified. The known `--root --preview --root .` ambiguity still permits Lead. Headless empty root still resolves to cwd. No grammar change in scope.

## Coder response

| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|
| R1 | CORRECT | Defect | Added an initialized bare launch with saved Claude runtime. Check no picker and exactly one interactive `--agent fkit-lead` call. | ✅ done |

## Accepted residuals (shared, do-not-re-litigate)
