# Worklog — 0554

## Decision log

- 2026-12-17 16:29:03 UTC · Live Lead session, `AskUserQuestion`, relayed by
  `fkit-sprint-ship-loop` to the Build worker — «Утвердить план №8 и реализовать 0554 с проверками и ревью (рекомендую)».
  Limited to 0554. The declaration and local `plan-review.md` agree. The worker
  cannot authenticate the live relay. Verified `plan.md` with `git hash-object`
  against `6c881afb546a63e83a194843248d105d1c45d1d2`.
- The brief records Lead's 0553 and 0556 pickup checks, accepted limits and
  separate start request. Retained the existing working tree, including staged
  and untracked 0556 changes. No changes to the pickup record, plan, approval,
  task status, dependency or board.
- §§2–4. Kept the greeting and observer's journal parsing intact. Shared the
  supported pair check through the existing materialization module so a missing
  observer cannot break startup. The automatic client sends distinct run hashes
  only after matching admission. A lookup uses its own connection, matches one
  live claim, then challenges that same claim again after verification.
- §§5–6. Sent the original path, pins and settings digest as trailing metadata.
  The clean supervisor watches the MCP pipe and the original deadline while the
  disposable child checks eligibility, the public page, board, health and pins.
  Only the verified scoped link can reach the tool result. No durable link store,
  alternate port search, browser, listener, admission or renewal from lookup.
- Round 8 X1. A page queued under identity pressure owns a socket-bound job
  outside the shared page promise. A later page can use a newly free identity
  slot immediately. The fixture holds the earlier read and fallback while the
  independent page succeeds.
- Round 8 X2. During marked retirement, queued jobs keep separate timers and
  disconnect handlers. Check for expired or disconnected work again on close and
  dispatch. The fixture shortens one ordinary job timer, holds worker close past
  that expiry and observes a 503 before HTTP timeout. Only the two surviving
  operations reach the replacement, in order and once each.
- §7. Used disposable fixture copies and process-boundary instrumentation in
  the two approved test files. Grouped the MCP case with independent board
  settings checks during the existing slow poll to protect the full-suite budget.
  No production test switches, new test files or dependencies.

### 0554 review round 1

- Process-review worker under the same 2026-12-17 16:29:03 UTC live Lead
  `AskUserQuestion` relay above, plan 8 hash rechecked. Relied on the sprint
  driver's declaration. No separate approval or independent access to that
  conversation. Three novel rows, no earlier responses or accepted residuals.
  Checked ADRs 014, 019, 032, 034, 045, 052, 055, 057 and 058. No settled
  match, re-raise trigger, frontier choice, regression conflict or oscillation.
  Act on all three. No suppressions or new residuals.
- R1 · CORRECT · medium. Once the last waiting caller left, a stalled
  replacement had no timer and could indefinitely consume one of 32 public
  slots. In `bin/fkit-board.mjs:1090` under `remove`, stop that unready worker
  only when no jobs remain and marked retirement is over. Still charged
  through close. Local §5 lifecycle fix with §7 held-readiness coverage.
- R2 · CORRECT · low. If ready beat the expired timer, the lookup still
  failed but could leave a worker idle. In `bin/fkit-board.mjs:1010` and
  `:1057` under `dispatch`, prune affected jobs before accepting readiness,
  then respect retirement. Local §5 ordering fix. The §7 fixture advances
  wall time only during delivery of the ready frame.
- R3 · CORRECT · low. The existing test could pass with preemption disabled.
  In `test/board-reader-host.test.js:1614` under “marked HTML yields”, require
  the stalled child's kill transition inside ordinary request 15 while the
  lookup budget is live. Retained staged admission and job 16 assertions.
  Local §7 correction to a false positive.
- Independent Verify · CORRECT · test race. Client rejection can precede
  completion of the server's finish record. Wait for its full length before
  exact comparison and track held reads and lookup assertions through teardown.
  Original promises still propagate failures to assertions. Local §7 fixture
  correction. All four changes mechanical and within the approved plan.

### 0554 review round 2

- Process-review under the 2026-12-17 16:29:03 UTC live Lead
  `AskUserQuestion` relay quoted above. Rechecked plan 8's hash. The
  sprint driver's declaration supplies standing approval for 0554 only.
  No independent access to the owner's answer. R4–R7 alone lacked responses.
  Accepted residuals empty. Checked ADRs 019, 032, 034, 045, 055, 057 and
  058. No settled match, re-raise condition, frontier choice, regression
  against R1–R3 or oscillation. Act on all four local defects. No
  suppressions or new residuals. Leave status in-review for independent review.
- R4 · CORRECT · low. MCP already suppresses late results, but before
  timer delivery a worker could still consume response capacity or finish
  and keep its slot. At `bin/fkit-board.mjs:1014` under `Project.start`,
  check the marked deadline before processing frames and reuse `remove`.
  Local §5 fix preserves stale revocation, close accounting, worker fencing
  and ordinary successors. Added §7 process tests for page and length replies.
- R5 · CORRECT · low. A failed assertion could hide its cause behind
  rejections from held requests. In `test/board-reader-host.test.js:1748`
  under “a queued fallback”, passed all 16 board and 16 page requests to
  the existing tracker. Local §7 teardown fix preserves the original awaits.
- R6 · CORRECT · low. An empty PID file turned into a process group probe.
  At `test/codex-runtime.test.js:2147` under `boardLinkTransport`, publish
  both IDs by same-directory rename and require two positive integers.
  Local §7 synchronization fix for the cleanup assertion.
- R7 · CORRECT · low. A valid response could precede suspension. At
  `test/codex-runtime.test.js:2121` under `boardLinkTransport`, gate the
  disposable helper on the harness's stop signal, check it passed that
  barrier and resume MCP in finally. Local §7 ordering fix keeps the same
  deadline and empty-result assertion.
- Independent Verify · CORRECT · low. The marked request could update
  the counter after its reset. At `test/board-reader-host.test.js:1490`
  under `queueHook`, count only ordinary arrivals. Local §7 correction
  preserves R3's synchronous kill check on arrival 15.
- §8 follow-up · Lead reported one miss in five eligible turns with the
  companion present. Adopted the inspected §2 instruction change only at
  `codex/materialize.mjs:226` under `session.boardLink`. Explicitly include
  ordinary chat and native deferred discovery for the same one-shot call.
  This was the narrow in-plan choice because it leaves eligibility, greeting,
  omission, activation and transport unchanged. No scratch instrumentation.
  The scratch file was present at inspection and absent at the later
  comparison. The final file matches its recorded SHA-256
  `6ed20cff75bcc13d9d90f186a64da35cc0aa85d4c0ed869848d62f4b65e5def4`.

### 0554 review round 3

- Process-review under the same 2026-12-17 16:29:03 UTC live Lead
  `AskUserQuestion` relay quoted above. Verified plan 8's hash. Standing
  approval for 0554 relies on the driver declaration, which this worker
  cannot authenticate. Only R8 and R9 lacked responses. Accepted residuals
  empty. Checked ADRs 019, 032, 034, 045, 049, 052, 055, 057 and 058.
  No settled match, re-raise trigger, frontier choice, regression against
  R1–R7 or oscillation. Act on both new defects. No suppressions or new
  residuals. Leave status in-review for the next independent pass.
- R8 · CORRECT · low. The MCP deadline suppresses late delivery, but the
  earlier lookup deadline could pass before the job deadline, leaving
  dispatch and output capacity in use. At `bin/fkit-board.mjs:1112`
  under `Project.call`, require the live lookup and socket alongside the
  job deadline at pruning and reply handling. Reuse existing retirement,
  preserving stale revocation and ordinary successors. Under `live` at
  `bin/fkit-board.mjs:2097`, check marked output after awaits, before
  HTML reservation and across stream writes. Local §§5–6 fix leaves
  ordinary clocks and limits intact. Added §7 ready and length cases
  that cross only the lookup wall deadline inside the frame callback.
- R9 · CORRECT · low. Setup could lose connections to intentional header
  shedding before reaching its slot assertions. Local §7 test fix at
  `test/board-reader-host.test.js:1461` under “stalled lookup handshakes”.
  Await 44 controls in batches of at most eight before the four lookups.
  Keeps the production header policy and all capacity assertions intact.

### 0554 review round 4

- Process-review under the 2026-12-17 16:29:03 UTC live Lead
  `AskUserQuestion` approval quoted above for 0554 only. Rechecked plan 8
  hash. Relied on the sprint driver's declaration, unverifiable here.
  R10 and R11 alone lacked responses. Accepted residuals empty. Checked
  ADRs 019, 032, 045, 055, 057 and 058. No settled match or re-raise
  condition, suppression, frontier choice, regression against R1–R9 or
  oscillation. Act on both new defects. No new residuals. Status stays
  in-review for Lead's independent pass.
- R10 · CORRECT · low. A blocking pin check could delay abort delivery
  long enough for an extra read-only frame. The MCP send guard still
  rejects late results. Local §§5–6 correction in `codex/server.mjs:84`
  under `readLink` and `bin/fkit-board.mjs:1742` before `recheck`.
  Reuse the original wall and elapsed limits across import and pin
  checks, upgrade, tag, sequential GETs, final challenge, reply and
  child output. Kept the supervisor, staged admission and MCP cutoff.
  Exercised both clocks independently in the existing §7 transport test.
- R11 · CORRECT · low test defect. Admission establishes local tag write
  only. Assertions on another socket could race either tag. Local §7
  synchronization in `test/board-reader-host.test.js:965` under `tagHook`.
  Count complete tag frames after the fixture reader's data handler.
  Wait for initial, duplicate and recovered tags and use the same signal
  in the linked fixtures. No production wait, retry or protocol change.
- §7 X1/X2. Retained the independent page case and timer-first test.
  Added the complementary close-first case in the same file under
  “retirement close before timer delivery”. This localized test makes
  the already approved no-expired-dispatch check repeatable without
  changing worker behavior or waiting 35 s.

### 0554 review round 5

- Process-review under the sprint driver's declared live Lead approval
  of plan 8, 0554 only, via `AskUserQuestion` on 2026-12-17 at 16:29:03 UTC
  (original answer in the decision log above). Verified the plan hash again.
  The live answer cannot be authenticated from this worker. Only R12 and
  R13 lacked responses. Accepted residuals empty. Checked ADRs 014, 019,
  032, 034, 045, 055, 057 and 058. Neither finding matches a settled
  decision or re-raise condition. No suppression, frontier move, regression
  against R1–R11 or oscillation. Act on both. No new residual. Status
  remains in-review for Lead.
- R12 · CORRECT · low test defect. Local cancellation destroys the client
  socket, but the separate recheck can reach the listener before `drop`
  at `bin/fkit-board.mjs:1250`. Both orders are legal. Local §7 fix in
  `test/board-reader-host.test.js:1051` under “automatic cold and warm”.
  Attach the fixture close observer after the first control's tag. Bound
  the synchronous verification wait and assert reader removal separately
  from lookup rejection. A premature rejection cannot satisfy both.
- R13 · CORRECT · low test defect. The tag write immediately precedes
  local admission resolution at `bin/fkit-board.mjs:1858`. An unmatched
  lookup can fail before any marked GET, or lose a valid MCP success.
  Local §7 fix in `test/board-reader-host.test.js:1174` and `:1352`
  under “automatic reader sheds” and “quiet leases”, plus
  `test/codex-runtime.test.js:2117` under `boardLinkTransport`. Observe
  complete tags after the reader handler before lookup or suspension.
  The suspended launcher had the same race, so it received the same
  localized fix. Initial, duplicate, recovered and `linked` admissions
  already wait. Require the marked HTML 503 with `No response capacity`
  under three held transfers and success after release. Both fixes
  change fixture ordering or assertions only. No runtime waits or edits.

## Reference check

`[[systems/role-locked-sessions]]` describes fixed caller checks in
`codex/server.mjs`. `[[systems/testing-and-verification]]` and `CONTRIBUTING.md`
scope verification to shipped behavior. The wiki covers the installed read-only
reader but lacks 0556 and 0554. Used the current reader, observer, pickup record
and approved plan for those details. Consider `/fkit-wiki-ingest` on the board
guide after verification.

Note: 3 commit(s) touched `ai-agents/` since the wiki was last synced (`0b0d7992f3b9c3423ed6d23e0510c3dfb4c3359b`) — this answer may not reflect the latest changes. Consider running /fkit-wiki-sync.

## Change surface

- `codex/fkit.mjs`, `codex/materialize.mjs`, `codex/board-session.mjs` —
  selection, preapproval, localized instructions and automatic client correlation.
- `codex/server.mjs` — fixed-role, one-use lookup, cancellation and cleanup.
- `bin/fkit-board.mjs` — reader lookup, shared verification and formatting,
  low-priority public reads, worker retirement and deadline handling.
- `test/codex-runtime.test.js`, `test/board-reader-host.test.js` — synthetic
  terminal, MCP, local reader, capacity, cancellation and recovery cases.
- `README.md`, `docs/board.md`, `codex/README.md`, `CHANGELOG.md` —
  timing, silent omissions, access limits, privacy and expiry.

## Evidence

- Node 24.13.0 on macOS. The first sandboxed reader smoke check failed with
  `listen EPERM`. Retried with local loopback permission, both smoke cases passed.
  A new fixture initially shadowed its setup function and failed with
  `ReferenceError: Cannot access 'queued' before initialization`. Renamed the
  local binding and reran the case successfully.
- `node --test test/codex-runtime.test.js test/board-reader-host.test.js`
  passed 92/92 in 107.794 s before the scheduling adjustment and additional
  CSP and invalid marker checks. The final run passed 92/92 in 100.794 s,
  zero failures, skips or cancellations. Node emitted its module-type warning.
  `node --check` on the five runtime and two test files passed, as did
  `git diff --check` and `git diff --cached --check`.
- Observed a successful synthetic MCP result within the 1.5 s budget, empty
  concurrent and repeated results, silent omissions for missing or mismatched
  evidence, and no late result after suspending MCP. Confirmed child and
  supervisor exit after cancellation, timeout and abrupt MCP loss during a
  synchronous check. A symlink replacing the original component before `..`
  suppressed the link even with unchanged normalized pins.
- Reader fixtures exercised cold and reused admission, duplicates, same-project
  peers, expired leases, manual access, loss and fresh registration, wrong
  project data, failed public reads, stalled upgrades, routed socket and byte
  pressure, queue preemption, identity saturation and worker replacement.
- Checked the changed documentation by eye, including the relative board guide
  and session-limits anchor. No new external references.

### Round 1 evidence

- **Pre-fix** independent Verify, relayed by Lead. Focused 91/92 in
  103.465 s. The scoped 503 record was empty, followed by 14 unhandled
  rejections at teardown. Five isolated retries passed. Full suite 1039
  passed, 1 opt-in benchmark skipped, zero failed in 105.463 s. Neither
  this result nor Lead's frozen §8 snapshot covers these fixes. Round 1
  review coverage was reasoning-only for the second opinion.
- Disposable macOS Node 24.13.0 fixtures. Sandbox listen failed with
  `EPERM`. Retried with loopback permission. Before the reader changes,
  R1 timed out waiting 5000 ms for the second close and R2 observed
  `child.killed` false instead of true. Both passed after the fixes.
- Disposable negative controls. Removing preemption changed the fifteenth
  arrival from `k` to `x` and failed R3. Delaying the finish append 180 ms
  after file creation reproduced the empty string without the wait and
  passed with it. Forcing the refusal assertion to fail with 15 reads held
  produced just that failure, zero unhandled rejections.
- **Post-fix** `node --test test/codex-runtime.test.js test/board-reader-host.test.js`
  passed 94/94 in 106.880 s, zero skipped or cancelled. Node emitted
  `MODULE_TYPELESS_PACKAGE_JSON`. X1 passed with an independent page while
  the earlier fallback was queued. X2 returned 503 for the shortened job
  timer before releasing close and before HTTP expiry. Only check and
  snapshot reached the replacement, in order, once each. No expired dispatch.
  Both changed JS files passed `node --check`. Working, cached and HEAD
  `git diff --check` passed.
- No full npm run by this worker. Post-fix full-suite timing and independent
  review remain with Lead. No runtime instruction change, installed run,
  live profile, authenticated session or click verification here.

### Round 2 evidence

- Independent Verify before these changes, relayed by Lead. Focused
  94/94 in 104.123 s. Full 1041/1042 in 109.209 s with one opt-in
  benchmark skipped. Round 2 reviewer coverage recorded as both measured.
  Neither covers these edits.
- macOS Node 24.13.0, disposable homes and local fixtures. First sandbox
  listen failed with `EPERM`, retried with loopback permission. Focused
  `node --test --test-name-pattern` selection across both approved files
  passed 14/14 in 20.654 s, zero skipped or cancelled. Covered launcher,
  MCP, route pressure, substituted probes, lookup slots, queue and worker
  cases. Node emitted `MODULE_TYPELESS_PACKAGE_JSON`. Four changed JS
  files passed `node --check`. `git diff --check` passed.
- R4 pre-fix both overdue replies left `child.killed` false. Post-fix
  both caused a synchronous kill before requesting further frames. Lookup
  omitted, ordinary check dispatched once to a different worker and got 200.
- R5 deliberate assertion with held reads produced 31 unhandled rejections
  before the fix. Afterward only the deliberate assertion failed, zero
  unhandled rejections. R6 a 160 ms pause between PID creation and write
  caused cleanup timeout. R7 a 450 ms pause before suspension received a
  successful reply instead of empty. Both delays together passed after
  the fixes, including cancel, kill and timeout. Verify's 120 ms delay
  after marked dispatch produced 15 x then k before the counter fix.
  Afterward the same ordering passed with 14 x then k.
- X1 and X2 already implemented. The independent page succeeded with
  fallback still queued after one identity slot freed. During retirement
  the shortened job failed independently with 503 before close. A second
  disposable run advanced only that job's wall deadline to 250 ms, kept
  its timer at 35 s and released close after 350 ms, before HTTP expiry.
  Again 503 and zero expired dispatches. Only check and snapshot reached
  the replacement, in order and once each.
- No full suite, installed or authenticated checks here by assignment.
  Lead reported direct, reused menu and recovery successes with the revised
  instruction. Independent final §7 and §8 evidence remains with Lead.

### Round 3 evidence

- **Pre-R8 only, relayed by Lead.** Independent §7 after R1–R7 on macOS
  Node 24.13.0 with full history. Focused 96/96 in 103.199 s, full
  1043/1044 in 107.440 s, zero failures or cancellations, one opt-in
  benchmark skipped. Queue regression alone 1/1 in 1.684 s. Round 3
  ledger records both reviewers measured. Neither pass covers R8–R9.
- **Pre-R8 installed evidence, relayed by Lead.** Incomplete isolated CLI
  harness lacked `codex-code-mode-host`, native 0/6. With the complete
  macOS 0.177.4 pair, original instruction missed one of five eligible
  turns. Revised instruction direct, menu and recovery passed in 7018,
  8937 and 7012 ms. One earlier menu target was unfinished before the
  bounded completion rerun. Lead reports independent post-R4 4/4 correct
  eligible links and disabled peer unregistered. Guarded HTTP followed
  targets, no physical click. Final details pending. System CLI reported
  as 0.178.0 by Lead. No installation or support change here.
- **Post-fix, this worker.** Disposable local homes and fixtures, macOS
  Node 24.13.0. Sandbox listen probe failed with `EPERM`, then passed
  with loopback permission. Focused `node --test --test-name-pattern`
  across both approved files passed 16/16 in 19.855 s. Repeated slots,
  late ready and late replies 6/6 in 4.028 s. Zero skips or cancellations.
  Node emitted `MODULE_TYPELESS_PACKAGE_JSON`. Both changed JS files
  passed `node --check`. `git diff --check` passed.
- R8 pre-fix selection 4/6. With the fixture wall clock restored after
  the callback, late ready missed the expected rejection and late length
  left the worker alive. This synthetic clock reversal tests the reader,
  not native delivery. Both now retire synchronously, with no late page
  dispatch or next chunk and a single successful ordinary successor
  after the length case. Two disposable output probes crossed expiry
  during HTML preparation and after stream headers. Both omitted the body
  and allowed a fresh ordinary 200. R9 delaying headers 160 ms after
  connect caused `ECONNRESET` before batching. With the same delay after
  batching, all 48 held, lookup five refused, new control admitted.
- §5 and §7 X1/X2 rechecked. Independent page returned 200 while fallback
  stayed queued. The ordinary timer case returned 503 before worker close.
  In a separate disposable run, left the 35 s timer pending, shortened
  only the queued request's wall budget to 250 ms and released close
  after 350 ms, before HTTP timeout. Expired request returned 503.
  Zero expired dispatches. Only check then snapshot reached the replacement,
  once each. No full npm, live profile, authenticated or installed run by
  this worker. Lead retains final verification and independent review.

### Round 4 evidence

- **Pre-R10 only, relayed by Lead.** Independent macOS Node 24.13.0
  §7 on R8–R9, full 351-commit history at `5e3c17dee57d`. Focused
  98/98 in 99.160 s. Sequential npm test 1045/1046 in 106.212 s,
  13.788 s under budget. No failures or cancellations. One opt-in
  `FKIT_BOARD_BENCH` skip. Seven JS syntax checks passed. Lead reports
  unchanged hashes and metadata for 164 files. Late ready and length
  retired before timer delivery, no extra length request, ordinary
  replacement succeeded. Held 44 controls then four lookups, refused
  lookup five and admitted a fresh control.
- **Pre-R10 installed evidence, relayed by Lead.** Post-R8 independent
  §8 on isolated trusted CLI 0.177.4. Authenticated uncued eligible
  replies 4/4 correct clickable targets via terminal OSC8 and HTTP.
  Disabled case omitted the link. Tool indicator visible. Active peer
  remained healthy for 46 s. Old ID rejected. No mouse click. System CLI
  0.178.0 remains unsupported. Earlier missing companion, missed eligible
  reply and unfinished menu observation retained above. No delivery
  guarantee or complete negative matrix. Neither interim run covers R10–R11.
- **This worker, macOS Node 24.13.0.** Sandbox loopback probe failed
  `listen EPERM`, then succeeded with permission. Disposable homes and
  local fixtures only. Before R10, the new MCP case failed 0/1 with
  nonempty content instead of empty when only the child's wall clock
  advanced. The parent clock was still live in that synthetic case.
  Afterward wall and elapsed expiry during final pin verification each
  produced empty content and zero recheck writes. With 300 ms delayed
  reader tag delivery in a disposable copy, removing the first wait
  failed with `Lookup lost`, removing the duplicate wait failed with
  `Missing expected rejection`, both waits present passed 1/1.
- Focused `node --test --test-name-pattern` across both approved test
  files passed 6/6 in 10.662 s, then 19/19 in 26.874 s including the new
  close-first case. Zero skips or cancellations. Node emitted
  `MODULE_TYPELESS_PACKAGE_JSON`. X1 returned 200 independently while
  fallback remained queued. X2 timer first returned 503 before close.
  Close first aged only the queued detail job by 35,001 ms, between
  the job and HTTP deadlines with both timers pending. It returned 503.
  Both orders logged zero detail dispatches and only check then snapshot
  once each on replacement, both 200. Four changed JS files passed
  `node --check` and `git diff --check` passed. No full npm, live profile,
  authenticated or installed run here. Lead retains independent reruns.

### Round 5 evidence

- **Before R12–R13, relayed by Lead.** Post-R10/R11 §7 on macOS,
  Node 24.13.0, 351 commits at `5e3c17dee57d`, isolated home. Focused
  99/99 in 98.212 s. Full 1046/1047 in 106.718 s, 13.282 s under budget.
  Zero failures or cancellations, one opt-in benchmark skipped. All six
  snapshots of 166 files matched. Both clocks omitted late results with
  zero late rechecks. Initial, duplicate and recovered tags synchronized.
  Both queue orders passed. The supplied excerpt ends during queue evidence.
- **Before R12–R13, relayed by Lead.** Post-R10 authenticated macOS CLI
  0.177.4 §8 reported 4/4 eligible clickable links before the reply,
  no misses. Direct cold and menu shared same-ID cases reachable. Recovery
  produced a new registration and rejected the old ID. Disabled omitted
  the link and stayed unregistered beside a healthy peer for 46 s. Generic
  indicator visible. CLI 0.178.0 excluded. Lead retains full evidence.
- **This worker, disposable local fixtures, macOS Node 24.13.0.** Sandbox
  loopback probe returned `listen EPERM`, permitted retry passed.
  `node --test --test-name-pattern` passed 3/3 reader cases in 14.985 s,
  then 19/19 across both test files in 36.563 s. After clarifying failure
  messages, 6/6 passed in 8.605 s. Zero skips or cancellations.
  `MODULE_TYPELESS_PACKAGE_JSON` warnings. Both test files passed
  `node --check` and `git diff --check` passed.
- Disposable copies only. Delaying tags by 650 ms passed 4/4 including
  suspension and MCP. Allowing a stale final reply or removing the marked
  per-project byte threshold each failed with `Missing expected rejection`.
  Rejecting before GET failed on missing refusal evidence, then with
  `expected a marked HTML 503 while output was held` after the diagnostic
  improvement. These are intentional negative controls.
- §§5 and 7. The independent page returned 200 while fallback remained
  queued. Timer-first and close-first retirement both returned 503 for
  expired detail work with zero detail dispatches. The latter aged only
  that job by 35,001 ms before the 40 s HTTP deadline. Both replacement
  logs contained only check then snapshot, once each. In disposable
  copies, sharing the fallback failed with 503 instead of 200 and skipping
  expiry pruning failed with 200 instead of 503. Existing cases retained.
- No full npm, installed, live profile or authenticated verification by
  this worker. Lead owns final independent verification and review.
  No changes to reviewer findings, status, plan, product or wiki.

## Separate Verify and Review

Lead retains the full-history Node 24 suite, disposable installed verification,
and independent review. No dedicated installed 0554 run or authenticated CLI
conversation, rendered link, manual click, live latency, missed-link rate or
process, socket and file comparison against installed 0556 was measured here.
Synthetic evidence cannot establish those outcomes. Timing and display are
instructions. A checked link can expire immediately. Native history may retain
the reply and tool output. Cleanup timing assumes a scheduling OS.

Skipped `test:release` and `test:prove-red` because their mapped paths are
untouched. No build or lint script. No staging, commit, push, close or wiki write.

## Decision log (continued) — 0554 review round 6

- Process-review under the sprint driver's declared 0554 plan 8 approval
  (live Lead relay recorded above, not independently authenticable here).
  Rechecked the plan blob. Autonomous fixes and obvious-winner calls — none.
- **Ready to merge.** Both reviewers measured. Primary gpt-6.2-astra and
  independent read-only gpt-6.2-sol ran write-free Node probes. Lead reports
  distinct models, CLI 0.178.0, exit 0 and complete output. R1–R13 each
  have one CORRECT defect response marked ✅ done. No novel finding or
  response row, suppression, accepted residual, ADR re-raise, frontier
  move, regression or oscillation. Checked ADRs 014, 019, 032, 034, 045,
  055, 057 and 058. Final §7 passed. Closed only the review ledger.
- The optional first-GET assertion is outside the CONTRIBUTING.md key list.
  With 31 routes held, “reading ? 24 : 32” at `bin/fkit-board.mjs:2090`
  rejects marked HTML before routing. “if (i === 31)” at
  `test/board-reader-host.test.js:1240` checks omission and staged admission.
  A later GET could mask a weakened guard. No defect row or change.

## Final evidence — independent runs relayed by Lead

- **§7 after R12/R13.** Isolated home, macOS Node 24.13.0, 351 commits at
  `5e3c17dee57d`. Focused `node --test test/codex-runtime.test.js test/board-reader-host.test.js`
  passed 99/99 in 104.206 s. Sequential `npm test` passed 1046/1047 in
  108.936 s, 11.064 s under budget. One opt-in benchmark skipped, zero
  failures or cancellations. Seven syntax checks, three Git whitespace
  checks and observer whitespace passed. All 168 file snapshots stable.
  Four documentation deltas, guide links and session-limits anchor checked
  manually. No new external links or automated prose coverage. Release and
  prove-red exclusions above still apply.
- R12 confirmed reader-side removal before recheck and `Lookup lost`.
  R13 synchronized tags for pressure, suspension and MCP. Marked HTML
  returned 503 with `No response capacity`, then lookup recovered on release.
  Both reviewers confirmed §§5/7. The fallback bypasses `pageCheck` and
  an independent page succeeds while it waits. Each queued job keeps its
  timer. Close and dispatch prune expired work. Timer-first and close at
  35,001 ms of simulated job age before the 40 s HTTP limit gave 503 and
  zero expired dispatches. Surviving check and snapshot ran once each.
- **§8 after R10/R11.** R12/R13 changed tests only. Lead matched the
  candidate to both reviews. This worker matched all five runtime SHA-256
  values to the installed run. The current index diff includes earlier
  work, so the full reviewed patch comparison relies on Lead. Offline
  package integrity, Apple signatures and both binary pins verified for
  isolated macOS CLI 0.177.4. Initial hooks-menu guard stops resolved by
  neutral fixture naming with the guard intact.
- **Authenticated, uncued.** Direct cold, shared menu, recovery and active
  peer each registered and rendered one OSC8 target before the answer
  marker in 7530, 6507, 8043 and 8759 ms respectively. Four eligible
  registrations, zero missed registrations, 4/4 links, zero missed links.
  Following targets over verified HTTP confirmed project-specific same-ID
  cards, briefs, worklogs and health. Recovery rejected the old ID.
  Disabled menu omitted and remained unregistered for 46 s beside the
  healthy peer. No browser or mouse click. Earlier missing
  `codex-code-mode-host` harness (native 0/6), original instruction miss
  (1/5 eligible) and unfinished menu observation remain separate. Earlier
  registration misses cannot be counted from link omissions alone.
- **Synthetic 14/14** after one socket reservation retry. Control, shared,
  recovery, empty, interrupt, fast, bindfail, delayed, incompatible, root,
  tree, data, off and offalone. Six verified targets and 12 omission replies.
  Empty allowed later activation. Both stale replacements refused scoped
  reads and preserved the peer. Disabled tool advertised, no link in either
  setup. Delayed, incompatible and failed-bind round trips took 1554, 1552
  and 1555 ms including transport. Internal deadline not separately timed.
  Failed admission and no listener confirmed on retry. Short-lived reader
  not sampled. Negative edge cases synthetic.
- Completed scenarios showed unchanged fixtures, expected listener counts,
  successful rebind and tracked processes gone without emergency cleanup.
  Process and socket observations sampled. Disposable installs and homes
  removed. No permanent credentials, trust or settings changes. Timing and
  later availability remain unguaranteed. Lead reports user CLI 0.178.0,
  excluded by 0556. Use `fkit board` manually there.
- This closeout checked records, source, fixtures, hashes and whitespace.
  No new suite or live launch. No runtime, test, product documentation,
  task status, sprint, plan, reviewer section or wiki changes. No staging,
  commit or push.
