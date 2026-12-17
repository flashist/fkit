# Review — 0553

Task: `ai-agents/tasks/done/0553-investigate-automatic-ai-board-availability-at-fkit-startup/brief.md`
File(s) under review: `ai-agents/knowledge-base/reports/2026-12-17-eval-ai-board-startup.md` and the task's `worklog.md`
Status: closed-out
Coverage: reasoning-only second opinion — round 2, Codex CLI 0.177.4, exit 0. Primary `gpt-6.2-astra` observed a timer fire only after `spawnSync` returned and the reader reject an empty root with `ROOT_UNRESOLVED`. Independent `gpt-6.2-sol` traced the source and checked both saved runs and file hashes. Its pass executed no reader or launcher behavior.

## Reviewer findings

| # | Round | Sev | Location | Claim |
|---|---|---|---|---|
| R1 | 1 | medium | `2026-12-17-eval-ai-board-startup.md:175` · “If no live waiter remains before publication” | This guarantee applies to a join. On cold start, `registry(first)` seeds A before `server.listen` without a waiter (`bin/fkit-board.mjs:810,1184`). If the launch is cancelled while validation is pending and the board child survives, A can become reachable afterward. Both proposed lifetimes need to account for that child. |
| R2 | 1 | medium | `2026-12-17-eval-ai-board-startup.md:162` · “automatically owned reader” | The table says B stays served after the starting A session exits. It gives the expiry rules but leaves unnamed who is responsible for the reader across that exit and who can stop it after B exits or grace expires. Identify that responsibility as a feasibility assumption or an unresolved prerequisite. Today's launcher waits for its own role child (`codex/fkit.mjs:314`, `spawnSync`). |
| R3 | 1 | low | `2026-12-17-eval-ai-board-startup.md:94` · “actual top-level interactive role start” | The launcher checks authentication only for Codex. Configured Claude passes preflight on a version check, then the launcher starts the CLI and waits for exit (`codex/fkit.mjs:305,314,363`). Whether an interactive Claude role is ready at publication remains unverified. Qualify the cross-runtime eligibility claim. |

Round 1 disposition — three documentation defects. The cancellation trace changes which board may remain reachable. Ownership and Claude readiness require clarification in the assessment only. No prior findings or settled decisions were re-raised.

Evidence limit — both records show 24 tracked children closed and zero remaining listeners. The report explicitly attributes its zero-survivor statement to separate process-group checks. Those checks cannot be independently verified from the two supplied records.

### Round 2 — ✅ Ready to merge

R1–R3 are resolved in the investigation text. No new defect rows.

- **R1 — cancellation.** The cold child can seed A and bind after cancellation. A join can add a project while a board client is still waiting, and losing the reply leaves the registration in place. Both lifetime options account for late publication in the report at line 191 (“Account for the pending child and any late registration”).
- **R2 — ownership.** The report at line 199 (“an owner that outlives the starting A session”) identifies who must keep B served and stop the reader after final exit or grace. It leaves the choice of owner open. The launcher waits synchronously for the role child (`codex/fkit.mjs:314`, “spawnSync”).
- **R3 — readiness.** The report at line 114 (“version command for both runtimes”) distinguishes Claude’s version probe from Codex’s additional checks. It explicitly leaves interactive readiness unverified for both (`codex/fkit.mjs:305`, “login”, and line 363, “cliPreflight”).

Independent concern X1 — a surviving B board child can finish joining an existing A reader after B’s role launch is cancelled. Verified: the waiter belongs to the board client socket (`bin/fkit-board.mjs:816`, “socket.destroyed”), and the reader records B before replying (line 867, “projects.set”, and line 939, “await register”). This falls under the report’s pending-child and late-registration case at line 191 and its live-waiter and no-rollback trace at line 235. No additional defect.

Suppressed as settled — none. Convergence — no further report correction. Private loopback remains unverified. The corrected-snapshot suite and Lead’s owner delivery are separate pending steps. The investigation verdict grants no auto-start approval.

## Coder response

| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|
| R1 | CORRECT | Defect | Separated cold validation and late binding from join cancellation and lost replies for both lifetimes. Medium because A could remain exposed after cancellation (`bin/fkit-board.mjs:809–828,864–868,939–940,1129–1131,1184,1257–1288`, “registry(first)” and “requireWaiter()”). | ✅ done |
| R2 | CORRECT | Defect | Flagged independent ownership and stop authority as unresolved. Medium because stopping with A would cut off B and leaving the reader running could prolong exposure (`codex/fkit.mjs:302–318`, “spawnSync”, `bin/fkit-board.mjs:1179–1185`, “server.on('close'”). | ✅ done |
| R3 | CORRECT | Defect | Distinguished Claude's version probe from Codex's additional login check and flagged interactive readiness as unverified. Low because eligibility was already a projection (`codex/fkit.mjs:302–318,363–369`, “cliPreflight” and “login”). | ✅ done |

## Accepted residuals (shared, do-not-re-litigate)
