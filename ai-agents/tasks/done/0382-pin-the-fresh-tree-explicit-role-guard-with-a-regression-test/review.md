# Review — 0382

Task: ai-agents/tasks/done/0382-pin-the-fresh-tree-explicit-role-guard-with-a-regression-test/brief.md
File(s) under review: test/codex-runtime.test.js:1268–1305 (“explicit Codex Coder on a fresh project”)
Status: closed-out
Coverage: reasoning-only second opinion (ADR-042 D1). Primary requested (runtime default), enclosing Model, CLI version and exit unavailable here. Static inspection and in-memory reconstruction only. Fresh read-only adversarial requested (runtime default), reported Model gpt-6.3-astra, Codex 0.180.0, exit 0, cancelled false, truncated false. Static inspection and hash checks only. Neither ran behavioral commands under the review scope.
⚠️ [NOT model-diverse — INCOMPLETE] Primary runtime model unknown to the nested dispatcher. Lead can compare the enclosing reviewer Model with the same-run leaf header. The plan reviewers’ models cannot resolve this comparison.
Decision: 🟡 Partial review — model diversity unverified. Round 1, attempt 2. Two usable passes, 0 confirmed defects, 0 blocking. Recommend code review closeout. Diversity alone imposes no hold.

- Sprint 18, ADR-064/v2, root `61532c69-0018-4e8f-ad87-1bd9f5958e53`. Fresh leaf `50cea9f9-5f67-48fa-adbe-77bc0bdad618`, prompt blob `a08ace379629789bb3dace50d0cc2666ad8e9b34`. The prompt contains the exact 2119-byte plan `30a0241db14f5d0de21ac68b9df877133826f640` and current insertion once each. Dispatcher header supplies the leaf identity where its own text said unknown.
- Rechecked `plan-review.md` § Attempt 2, “Both requested runtime default.” Both plan passes ran gpt-6.3-astra and remain partial. On the Lead-relayed Codex chat resumption “Recover 0565 and continue Sprint 18.” at 2026-12-28T18:46:06Z, the 2026-12-28 owner ruling (ADR-065 §6) supersedes only § Attempt 1’s “withhold agent closure” for diversity. Preserve prior evidence, independent gates, Producer-only moves and live-use limits. Verify’s single listener permission is exhausted.
- Current test `8a9753fb0ab92cc99221f35b890a95d1de492a59`, launcher `eb6f18d91c2d2718ed56f78d9efd6234b33b13d2`. No source delta against HEAD in scope. Both reviewers reproduced `84d5e74be78af7120819de93a66b32acd07339b0` using the plan’s historical reconstruction and `b276a195a67231ec09b15096b4d8bcdd55026b83` after removing the case. Primary confirmed 38 lines, 1601 bytes, clean whitespace.
- Primary clean. `test/codex-runtime.test.js:1181–1208` (`interactiveFixture`, `runCli`) supplies empty input and a fresh PATH-first fixture. `bin/fkit:19` dispatches to Codex. After setup, `codex/fkit.mjs:637–653` gates intake on `!options.role`. The wrapper at `test/codex-runtime.test.js:1277–1285` records the shipped Bash call even if no intake file would result. Lines 1287–1303 reject picker output, initialization, intake, extra sessions and incorrect role, chain, mode or fixed instructions. Offline preflight precedes launch (`codex/fkit.mjs:469–485`, `run`).
- Adversarial clean on the same registration. Confirmed questionnaire observation and complete session log. Primary verified both log paths (`test/codex-runtime.test.js:32–36,1187–1193`, `exec` and interactive) and unfiltered `calls(root)` count. No suppressed findings or prior dispositions. Original Claude guard remains uncovered outside the Codex scope.
- Verify evidence only. Reused 0565 `worklog.md` § Verify — attempt 4, “45/0/0”, `node --test test/codex-runtime.test.js`, exit 0 in 120.62 s. Lead relayed fresh `/usr/bin/time -p npm test`, exit 0, 1057 passed, 0 failed, 1 optional board benchmark skipped, 0 cancelled, 138.60 s. 0382 passed once in each, fresh 3548.54 ms. No unexpected launcher behavior or listener errors. Only `MODULE_TYPELESS_PACKAGE_JSON` warnings. Busy Darwin arm64, 14 logical CPUs via Node (sysctl denied), Node 24.13.0, npm 11.6.2, one-minute loads 12.13 / 23.62 / 17.59. Default run exceeded 120 s by **18.60 s**. Idle-Mac and CI compliance unverified (ADR-057 D10). No reruns, tracing, live diagnostics, mutations, prove-red or release checks.

**Same-round model addendum — Sprint 18, task 0382, attempt 2, round 1 (ADR-065, 2026-12-28)**

🟡 Partial review — ⚠️ [NOT model-diverse — INCOMPLETE] Both usable passes ran `gpt-6.3-astra`. The primary model was unknown to the nested dispatcher. Lead’s same-round headers now confirm a shared model.

Lead reported actual Model `gpt-6.3-astra` for enclosing reviewer `6c42793d-b043-4e5a-a629-269b1689ae71` and matching fresh read-only leaf `50cea9f9-5f67-48fa-adbe-77bc0bdad618`. Both requested `(runtime default)`. Both ran Codex 0.180.0, exit 0, cancelled false, truncated false. Warning only. No new review, finding or permission. Decision and limits unchanged.

## Reviewer findings

| # | Round | Sev | Location | Claim |
|---|-------|-----|----------|-------|

## Coder response

| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|

## Accepted residuals (shared, do-not-re-litigate)
