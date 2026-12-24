# 0561 — Stabilize the automatic reader’s stalled-transfer test

Task `0561-stabilize-the-automatic-readers-stalled-transfer-test/brief.md` · Sprint 16 · Build complete

## Decision log

The owner approved plan 2 in the interactive Lead chat via the Codex decision form on 2026-12-24. Lead recorded the decision at 2026-12-24T11:37:44Z and relayed it under ADR-055. The precise owner response time is unavailable.

> Утверждаю план №2 для 0561. Реализовать с проверками и ревью (рекомендую)

Process-review round 1 — autonomous fixes: none. Obvious-winner decisions: none. No accepted residuals or timing waiver. Idle-Mac validation remained open after the initial run.

On 2026-12-24 the owner authorized one additional low-load Mac measurement and closure of 0561 if it took at most 120 s. Lead relayed the interactive Codex form answer verbatim. The exact response time is unavailable. This was the sole exception to the plan’s no-retry rule.

> Разрешаю один дополнительный замер npm test при низкой нагрузке Mac и закрытие 0561, если он уложится в 120 с (рекомендую)

## Plan review

Plan review: on — the default for fkit-sprint-ship-loop runs (owner ruling 2026-10-24, ADR-059), run ai-agents/sprints/sprint-16.md started 2026-12-24T11:31:59Z

See [attempt 1](plan-review.md). Architect approved both drafts on 2026-12-24 at 11:33:43 and 11:35:00 UTC. The reasoning-only adversarial passes ran at 11:33:45–11:34:27 and 11:35:02–11:35:42 UTC. Draft 2 resolved X1 by clarifying the existing 5 s recovery poll. Codex reported gpt-6.2-sol for coder and architect and gpt-6.3-astra for the adversarial reviewer. Lead reconstructed the record from the four consultations at 11:36:48 UTC after the planner summary failed. The approved plan matched the recorded SHA-256 and relayed Git blob.

## Build

Only the stalled-transfer test and its inline hook changed in `test/board-reader-host.test.js`. Pausing a client can leave enough buffer space for the server to finish and release capacity. The fixture now flushes HTTP 200 headers and holds marked writes until disconnect. Resumed sockets expose EOF. The test tracks end, error and close and checks each hold through the capacity checks and before intentional teardown.

Test SHA-256 `f1c65faca18043e075a9eae970b0c5d9732f7840c392a06b735fc37e7be7045d`

## Verification

- Passed `node --check test/board-reader-host.test.js`, separate syntax compilation of the inline hook with `node:vm` and `git diff --check -- test/board-reader-host.test.js`. Diff confined to the named test.
- [x] Lead ran [plan §§4–5](plan.md) on disposable copies of macOS 27.2.1 and Debian Bookworm Linux, both arm64 with Node 24.13.0. Working test and reader hashes matched both logs. All 24 runs accounted for, zero cancellations or retries.
- [x] Each platform passed six independent focused runs (6/0/0 passed/failed/skipped), the reader file (58/0/0) and `npm test` (1053/0/1). The sole skip was the opt-in `FKIT_BOARD_BENCH=1` benchmark.
- [x] All five HTTP 200 holds stayed open through their checks. With three held, lookup rejected and the marked HTML 503 carried exactly `{"error":"No response capacity"}`. With four held, the fifth request returned 503. The test passed with 44 silent or incomplete connections, two projects and healthy HTTP 200.
- [x] Full recovery body, session reuse, successful lookup, shutdown of silent, partial and final held sockets and same-port rebind passed.
- [x] Each platform detected all three independent controls on separate copies (0/3/0, expected failures). Marked 16 → 32 MiB caused missing lookup rejection at `test/board-reader-host.test.js:1204`. Ordinary 32 → 64 MiB returned 200 instead of 503 at line 1211. Suppressing close release for transfers over 6 MiB caused the 5000 ms recovery timeout at line 1218. The untouched reader passed the focused recheck on each (1/0/0).
- [x] ADR-057 §D10 local timing. Initial Node test reporter durations were **120.464336083 s** on macOS (0.464336083 s over budget, idle conditions unverified) and **61.271878902 s** on Linux. The authorized additional Mac run passed the 120 s gate in **117904 ms** (117.904 s wall time).

Lead started the additional `npm test` at 2026-12-24T11:50:43Z on a fresh full copy with Docker off. The test and reader SHA-256 hashes matched the initial runs and working tree. Lead chose a 10-second pre-start average of at least 75% idle CPU for low load. The ten samples immediately before launch averaged 75.3% after excluding the initial cumulative reading. This measures pre-start load only.

The run exited 0 with 1053 passed, 0 failed, 0 cancelled and 1 opt-in benchmark skipped. The stalled-transfer test passed. The Node test reporter measured 117584.127167 ms. The budget uses elapsed time around `npm test` from Node `Date.now()`, as in CI. CI was not run. Process-review checked the preserved `started`, `idle.log`, `timing.txt`, `npm.log` and `summary.txt` without rerunning tests.

Reader file duration was 74.868100875 s on macOS and 52.140779816 s on Linux. Within the full suites, the stalled-transfer test took 1.56990375 s on macOS and 0.871034709 s on Linux. Release, prove-red and docs-only scripts were outside scope.

## Review

Verify worker confirmed the behavior and flagged the timing gap. [Round 1](review.md) measured both reviewers. The primary probe hit loopback EPERM and checked the fixture in memory. The independent probe confirmed pending drains, both refusals, release and recovery. Zero finding IDs, zero suppressed findings. Process-review checked the preserved logs, controls and source without rerunning tests. Ledger `closed-out` after the authorized timing check passed.
