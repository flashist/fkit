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
