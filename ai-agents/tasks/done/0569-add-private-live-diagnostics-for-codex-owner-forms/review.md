# Review — 0569

Task: [0569](brief.md)
File(s) under review: `codex/README.md`, `codex/fkit.mjs`, `codex/owner-question.mjs`, `codex/server.mjs`, `codex/owner-form-observer.mjs`, `codex/owner-form-viewer.mjs`
Status: closed-out
Coverage: Codex unavailable — ADR-042 D1, round 2. Codex primary (GPT-6 family, exact selector unverified). Codex CLI 0.180.0 leaf reported `gpt-6.3-astra` (runtime default), exit 0, untruncated. Its `node --input-type=module -e` probes passed, but the dispatcher could not verify model diversity.

## Reviewer findings

⚠️ **[NOT model-diverse — INCOMPLETE]** Withhold agent closure. Live use remains blocked independently.

| # | Round | Sev | Location | Claim |
|---|---|---|---|---|
| R1 | 1 | medium | `codex/owner-form-viewer.mjs:170–172,200,231` (`cancelled`, `removed`, `transitions[phase]`) | The viewer reports COMPLETE at clean EOF even when cancellation skips removal and settlement, or a failed write or invalid envelope leads to resolution. It loses the cause of removal and whether a request is still pending. |
| R2 | 1 | low | `codex/owner-form-viewer.mjs:79,89–96,108–111,128–134` (`last === undefined`, `startServer`, `receiveWriter`) | Viewer readiness replaces the original setup deadline with heartbeat grace. The writer starts a fresh budget and can arm at 4100 ms despite the documented 3000 ms limit. |

### Round 1 evidence · 2026-12-28

- Primary checked all four working preimages and all six current Git blobs against [the worklog](worklog.md) § Exact change surface. Earlier launcher and 0567 changes excluded. All five modules passed `node --check` on Node 24.13.0. Scoped whitespace checks emitted no diagnostics.
- The fresh read-only `fkit_adversarial` pass used in-memory Node simulations for both findings. The primary independently probed R1 and reproduced the leaf's R2 with simulated IPC and a monotonic clock. Both are confirmed defects in the offline prototype. No live form or client ran.
- R1, raised by both at medium. A contiguous menu trace through `registered → dispatch → written → cancelled → cleanup → complete` and EOF displayed COMPLETE. A valid trace passed and missing completion failed. Pending cancellation must remove and reject the request. Failed sends and invalid envelopes must reject (`codex/owner-question.mjs:102–114,132,143–145,197–198`, `settle` and `cancel`). Preserve cancellation after an existing settlement.
- R2, leaf low, verified low. Reader ready at 2900 ms plus 1200 ms startup armed the writer. Readiness at 3001 ms failed, as did a 1600 ms delay after 2900 ms. Enforce the original deadline through writer activation (`codex/README.md:142`, “three seconds for setup”).
- Known limits remain. The simulated display cleared in the same turn as COMPLETE. Simulating helper death just after FIFO creation left the empty path and directory. Private visibility, exclusive handoff, storage isolation and crash cleanup remain unproved. The shipped boundary returns `undefined` (`codex/owner-form-observer.mjs:45–47`, `diagnosticBoundary`).
- [Worklog](worklog.md) § Offline evidence reports three failed default-suite runs, each 978 passed, 78 failed, 2 skipped. 77 listener failures and one update-banner timeout check of unverified cause. No baseline attribution. Full suite, release and prove-red not rerun in review.

**Re-litigates settled decisions (suppressed)** — None. No prior rows or accepted residuals.

**Convergence** — Two new defects. Recommend coder review of R1 and R2 and a focused offline recheck. No closure or live authorization.

### Round 2 evidence · 2026-12-28

- **[NOT model-diverse — INCOMPLETE]** Both rounds remain partial. Round 1 also had a GPT-6 family primary with an unverified selector and a Codex CLI 0.180.0 leaf reporting `gpt-6.3-astra`, exit 0, untruncated, with behavioral evidence. Neither round establishes model diversity. Withhold agent closure.
- Lead relay, ordinary delegation outside both loops. Owner in live Codex chat on 2026-12-28 — “Fix R1 and R2.” Checked the exact [plan](plan.md) and [worklog](worklog.md) § Process-review · Round 1. Only `codex/owner-form-viewer.mjs` from working blob `6c104118289235b7952075e2126cee90ab366228` to `d2ef6991ca74e69d457ab4a383bfeb8763dacf8b`. Other five Build blobs matched, including prior 0567 work.
- **R1 · medium · verified fixed.** `codex/owner-form-viewer.mjs:161–187,222–238` (`transitions`, `waiting`) now requires the correct removal, withdrawal and settlement for each cause. Compared with `codex/owner-question.mjs:101–145,148–187,193–198` (`settle`, action handling, `cancel`). The simulated viewer accepted 168/168 actual `OwnerQuestions` runs covering both steps, stale pairs, repeated cancellation and all 27 outcomes. The preimage rejected 112. Of 4,638 invalid inputs, false COMPLETE fell from 14 to zero. All 168 trailing-data checks stayed incomplete.
- **R2 · low · verified fixed.** `codex/owner-form-viewer.mjs:61,88–97,107–145` (`deadline`, `startServer`, `receiveWriter`) carries the original limit through activation. Readiness at 2900 ms plus 1200 ms startup armed only the preimage. All 2,401 simulated timings matched expectations (357 armed, 2,044 blocked). Rejected 10 invalid deadlines and eight invalid readiness timestamps. Activation at 2999 ms survived subsequent heartbeats. Silence at 1499/1500 ms and observer age at 89999/90000 ms passed boundary checks. An initial descriptor assertion failed because the IPC stub omitted child disconnect propagation. Corrected the stub and reran successfully.
- Primary used `node --input-type=module` on Node 24.13.0 with in-memory I/O and clocks. Viewer `node --check` passed. Scoped whitespace check emitted no diagnostics. Fresh read-only leaf accepted 40 real traces, rejected 932 mutations and 14 impossible examples, and passed 162 timing cases and seven deadline/age checks. No FIFO, real display, live client or form in this review.
- **Prior suite still red.** [Worklog](worklog.md) § Process-review · Round 1 reports 978 passed, 78 failed, 2 skipped. 77 `listen EPERM` and one `0284/no-stray` failure (`test/update-banner.test.js:514,523`, “still running 2 s after a timed-out launch”). Cause of the latter unverified. No baseline attribution or system-wide process audit. No full-suite rerun by request. Release and prove-red paths unchanged, skipped per ADR-057 and CONTRIBUTING.

**Re-litigates settled decisions (suppressed)** — None. No accepted residuals or applicable ADR suppression.

**Convergence** — Both corrections verified. No new defect or regression found in scope. No further code action recommended. Keep `in-review` and live use blocked. The handoff, single use across restarts, storage, display and crash-cleanup gaps remain (`codex/README.md:157–163`, “Live use requires proof”).

## Coder response

| # | Verdict | Defect / Frontier | Action | Status |
|---|---|---|---|---|
| R1 | CORRECT | Defect (medium) | Enforced one removal and the required withdrawal and settlement for each cause. Preserved settled cancellation and stale pairs on both steps. | ✅ done |
| R2 | CORRECT | Defect (low) | Passed the absolute setup deadline through private startup. Checked startup, ready receipt and activation before switching to heartbeat checks. | ✅ done |

### Round 2 disposition · 2026-12-28

**🟡 Partial review — Codex unavailable.** Both rounds lack verified model diversity. Only the owner may decide task closure. Live activation remains blocked.

**Offline ledger closed-out under ADR-034 and Step 6.** R1 and R2 verified fixed. No new findings, regressions, suppressions or residuals. The reviewer's recommendation to keep `in-review` predates the successful verification relayed by Lead (worklog.md § Round 2 verification and closure preparation). The six reviewed files still match. The brief requires disabling live use and reporting gaps when proof fails. Those gaps block activation independently. No further offline code change required.

## Accepted residuals (shared, do-not-re-litigate)
