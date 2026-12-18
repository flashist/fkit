## Attempt 1 — 2026-12-18

===PLAN-REVIEW RECORD BEGIN===
Switch line: Plan review: on — the default for fkit-sprint-ship-loop runs (owner ruling 2026-10-24, ADR-059), run ai-agents/sprints/sprint-16.md started 2026-12-17T19:23:24Z
Times (UTC): 2026-12-18
Plan drafted: 12:22:53Z
Round 1 parallel asks: 12:23:05Z
Producer accepted 12:23:06.051Z, returned 12:23:55Z
Architect accepted 12:23:36.347Z, returned 12:24:23Z
Codex round 1 start 12:24:27Z, end 12:26:09Z
Revised plan drafted: 12:26:18Z
Round 2 parallel asks: 12:26:18Z
Architect accepted 12:26:19.051Z, returned 12:26:56Z
Producer accepted 12:26:49.346Z, returned 12:27:35Z
Codex round 2 start 12:27:39Z, end 12:28:25Z
Record returned: 12:28:32Z
Classification: Product change — changes the guidance and code users get from installed Coders and architect stubs.
Round 1: producer — APPROVE — installed behavior, project overrides, legacy refresh, live probes and cleanup independence covered.
Round 1: architect — APPROVE — scope and refresh strategy correct, ADR-057 respected, 11 B growth margin.
Changes, round 1: Step 5 seeds cleanup-free versions on both sides of upgrades (X1) and requires evidence of reading the retained convention (X2).
Round 2: architect — APPROVE — X1 and X2 resolved, no new architectural conflicts.
Round 2: producer — APPROVE — X1 and X2 resolved, no new scope gaps.
Changes, round 2: none — final text stands.
Disagreement: none. No owner ruling or approval claimed.
Models: all six consultation runtime headers report codex 0.179.0, gpt-6.3-astra. Coder exact runtime ID unavailable. Reviewer models shared.
Codex round 1:
[NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.
[NOT model-diverse — INCOMPLETE] Measured model ID unknown. Diversity unverified.

- **X1 · Step 5 · `codex/materialize.mjs:102–134` · medium · edge** — Upgrading a standard installation to the cleanup-free variant leaves `.agents/skills/fkit-reduce-comments/SKILL.md` behind. Codex refresh only writes registered skills. Seed the upgrade fixture with a cleanup-free pre-change kit too.
- **X2 · Step 5 · `codex/materialize.mjs:197–204` · low · missing-test (suggestion)** — The retained convention is linked, never injected. A successful refreshed probe can miss its conflicting wording entirely. Verify the session actually reads the legacy convention.

[codex] `node --input-type=module` measured 33→32 planned skill files, cleanup omitted, and confirmed both coder instruction variants link the convention without embedding it. `emit_block` measured 3,941 B. Read-only plan review, no installation or live model probes.

Coder check: X1 — confirmed — installSkills writes registered resources without pruning obsolete entries. Revised Step 5.
Coder check: X2 — confirmed — instructions composes rules and agent text without embedding the convention. Revised Step 5 requires a traced read.
Codex round 2:
[NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.
[codex] · Measured model ID unknown
⚠️ PARTIAL — model diversity unverified.

No significant issues found in 0551 round 2. Step 5 addresses X1 and X2.

Coverage [codex] · `node --input-type=module -e` confirmed filtered registry excludes cleanup and convention is linked only. Traced installer and refresh paths. No live sessions executed.

Coder check: final draft — both corrections present, no further change warranted.
Problems: Both adversarial passes returned usable results with the runtime’s partial-review flag. Model diversity unverified. No denied or failed spawn, truncation, malformed approval or hop-limit failure.
===PLAN-REVIEW RECORD END===

## Supplemental independent pass on the same draft 2

Lead measured Coder gpt-6.3-astra (01a28919-9ba3-7cd3-8a94-3a03b169474c) and separate FKit adversarial-reviewer gpt-6.2-sol (01a2891f-6eb2-7f53-bc35-039c4440260b), Codex CLI 0.179.0. The original same-model warning above stands for the two built-in passes. The supplemental pass is model-diverse. No code review or approval is implied. Isolated copy of 1,958 tracked working files, no Git history. Submitted 2026-12-18T12:27:37Z, collected 2026-12-18T12:29:29Z, exit 0. Read-only.

No significant issues found in the revised 0551 plan. Both earlier gaps are addressed. The retained-convention checks and cleanup-free fixtures match the refresh behavior in `claude/fkit-claude-init.sh:95` and `codex/materialize.mjs:102–155`.

**Coverage [codex]:** Rules-budget tests 3/3 passed. Both root blocks measure 3941 B. Live parity checks 4/4 passed, while five synthetic cases were blocked by read-only sandbox permissions. Direct `launchArgs()` checks confirmed canonical rules in both launch modes. Installation and live model probes remain unexecuted.

Lead check: no new findings. X1 and X2 already resolved in step 5. No plan changes. Baseline rerun on the isolated snapshot with temporary file creation available: node --test test/rules-block-budget.test.js test/dual-home-parity.test.js — 12 passed, 0 failed, 0 skipped, including all 5 blocked synthetic tests. No installed behavior claimed.

Presented: 2026-12-18T12:30:27Z
Owner decision: approved in the live Lead session via the interactive plan gate on 2026-12-18, recorded 2026-12-18T12:44:10Z. Selected option “Утвердить план №2 и реализовать 0551 с проверками и ревью (рекомендую)”.
