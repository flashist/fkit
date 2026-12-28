# 0571 — Review model diversity

## Standalone implementation · 2026-12-28

- Driver `fkit-lead`, ADR-055. Owner ruling relayed verbatim in the brief, live Codex chat 2026-12-28.
- Brief blob `13daa769c721f701432d74176859ff92dc19f1a3`. Approved plan in `plan.md`, 4677 UTF-8 bytes, blob `fdb78b1706505fe3706f16d1710be67c16d3be4a`.
- Plan review off — ordinary ad-hoc consultation without a driver switch. Architect supplied feasibility guidance.
- Question via `fkit_ask_owner` — “Approve the six-step 0571 plan (fdb78b17), decision record and wiki update for warning-only model diversity? No live runs or task moves.”
- Owner answer via `fkit_ask_owner` at 2026-12-28 09:07:27 UTC — “Approve 0571”
- No live loop, historical change of authority, task move, settings change, commit or push.

## Build · 2026-12-28 · ordinary ADR-055 delegation

Rechecked the unique brief, approved plan blob, Coder ownership, Backlog row and no dependencies.
Captured staged, unstaged and untracked baselines and private working preimages before editing.
No competing edits on the scoped paths observed. Existing changes, including 0555–0570, retained.
ADR-065 and wiki updates belong to separate workers. This Build changes future sessions only.

### Decision log

- Applied the owner's 2026-12-28 ruling and ADR-065. In `codex/server.mjs` immediate results and
  `fkit_wait` share one worker-error decision. The nested dispatcher has only a primary request.
  Report provisional uncertainty and the leaf runtime model. The caller compares same-run evidence
  with the enclosing reviewer's model. Semantic relevance and identity reconciliation are
  instructional. Neither uses a guess from settings or a parser of free-form findings. No change
  to model selection (0557).
- Aligned `codex/materialize.mjs`, the five approved role sources and nine procedures. Two usable
  current passes with shared or unverified models keep the partial verdict, banner, reason,
  findings and per-pass evidence throughout processing and authorized Producer handoff.
  Kept unusable-pass, verification, judgment, approval, mover and close-verification gates.
  Bumped the bound policy to `ADR-064/v2` without migration. Start fresh sessions after updating.
- Updated root, Claude and Codex guides, root instructions outside managed blocks, project
  README, brief and architecture, scaffold README and manifest, and existing dispatcher assertions.
  Older conflicting clauses apply prospectively as described in the Codex guide. No older task,
  approval, review record, status or independent live-use limit changed.
- No additional discretionary fixes. Implementation-only unified diff against working preimages
  (27 paths, excluding this log), SHA-256 `6734010bcb46388e82c36461c35e48e0624ac48baca0945fb2f592d2f77cdcb6`.

### Verification authority and use

Live Codex Lead, `fkit_ask_owner`, 2026-12-28 09:12:56 UTC, relayed by Lead.

> Allow 0571 verification outside the sandbox for local listeners and process listing, once each for node --test test/codex-runtime.test.js and npm test? No live work or permanent permissions.

> Allow both test commands

Used `require_escalated` once per command for test listeners and process listing. No retry,
permanent grant or remaining scope. Other checks sandboxed. Darwin 27.2.0 arm64, Apple M4 Pro,
14 cores, Node v24.13.0. Both runs on a busy machine. Start load averages below are 1/5/15 minutes.
Wall times are the Node runner's `duration_ms`.

- `node --test test/codex-runtime.test.js` at 09:21:57 UTC, load 31.54/35.02/27.06.
  Exit 0, 45 passed, 0 failed, 0 cancelled, 0 skipped, 117589.194083 ms.
- `npm test` at 09:24:03 UTC, load 39.51/35.98/28.47.
  Exit 0, 1057 passed, 0 failed, 0 cancelled, 1 skipped (opt-in board snapshot benchmark,
  `FKIT_BOARD_BENCH=1` not enabled), 124173.239959 ms. Includes the changed dispatcher case and
  `0284/no-stray`, both passed. Exceeded 120 s by 4.173239959 s on this busy Mac.
  ADR-057 D10 idle-Mac and CI timings unverified. Both commands emitted Node's
  `MODULE_TYPELESS_PACKAGE_JSON` warning.

### Sandboxed checks and limitations

- `npm run generate:manifest` produced 100 entries. One addition, no removals. Both managed
  blocks unchanged. Four new relative link targets resolved, including anchors. Checked the
  conflicting clauses against all four older briefs. Syntax checks on both changed modules and
  the test file and scoped whitespace checks passed. No new test file.
- Disposable setup compared canonical Claude roles and skills, fresh Codex replacements, both
  reviewer/coder ledger schemas, scaffold and all 14 role/runtime prompt combinations.
  Fresh v2 accepted. Missing or v1 launch, mixed skills and byte drift rejected. The isolated
  existing plan validator accepted partial and fallback records and rejected six inconsistencies.
- Stub CLI through the real dispatcher, 17 cases including unknown primary, selector collisions
  and mismatches, immediate and waited responses, enclosing models, failure, signal, cancellation,
  truncation and empty output. All expected transport outcomes observed. Stale or irrelevant
  text can be transport-successful and still fails the review instructions.
- Instruction checks plus a disposable simulation per client and loop, 13 green and 23 stop
  cases per combination. Covered unknown, shared and distinct identities, behavioral versus
  reasoning-only evidence, separate fallback, simulated marked Producer close and sprint
  progression. Missing, failed, cancelled, empty, truncated, stale or irrelevant output on
  either side, missing plan pass, red checks, unresolved findings, judgment, missing approval,
  unauthorized mover and missing or failed close evidence retained their simulated stops.
  This models the rules only. Live agent behavior remains unverified.
- Release and prove-red skipped because their paths are unchanged. No real forms, live loops,
  settings or sandbox changes, task moves, staging, commit or push. Lead arranges independent
  review under the active session's launch rules. No readiness decision for 0569.

## Process-review · round 1 · 2026-12-28

**🟡 Partial review — confirmed shared model**
⚠️ [NOT model-diverse — INCOMPLETE] Lead reports enclosing Reviewer and fresh adversarial
Reviewer both ran `gpt-6.3-astra` with default requests. Both measured. The primary ran
`node --input-type=module` (nine result pairs and dispatch probes). The leaf ran `node -e`
(eight pairs and validator probes) and `node --input-type=module -e` (generation and policy
checks). Both reproduced R1–R2. See [review.md](review.md) § Round 1 evidence. Original
reviewer text retained. Lead will route the enclosing evidence to Reviewer for the addendum.

Ordinary Lead delegation under ADR-055 D5. The relayed “Approve 0571” via `fkit_ask_owner`
at 2026-12-28 09:07:27 UTC matches the standalone record and exact approved plan above.
This relies on the relay. No loop or new owner decision. Verified the brief, board, no
dependencies, plan, round 1 ledger blob `180ab7b3063865fb19bf407849ed747910538578` and
all 28 Build output blobs before edits. No settled residual, ADR conflict, prior response
or oscillation. Three new defects. Ledger remains `in-review` for independent re-review.

### Decision log

- R1 · CORRECT, medium. A contradictory completion record is needed. The dispatcher already
  flags transport errors. In both writing phases the validator accepted the explicit failure
  alongside either completed outcome for nonempty exit failure, signal, cancellation and
  truncation. Extended `codex/server.mjs:91` (`failure`) to reject that live status. Kept
  separately labelled successful fallback and failed-attempt history distinct in
  `claude/skills/fkit-plan-task/SKILL.md:81` (“explicit failure contradicts completion”).
  Localized required-pass validation under plan steps 2–3. No fallback exemption for live errors.
- R2 · CORRECT, medium. Keeping the ordinary dispatcher's provisional banner blocked a
  verified-distinct record in both phases. `codex/server.mjs:528` (“Dispatcher context”)
  now gives comparison instructions for ordinary calls. `fkit-plan-task` (“provisional
  comparison instructions”) records the reconciled verdict and retains every round banner.
  Localized under steps 2–3. No change to nested warnings, model selection or partial validation.
- R3 · CORRECT, low. Relay could already reconcile identities but the header lacked a return
  path. Lead and Coder now return matching runtime evidence to Reviewer. Stateful review
  Step 0 records a same-round addendum above findings, preserving originals. Processing
  carries the comparison forward. Localized step 3 ownership clarification. No new pass,
  owner interaction or gate for identity alone.
- No other autonomous decisions or new residuals.

### Sandboxed verification

- `node --test --test-name-pattern='^review dispatcher rejects foreign skills|^Lead binds a writing intent' test/codex-runtime.test.js`
  passed 2/2. Node emitted `MODULE_TYPELESS_PACKAGE_JSON`. Syntax checks on the server and
  runtime test passed. Scoped whitespace passed.
- Disposable offline Node probes reproduced both dispatch defects before edits. After edits
  86 in-memory `dispatchRecord` checks across Build and Process-review passed with synthetic
  records, simulated reads and fresh policy checks. Included both outcomes, failure modes,
  shared, unknown and distinct models, genuine partial history, labelled fallback, quoted
  findings and live contradictions. Ten simulated immediate/waited result pairs matched.
  Four separate stub-CLI calls through the actual server passed, success and failure via
  immediate return and `fkit_wait`. Reused those outputs in the record checks.
- Checked canonical and freshly generated instructions, Lead/Coder for both clients, ledger
  ownership, fresh v2 acceptance and v1 rejection. A temporary schema probe initially compared
  role-specific ownership annotations literally and failed. Corrected the probe only. Shared
  fields match and each template is byte-identical to its own preimage. R3 verification is
  instructional. No live review behavior or actual close tested.
- Full runtime file and `npm test` withheld per Lead. Previous permissions consumed. Earlier
  results predate these edits. Release and prove-red paths unchanged. No live loops, real
  forms, settings changes, permission expansion, moves, staging, commit or push.

## Process-review · round 2 · 2026-12-28

**🟡 Partial review — confirmed shared model**
⚠️ [NOT model-diverse — INCOMPLETE] Lead reports both round 2 runtime models as
`gpt-6.3-astra`. Both requested runtime defaults. Both passes usable and measured.
Primary `node --input-type=module` exited 0 with nine simulated pairs, 56 dispatch controls
and 42 follow-up assertions per version. Fresh read-only adversarial
`node --input-type=module -e` passed 14 pairs and 52 dispatch assertions per version.
Both reproduced R4 and R5. See [review.md](review.md) § Round 2 evidence. Lead will route
the enclosing result to Reviewer for the same-round addendum. Reviewer text unchanged.

Standalone Lead delegation under ADR-055 D5. Relied on the relayed “Approve 0571” via
`fkit_ask_owner` at 2026-12-28 09:07:27 UTC for the exact plan above. Verified unique
Backlog brief, row, Coder ownership, no dependencies, plan and round 2 ledger blob
`73d13b795fbf9ca4d51774e2833af942df2390f1`. Checked the other seven round 1 output
blobs. Only R4 and R5 lacked responses. No settled residual or ADR suppresses either.
Both defects have local fixes under plan steps 2–3 and ADR-065 D1–3. No policy change,
new residual, other autonomous decision or reversal of R1–R3. Ledger stays `in-review`.

### Decision log

- R4 · CORRECT, medium. A matching but contradictory record with a bulleted exit-1
  failure passed both completed outcomes in both writing phases. The original tool error
  and the driver's stop remain. Updated `codex/server.mjs:78–82` (`reviewStatus`) to
  recognize leading Markdown list and emphasis markers on live statuses. This extends
  R1's existing required-pass check. Quoted findings and separate successful fallback
  with fenced diagnostics remain valid.
- R5 · CORRECT, low. Both phases accepted a full outcome with a combined partial verdict
  in current or earlier round details. R2 exposed a pre-existing gap. Before R2 the
  separate provisional banner incidentally caught that contradiction and also blocked
  truthful distinct-model records. Kept R2's neutral dispatcher instructions. Updated
  `codex/server.mjs:78–87` (`reviewStatus`, `partialBanner`) to recognize the actual
  yellow verdict, including emphasized and list forms. The existing round and overall
  checks still accept correctly labelled partial history. This corrects coverage reporting
  without changing pass requirements or making model diversity a close gate.

### Sandboxed verification

- Offline `node --input-type=module` probes reproduced both defects before edits. Compared
  Build and round 1 preimages with round 2 in 15 status checks. Final 616/616 in-memory
  `dispatchRecord` checks passed across Build and Process-review with simulated reads,
  synthetic records, fresh v2 skills, v1 rejection and retained immediate and waited
  fixture outputs. Included inline and separate details, current and earlier rounds,
  quoted findings, fenced diagnostics, fallback, ordinary success, failure, stale hashes,
  missing passes, approvals and partial history. No live dispatch or close. This checks
  recognized status formats only. Drivers still assess relevance and usability.
- One candidate probe expected an invalid extra space after the required mode delimiter
  to pass. Corrected the expectation and retained strict syntax. Four additional checks
  then exposed missed closing double underscores. Extended emphasis recognition and
  reran all cases, including word and filename boundary controls.
- `node --test --test-name-pattern='^review dispatcher rejects foreign skills|^Lead binds a writing intent' test/codex-runtime.test.js`
  passed 2/2 on the final source. Node warned `MODULE_TYPELESS_PACKAGE_JSON`.
  `node --check codex/server.mjs` and scoped whitespace passed. No permanent test added.
- Full runtime file and `npm test` withheld per Lead. Previous grants consumed and earlier
  results predate these fixes. Lead arranges fresh full checks and independent re-review.
  Release and prove-red paths unchanged. No real forms, live loops, permission expansion,
  settings changes, moves, staging, commit or push.

## Process-review · round 3 · 2026-12-28

**🟡 Partial review — confirmed shared model**
⚠️ [NOT model-diverse — INCOMPLETE] Both usable passes reported `gpt-6.3-astra`,
both requested runtime defaults and both measured behavior. The enclosing round 3
Reviewer header supplied by Lead matches the reviewer-owned addendum (Codex 0.180.0,
exit 0, uncancelled, untruncated). Original unknown evidence and all three rounds'
warnings retained. See [review.md](review.md) § Round 3 evidence.

- Primary `node --input-type=module -` exited 0. Five historical attempts, nine
  simulated response pairs and 268 dispatch checks per version.
- Fresh read-only adversarial `node --input-type=module -e` passed 246 checks
  before and 340 after. Both reproduced R4–R5 before and verified the fixes.
  These were simulated dispatch checks. Live agent behavior remains unverified.

### Decision log

- Autonomous fixes and obvious-winner calls — none. Ordinary ADR-055 D5 Lead relay,
  “Approve 0571” via `fkit_ask_owner` at 2026-12-28 09:07:27 UTC for the plan above.
  Unique Backlog brief, row, Coder ownership, no dependencies and plan rechecked.
- ADR-034 ledger closeout only. Five completed responses, no new finding, suppression,
  regression, frontier decision or residual. Rechecked `codex/server.mjs:78–98`
  (`reviewStatus`, `partialBanner`, `failedPass`), round and attempt guards at
  `:129` and `:158`, provisional context at `:530–536` and the R3 same-round addendum
  instructions. Ledger blob `6835ccb9412bb7f87f2a2aec850f82bc63faac7d` became
  `96fcd79ea728067f23fde3d30490c81e4a00c427`. Verified only Status and the Coder
  response addition changed. Task and board remain Backlog.

### Final verification authority and use

Relayed by Lead from live Codex Lead, `fkit_ask_owner`, 2026-12-28 09:57:45 UTC.

> Allow one final npm test outside the sandbox for 0571 after review fixes, with local listeners and process listing only? No live workflow or lasting permissions.

> Allow one final npm test

- Used this new one-time grant once for `npm test` with `require_escalated` for
  local test listeners and process listing. No rehearsal, retry, separate focused
  suite, other elevated command or remaining permission. Previous grants exhausted.
- Node v24.13.0, Darwin 27.2.0 arm64, 14 logical CPUs. At the pre-run check
  (10:01:10 UTC) load averages were 11.74/11.98/15.66 (1/5/15 minutes), during
  testing 65.73/25.32/20.32 and after (10:03:35 UTC) 27.21/23.98/20.40.
  Node runner wall time 134970.849959 ms, 14.970849959 s over 120 s on this busy
  Mac. ADR-057 D10 idle-Mac timing and CI budget remain unverified.
- Exit 0, 1058 tests, 43 suites, 1057 passed, 0 failed, 0 cancelled, 1 skipped,
  0 todo. Only the opt-in board snapshot benchmark skipped (`FKIT_BOARD_BENCH=1`
  not enabled). Dispatcher selector, Lead binding and `0284/no-stray` passed.
  Node emitted `MODULE_TYPELESS_PACKAGE_JSON` warnings about reparsing as ES modules.
- Matched all 27 implementation files to the latest reviewed Build and rounds 1–2
  output blobs before and after. SHA-256 over sorted paths, each line Git blob,
  tab, path, LF — `fa206f098efda5a5843c0193ead36a66f1e1cc3a28aa9deb100679e018a746d0`.
  Decision and wiki bytes, task inputs and Git index entries also matched across
  the run. Scoped tracked whitespace passed. A disposable ledger count initially
  included R5's quoted example. Header-only check confirmed six warning lines and
  three same-round addenda.
- Release and prove-red unchanged and skipped. No source or test edits, live forms,
  loops, task moves, settings changes, staging, commit or push. This checkout's
  generated ship skills still show `ADR-064/v1`. Start a fresh `./bin/fkit lead`
  from the checkout to refresh from v2 sources under ADR-065. No launch performed.
  Never migrate earlier authority. Independent restrictions and live-use limits stand.
