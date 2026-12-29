# 0382 worklog

## Attempt 1 — 2026-12-26

Authority: {"policy":"ADR-064/v1","root":"d191ca04-ebc4-4472-a6e0-ed6ec6bc55d7","task":"0382","attempt":1,"folder":"ai-agents/tasks/backlog/0382-pin-the-fresh-tree-explicit-role-guard-with-a-regression-test","brief":"79adf4d27eeac512fef30291ffd33df8b29f4697","plan":"baab2f89c789b0893cf654f0be5d527895c5beb6","review":"plan-review.md#Attempt 1","reviewBlob":"92cac0b099dfb5ee7fd90f145980c68eb7a331b1","outcome":"Reviewed (partial)","presented":"2026-12-26T09:35:01Z","execution":"$fkit-sprint-ship-loop","channel":"Codex chat","utc":"2026-12-26T09:27:45Z","answers":[],"basis":"ADR-064"}
In progress brief: 93ec4a9294581e91e09b14967bc1cbf3364ba4e9

### Build verification — 2026-12-26 UTC

- Checked ADR-064/v1 binding, live authority, review, plan bytes, brief status transition and Sprint 18 row. **Plan review partial — same model, diversity unverified.**
- Added one isolated case in `test/codex-runtime.test.js` after `checkSetup`. Fresh explicit Codex Coder passed in both runs. No menu, questionnaire, intake, extra launch or role mismatch observed. Offline CLI fixture only. No live CLI or separate Claude guard coverage.
- Before 125151 bytes, `b276a195a67231ec09b15096b4d8bcdd55026b83`. After 126752 bytes, `84d5e74be78af7120819de93a66b32acd07339b0`. Removing the 38 inserted lines in memory reproduced the saved baseline byte for byte, including 0555/R1. Scoped diff and whitespace checks clean. No launcher, helper, board timing or other test changes.
- Darwin arm64, 14 logical CPUs, Node 24.13.0, npm 11.6.2. Times from `/usr/bin/time -p`. One-minute load averages below. Idle-Mac compliance unverified.
- 09:37:40 UTC, `node --test test/codex-runtime.test.js`, 115.74 s, 45 tests, 42 passed, 2 failed, 1 skipped (sandbox boot-session identity unavailable), 0 cancelled. Load 5.84 at start, 34.51 shortly after. Wrapper exited 1 after zsh rejected assignment to its read-only `status` variable. Exact runner exit lost. The report and timing completed.
  - Lead board lookup failed with `listen EPERM`.
  - Git ignore lapse recovery at line 652 reported `null !== 7` after 8033 ms. Passed in the default run. Cause unverified.
- 09:40:00 UTC, separate unmodified `npm test`, exit 1, **121.17 s, 1.17 s over the 120 s budget**. Load 32.97 at start, 76.35 sampled during, 33.98 at end. 1058 tests, 978 passed, 78 failed, 2 skipped (optional board benchmark and sandbox boot-session identity), 0 cancelled.
  - 77 local listener failures with `listen EPERM` across board-reader-host (58), board/server (18) and Codex Lead board lookup (1).
  - Separate launcher issue in `test/update-banner.test.js:523`, `0284/no-stray` found a process still running two seconds after a timed-out launch. Cause unverified.
- Stopped for driver judgment on failures and overrun. No attribution to 0555. No timing changes, new test files, mutations, prove-red or release lane.

### Decision log

- Autonomous fixes or obvious-winner calls — none. No expansion or special permissions used.

## Attempt 2 — 2026-12-28

### Prior plan history — attempt 1

Attempt 1 · 2378 UTF-8 bytes · blob baab2f89c789b0893cf654f0be5d527895c5beb6 · delimiter newlines excluded

```text
# 0382 — Fresh explicit Codex Coder

1. After release, recheck the 0382 handoff, sole writer and working bytes. Preserve the pre-task test/codex-runtime.test.js baseline (125151 bytes, b276a195a67231ec09b15096b4d8bcdd55026b83) for a direct before/after diff. Stop on drift or conflict. Insert one isolated async case after checkSetup registration in languageContracts. Leave shared helpers, all existing tests including 0555/R1, board timing, both launchers and other files untouched.
2. Use interactiveFixture(t) in a new root without PROJECT.md, intake or previous calls. In its PATH-first bin, add an executable /bin/sh wrapper named bash. For the .fkit/interview script argument, append one line to a dedicated initially empty fixture log and exit successfully without reading a terminal. Delegate unrelated calls to /bin/bash with arguments intact. Setup rewrites the questionnaire, and Node's simulated TTY alone cannot prove it ran. Keep the wrapper local to this test.
3. Await open('coder', '--runtime', 'codex') once with no input. Exercise normal setup and successful offline Codex preflight. Require exit 0 with diagnostics, scaffold PROJECT.md still marked uninitialized, an executable .fkit/interview, no intake file and zero questionnaire log entries. Reject both numbered menu (1. lead) and selection prompt (Choose a role) across stdout and stderr.
4. Require exactly one entry in the complete calls(root) log, which captures interactive and exec launches separately from probes. Check serverFlags for coder, singleton coder chain and interactive mode, plus the fixed Coder role in the Codex developer instructions. No filtering or last-call shortcut that could hide Producer, Lead or a duplicate.
5. Run node --test test/codex-runtime.test.js then separately time unmodified npm test end to end. Report exits, counts, skips, failures, wall time and observed host/load. Compare against ≤120 s on an idle Mac, marking idle-Mac compliance unverified if conditions are unknown. Flag failures, overruns or unexpected launcher behavior separately and stop for judgment without changing timing or attributing prior 0555 issues. Verify only the new case differs from the saved baseline and check the scoped diff for whitespace. Per CONTRIBUTING.md and ADR-057, no new test files, mutations, prove-red or release lane. No live CLI or separate Claude guard coverage.
```

Authority: {"policy":"ADR-064/v2","root":"61532c69-0018-4e8f-ad87-1bd9f5958e53","task":"0382","attempt":2,"folder":"ai-agents/tasks/backlog/0382-pin-the-fresh-tree-explicit-role-guard-with-a-regression-test","brief":"4bddf44ad99e543393a397c949fe64a276c1d5c2","plan":"30a0241db14f5d0de21ac68b9df877133826f640","review":"plan-review.md#Attempt 2","reviewBlob":"0e101026310f0caab5fb09618c2187c3908e2b5c","outcome":"Reviewed (partial)","presented":"2026-12-28T19:57:25Z","execution":"Recover 0565 and continue Sprint 18.","channel":"Codex chat","utc":"2026-12-28T12:56:23Z","answers":[{"question":"For 0382 attempt 2 only, allow Verify to run timed npm test once outside the sandbox for local loopback listeners only?","answer":"Allow one scoped npm test (Rec)","channel":"fkit_ask_owner","utc":"2026-12-28T19:56:19Z"}],"basis":"ADR-064"}
In progress brief: 3be43766826d24075404216f9313cef990fae483

### Build evidence — attempt 2 · 2026-12-28 UTC

🟡 Partial review

⚠️ [NOT model-diverse — INCOMPLETE] Both plan reviewers ran gpt-6.3-astra. Both passes were usable, reasoning only. Mark’s 2026-12-28 ruling (ADR-065 §6) supersedes only the diversity-based “withhold agent closure” clause in attempt 1 of `plan-review.md`. All other gates and live-use limits remain.

- Rechecked ADR-064/v2, active parent, sole bound Build intent and worker, latest live authority, attempt 1 history, exact 2119-byte plan and pointer, attempt 2 review and recorded status transition. Sprint 18 P2 and brief agree. The addendum and brief require both 0564 and 0565. Both are done (agent-closed — not owner-verified).
- Pre-Verify blobs match the plan. `test/codex-runtime.test.js` is `8a9753fb0ab92cc99221f35b890a95d1de492a59` and `codex/fkit.mjs` is `eb6f18d91c2d2718ed56f78d9efd6234b33b13d2`.
- In memory, replacing lines 68–177 with `c393891` lines 67–172 and reversing only 0565’s registration move reproduced `84d5e74be78af7120819de93a66b32acd07339b0` (126752 bytes). Removing the case at current lines 1268–1305 including its trailing blank reproduced `b276a195a67231ec09b15096b4d8bcdd55026b83` (125151 bytes). Only those 38 lines belong to 0382. Scoped whitespace clean. R1, board timing, helpers and both launchers untouched.
- Static trace through `interactiveFixture`, `runCli`, `bin/fkit coder --runtime codex` and `codex/fkit.mjs` confirms empty input, a fresh root, setup and offline version and login checks. The explicit role bypasses fresh intake. Assertions require exit 0, uninitialized scaffold, executable interview, no intake, zero PATH Bash interview calls and neither menu nor prompt across stdout and stderr. The complete interactive and exec log must contain exactly one interactive Coder with chain `["coder"]` and fixed Codex Coder instructions.
- No defects identified in this trace. No tests, launches or special access in Build. The original Claude guard remains uncovered. Verify owns the runtime evidence check, one scoped timed default run and post-run hashes. Fresh independent two-pass code review remains required.

### Decision log — attempt 2 Build

- Autonomous fixes or obvious-winner calls — none.

### Verify — attempt 2 · 2026-12-28 UTC

Lead relayed Verify’s results. Correctness passed. The busy-Mac default run exceeded 120 s by **18.60 s**. Idle-Mac and CI compliance remain unverified under ADR-057 D10.

| Command | Exit | Pass/fail/skip | Duration |
|---|---:|---:|---:|
| `node --test test/codex-runtime.test.js` reused from 0565, worklog.md § Verify — attempt 4 (“45/0/0”) | 0 | 45/0/0 | 120.62 s |
| Fresh `/usr/bin/time -p npm test` | 0 | 1057/0/1 | 138.60 s |

- 0382 passed exactly once in each run, 3548.54 ms in the fresh run. One interactive Coder, no picker, questionnaire, intake or unexpected launcher behavior. Optional board benchmark skipped. Zero cancellations. Only `MODULE_TYPELESS_PACKAGE_JSON` warnings. No listener errors.
- Darwin arm64, Node 24.13.0. Reused runtime suite start load (1/5/15 minutes) 15.41 / 13.66 / 13.10. Fresh run used npm 11.6.2, 14 logical CPUs confirmed by Node after sandbox denial of `sysctl`. One-minute load before/during/after 12.13 / 23.62 / 17.59.
- Verify confirmed parent, active root, ADR-064/v2 authority, completed Build, plan, whole plan review, brief, board and closed dependencies before and after. Runtime test and launcher retained both pre-Verify blobs recorded above. No repository edits by Verify. Verify’s single outside-sandbox allowance for local loopback listeners is exhausted. No retries, tracing, live diagnostics, mutations, prove-red or release checks. Original Claude guard remains uncovered.

### Process-review — attempt 2, round 1

🟡 Partial review ⚠️ [NOT model-diverse — INCOMPLETE] Both plan reviewers used gpt-6.3-astra. Architect and adversarial passes were usable, reasoning only. Plan outcome remains Reviewed (partial).

🟡 Partial review ⚠️ [NOT model-diverse — INCOMPLETE] Both code reviewers used gpt-6.3-astra (runtime-default selectors), Codex 0.180.0, exit 0, not cancelled or truncated. Primary 6c42793d-b043-4e5a-a629-269b1689ae71 and read-only leaf 50cea9f9-5f67-48fa-adbe-77bc0bdad618. Reasoning-only second opinion. Both inspected and hashed, neither ran behavioral commands. Scoped clean, no suppressions.

- Lead’s enclosing headers and the reviewer’s same-round addendum confirm the shared model. On the Lead-relayed Codex chat resumption “Recover 0565 and continue Sprint 18.” (2026-12-28T18:46:06Z), rechecked both current passes for plan and code. Mark’s 2026-12-28 ruling (ADR-065 §6) supersedes only the “withhold agent closure” diversity clause in `plan-review.md` § Attempt 1. All other gates, live-use restrictions and Producer-only moves remain.
- Verified ADR-064/v2 parent, sole bound intent and worker, latest unfenced authority, history, exact 2119-byte plan, pointer, review, status change, Sprint 18 P2 and closed 0564/0565. Mark's 2026-12-25 ruling, ADR-064 D5 under ADR-037 permits only verified localized in-plan fixes. This plan allows no source changes.
- Reproduced both historical blobs from Build in memory. The isolated 38 lines pass whitespace checks. Traced `test/codex-runtime.test.js:1178–1208,1268–1305` (complete log, empty input, fresh fixture and explicit Coder case) through `bin/fkit:19` (Codex dispatch) and `codex/fkit.mjs:469–485,624–653` (offline preflight, setup, intake guard and launch). Explicit Coder skips the Bash interview and Producer path. Assertions check both streams, scaffold, executable interview, absent intake, zero interview calls and one interactive Coder with singleton chain and fixed instructions.
- Zero novel or prior IDs, accepted residuals, settled ADR matches, suppressions or missing-test claims. No severity or defect/frontier verdicts to assign. No regression or oscillation. No Coder rows or residuals added. Converged on a clean scoped review. Ledger `closed-out` under ADR-034. Task stays In progress. No tests or special access in Process-review.

### Decision log — Process-review, attempt 2, round 1

- Autonomous fixes or obvious-winner calls — none.
