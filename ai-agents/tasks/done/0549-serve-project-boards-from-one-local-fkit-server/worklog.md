# Worklog — 0549

**[NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.**

Plan review on. Draft 7, presented 2026-12-16 12:25:20 UTC. Build relied on the sprint
driver's live approval relay under ADR-055. Owner decision “Approve draft 7 and implement 0549”
on 2026-12-16, answered in text via Dot to the Codex driver question
(`request_user_input_async`), recorded 14:15:52 UTC. Verified the saved plan's Git blob
`dd0d09b16a513b0e7680fa6f75fc1dff88d72732`. Plan and review records preserved.

## Build

- `bin/fkit-board.mjs` now starts or joins one local reader, validates registrations,
  isolates each project's reads and cache in a worker, pins directory identities and
  serves project-specific links. Original paths stay with the first project.
- Adapted the bundled page in memory. Added a project picker, independent refreshes,
  one shared drawer request slot, scoped preferences, read-only controls and safer rendering.
  Custom pages remain single-project. No vendored file, launcher or installer edits.
- Extended `test/board-reader-host.test.js` and updated help, `README.md`, `docs/board.md`
  and the Unreleased section of `CHANGELOG.md`. Preserved prior changelog edits.

## Decision log

- No changes outside draft 7. No unattended review fixes or separate obvious-winner calls.
- For steps 2–5, used 128-bit random project IDs and challenges, a versioned HTTP Upgrade
  and a digest of the install path, reader, dashboard and bundled page. Native programs on
  the machine are trusted. The handshake cannot identify a user or executable.
- Limited the server to 32 workers including those still exiting, 16 pending joins and
  16 outstanding reads per project. A 35-second worker deadline leaves room for the
  30-second dashboard timeout. The page and picker can load independently of a blocked read.
- For step 7, pinned the page to the SHA-256 in `vendor/aiboard/README.md` so an upstream
  change cannot silently break the adapter. Markdown link syntax stays inert apart from
  internal task and sprint references. Matching project names show a short ID.

### Process review · round 1 · 2026-12-16

All six findings verified CORRECT. Each was a local defect covered by the driver’s
draft 7 approval relay above (ADR-032 and ADR-055). No separate obvious-winner calls.
No prior Coder response or accepted residual. ADR-049, 051, 052, 057 and 058 settle
no reported defect. No suppression, frontier change or oscillation. Act on all six.

- R1 · Medium · §§4–5, 9. A moved root could fail its first rejoin or every rejoin
  through a forwarding symlink. In `bin/fkit-board.mjs:639` the canonical mismatch
  now expires the obsolete pin. In `publish` at `bin/fkit-board.mjs:755–761` only the
  join waits up to three seconds for that worker to exit before validating the new path.
  At 32 projects a resumed join counted its own reservation twice. Reserving before
  publication at `bin/fkit-board.mjs:736` keeps the same worker limit. Extended the
  approved process test for both moves and old-link refusal.
- R2 · Medium · §§4–5. A temporary stat error removed a working project permanently.
  `bin/fkit-board.mjs:621–627` in `checkIdentity` propagates inconclusive failures.
  Missing paths, non-directories and changed identities still expire the registration.
- R3 · Medium · §5. One missing candidate could leave status unresolved indefinitely.
  `bin/fkit-board.mjs:433` derives `probeFailed` after matching candidates so the
  existing cache and detail guards skip caching and same-request retries.
- R4 · Low · §§2–3. Node omitted the port on HTTP's default port alone.
  `bin/fkit-board.mjs:851` sets the Upgrade Host explicitly. Server checks unchanged.
- R5 · Low · §7. Back navigation could show the wrong picker label while reads stayed
  correctly scoped. `bin/fkit-board.mjs:886,915` restores the page ID on `pageshow`
  and successful list refreshes even when the options stay unchanged.
- R6 · Low · §7. A malformed refresh could replace good cards and display a false badge.
  `bin/fkit-board.mjs:934` requires a boolean `stale` in the shared task validator.

### Process review · round 2 · 2026-12-16

**Codex unavailable — [NOT model-diverse — INCOMPLETE].** Withhold agent closure.
Act on R7–R9, all CORRECT defects under the draft 7 relay above. No suppression,
frontier change, oscillation or new residual. Checked R1–R6, the empty residual
list and ADRs 034, 045, 047, 049, 051, 052, 057 and 058. The brief records the
owner's shared-reader direction. Each view still reads only one project.

- R7 · Medium · §§4–5. A move to a readable path could block every rejoin while
  the old parent denied access. In `bin/fkit-board.mjs:608–616,734`, registration
  checks the requested canonical path and both exact directory identities under
  the existing deadline. At lines 747–757 a failed old-path validation permits
  retirement for a distinct verified path. Same-path errors still propagate
  without evicting a recoverable project (R2). Local change to registration only.
- R8 · Low · §§4–5. Only near capacity, pending repeats consumed a second slot.
  Verify also found that a replacement at 32 required visiting the stale link first.
  Reproduced for both the whole root and its tree. In `bin/fkit-board.mjs:728–775`,
  `publish` removes confirmed obsolete entries before admission. Separate root
  reservations count only new readers and clear in `finally`. One reservation per
  path prevents competing replacements from starting two readers. Wait up to
  three seconds for retiring matches by path or identity. The existing worker
  limit still charges each until exit. Local accounting fix, no limit increase.
- R9 · Low · §5. Only an incomplete dashboard record produced false success and
  an indefinitely cached fallback. In `bin/fkit-board.mjs:360,376–380`, preserve
  the candidate identity and report missing or empty status. The existing failed
  probe and cache checks at lines 435 and 501 now cover it. An explicit
  `unresolved` remains valid per ADR-047 §1.2. No second status grammar.

No other autonomous decisions. Kept the controlled stress check disposable.
The approved process suite already covers directory replacements and moves.
These additional cases are outside the CONTRIBUTING key list.

### Process review · round 3 · 2026-12-16

**Codex unavailable — [NOT model-diverse — INCOMPLETE].** No agent closure.
Received the owner's 2026-12-16 live Dot decision via the sprint driver,
«Исправить все 7 в 0549». This explicitly extends draft 7 to all seven Sol
findings, including the existing cache issue and override reloads. No separate
time supplied for the extension. The original plan approval above is unchanged.
Relied on the driver's relay per ADR-055. No reopening 0413, startup changes,
0553 or 0554. No commit, push, closure or model-diversity waiver authorized.

Seeded R10–R16 from the relayed static review. All CORRECT defects, reproduced on
the original reader. No accepted residuals, no suppression or oscillation against
R1–R9. Checked ADRs 047, 052, 057 and 058. ADR-052 retired the separate cache
task, and the owner explicitly covered this repair here. All changes local to
the reader, existing mapped process suite and board guide. No further autonomous
scope choices.

- R10 · Medium · §§5, 7. Chromium replaced S-042 with S-007 on exit 1 and
  missing marker. Refuse failed board snapshots at `bin/fkit-board.mjs:543`
  in `snapshot`. The existing HTTP error path preserves the view. Keep check
  diagnostics, one probe per failed request and valid exit 3, including
  explicit unresolved (R3, R9).
- R11 · Medium · §5. Injected EIO returned 200 with omitted cards. At
  `bin/fkit-board.mjs:226–239`, `optionalStat` and `entries` allow only
  missing paths to pass as absent. Preserve mover retries and regular file checks.
- R12 · Medium · Owner extension. A moved sprint retained its open status and
  label changes went unseen. At `bin/fkit-board.mjs:457` the sorted snapshot
  key includes each path, file times, size and the exact regular label files.
  Card construction uses the same labels. No persisted cache or second grammar.
- R13 · Low · §§4–5. **Model only.** With distinct canonical names for the
  same real identities, 16 pending calls evicted the ID. Ordinary symlinks did
  not. At `bin/fkit-board.mjs:768` in `publish`, check the old canonical
  path after a failed alias validation. Refuse a busy repeat without evicting a
  valid link. Preserve confirmed moves, inaccessible old parents, same-path
  recovery and retirement accounting (R1, R2, R7, R8).
- R14 · Medium · §§5, 7. Two stalled page checks exhausted the filesystem
  pool and healthy HTML returned 503. In `Project.page` at
  `bin/fkit-board.mjs:702`, use the project's own worker for an idle reader
  and share concurrent page checks. Keep a bounded independent identity check
  when a board read already occupies the worker so the picker remains reachable.
- R15 · Low · §§3–5. CLI exit 2 preceded publication at the real server
  deadline. `register` and `publish` at `bin/fkit-board.mjs:739–790`
  track live callers per validation and check for one before retirement,
  worker creation and publication. Failed reservations retain normal cleanup.
- R16 · Low · §1 and owner extension. HEAD reread custom bytes per GET.
  Draft 7 froze them at launch. At `bin/fkit-board.mjs:640,1079,1199`
  the page operation reads a regular override file inside the pinned worker.
  Keep both original routes, exact bytes and mutual isolation. Documented
  reloads and failed refreshes in `docs/board.md`.

### Process review · round 4 · 2026-12-16

Relied on the sprint driver's ADR-055 relay of draft 7 and «Исправить все 7 в
0549» (Dot, 2026-12-16). No independent access to the owner channel. Checked
the approved plan blob and input diff `e3006c6ee548` against the working files.
One new finding and two new cases on existing IDs, all verified CORRECT defects.
No accepted residual or ADR suppresses them. No reversal of an earlier fix.
Act on all three under standing approval. No separate discretionary choices.

- R17 · Medium · Sol 1, §§5–7. A hidden draft alone blocked every card.
  `claude/skills/fkit-status/dashboard.sh:462` uses `"$1"/*.md` for open boards.
  Aligned only open discovery in `bin/fkit-board.mjs:267` (`listBoardFiles`).
  Local correction to the failed-probe handling, retaining the single recognizer
  (ADRs 041, 047), archive behavior and refusal of absent visible candidates.
- R10 · Low · Sol 1, §§5–7. A matching file-derived ID exposed a fallback
  status through a drawer even after a refused refresh. Reused the same failure
  guard at `bin/fkit-board.mjs:526` in `sprintDetail`. Missing IDs keep 404,
  failed probes run once, and explicit unresolved still works on valid exit 3
  (R3, R9). Local to the detail path. Kept mover retries on successful probes.
- R14 · Medium · Sol 5, §§4–7. Busy entry requests still used the listener's
  filesystem pool and could lose access to both pickers. At
  `bin/fkit-board.mjs:707` (`checkBusyPage`) isolate only that check in a
  short-lived Node child using the same `checkIdentity` and IPC. No second
  listener, reader or cache. One shared check per busy project, at most 32
  probes separately from the 32 reader workers. Three-second deadline,
  keep the slot until close. Inconclusive errors preserve IDs (R2). The idle
  and custom page paths stay on the reader. This localized choice keeps the
  picker usable without bypassing pins, queueing behind the poll or relying
  on a spare filesystem thread. ADRs 052, 057 and 058 checked.

## Build checks — 2026-12-16

- The initial sandboxed reader suite failed setup with `listen EPERM` on loopback.
  With loopback permitted, 4/4 original and 8/8 extended reader tests passed. The latter
  exercised concurrent joins, physical aliases, scoped data and warnings, invalid roots,
  Host and method rules, incompatible peers, early upgrade data, directory replacements
  and named pipes.
- `npm test` exited 0 in 106.141 s. 990 tests, 989 passed, 0 failed, 1 skipped
  (opt-in board benchmark, `FKIT_BOARD_BENCH=1` unset). No mapped release or prove-red
  changes and no separate lint or build script. Local documentation links and the Roadmap
  heading checked. No automated check covers the documentation. Scoped `git diff --check`
  passed. Bundled page SHA-256 still matches its provenance record.
- Node syntax, help, empty-root refusal and checkout `--bench` checked. The benchmark saw
  555 tasks and 17 boards. Simulated bigint stats above the safe integer range retained
  distinct adjacent identities through structured clone, JSON and comparison.
- Disposable reader copy with a controlled dashboard, random port and two same-named roots.
  Chromium rendered both picker names with distinct IDs, disabled creation, inert priority
  markup and the CRLF task drawer. X18 passed separately. After the dashboard signalled
  A was blocked, switching that tab showed B's distinct task before releasing A.
  One failed probe each for check, missing task and missing sprint. The next check succeeded
  with exit 3 and a valid marker without a project edit. Fixture browser and listener stopped.

## Pending independent work

Verify owns full step 10, including the temporary install, manifests, default-port launch
and restart, platform aliases, override matrix, two-tab navigation, malformed refreshes,
CRLF sprint details and both drawer recovery scenarios. Repeat X18 independently before
releasing the stall. Review is separate. No agent closure, commit or push.

## Verify — 2026-12-16 · draft 7 §§9–10

- **PASS** on all five brief steps. 17/17 disposable acceptance groups on Node 24.13.0
  and two Playwright Chromium 148 tabs. Temporary local install outside the checkout.
  Reader, dashboard and bundled page matched the checkout byte for byte before testing.
- Same-named A and B shared one default listener. Stable separate links and picker entries
  survived repeated and concurrent launches, symlinks, symlink/.. and case aliases.
  Invalid root left the list intact. Restart dropped B, expired both links and allowed
  B to rejoin. Explicit root and port, free port, unrelated listener survival without
  path disclosure, overrides in both directions, checkout launch, help and bench passed.
- Independent switching, polling, reload, direct links, overlapping task details, sprint
  and Backlog views, filters, inert markup and priority text, disabled creation and
  GET-only reads passed. Both complete manifests unchanged, 18 entries each including
  hidden files, modes, types, links and hashes. Fixture processes stopped.
- Separate fixtures passed with simulated adjacent bigint identities across CLI and workers.
  Controlled dashboard ran once per failed check, missing task and missing sprint request.
  Next check recovered on exit 3 without project edits. CRLF drawers and subsequent switch
  passed. Malformed and writable HTTP 200 snapshots preserved the usable last view and
  disabled creation. The next valid refresh updated it.
- Two stalled trials held one board and one detail request across polls while the picker
  and other tab responded. Only the latest selection opened on release. Closing during
  the other stall kept the drawer closed. Separate X18 switched the stalled tab and
  opened the other project's task **before** release.
- Focused tests initially hit sandbox listen EPERM, then passed 8/8 with permission.
  First harness run miscounted an lsof descriptor as a PID. Corrected and reran all groups.
  Checked Build's npm test log and matching reader copy, 989/990 passed in 106.141 s,
  zero failures, opt-in benchmark skipped. No duplicate full run. CLI bench ran separately.
  Syntax, scoped diff checks and 24 local documentation links including Roadmap passed.
  External targets unchanged and not fetched. Release and prove-red unmapped. No separate
  build or lint script. No source edits, closure or model-diversity determination.

## Process review checks · round 1 · 2026-12-16

**Codex unavailable — [NOT model-diverse — INCOMPLETE].** Ledger stays in-review
for independent recheck. No agent closure. No new residual.

- R1 · Sandbox loopback setup failed with `listen EPERM`. With permission the new
  regression first reproduced exit 2 (“cannot accept this project”). After the fixes
  `node --test test/board-reader-host.test.js` passed 9/9. A separate 32-project
  run reproduced exit 2 before the reservation correction. Afterward two concurrent
  joins returned one moved link, the list stayed at 32 and project 33 was refused.
- R2 · Temporary directory permission loss returned 503, retained the ID and list,
  then recovered to 200 on the same link. Exercised EACCES, not injected EIO.
- R3 · Disposable reader and controlled dashboard returned the marker without an
  open board candidate. Exactly one call per check and per missing task or sprint
  request. Restoring the candidate on exit 3 recovered on the next check without
  project edits. The following check hit the cache.
- R4 · Port 80 bind probe returned EACCES even with loopback permission. Node omitted
  the default port before the change. Evaluating the updated CLI request expression
  in memory confirmed the explicit port. Live joins exercised random ports only.
- R5–R6 · Playwright Chromium passed A to B and Back, forced mismatched selection
  on pageshow and unchanged polling. A string stale flag in a 200 response left the
  previous cards intact, no stale chip, both creation controls disabled. The next
  valid poll updated the cards.
- `npm test` passed twice, first in 102.246 s and again after the capacity correction
  in 100.327 s. Each run had 991 tests, 990 passed, zero failures and one skipped
  (the opt-in board benchmark, `FKIT_BOARD_BENCH` unset).
- Syntax and scoped diff checks passed. No mapped release or prove-red changes,
  no separate build or lint script. Installed acceptance belongs to the next Verify
  worker. No changes to its harness, vendor page, plans or Reviewer findings.

## Re-Verify after R1–R6 · 2026-12-16

**Residuals reproduced. Codex unavailable — [NOT model-diverse — INCOMPLETE].**
Round 2 remains in-review. No closure.

- R7 · Moved root, old parent inaccessible (confirmed EACCES). Both joins exited 2
  and retained the old ID. Restoring old-parent access allowed a fresh link.
- R8 · With 31 projects and an existing rejoin held in validation, project 32 exited 2.
  It joined after release. **Additional capacity case** at `bin/fkit-board.mjs:755,762–768`:
  with 32 registered, replace a root or just its `ai-agents/` at the same path. Two
  attempts each exited 2 with the list unchanged. The capacity check precedes eviction.
  Reading the old API returned 404, then each replacement joined with a new ID.
- R9 · Candidate without status reported OK and cached `unresolved`. After restoring
  status, zero new probes until a fixture edit triggered one and returned `In progress`.
- All five brief steps passed. Unchanged installed harness 17/17, no errors, Chromium
  148.0.7778.96, case aliases included, both 18-entry manifests unchanged. Installed
  reader, dashboard and page matched checkout. Fixture processes and directories cleaned up.
- R1 · Concurrent renames with and without forwarding symlinks at 32 returned one new
  link each, old links 404. Existing registration reused, project 33 refused.
  R2 · Injected worker EIO gave 503, same ID recovered. R3 · Missing candidate triggered
  one probe per check and missing task or sprint request, recovered and cached on exit 3.
  R4 · Simulated port 80 on a random unprivileged socket. Actual Upgrade functions
  exchanged explicit Host and completed registration. No live port 80 bind.
  R5–R6 · Chromium Back, pageshow, unchanged list poll and string stale rejection passed.
  Last cards remained usable, creation disabled, next valid refresh applied.
- Node 24.13.0, reader/test SHA-256 prefixes `e30eb3931ab1` / `f0dd79a11045` unchanged.
  Focused suite 9/9. Fresh `npm test` 991 total, 990 passed, 0 failed, 1 skipped
  (opt-in benchmark), 103.282 s. CLI bench ran separately. Syntax, scoped whitespace,
  vendor diff and provenance, help, board docs and 24 local links including Roadmap passed.
  External links not fetched. Release and prove-red unmapped. No build or lint script.

### Decision log · Re-Verify

- No fixes or obvious-winner decisions. Reran full suite because the saved log predated
  the final change. Separate disposable probes initially omitted a cleanup helper and
  used the wrong relative stall path. Corrected and reran those probes. No acceptance
  harness adaptation, source, plan or ledger edits by this worker.

## Process review checks · round 2 · 2026-12-16

**Codex unavailable — [NOT model-diverse — INCOMPLETE].** Ledger closed-out
for the reported findings only. No agent closure or producer handoff.

- Disposable check setup initially hit shell interpolation in a template, then
  sandbox `listen EPERM`. Corrected the fixture and used loopback permission.
  Before fixes, reproduced R7, both R8 findings including the extra Verify case,
  and R9. Missing or empty status incorrectly returned `ok: true`.
- Run `node .fkit/tmp/process0549-r2.ZkcmKe/check.cjs` from the checkout as
  a non-root user with loopback access. Ignored local check, Node 24.13.0,
  disposable reader copy, controlled dashboard, worker start and exit counters.
  Final run passed 18/18. Real EACCES after a move worked at ordinary and full
  load. Same-path EACCES and injected EIO gave 503 then recovered the same ID.
  Repeats held in validation allowed slot 32 and concurrent renames. Replacing
  the root or tree worked before visiting the old link. Conflicting replacements
  used one slot. No stale data returned, peak 32 live workers, project 33 refused.
  A blocked retirement refused registration after 3065 ms, kept another project
  responsive and recovered on retry after exit. Previous run measured 3077 ms.
- Missing candidate, missing status and empty status each triggered one probe
  per check and missing task or sprint request. Recovery on exit 3 without tree
  edits updated status and cached it. Explicit `unresolved` cached normally.
- `node --test test/board-reader-host.test.js` passed 9/9. `npm test` exited 0
  in 102.759 s, 991 tests, 990 passed, zero failed, one opt-in benchmark skipped
  (`FKIT_BOARD_BENCH` unset). Syntax and scoped whitespace checks passed.
  No release or prove-red path changed, no separate build or lint script.
  Installed browser acceptance deferred to the assigned Verify worker. Its
  harness, both plan records and Reviewer findings retained their original hashes.

## Re-Verify after R1–R9 · 2026-12-16

**Codex unavailable — [NOT model-diverse — INCOMPLETE].** No agent closure.
**PASS** on all five brief steps. These results supersede the R7–R9 failures
and additional capacity failure recorded under Re-Verify after R1–R6.

- Node 24.13.0, reader/test SHA-256 prefixes `25c48775f2e5` / `f0dd79a11045`.
  Unmodified `verify0549.VuEru2/verify.cjs` passed 17/17 with zero errors in
  Chromium 148.0.7778.96. Installed reader, dashboard and page matched checkout.
  One listener, aliases including case, concurrent joins, independent tabs,
  restart, conflicts, overrides, read-only controls, stalls and recovery passed.
  Both 18-entry manifests unchanged. No fixture processes or directories left.
- Unmodified `process0549-r2.ZkcmKe/check.cjs` passed 18/18 as non-root.
  **R7** · Concurrent joins after moves away from inaccessible parents returned
  one fresh link at ordinary and full load. Old links returned 404. Same-path
  EACCES and injected EIO returned 503 and recovered the same ID (R2).
- **R8** · A held repeat allowed project 32 and a concurrent rename at capacity.
  **Additional capacity case** · Replacing either the root or only `ai-agents/`
  at 32 now succeeded before visiting the old link. Concurrent joins agreed on
  a new ID, old links returned 404, and the list stayed at 32. Peak 32 workers,
  project 33 refused. Blocked retirement refused after 3069 ms, another board
  responded and retry after exit succeeded. No stale reply observed.
- **R9** · Missing or empty status and absent candidate (R3) failed checks,
  one probe per check or missing detail request. Exit 3 with restored status
  recovered and cached without edits. Explicit `unresolved` cached normally.
- Focused `node --test test/board-reader-host.test.js` passed 9/9 including R1
  moves and forwarding symlinks, registration refusals and Host checks. Node
  warned about module type detection. R4 passed using the actual Upgrade pair
  with simulated port 80 on an ephemeral socket. No privileged bind. Separate
  Playwright checks passed 2/2 for R5 Back, pageshow and unchanged polling, and
  R6 string stale rejection, usable prior cards, disabled creation and recovery.
- Process-review round 2 reported final `npm test` exit 0 in 102.759 s,
  991 total, 990 passed, 0 failed, 1 optional benchmark skipped. No evidence
  of later code edits, so no duplicate run. CLI bench ran separately. Syntax,
  scoped whitespace, vendor diff and provenance, help, board docs and 24 local
  links including Roadmap passed. External links not fetched. Release and
  prove-red unmapped. No separate build or lint script.

### Decision log · Final re-verification

- No fixes or obvious-winner decisions. Sandbox loopback probe returned EPERM.
  Used permitted loopback and Chromium, with supplemental checks in memory.
  No harness adaptation. Worklog only. Brief, plans and review hashes unchanged.

## Process review checks · round 3 · 2026-12-16

**Codex unavailable — [NOT model-diverse — INCOMPLETE].** Prior coverage unchanged.
No new independent verdict from this worker. Separate Verify and Review follow.
Ledger status remains `closed-out` for the responses. Task remains open.

- Node 24.13.0. Scoped diff against HEAD for reader, suite, README, guide and
  changelog SHA-256 `e3006c6ee5482fa5b2702b06f077c68a816d92e65a7274c0fcb6dbf5251e9072`.
  Reader and suite SHA-256 prefixes `57e06b77caa8`, `1bdc07b552f8`.
  No working reader patches for probes. Disposable copies matched before use.
- Same final `test/board-reader-host.test.js` against preserved pre-fix reader
  `25c48775f2e5` failed exactly the seven new regressions, 9 passed. Final focused
  run passed 16/16. Deadline regression advances the server timer only after
  validation blocks. Alias model uses real directory identities and simulated
  canonical names. Pool test uses a single filesystem thread and two page requests.
- `npm test` exited 0 in 108.381 s, 998 total, 997 passed, 0 failed, one
  opt-in board benchmark skipped (FKIT_BOARD_BENCH unset). Node warned about
  module type detection. CLI bench ran separately. Syntax, scoped whitespace,
  unchanged vendor bytes and provenance, 24 local link targets and Roadmap
  heading passed. No external link fetch. Release and prove-red checks unmapped.
  No separate build or lint script.
- Unmodified installed check `verify0549.VuEru2/verify.cjs` passed 17/17,
  Chromium 148.0.7778.96, two unchanged 18-entry manifests. Aliases including
  case, one listener, direct links, independent tabs, stalled picker switching,
  bounded drawers, invalid joins, stale links, recovery and restart passed.
  Unmodified `process0549-r2.ZkcmKe/check.cjs` passed 18/18, including EIO,
  EACCES moves, incomplete candidates, valid exit 3, concurrent replacements,
  32-worker ceiling and bounded retirement refusal after 3072 ms.
- Replayed supplied probes on isolated copies with updated byte checks and
  post-fix expectations. Chromium retained S-042 and disabled controls on both
  HTTP 503 responses, then refreshed on unchanged files. Reload, index and fresh
  GET saw override B. EIO no longer omitted records. Removed duplicate sprint
  stat, so replay targeted the remaining stat and read. Preserved-mtime move
  returned Done immediately and all three labels tracked additions and removals.
- Modeled busy alias and ordinary symlink kept their original IDs. Real moves
  obtained new links. Adapted FIFO injection to block the worker's metadata
  call. During two 3450 ms stalls sharing one check, healthy HTML returned
  200 in 2 ms, both delayed requests recovered. Real 36 s deadline with
  delayed validation returned CLI exit 2 and no late entry. With a second
  live caller, one validation produced one registration and CLI exits 2 and 0.
- Initial sandbox listen EPERM required permitted loopback. First fixture
  attempt relied on main-thread argv in workers (two missing wait signals,
  one missing rejection). Switched to a child environment marker and reran.
  Disposable probes needed the installed Node PATH, HTTP status and UI checks
  for Chromium’s discarded error bodies, and a corrected shadowed variable in
  the adapted FIFO harness. All reruns above completed. No new accepted residual.

## Verify · seven Sol corrections · 2026-12-16

**Codex unavailable — [NOT model-diverse — INCOMPLETE].** Verification only.
Concurrent ledger change observed, left untouched. Round 4 requests changes.

- Scoped diff `e3006c6ee548`, reader `57e06b77caa8`, suite `1bdc07b552f8`.
  Fresh fixture copies, untouched reader, permitted loopback after EPERM.
  Node 24.13.0 focused 16/16. Unchanged installed 17/17 and prior 18/18.
  Chromium 148.0.7778.96, one listener, independent tabs, unchanged 18-entry
  manifests each. Retirement refused at 3069 ms, peak 32 workers.
- Sol 1 PASS. Injected exit 1 and missing marker each gave 503. Chromium kept
  S-042 and disabled creation, recovered on unchanged files, accepted valid exit 3.
- Sol 2 PASS. Five injected stat EIOs across task directory, brief and sprint
  returned 503. Next reads returned both records.
- Sol 3 PASS. Real rename preserving inode, nanosecond mtime and bytes showed
  Done immediately. All three label additions and removals matched.
- Sol 4 PASS. At 16 pending reads, native symlink and modeled distinct canonical
  names (real directory identities) retained IDs after refusal. Real moves changed IDs.
- Sol 5 PASS. One filesystem thread, injected FIFO stall. Healthy HTML/list/API
  returned 200 in 5/3/5 ms. Separate Chromium run rendered Healthy in 145 ms
  during a 3.5 s block. Both Slow tabs recovered.
- Sol 6 PASS. Real server cut-off at 36.003 s, CLI exit 2. Validation resumed
  632 ms later, no late entry over 20 polls. Shared validation gave exits 2/0
  and one usable registration.
- Sol 7 PASS. HEAD and candidate served exact edited override B on Chromium
  reload, index and fresh GET before restart.
- Saved pre-fix run failed all seven new cases only. Matched saved source/test
  copies and all 16 names in full log. Reused npm test evidence, 997/998 passed
  in 108.381 s, zero failures, opt-in benchmark skipped, module-type warning.
  Fixture CLI bench, syntax, scoped whitespace, 24 local links, Roadmap heading
  and vendor provenance passed. No external fetch. Release and prove-red unmapped.
  No separate lint or build script.

### Decision log · Sol verification

- None. No fixes or review. Worklog append only.

## Process review checks · round 4 · 2026-12-16

- Input reader `57e06b77caa8`. Final five-file scoped diff SHA-256
  `c1cb631e3bf465264640618d75c0e74a0d1bf46ac57ba57893e2470a2173c984`.
  Reader `9df0bf750d40`, suite `ec9547ef8245`. Node 24.13.0. Disposable
  copies and fixture roots only. Sandbox listen EPERM, reran with loopback.
- New tests in `test/board-reader-host.test.js` failed 3/3 on the preserved
  reader. Hidden draft gave 503 (line 316), matching detail gave 200 on
  failed probe (line 327), all three busy page requests gave 503 (line 485).
  Initial red run also left fixture polls unsettled on assertion failure.
  Awaited cleanup and reran red with the final tests. No stray rejection.
- Corrected reader passed 19/19 focused. Visible candidate omission still
  failed, explicit unresolved recovered without further edits. Both workers
  signalled pending dashboard polls. A FIFO blocked the one shared filesystem
  thread. Both pages and index returned 200 with picker. A replaced tree gave
  404 on the page and outstanding poll, the other poll recovered with 200.
  Additional disposable injection confirmed one check for concurrent reloads,
  503 on EIO in 44 ms and on timeout in 3001 ms, then same-link 200 after each.
- `npm test` exited 0 in 107.95 s wall time (120 s budget), 1001 total,
  1000 passed, zero failures, opt-in board benchmark skipped. Module-type
  warning. Syntax and scoped whitespace passed. Release and prove-red unmapped,
  no separate lint or build script. No changed documentation links.
- Round 4 ledger records both reviewers measured on the input (gpt-6.2-astra
  and gpt-6.2-sol), changes requested. No independent verdict on this correction
  from this worker. Installed, browser and original script replays assigned
  separately. Sol 4 remains a model of distinct canonical names, not an
  observed failure on ordinary symlinks. Coder responses closed-out with no
  new accepted residuals. Task open, agent closure withheld.

## Verify · round 4 candidate · 2026-12-16

- Scoped diff `c1cb631e3bf4`, reader `9df0bf750d40`, tests `ec9547ef8245`.
  Disposable fixtures, unmodified reader. Permitted loopback after EPERM.
  Used Node 24.13.0 for Playwright after Node 22 missed its module.
- Unchanged installed 17/17 and prior 18/18. Chromium 148.0.7778.96,
  independent tabs, single listener, both 18-entry manifests unchanged.
  Peak 32 workers, retirement refusal at 3074 ms.
- Sol 1 / R10 PASS. Exit 1 and missing marker gave 503. Chromium retained
  S-042, recovered without edits and accepted exit 3. Failed or omitted
  visible candidate gave matching detail 503, missing ID 404, one probe each.
  Explicit unresolved recovered. R17 PASS, hidden draft left cards visible.
- Sol 2 PASS. Five injected stat EIOs on directory, brief and sprint gave
  503, then both records returned.
- Sol 3 PASS. Real rename preserved inode, nanosecond mtime and bytes.
  Warm board and detail showed Done. All three label adds/removals matched.
- Sol 4 PASS. Native symlink and modeled distinct canonical names with real
  directory identities retained IDs and 16/16 reads after refusal. Real moves
  got new IDs.
- Sol 5 / R14 PASS. FIFO stall, healthy HTML/list/API 200 in 3/1/2 ms.
  Chromium rendered Healthy in 100 ms during a 3.5 s block, both Slow tabs
  recovered. Both polls pending and shared pool blocked, three picker pages
  gave 200. Replacement gave 404. Paired reloads shared one check, returned
  503 on EIO/timeout (49/3005 ms), then same-link 200 after each.
- Sol 6 PASS. Real server deadline 36.002 s, CLI exit 2, validation resumed
  648 ms later. No late entry in 20 polls. Shared validation gave exits 2/0
  and one usable registration.
- Sol 7 PASS. HEAD and candidate served exact edited override bytes in
  Chromium on reload, index and fresh GET before restart.
- Earlier readers failed exactly seven then three regressions. Current
  `node --test test/board-reader-host.test.js` 19/19 on Node 22 and 24.
  Saved green copies absent, so reran `npm test` alone on matching bytes.
  1000/1001 passed in 100.97 s, zero failures, opt-in benchmark skipped,
  module-type warning. All 19 in log. CLI bench, syntax, scoped whitespace,
  24 local links including Roadmap and vendored page hash/size passed.
  No external fetch. Release and prove-red unmapped. No lint/build scripts.
- Verification only. Concurrent round 5 ledger update untouched. No review
  or diversity claim. Decision log — none.

## Process review · round 5 · 2026-12-16

### Decision log · round 5

Relied on the sprint driver's ADR-055 relay of draft 7 and «Исправить все 7 в
0549» via Dot, 2026-12-16. No direct access to the owner channel. Plan blob
`dd0d09b16a513b0e7680fa6f75fc1dff88d72732` and input diff `c1cb631e3bf4`
matched. No accepted residual or settled rule in ADRs 041, 047, 052, 055,
057 or 058 suppresses either defect. No reversal of an earlier fix. Act on
both under standing approval. No separate discretionary calls.

- R18 · CORRECT, medium · Sol 1, §§5–6. One quoted visible filename
  stopped every card from loading. At `bin/fkit-board.mjs:365,381–389`,
  `selectActive` and `readBoards` now reject duplicate records and consume
  each key once after the substitutions in `claude/skills/fkit-status/dashboard.sh:96`
  (`fact_value`). Local correction to candidate matching. Kept R17's discovery
  rules and R3/R9/R10 failure handling. The shell can split an embedded LF
  before formatting. Confirmed refusal when no complete record exists and
  acceptance of a modeled single record produced with the formatter.
- R14 · CORRECT, medium · Sol 5, §§3–5. Prior HTML fixes left CLI registration
  using the listener's shared filesystem pool. A slow root caused a false
  conflict for a healthy one. At `bin/fkit-board.mjs:600,659,766,796`
  (`checkJoin`, `currentIdentity`, `register`, `publish`) reused the bounded
  child check for incoming and old pins. Shared by canonical path and both
  exact IDs. At most 16 join checks separately from 32 busy page checks,
  three seconds per check, charged until close. Kept worker validation,
  inaccessible-parent handling and live caller deadlines. Local extension
  of the existing isolation mechanism. Sol 4 remains a modeled pair of
  distinct canonical paths. Ordinary symlinks did not exhibit that failure.

### Evidence · round 5

- Node 24.13.0. Sandbox loopback EPERM, reran with permission. The two new
  cases in `test/board-reader-host.test.js:327,520` failed on the preserved
  `9df0bf750d40` reader. Quoted filename gave 503, healthy repeat exited 2.
  Corrected reader passed 21/21, including candidate collisions, missing
  records, recovery, healthy repeat and fresh joins during a blocked check.
- Real deadlines, copied probes with only the common reader digest updated.
  Server socket closed after 36.003 s, CLI exit 2. Worker resumed 682 ms
  later with no late registration in 20 polls. Overlap gave exits 2/0 and
  one validation. Separately, two slow joins shared one FIFO-blocked probe,
  failed in 3118/3119 ms, healthy repeat took 196 ms, same IDs on recovery.
- Final scoped diff `547322e4146a`, reader `c8e2d9917ec6`, test
  `25e635245dec`. Hashes checked before and after `npm test`. Exit 0 in
  107.496 s, 1002 passed of 1003, zero failures. Opt-in board benchmark
  skipped, module-type warning. Syntax and scoped whitespace passed.
  Release and prove-red unmapped, no lint or build script. No link edits.
- Round 5 measured by gpt-6.2-astra and gpt-6.2-sol on the input only.
  Both coder rows done. No new residual. Ledger remains in-review for
  the requested independent pass on the corrections. Installed and browser
  acceptance assigned to isolated Verify. No task closure, commit or push.

## Verify · round 5 candidate · 2026-12-16

- Scoped diff `547322e4146a`, reader `c8e2d9917ec6`, tests `25e635245dec`.
  Node 24.13.0, Playwright Chromium 148.0.7778.96. Disposable fixtures,
  unchanged reader, loopback permission after EPERM. Installed 17/17,
  prior 18/18, focused 21/21. One listener, independent tabs, both 18-entry
  manifests unchanged. Peak 32 workers, retirement refusal at 3105 ms.
  R4–R6 passed with modeled port 80, Back/pageshow/poll and invalid stale recovery.
- Sol 1 PASS. Exit 1 and missing marker gave 503, kept S-042, recovered
  without edits. Valid exit 3 accepted. Detail failed safely. R17/R18 passed
  hidden draft, quoted name, collisions, missing and duplicate records.
- Sol 2 PASS. Five injected stat EIOs gave 503, then both records returned.
- Sol 3 PASS. Real rename preserved inode, mtimeNs and bytes. Warm board
  and detail showed Done. All three label additions and removals matched.
- Sol 4 PASS. Native symlink and modeled distinct canonical paths with real
  identities each retained ID and 16/16 reads at capacity. Real moves got new IDs.
- Sol 5 / R14 PASS. FIFO stall, healthy HTML/list/API 200 in 3/2/5 ms.
  Chromium rendered Healthy in 101 ms during 3.5 s stall, both Slow tabs recovered.
  Busy reloads shared checks and recovered after EIO and timeout. Two Slow joins
  shared one blocked check, exited 2 at 3119/3118 ms and recovered the same ID.
  Healthy repeat and fresh join took 176/203 ms.
- Sol 6 PASS. Real socket deadline 36.009 s, exit 2. Worker resumed 668 ms
  later, no late entry in 20 polls. Shared validation gave 2/0 and one usable ID.
- Sol 7 PASS. HEAD and candidate reloaded exact edited override bytes in Chromium
  before restart, including index and fresh GET.
- Saved red logs matched 7/3/2 regression cases. Matching npm log included
  all 21, exit 0 in 107.496 s, 1002/1003 passed, opt-in benchmark skipped,
  module-type warning. No duplicate run. CLI bench, syntax, scoped whitespace,
  24 local links including Roadmap, unchanged vendor hash/size and MIT notice passed.
  No external fetch. Release/prove-red unmapped, no lint/build scripts.
- Verification only. No review or diversity claim. Decision log — none.

## Process review · round 6 · 2026-12-16

### Decision log · round 6

- R19 · CORRECT, low · Sol 1, draft 7 §§5–6. Relied on the sprint driver's
  ADR-055 relay of the approved plan and «Исправить все 7 в 0549» via Dot
  on 2026-12-16. No direct access to the owner channel. Plan blob
  `dd0d09b16a513b0e7680fa6f75fc1dff88d72732` and input diff `547322e4146a`
  matched. No settled residual or ADR covers assigning one file's record
  to another. No separate discretionary calls.
- The race needs two names with the same formatted key and a move during
  the probe. Only one poll was affected, since a vanished file already
  prevented caching. Local correction to R18 in `bin/fkit-board.mjs:370–393`
  (`dashboardKey`, `readBoards`). Marked duplicate keys from the complete
  open listing before filtering vanished files. Reused the failed-probe
  path for refusal and cache exclusion. Unique names still match, archived
  boards still use location and ordinary moves retain 0483's skip behavior.

### Evidence · round 6

- Node 24.13.0, loopback permission after sandbox EPERM.
  `test/board-reader-host.test.js:362` (“a vanished sprint”) changed which
  file was present around the real dashboard call in a disposable fixture.
  Preserved reader `c8e2d9917ec6` returned 200 instead of 503. Corrected
  reader returned 503 then 200 with only S-009, Sprint 9, Done alongside
  Backlog. Focused suite 22/22, including R18.
- Scoped diff `dcfbd138c02f`, reader `c448c34fabe8`, test `4de7f849a932`.
  Hashes matched before and after testing. Syntax and scoped whitespace
  passed. `npm test` exit 0 in 106.607 s, 1003/1004 passed, zero failures,
  opt-in benchmark skipped, module-type warnings. Release and prove-red
  unmapped, no lint/build script or link changes.
- No new residual. Ledger stays in-review. Both measured reviewers
  (gpt-6.2-astra and gpt-6.2-sol) covered the input only. Separate Verify
  and Reviewer passes pending. No repeated manual probes, closure, commit or push.

## Verify · round 6 candidate · 2026-12-16

- Diff `dcfbd138c02f`, reader `c448c34fabe8`, tests `4de7f849a932` matched.
  Node 24.13.0, Playwright Chromium 148.0.7778.96, disposable fixtures only,
  loopback permission after EPERM. Installed 17/17, prior 18/18, focused 22/22.
  One listener, independent tabs, both 18-entry manifests unchanged, peak 32 workers.
- Sol 1 PASS. Exit 1 and missing marker gave 503, kept S-042 and recovered
  without edits. Valid exit 3 updated normally. R19 collision gave 503 then
  200 with only S-009 Done alongside Backlog.
- Sol 2 PASS. Five injected stat EIOs gave 503 then 200 with both records.
- Sol 3 PASS. Real rename preserved inode, mtimeNs and bytes. Warm board and
  detail showed Done. Plan, review and worklog labels tracked each add/remove.
- Sol 4 PASS. Native symlink and modeled distinct canonical paths with real
  filesystem identities each kept the ID and 16/16 reads. Real moves got new IDs.
- Sol 5 PASS. During FIFO stalls Healthy HTML/list/API took 4/3/4 ms.
  Chromium rendered Healthy in 108 ms, both Slow tabs recovered after 3.5 s.
  Busy reloads recovered from EIO and timeout. Paired Slow joins refused
  at 3113 ms each, retry kept ID. Healthy repeat/new join took 175/197 ms.
- Sol 6 PASS. Real server deadline 36.002 s, exit 2, worker resumed 676 ms later.
  No late entry in 20 polls. Shared validation gave exits 2/0 and one usable ID.
- Sol 7 PASS. HEAD and candidate reloaded exact edited custom HTML before
  restart in Chromium, including index and fresh GET.
- Saved red cases 7/3/2/1 matched passing tests. Reused matching npm test log,
  exit 0 in 106.607 s, 1003/1004 passed, opt-in benchmark skipped, module-type
  warning. Syntax, scoped whitespace, 24 local links, vendor hash/size and MIT
  notice passed. No external fetch. Release/prove-red unmapped, no lint/build
  scripts. Verification only. No review or diversity claim. Decision log — none.

## Process review · round 7 · 2026-12-16

### Decision log · round 7

- R19 continued · CORRECT, low · Sol 1, draft 7 §§5–6. Relied on the sprint
  driver's live Dot approval relay for draft 7 and «Исправить все 7 в 0549».
  No direct access to the owner channel. Plan blob `dd0d09b16a513b0e7680fa6f75fc1dff88d72732`
  and input diff `dcfbd138c02f` matched. No applicable accepted residual or ADR.
- The dashboard splits records on LF and fields on tab before formatting
  (`claude/skills/fkit-status/dashboard.sh:600`, `for _r in $_recs`). Reproduced
  both with real Bash. Sprint 9 inherited Sprint 8's ID and status with LF,
  and got “Sprint 8” as its status with tab. Both require a colliding name
  and a mid-probe move to pass the old checks. One poll can publish bad data.
- Local in-plan fix in `bin/fkit-board.mjs:374–400` (`readBoards`). Check the
  original open listing before the probe, ignore unsafe candidate mappings
  and reuse failed-probe refusal and cache exclusion. Both separators broke
  the same mapping, so the same guard covers both. Kept quote substitution,
  archive handling and ordinary move behavior. No other discretionary calls.

### Evidence · round 7

- Node 24.13.0. Sandbox listen EPERM, reran with loopback permission.
  `test/board-reader-host.test.js:362–401` (`checkVanishedSprint`) switches
  files around the actual dashboard call. Before editing the reader, `cmp`
  matched the preserved round 7 copy. Both new tests failed with 200
  instead of 503. Unique quote and quote collision passed.
- Corrected reader, `node --test test/board-reader-host.test.js` 24/24
  passed in 9.096 s, module-type warning. All three races refused the
  board with 503 and reported a failed check on replay. The next settled
  board returned 200 with only S-009, Sprint 9, Done alongside Backlog,
  then the check passed. Syntax and scoped whitespace passed.
- Scoped diff `1a7285a23fef`, reader `64e0cd470e9d`, test `9b9109d35c4f`.
  No new residual. Ledger in-review. Measured gpt-6.2-astra and gpt-6.2-sol
  reviewed the input only. Full npm test and probes assigned to Verify.
  Fresh independent review pending. No closure, commit or push.
## Verify · round 7 candidate · 2026-12-16

- Scoped diff SHA-256 `1a7285a23fef9e9b53bd62fc7762779715761d7b54d21cdd156cb8e6e7f6eba2`.
  Reader `64e0cd470e9dabfdd44f907bf16660348775b9e416433b815ee41d8744fbabcc`,
  tests `9b9109d35c4f`. Fresh disposable copies, loopback permission after EPERM.
- Node 24.13.0, fresh `npm test` exit 0, 1005/1006 passed in 109.414 s
  (120 s budget), opt-in benchmark skipped, module-type warning. Focused
  24/24, all names green in both runs. Preserved readers reproduced 7/3/2/1/2
  failures with current tests. Cases 23/24 (LF/tab) both returned 200 on round 7.
  Candidate refused quote, LF and tab races with 503, check failed on replay,
  then 200 with only S-009 Done alongside Backlog and a passing check.
- Unchanged installed 17/17, prior 18/18. Chromium 148.0.7778.96, one listener,
  independent tabs, both 18-entry manifests unchanged. Peak 32 workers.
  Modeled port 80, Back/pageshow/poll and malformed stale recovery passed.
- Sol 1 PASS. Exit 1 and missing marker gave 503. Chromium kept S-042 and
  disabled creation, recovered without edits and accepted valid exit 3.
- Sol 2 PASS. Five injected stat EIOs on brief, task directory and sprint
  gave 503, then 200 with both records.
- Sol 3 PASS. Real rename retained inode, mtimeNs and bytes. Warm board and
  detail showed Done. Plan, review and worklog labels followed all six changes.
- Sol 4 PASS. Native symlink and modeled distinct canonical paths with real
  directory identities each kept the ID and 16/16 reads after refusal.
  Real moves got new IDs.
- Sol 5 PASS. One filesystem thread, FIFO stall. Healthy HTML/list/API 200
  in 4/3/5 ms. Chromium rendered Healthy in 95 ms, both Slow tabs recovered
  after 3.5 s. Busy reloads recovered from EIO and timeout. Paired joins
  refused in 3108/3109 ms, retry kept ID. Healthy repeat/new join 166/205 ms.
- Sol 6 PASS. Real deadline 36.002 s, CLI exit 2. Worker resumed 679 ms
  later, no late entry in 20 polls. Shared validation gave 2/0 and one usable ID.
- Sol 7 PASS. HEAD and candidate served exact edited custom HTML on Chromium
  reload, index and fresh GET before restart.
- CLI bench, syntax, scoped whitespace, 24 local links including Roadmap,
  unchanged vendor hash, size and MIT notice passed. No external fetch.
  No automated docs coverage, release/prove-red unmapped, no lint/build scripts.
  Verification only. No review or diversity claim. Decision log — none.

## Process review · round 8 · 2026-12-17

### Decision log · round 8

- R19 continued · CORRECT, low · Sol 1 and 3, draft 7 §§5–6. Relied on the
  sprint driver's live approval relay and the explicit 2026-12-17 R19 ruling.
  No direct owner channel. No matching settled decision or new residual.
  The wrong card requires a collision during a narrow interval, but can
  persist across polls. No other finding reopened.
- Localized fix in `bin/fkit-board.mjs:261` (`sprintDirectoryVersion`),
  `:482` (before `listBoardFiles`) and `:398` (after `readIfPresent`).
  The dashboard can see an entirely different set of names between scans.
  Compare device, inode, mtimeNs and ctimeNs with bigint stats. If changed,
  discard open mappings and use existing probe failure handling, including
  cache exclusion at `:512` (`!probeFailed`). A second scan of names alone
  misses a restored listing. No second probe or added filename rules.
- Any surviving open card could receive a transient record, so even a benign
  directory change during that refresh can require the next poll. With no
  surviving open record to assign, keep 0483's skip without caching. No
  guarantee for swaps leaving every observed directory field identical.
  No other discretionary changes.

### Evidence · round 8

- Node 24.13.0, real temporary files and Bash dashboard. Only timing was
  controlled around the subprocess. No modeled stats, probe output or cache.
  Input scoped diff `1a7285a23fef`, reader `64e0cd470e9d` matched the
  preserved round 8 reader by `cmp` before the regression run.
- Direct reader script, quote and LF before
  `dirChanged=true fileSame=true S-008/Sprint 9/In progress -> S-008/Sprint 9/In progress probes=1`.
  Tab before `dirChanged=true fileSame=true S-009/Sprint 9/Sprint 8 -> S-009/Sprint 9/Sprint 8 probes=1`.
  Swapping individual files instead changed their metadata and recovered
  on poll two. After the fix, all six swaps returned
  `Dashboard probe failed -> S-009/Sprint 9/Done probes=2`.
  Moving away the sole open file still gave
  `empty -> S-009/Sprint 9/Done probes=2` before and after.
- `test/board-reader-host.test.js:408–437` (“collision after the scan”)
  swaps directories just for the dashboard and restores the original before
  the read. Sandbox listen EPERM, reran with loopback permission. Before,
  `pass 0`, `fail 3`, actual `[ 200, true, [ [Array] ], 'x' ]` in all three
  cases. After, board 503, replay check false, settled card S-009 / Sprint 9 /
  Done and `xxx` (three calls for three requests). R18 unique quote and all
  earlier collisions passed. `node --test test/board-reader-host.test.js`
  gave `pass 27`, `fail 0`, `skipped 0`, `duration_ms 9903.738417`.
  Module-type warning. Both syntax checks and scoped whitespace passed.
- Scoped diff SHA-256 `4cd18c2acefb6cd8eeb4d9a474a19b7bcd20d13f9c3e0361825e6353a70c8bec`,
  reader `6ad456139217`, tests `f104486c902c`. Ledger in-review.
  Round 8 gpt-6.2-astra and gpt-6.2-sol measured the input in memory.
  Lead retains fresh independent review and Verify's full npm test and probes.
  Release and prove-red unmapped. No lint/build scripts. No closure, commit or push.

## Verify · round 8 follow-up · R19 only · 2026-12-17

- Before and after, scoped diff SHA-256 `4cd18c2acefb6cd8eeb4d9a474a19b7bcd20d13f9c3e0361825e6353a70c8bec`,
  reader `6ad456139217cd32029da886e4cf47d37ce8c983af0b9f1c2f9056029ac830dc`,
  host tests `f104486c902c`. Both syntax checks and scoped `git diff HEAD --check` passed.
- Node 22.19.0 with loopback permission. Fresh `npm test` exit 0 in 107.29 s
  (120 s budget), 1008/1009 passed, zero failures, opt-in benchmark skipped.
  Separate host suite 27/27 and dashboard contract 205/205. Module-type warning.
- Isolated current regressions failed 3/3 on preserved reader `64e0cd470e9d`,
  passed 3/3 on candidate. Independent reader and HTTP probes used real files,
  Bash dashboard, metadata and cache. Only timing was forced by swapping sprint
  directories during the probe. Listed file inode, size, mtime and ctime held.
  Before, quote and LF cached S-008 / Sprint 9 / In progress, tab cached
  S-009 / Sprint 9 / Sprint 8. HTTP 200, check true, one probe until file change.
- After, all three returned 503, replay check false, then 200 with S-009 /
  Sprint 9 / Done. Repeat poll and healthy check held at three probes total.
  No foreign ID or status in failed, recovered or cached responses (3/3).
  No dedicated 0483 suite remains. One manual task move before brief read
  skipped that poll, then list and detail showed done on both readers.
- Round 8 input review only per `review.md`, run `26e745e4-ab83-48ad-b446-ebd54e154083`,
  primary selected `gpt-6.2-astra`, adversarial selected/returned `gpt-6.2-sol`.
  No new review, installed or Chromium rerun. Lead retains candidate review.

## Process review · round 9 · R19 revision · 2026-12-17

### Decision log · round 9

- R19 continued · CORRECT, low. The sprint driver relayed draft 7 approval
  (2026-12-16 14:15:52 UTC, text via Dot) and the 2026-12-17 R19 ruling.
  Relied on that relay. No direct owner channel. No settled match or new
  residual. Both defects were local to the R19 guard, within §§4–6 and 9.
- R19 · A temporary link redirected Bash without changing the original
  directory's timestamps. Resolve the directory before enumeration and pass
  that path to the single probe (`bin/fkit-board.mjs:261` `sprintDirectory`,
  `:490` `const probe`, `:390` `probe.path`). Keep logical board paths and
  compare directory identity and timestamps on return. An initial version
  threw ENOENT when sprints was already missing. Preserved the prior check
  diagnostic by letting dashboard.sh report that absence. Verified against
  the saved round 9 reader. No protection claimed against arbitrary path
  races or replacements indistinguishable by the observed metadata.
- R20 · CORRECT, low. The R19 guard covered reads after the dashboard had
  finished. End it immediately after selectActive (`:392` `const changed`),
  even when no open card survives. This restores 0483 skip, no cache and one
  detail retry for later moves. No new retry on a failed probe. No other
  findings reopened or discretionary changes.

### Evidence · round 9

- Input scoped diff `4cd18c2acefb`, reader matched saved round 9 by cmp.
  Node 24.13.0, real files, symlinks, Bash and cache. Only timing controlled.
  Compared direct reads with the preserved round 8 reader and ran HTTP
  regressions in `test/board-reader-host.test.js:439` (“transient sprint
  symlink swap”) and `:472` (“post-probe sprint archive”). Sandbox listen
  EPERM, repeated with loopback permission. Before the fix 4/4 failed.
- Quote and LF returned S-008 / Sprint 9 / In progress twice. Tab returned
  S-009 / Sprint 9 / Sprint 8 twice. After, all three returned S-009 /
  Sprint 9 / Done twice, one probe per pair. Existing direct directory
  swaps still refused the mixed refresh and recovered.
- Archive before reading sprint markdown with Backlog present, before →
  after. Board 503 → 200 with Backlog alone, Backlog detail 503 → 200,
  check false → true, moved detail 404 → 200 Done. Direct reads confirmed
  two calls for moved detail as in round 8. Separately, archiving the sole
  open sprint during the probe failed that snapshot after one call and
  recovered on the next. Missing-directory check matched the old diagnostic.
- Final `node --test test/board-reader-host.test.js` passed 31/31, zero
  skipped, 10735.683333 ms. Module-type warning. Both node syntax checks
  and scoped whitespace passed. Five-file diff SHA-256
  `a94aad94d850f348e4a54714117b885ebaec36573b49b40265a6263d65effa6f`,
  reader `d76c554f94d0`, host tests `57857f07345e`. Ledger in-review.
  Lead retains full npm test, Verify and fresh review. No installed or
  browser rerun in this focused pass. Release and prove-red unmapped.
  No separate build or lint. No closure, commit or push.

## Verify · round 9 follow-up · R19 and R20 · 2026-12-17

- Before and after, five-file diff SHA-256 `a94aad94d850f348e4a54714117b885ebaec36573b49b40265a6263d65effa6f`,
  reader `d76c554f94d0342319b482fc595681d0f652bbfae97d1b0258290328ffaa09b9`.
  Both Node syntax checks and `git diff --check HEAD` passed.
- Node 24.13.0, loopback permitted after sandbox EPERM. Fresh `npm test`
  exit 0 in 109.03 s (120 s budget), 1012/1013 passed, 0 failed, opt-in
  benchmark skipped. Separate host 31/31 and dashboard contract 205/205.
  Module-type warnings.
- Isolated HTTP regressions failed as expected on round 8 (3/3 direct)
  and round 9 (3/3 symlink, 1/1 archive), passed 7/7 on candidate.
  Independent reader probes used real Bash, files, links and cache.
  Hooks controlled swap and move timing only. No race-proof isolation claim.
- R19 · Round 8 direct and round 9 symlink swaps cached S-008 / Sprint 9 /
  In progress for quote and LF, S-009 / Sprint 9 / Sprint 8 for tab.
  Checks passed incorrectly. Final direct swaps gave 503, replay check false,
  then 200 with S-009 / Sprint 9 / Done and healthy check, three probes
  including recovery. Link swaps kept that correct card from the first 200,
  one probe. Extra HTTP body checks 6/6 clean through warm polls.
- R20 · Post-probe archive, round 9 → final. Board 503 → 200 Backlog only,
  Backlog detail 503 → 200, check false → true, moved detail 404 → 200 Done
  on second probe. Next poll saw Done or In progress if restored before it.
  No dedicated 0483 suite remains. Four manual task moves passed, including
  skip then reload, same-path restoration and cold and warm detail retries.
- Verify only. No installed or Chromium rerun, review or closure in this pass.

## Process review · round 10 · 2026-12-17

### Decision log · round 10

- Sprint driver relayed “Approve draft 7 and implement 0549” (text via Dot,
  2026-12-16 14:15:52 UTC) and the 2026-12-17 R19 ruling. Relied on that
  relay without an independent owner channel. Both remaining defects are
  low, CORRECT and local to the approved guard and tests (§§4–6, 9).
  No settled match, new residual or other discretionary change.
- R19 / X1 · A single rename after the directory sample can pair the old
  record with new Markdown. Compare device, inode, size, mtime and ctime
  with the scan across each open file read, including a fresh drawer read
  from a warm snapshot. Use exact decimal values in the cache key. Refuse
  mismatches and discard the cache (`bin/fkit-board.mjs:274` `boardFileVersion`,
  `:390` `readBoardFile`, `:579` `text: full`). No race-proof guarantee.
- R20 / X2 · With no surviving open file there is no dashboard record to
  pair. Kept the sample at `:407` `const changed` and gated its effect at
  `:422` `changed && present.some`. Preserved the 0483 skip, no cache and
  bounded retry. A directory check after all reads would break the earlier
  Backlog case. Failed probes still receive no retry in the same request.

### Evidence · round 10

- Input five-file diff `a94aad94d850`, reader identical to saved round 10.
  Real files and Bash with hook-controlled timing, Node 24.13.0. Sandbox
  listen EPERM, repeated with loopback permission. Both new HTTP regressions
  failed before and passed after (`test/board-reader-host.test.js:497`
  “same-name sprint replacement”, `:524` “archiving the only open sprint”).
  Replacement board / check / warm detail went from 200 / true / 200 to
  503 / false / 503. Sole archive went from 503 / false / 404 in one detail
  probe to 200 with task 0001 and no sprints / true / 200 Done in two.
- Compared saved rounds 8–10 and candidate directly. Round 10 produced
  S-009 / Sprint 8 / Done on atomic replace and persistent directory link
  switch. Its warm S-009 drawer included Sprint 8 Markdown. Candidate
  refused all three, recovered S-008 / Sprint 8 / In progress on the next
  read and reused it without a third probe. Simulated failed probe with a
  real archive took one call, then recovered on the next request.
- Host 33/33 including all seven earlier cases, dashboard contract 205/205,
  both Node syntax checks and scoped whitespace passed. Module-type warning.
  Five-file diff SHA-256 `b83fcf9f4a881a30bcc4a9e647f1af96da9fe50634cdb8bc84bfde200018a220`,
  reader `79d5bedfed10`, host tests `1af59dbeea61`. Ledger in-review.
  Lead retains full npm test, Verify and fresh review. No installed or browser
  rerun in this focused pass. Release and prove-red unmapped. No separate
  build or lint. No closure, commit or push.

## Verify · round 10 follow-up · R19 and R20 · 2026-12-17

- Before and after, five-file diff SHA-256 `b83fcf9f4a881a30bcc4a9e647f1af96da9fe50634cdb8bc84bfde200018a220`,
  reader `79d5bedfed1011faff4b4deb8e7e2b337b1a3444c963dbebd173a6cfa7317831`.
  Both Node syntax checks and scoped `git diff --check HEAD` passed.
- Node 24.13.0, loopback granted after sandbox EPERM. Fresh `npm test`
  exited 0 in 109.87 s of 120 s. 1014/1015 passed, zero failures, opt-in
  benchmark skipped. Module-type warnings. Separate host 33/33, dashboard
  contract 205/205, host move subset 6/6 (no dedicated 0483 suite).
- Isolated HTTP regressions failed as expected on rounds 8/9/10 (3/4/2
  respectively), passed 9/9 on candidate. Independent HTTP probes used
  real Bash, files, renames and links. Hooks controlled timing and counted
  calls. Trusted local moves only, no race-proof guarantee.
- R19 · Quote, newline and tab swaps cached mixed cards with healthy checks
  on round 8 direct and round 9 symlink. Candidate direct gave 503, replay
  check false, then S-009 / Sprint 9 / Done and healthy check (three probes).
  Links kept that card from poll one (one probe). No foreign ID or status
  through warm polls and details in any of the six cases.
- X1 · Same-name replacement mixed S-009 / Sprint 8 / Done and put Sprint 8
  text in the warm S-009 drawer on round 10. Board / check / warm detail
  went from 200 / true / 200 to 503 / false / 503. Next poll recovered
  S-008 / Sprint 8 / In progress. Warm poll and detail reused it.
- R20 · Post-probe archive (round 9) and sole sprint archive during probe
  (round 10) went from 503 / false / 404 to 200 / true / 200 Done on probe
  two for detail. Both kept task 0001. Backlog and its drawer survived the
  first case. X2 had no sprints, dashboard exit 3, valid marker, zero candidates.
- Verify only. No installed or Chromium rerun, review, closure or scope change.
