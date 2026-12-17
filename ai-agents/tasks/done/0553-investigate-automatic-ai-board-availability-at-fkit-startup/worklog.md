# Worklog — 0553

**2026-12-17 · Investigation incomplete · Owner — fkit-architect**

## Decision log

- 2026-12-17 08:54:01 UTC (recorded) · Lead interactive form (`AskUserQuestion`),
  relayed by `fkit-sprint-ship-loop` — “Одобрить план №4 и провести только исследование (рекомендую)”.
  Approval covers investigation only. Matched `plan-review.md:97–98` and verified
  `plan.md` Git blob `835b796930c06c6714d41bc4a05614b1db029ac1`.
- Lead confirmed manual launch, automatic availability during active sessions and
  shared automatic availability with bounded idle expiry. Priorities were hands-free
  startup without opening tabs, bounded service lifetime, consent, project isolation
  and usable FKit if the board fails.
- Autonomous fixes or scope decisions by this Build worker — none.
- 2026-12-17 · Part 2 recorded Lead's supplied installed evidence. Docker startup
  required privileged host configuration. The attempt stopped with no Docker
  processes left from it. The macOS sandbox allowed local IPv4 TCP on shared
  loopback with ownership checks. Plan step 2's private network remains unverified.
  Only the installer used dash as `sh`. No change to the architect's recommendation.
- 2026-12-17 · Process review under the sprint loop's relayed investigation approval.
  Verified the plan blob. The approval itself relies on Lead's live relay.
  - R1 — Corrected both cancellation projections. The first project is seeded
    before binding without a waiter. A surviving child can publish it late. Verified
    against the reader, a local correction to plan step 4's admission trace.
  - R2 — Identified the unresolved responsibility for keeping B available after
    A exits and stopping the reader after final exit or grace. The launcher waits
    for its own role. This clarifies plan step 4's ownership assumption without
    choosing a mechanism.
  - R3 — Qualified readiness for both runtimes. Verified Claude preflight checks
    only the version command and Codex also checks login. A local correction to
    plan step 1's launch assessment, with no eligibility decision.
  - Updated the stale suite status from Verify's matching log and distinguished
    tracked children from separate process-group evidence. Both are factual
    evidence updates under plan step 5. No additional design or scope decisions.
- 2026-12-17 · Process review round 2 — autonomous fixes and obvious-winner
  decisions — none. Closed only the clean review and recorded Verify's corrected
  result and Lead's delivery under plan steps 5–6. No change to scope or task status.

## Part 1 — source assessment and comparison

Recorded the assigned architect's analysis in
`ai-agents/knowledge-base/reports/2026-12-17-eval-ai-board-startup.md`.
Checked launcher, reader, documentation and 0549 references against the working tree.
The reader digest matches 0549's later verification record. Its earlier installed
observations remain historical. Both automatic options are projections.

The architect conditionally recommends separate scoping for consenting active
sessions. Reliable ownership, cleanup and linked-data isolation remain unresolved.
No implementation, installation, service, browser, live session or test run in this
part. Release and prove-red checks are outside the approved check set for these
Markdown paths.

## Part 2 — installed evidence and brief coverage

Checked both supplied `results.json` records (23646 / 25616 ms) against the report.
Both completed all 15 measured phases without failures or skips. Reader and bundled
page hashes match the working tree. Run 2 retained the actual identities. A reported
a healthy board while serving unregistered B's linked task. A valid B link also
returned healthy data when A was expected. A page could load with four unavailable
data calls. Each run closed 24/24 children and passed 33 manifest comparisons.

Brief steps 1–2 checked against the installed cases and three-option lifecycle
table. Session outcomes, automatic ownership and expiry remain projections.
Checked Markdown and citation ranges. No further probes or feature tests.

## Verification and round 1 review

Verify reported an isolated full-history copy of the pre-correction snapshot
at `427b1c95` including current edits. The sandbox loopback preflight returned
`EPERM`. The bounded suite ran once with escalated permission. On Node 24.13.0,
`npm test` exited 0 in 110.813 s wall time (110665.869333 ms runner).
Of 1,015 tests in 42 suites, 1,014 passed, none failed or were cancelled, zero
todo. Only the opt-in board benchmark was skipped. The log contains 30
`MODULE_TYPELESS_PACKAGE_JSON` warnings. Its SHA-256 matched Verify's record.
Release and prove-red checks do not apply to these Markdown edits.

At round 1 the primary reviewer measured empty-root handling.
The second opinion was reasoning-only. R1–R3 were new report defects, with no
prior responses, settled residuals, applicable ADR suppression or regression
conflict. All three corrections are recorded in the coder response. Neither saved
run exercised automatic startup, cancellation during validation or live roles.
They confirm tracked child and listener cleanup only. Full verification after
corrections and brief step 3 were pending at the end of round 1.

After corrections, `npm run test:docs` passed 51/51. Checked Markdown tables
and all 18 lifecycle rows across the three options. All 91 report, two worklog
and ten coder response citation ranges resolve. The initial check looked up a
reviewer quote in the revised report. All three quotes match the reviewed
revision. The reviewer text and coverage are unchanged. Rechecked both saved
records and reader and page hashes without restarting services.

## Verification after corrections and round 2 review

Verify reported PASS for the corrected report before these record updates.
The isolated, non-shallow copy matched HEAD `427b1c952f7ee4fe2c123f1b44d3b7836dcd4211`,
all 350 commits, ancestry and reachable objects. Git connectivity passed.
All 1,934 project inputs matched before and after testing, including all 55
changed paths (six removals), the report and five task artifacts. No missing,
extra or differing inputs. The corrected report and worklog matched Verify's
SHA-256 values before this update.

- `npm test` on Node 24.13.0 exited 0 in 110.122 s wall time
  (110002.011375 ms runner). 42 suites, 1,015 tests, 1,014 passed, 0 failed,
  0 cancelled, 1 skipped, 0 todo. Only the opt-in corpus-sized board snapshot
  benchmark was skipped (`FKIT_BOARD_BENCH=1`). 30 `MODULE_TYPELESS_PACKAGE_JSON` warnings.
- Fresh temporary HOME and TMPDIR, offline npm, updates disabled, 240 s bound.
  Approved loopback escalation followed the earlier sandbox `EPERM`. No environment
  or transient failures and no rerun. Release and prove-red checks do not apply
  under `CONTRIBUTING.md` § “What to run for a change”. Verify reported log SHA-256
  `23c783169916caa39adf9c7f896e55e0233f1c3b8393d762da0f98ae9c670783`.

Round 2 confirmed R1–R3 resolved. Primary `gpt-6.2-astra` measured timer delay
during `spawnSync` and empty-root rejection. Independent `gpt-6.2-sol` checked
source, both saved runs and hashes (reasoning-only, Codex CLI 0.177.4, exit 0).
X1 is covered by the cancellation trace. A surviving board client can still
register B after role cancellation. No novel findings, suppressed items,
regressions, oscillation or new residuals. All three coder responses remain
`✅ done`. Only the review is `closed-out`.

The investigation remains incomplete. Both installed runs used shared macOS
loopback. Private network isolation remains unverified. Each recorded 24/24
tracked children closed and zero remaining listeners. The saved records cannot
independently confirm separate process-group checks. Automatic lifetimes,
cancellation during validation and live role readiness remain unmeasured.

## Lead delivery and decision

2026-12-17 09:26:29 UTC · Lead confirmed direct delivery in the live session
via the interactive owner form (`AskUserQuestion`). Lead presented the findings,
tradeoffs and conditional recommendation and requested explicit go/no-go on
separate scoping for active sessions, keeping manual launch or deferring.

2026-12-17 09:32:58 UTC (recorded) · Owner reply in the live Lead session

> Да, подготовить отдельное задание для активных сессий, без реализации (рекомендую) - и добавь её в текущий спринт про AI Board Improvement

The owner approved a separate Sprint 15 brief for active sessions only.
Implementation requires a separate decision. Keep 0554 unstarted until the
approved automatic startup works and has been verified.
