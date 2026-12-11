# Worklog — 0544: Codex single-task plan-review integration

## Current sprint-loop reapproval — 2026-12-10

- Caller: fkit-sprint-ship-loop, driven by fkit-lead; run started 2026-12-10 18:36:33 UTC.
- Saved plan re-presented in full in the live Codex owner channel. Existing implementation is preserved; this run continues verification, independent review and owner-assisted acceptance.
- Actual owner channel: fkit_ask_owner, action accept, answered true. Exact answer: “Continue remaining checks (Recommended) — approve the saved scope for this run; verify existing changes, obtain independent review, and complete owner-assisted Codex acceptance before closure.”
- Clock observed immediately after receiving the answer: 2026-12-10 19:43:30 UTC. The form exposes no separate selection timestamp; the exact presentation timestamp was not captured.
- Approved plan preserved unchanged: blob f09d538dc015b8c7c6badd550ea70c2ba2d740a9, 4869 bytes. Instructional approval gate.
- Plan review: ON (default) for this run. Saved-plan re-presentation runs no new plan review under the sprint-loop rule; the prior plan had no completed approver/adversarial plan pass. No missing review is represented as passed.
- Current read-only coder inventory: generated/canonical parity and git diff --check PASS. Prior npm test result remains recorded evidence, not a current run. Fresh interactive acceptance and independent code review remain NOT RUN at this gate.

## Owner-decision log

- Approval recorded 2026-12-10T18:12:51Z, from the live Codex chat via `fkit_ask_owner`.
  The clock was read immediately after receiving the answer; the form exposes no separate selection timestamp.
  Exact selected answer: “Утвердить план (рекомендую) — выполнить перечисленные правки и проверки; согласование инструкцией, доработка только в границах 0544.”
- The exact presentation is preserved in `plan.md`. The planning restriction is instructional.
- Plan preparation used a read-only coder consult (Codex 0.175.0, gpt-6.1-sol); no driver switch line,
  so no plan-review pass was run. The owner saw this limitation before approval. No plan-review attempt is invented.
- Both brief and Sprint 12 row already said In progress without an approval artifact. This run
  preserved that state; the new live approval now precedes implementation.

## Decision log

- 2026-12-10, Process-review R1 (adversarial X2): independently verified `CORRECT`, medium defect.
  Applied without another owner question under the driver's declared approval: step 4 now stops
  when the approved `plan.md` cannot be saved, but a failure confined to appending `plan-review.md`
  after the plan is durable becomes a `Problems:` entry in the worklog/report and approved work
  continues. This is a mechanical/localized correction within approved plan item 3, restoring
  ADR-060 Decision 5 rather than choosing a new failure policy. Preserve landed records and the
  existing no-duplicate/resume owner-gate rules. No regression/oscillation found against the empty
  prior Coder response history; no transaction redesign or new residual chosen. Additional
  obvious-winner calls: none. The live approval's channel/answer/observed time are preserved above;
  this worker trusts the driver's relay, not independent proof of the owner channel.
- Initial implementation, before review: no review fix applied yet. Pre-approval rejection/failure wording is reconciled with the approved
  no-artifact rule throughout the loop so generic early-exit instructions cannot create a worklog.
  This is a localized consequence of approved plan items 2–3, with no new lifecycle mechanism.

- 2026-12-11, Process-review R2: independently verified `CORRECT`, medium defect. Added a lifecycle
  check after canonical identity resolution across Backlog, Done and Cancelled. Planning and
  build require a canonical Backlog brief. Terminal briefs stop before planning or writes.
  Durable evidence of an earlier producer hand-off still allows step 9 confirmation or
  half-landed close handling on a moved Done brief. Refreshed the generated loop and aligned
  the existing README and Unreleased entry. This localized correction qualifies under approved
  plan item 2: it completes preflight for the same canonical input and preserves full-board
  collision detection, standalone basename resolution and the R1 append-failure policy. No
  separate obvious-winner calls or new tradeoffs. The standing approval is a trusted relay from
  `fkit-lead`, via `fkit_ask_owner` on 2026-12-11 at 07:18:54 UTC: “Approve 0544 implementation
  and existing checks (Recommended)”.

- 2026-12-11, Process-review R3: independently verified `CORRECT`, medium Defect. Step 9 now
  saves a task-bound dispatch-intent entry in the finalized worklog before asking the producer
  to close. It can then inspect a moved Done brief even if the consult report was lost.
  This mechanical/localized fix completes the guarded canonical-ID hand-off and recovery
  in approved plan items 2 and 4. It uses the existing worklog, close eligibility, producer
  route, single retry and owner stop. A failed save stops dispatch. A moved folder with stale
  references routes to the owner without respawn or edits to landed Done markers or hrefs.
  No separate obvious-winner call or new tradeoff. The standing approval comes from the
  trusted lead relay via `fkit_ask_owner`, 2026-12-11 07:18:54 UTC, “Approve 0544 implementation
  and existing checks (Recommended)”.

- 2026-12-11, Process-review Round 4. Accepted the lead's declared approval as a trusted relay.
  The implementation answer above covers the saved plan. The same live owner channel relayed
  “Retry review processing once (Recommended)” on 2026-12-11. Its UTC time was not supplied.
  - R4, `CORRECT`, medium defect. Made step 9's report-free Done resume read-only and aligned the
    other resume and exit instructions. The folder can move before the producer's status writes
    finish. The localized fix protects the same canonical-ID producer hand-off in plan items 2
    and 4. It preserves the stale-status branch once the producer call is known to have ended.
  - R5, `CORRECT`, low defect as scoped to the ledger row. Added the mover's existing step 2
    parent-epic lookup to the read-only steps 4–5 sweep. This mechanical correction completes the
    same hand-off check in plan item 4. The corpus supplied no declared-parent brief for the leaf's
    title-only example. No new matching or repair rule was adopted.
  - R6, `CORRECT`, low defect. Restored ADR-019's worklog finalization on writable post-approval
    exits, with a reported write failure otherwise. The report-free Done path remains read-only.
    This restores the loop's existing evidence requirement within plan item 4 and preserves the
    approved no-write pre-approval exit and failed dispatch-intent save rule.
  - Additional obvious-winner calls: none. No shared close protocol, retry policy, task placement
    or accepted residual changed.

## Change scope

Canonical single-task-loop procedure; only its nesting boundary in plan-task; Codex runtime guide;
directly related Unreleased entry. No runtime JavaScript, archived plan, dependency or wiki changes.
Existing unrelated work is preserved. Generated procedures will be refreshed by normal setup.

## Verification

- Implementation in progress. Existing `npm test` is planned; no new permanent tests.
- Release checks, prove-red and manifest generation skipped: no triggering paths in this plan.
- Fresh interactive plain-plan/loop, approval/rejection, opt-outs/menu and isolation acceptance: NOT RUN.
  Source inspection and fixture tests will not be presented as live acceptance.
- No close routed. Task remains open pending verification and owner-dependent acceptance.

## Verification update — first run

- `npm test`: FAIL, 953 tests; 950 pass, 2 fail, 1 skipped; 54.610 s wall time.
- dual-home parity saw three ignored, untracked Finder `.DS_Store` files as documentation.
- Reversible environment cleanup: moved only these three metadata files to /private/tmp/fkit-0544-metadata-k1u28222; no source or test changes.
- `structure-notice` expected one notice and saw none. Isolated rerun: 14/14 pass, 22.476 s; the first failure is not reproduced and its cause is unproven.
- A complete rerun follows the environment cleanup.

## Verification update — final automated run

- `npm test`: PASS; 953 tests, 952 pass, 0 fail, 1 skipped; 54.268 s wall time (under the 120 s default-suite budget).
- The first failed full run is preserved above; the isolated structure-notice rerun passed 14/14.
- Normal `./bin/fkit setup --root /Users/mark.dolbyrev/Workspace/fkit` succeeded. It reported existing divergence at `ai-agents/knowledge-base/conventions/sprint-status-vocabulary.md`; that file was not changed or healed.
- Generated plan-task and task-ship-loop procedures match canonical sources after the documented path rewrite and generated marker.
- Approved `plan.md` matches the owner-visible presentation byte for byte. `git diff --check` passed.
- No permanent tests added. Release, prove-red and manifest generation were not run because this approved change touches none of their triggering paths.
- Independent ephemeral review requested through fkit-review; pending. No review ledger is fabricated.

## Brief acceptance criteria

1. Inventory and concrete plan presented; actual owner approval recorded before implementation: met.
2. Underlying default plain-plan path in a fresh public Codex coder session: NOT RUN.
3. Fresh same-session loop, real approval/rejection, exactly one persisted review attempt: NOT RUN.
4. Live command/session opt-outs, resumption, no-op and invalid flags: NOT RUN.
5. Fresh headless loop refusal and driver-switch/degradation acceptance: NOT RUN. The read-only planning consult without a switch did not run plan review, which supports only that individual worker observation.
6. Appropriate existing checks: final full suite PASS; earlier failures, skip and skipped check families documented. Scope remains bounded; no lifecycle/dependency changes by this implementation.

## Current hand-off

Implementation and automated verification are complete; fresh interactive acceptance is outstanding.
The tools in this chat are rooted in Geoconflict; the implementation target is Fkit. Source edits,
setup and fixture tests used explicit Fkit paths and approved filesystem escalation. They are not
evidence of a fresh public interactive Fkit coder session. Do not close the task on these results.
No commit or push was performed.

## Current Verify worker — 2026-12-10, completed checks at 19:47:15 UTC

- Caller: fkit-sprint-ship-loop, driven by fkit-lead. Role: Verify; authority is the live reapproval above, relayed in the caller's prompt (trusted relay, not independently proved here). No source/test changes or review fixes; autonomous fix decisions: none.
- Read current brief, worklog, plan-review history, approved-scope diffs, generated procedures and public Codex runtime. Saved plan hash remains `f09d538dc015b8c7c6badd550ea70c2ba2d740a9`.
- Check selection: `CONTRIBUTING.md` → “What to run for a change”, with the current test-scope reset in `[[systems/testing-and-verification]]` / `[[decisions/adr-057-fkits-tests-cover-shipped-script-behaviour-only]]`. The two canonical skill files, generated copies and `codex/README.md` select existing `npm test`. Launcher/install/package changes elsewhere in the dirty tree predate this worker and are not attributed to 0544.
- Wiki staleness: 5 commits touched `ai-agents/` since watermark `185ac5e07e918c089ed3afd23496587315342000`; wiki may lag. Current `CONTRIBUTING.md`, package scripts and runtime were checked directly.

### Checks executed and diagnosis

| Check | Current result |
|---|---|
| `npm test`, sandboxed | **FAIL**; exit 1; 953 tests, 929 pass, 23 fail, 1 skipped; 55.098 s wall / 54.958 s runner. |
| `npm test`, outside sandbox after automatic escalation approval | **PASS**; exit 0; 953 tests, 952 pass, 0 fail, 1 skipped; 54.645 s wall / 54.533 s runner. Under the 120 s budget. This repeat was justified by the failed run, not a routine repeat of green checks. |
| Canonical/generated parity | **PASS** for `fkit-plan-task` and `fkit-task-ship-loop`, comparing full bytes after `.claude/skills/` → `.agents/skills/` rewrite and the generated marker, as implemented in `codex/materialize.mjs`. |
| `git diff --check` and `git diff --cached --check` | **PASS**, no output. |
| Approved scope / delivered diff inspection | Loop argument resolution, nesting boundary, owner-last instructional gate, one post-approval record, no-artifact rejection and separate plan/code-review coverage are present in the changed text. This is source evidence only, not interactive acceptance. No expansion into the underlying plain-plan flow was made by this worker. |
| Content preservation | SHA-256 snapshot of 1,893 tracked/unignored files before execution matched after both suite runs, before this worklog append. No content changes observed; staged and unrelated work preserved. |

- Failure diagnosis: four `test/board-reader-host.test.js` cases failed in their shared startup hook with `listen EPERM: operation not permitted`; eighteen `test/board/server.test.js` cases failed on the same listener restriction. These 22 permission failures disappeared outside the sandbox.
- The remaining failure was `test/update-banner.test.js:514`, `0284/no-stray`: `AssertionError [ERR_ASSERTION]: still running 2 s after a timed-out launch`. The test checks process liveness and attempts to reap survivors on failure. It passed in the full outside-sandbox rerun. Its initial cause is unproven; do not describe it as a confirmed sandbox defect or a fixed regression.
- Raw local diagnostic outputs: `/private/tmp/fkit-0544-verify-npm-test.log` and `/private/tmp/fkit-0544-verify-npm-test-unsandboxed.log`. Runtime: Node `v24.13.0`, npm `11.6.2`; checked HEAD `76c8507` with existing dirty work. No suite source was changed.

### Checks skipped / acceptance still outstanding

- The one suite skip is the optional snapshot benchmark in `test/board/snapshot-index.test.js`, enabled only with `FKIT_BOARD_BENCH=1`. No benchmark run requested; skipped in both executions.
- `test:unit` and `test:docs`: not run separately; their tests are already included in `npm test`.
- `test:prove-red`: skipped; no 0544 change to its launcher/hook/test trigger paths and no new cross-tree executable dependency. Unrelated dirty launcher work is outside this unit.
- `test:release`: skipped; no release-tool change or release requested. `generate:manifest`: skipped; no scaffold change in 0544. No separate lint/build script exists in current `package.json`.
- `fkit setup`: not repeated by this worker; prior successful setup is historical evidence, current generated parity is fresh. Setup could write outside this worker's worklog-only authority.
- Brief acceptance 2–4: **NOT RUN** — fresh public coder plain-plan review, live loop approval/rejection and exactly-one persistence, invocation/session opt-outs and resumption, no-op/conflicting/typo flags. Neither suite fixtures nor source inspection satisfy these criteria. The current saved-plan reapproval record explicitly says no approver/adversarial plan pass ran; it is not equivalent acceptance evidence.
- Brief acceptance 5: fresh behavioral headless refusal, worker switch isolation and degraded-diversity behavior remain **NOT RUN**. Source inspection confirms the session-only instruction and that interactive-only owner tools/session lines are separated in the runtime; this worker did not invoke the loop or treat those instructions as a measured refusal.
- Independent code review: not executed by this bounded Verify worker; caller must obtain it separately. Automated green does not supply independent review or authorize closure. No lifecycle close, wiki write, commit or push.

### What's next?

The driver should relay this concrete first owner action: in a separate terminal, launch `./bin/fkit coder --runtime codex --root /Users/mark.dolbyrev/Workspace/fkit`, then select `fkit-plan-task` (or request it by name) on this task's existing `brief.md`. A direct interactive launch runs normal setup and supplies the coder session line; `--exec`, `--prompt-file`, preview and a consult are not substitutes. Observe real approver/adversarial results and actual model identities, the banners/full plan/record before the final owner decision, and unchanged source/task artifacts before that decision. Preserve existing artifacts and do not approve a new implementation merely to manufacture evidence. Record actual owner response/channel/time, with missing timestamps explicit. The remaining real-task loop approval/rejection, flags and worker-isolation matrix still need owner-assisted acceptance; do not start another task solely to create it. No interactive terminal was launched here.

## Process-review worker — round 1, 2026-12-10

- Bounded unit: 0544 Process-review; all procedure steps 0–7 processed. Authority: declared approval
  from `fkit-sprint-ship-loop`, driven by `fkit-lead`, carrying the complete approved plan and the
  live `fkit_ask_owner` answer recorded above. The relay is trusted prose, not independent proof.
- Step 0: read brief/plan/worklog/plan-review/review and relevant wiki/ADR context. Wiki watermark
  `185ac5e07e918c089ed3afd23496587315342000` has 5 later commits touching `ai-agents/`; wiki may lag.
  Current ADR-060 Decision 5, CONTRIBUTING.md and supported generation were checked directly.
- Steps 1–2: only novel ledger ID R1 (original adversarial X2); prior responses/residuals empty.
  **Suppressed-as-settled: none.** ADR-019/032/055 autonomy, ADR-056/060 owner-last/self-record costs,
  ADR-057 test fence and ADR-034 ledger closure were not reopened. No re-raise condition fired.
- Steps 3–3.5: independently medium, `CORRECT`, Defect: approval → saved plan → failed review append
  reaches an unnecessary implementation stop. No demonstrated approval bypass/data loss. Retaining
  the plan-save stop and resume/no-duplicate rules avoids an identified regression; no prior fix
  exists to oscillate against. Autonomous R1 action and qualification are in Decision log above.
- X1: not a ledger finding; no second defect added. Reviewer context describes a missing explicit
  binding, but the current nearest-owner-gate fail-safe and no-duplicate instruction do not permit
  the alleged unsafe resume on the evidence shown. Full raw adversarial return was not supplied
  to this worker; this assessment uses the preserved reviewer context and actual surrounding flow.
  Crash/resume behavior is unmeasured; no transaction redesign or new residual was chosen.
- Steps 4–6: wrote the verdict before fixing, reported the summary/convergence, then applied R1
  under standing approval. Temporary row status `blocked` denoted unperformed implementation/checks,
  not pending owner approval. Final R1 status: `✅ done`. Supported generation:
  `installSkills(process.cwd())` from `codex/materialize.mjs`, automatically approved escalation
  for the owned copies under `.agents/`; generated text was not edited by hand.

### Post-fix evidence

| Check | Result |
|---|---|
| One post-fix `npm test`, outside sandbox | **PASS**, exit 0; 953 tests, 952 pass, 0 fail, 1 skipped; 54.046 s wall / 53.921 s runner, below 120 s. Local log: `/private/tmp/fkit-0544-process-npm-test.log`. Direct outside-sandbox execution avoided repeating the already established listener EPERM failures. |
| Both scoped canonical/generated procedures | **PASS**, full bytes after path rewrite and generated marker. Only task-ship-loop's generated procedure changed in this worker. |
| Reviewer ownership / approved plan | **PASS**, Reviewer findings and Coverage match the pre-worker snapshot exactly; saved plan remains blob `f09d538dc015b8c7c6badd550ea70c2ba2d740a9`. Plan-review history unchanged. |
| Worker change surface / unrelated preservation | **PARTIAL**: pre/post SHA-256 comparison found the four intended paths plus three additional changed paths: `ai-agents/sprints/sprint-12.md`, task 0547's `brief.md`, task 0548's `brief.md`. Cause not established by this worker; no intentional edit to those three, and none reverted. Other 1,889 snapshotted file bytes unchanged; no new tracked/unignored paths. The first preservation assertion failed on these additional changes; this corrects the premature PASS entry written before executing it. |
| `git diff --check`; `git diff --cached --check` | **PASS**, exit 0, no output. |

- Earlier sandbox FAIL (929 pass / 23 fail / 1 skip) and outside-sandbox PASS (952 / 0 / 1) remain
  recorded above. The 22 listener failures disappeared outside sandbox; initial `0284/no-stray`
  cause remains unproven. This worker did not erase or reclassify those failures.
- One skip: optional snapshot benchmark (`FKIT_BOARD_BENCH=1`), not requested. `test:unit` and
  `test:docs` not repeated separately because included in `npm test`. `test:prove-red`,
  `test:release` and `generate:manifest` skipped: no bounded changed paths select them; no new
  cross-tree executable dependency or release. No separate lint/build script exists. No new tests.
  Full `fkit setup` not repeated: supported procedure generation was sufficient for this local fix.
- Step 7 disposition: R1 `CORRECT` / Defect / `✅ done`; **suppressed: none; new residuals: none**.
  No new tradeoff accepted, so no new What / Why (structural) / Re-raise-only-if entry was invented.
  Review ledger now `closed-out`: no novel blocking finding remains. Coverage stays reviewer-owned
  `both reviewers measured`, scoped to its actual runtime probes, not live acceptance. Primary
  `gpt-6.1-sol` / adversarial `gpt-6.2-sol` identities are inherited dispatcher evidence in the report;
  this worker performed no new independent review. Caller must verify the post-fix evidence.
- **Brief acceptance 2–5: NOT RUN.** Fresh public coder planning, actual loop approval/rejection and
  exactly-one persistence, opt-outs/resume/invalid flags, behavioral worker isolation/headless
  refusal and degradation still require owner-assisted acceptance. Neither green fixtures nor this
  ledger disposition satisfy them; no lifecycle close is authorized by this evidence alone.
- No wiki changes, task moves, commits or pushes by this worker. Intentional edits are limited to the
  four reported paths; the three additional changed paths above remain untouched by this worker.

### What's next?

Driver: verify the bounded R1 diff and evidence, then continue the outstanding owner-assisted Codex
acceptance from the Verify worker's concrete public-launch instructions above. Do not close 0544
until the required live checks are actually evidenced.

## Reviewed Build worker — 2026-12-11

- `fkit-lead` relayed approval via `fkit_ask_owner` in the live sprint-loop session, observed
  07:18:54 UTC. Exact answer: “Approve 0544 implementation and existing checks (Recommended)”.
  This worker used the relay as authorization and matched the carried plan to the saved blob
  `1ad044a5b5216ce3628f856bf454d9ecf848ec26`. The 07:05:55 UTC standalone decision was planning-only.
- `claude/skills/fkit-task-ship-loop/SKILL.md` now validates the folder prefix against the brief's
  `## ID`, resolves it uniquely across Backlog, Done and Cancelled, and carries that ID to the sprint
  lookup, ledger and producer hand-off. Missing, conflicting, unresolved or duplicate IDs stop
  before planning or writes. The supported standalone basename rule stays in place.
- Step 2 continues supported review revisions while the draft improves. If the team cannot recommend
  a choice, the coder records the owner's ruling, revises, and completes review before the final gate.
  At step 3 the default is to label an owner-requested revision `not re-reviewed`. An explicit request
  for fresh review sends the revised text through review. Both present the exact revision and its
  coverage before a new explicit decision. These rules follow the 2026-12-10 ADR-056 amendment and
  ADR-060 Decision 4.6, respectively.
- Refreshed the generated `.agents/skills/fkit-task-ship-loop/SKILL.md` with the `installSkills`
  stage of Codex setup and confirmed public `fkit setup` in a temporary fixture. Updated the
  Unreleased changelog and the single-task section in `codex/README.md`.

### Brief criterion 2 — verified from the recorded standalone session

- Reused the fresh public `fkit coder` session on the isolated worktree, Codex TUI 0.175.0, session
  `01a263d1-7567-7861-9f28-99407ef09d7c`. It received the default-on session line at
  06:36:38.767 UTC and loaded `fkit-plan-task` through `fkit_skill` on the 0544 folder brief.
- The coder classified it as a product change and consulted both producer and architect. Both
  approved the final draft in round 5. Live coder turn metadata and both approver results reported
  `gpt-6.2-sol`. Both `fkit_consult` calls to the adversarial reviewer returned `gpt-6.2-astra`,
  and the dispatcher accepted the distinct model IDs. Both passes executed read-only checks of the
  switch instructions and task corpus. The final pass also checked generated loop parity and the
  0544 ID, with no remaining findings. No fallback or incomplete banner appeared for these passes.
- The transcript at 07:03:11 UTC shows the complete plan, three attachments and full review record
  with `Owner decision pending` before the form. The actual planning-only answer arrived at
  07:05:55 UTC. The pre-gate and post-decision comparisons each found zero changes among 1,894
  snapshotted files, identical Git status and matching generated skill hashes. Ignored dispatcher
  prompt records were created as expected. This meets the standalone planning criterion. The
  transcript is not evidence of live loop approval or persistence.

### Build checks

| Check | Result |
|---|---|
| `env -u FKIT_CODEX_CHAIN npm test` with loopback enabled | **PASS**, exit 0. 954 tests, 953 passed, 0 failed or cancelled, 1 optional benchmark skipped. Runner 54.434 s. Log `/private/tmp/fkit-0544-build-clean-npm-test.Td10Vj`. |
| Initial `npm test` and the same-environment focused retry | **FAIL**, exit 1. The slow-consult fixture timed out at 90 seconds in both. The full run reported 952 passed, 1 cancelled and 1 skipped. Reproduced the fixture's startup error directly: `Caller does not match valid consult chain`. The worker's inherited `FKIT_CODEX_CHAIN` named a different caller from the fixture's `lead`. The server started without that variable and the clean full run passed the fixture in 31.637 s. The test environment change was invocation-local. Initial log `/private/tmp/fkit-0544-build-npm-test.3696kC`. |
| Canonical/generated parity | **PASS** for `fkit-task-ship-loop` and `fkit-plan-task` in the worktree and the public setup fixture, including the path rewrite and generated marker. The first managed refresh attempt hit sandbox `EPERM`; the same generator succeeded with permission for the protected directory. |
| `git diff --check`; `git diff --cached --check` | **PASS**. |
| Worktree preservation | **PASS**. Of 1,927 snapshotted files, only the canonical procedure, its generated copy, the two docs and this appended worklog changed. The saved plan blob and earlier worklog bytes match the baseline. |

The existing Codex runtime fixtures passed setup/ownership, same-model degradation
(`[NOT model-diverse — INCOMPLETE]`), distinct-model dispatch, and consult polling/cancellation.
The benchmark requires `FKIT_BOARD_BENCH=1` and was outside this check. Release, prove-red and manifest
generation were outside the changed paths. No permanent test was added.

### Remaining post-change live checks — NOT RUN

- Fresh public coder loop by default, including continued supported amendments and escalation for
  a genuinely unresolved choice; exact revised text and both owner-edit paths; complete step 3
  presentation and pre-gate preservation. Four-digit ID propagation and rejection of mismatched,
  unresolved and otherwise-valid duplicate IDs are still unobserved in the live loop.
- Real Backlog approval and rejection; exact plan, one review attempt with actual decision provenance,
  re-entry without duplicate persistence, worklog and both status writes, and no rejection artifacts.
  Real close-out evidence and producer routing, including the `Codex unavailable` owner-close gate,
  are unobserved post-change. A real status-transition test requires separate authorization.
- Both opt-outs, zero calls, exact off lines, same owner-last gate and approval persistence with zero
  review attempts; next-run default, precedence, no-op and invalid flags; headless refusal,
  worker isolation, interactive missing switch, and isolated shared/unverified-model degradation.
  Existing runtime tests give fixture evidence only. No live task or status transition was opened,
  and no model settings, review records or lifecycle files were edited by this worker.

## Process-review worker — round 2, 2026-12-11

- Completed Steps 0–7 for R2 only. `CORRECT`, medium Defect, `✅ done`. Convergence recommendation:
  act on the new defect. Suppressed-as-settled: none. New residuals: none. The work-product delta
  remains `in-review` for driver verification and review. Approval and autonomy qualification are in
  the Decision log. Wiki context for identity and producer routing came from ADR-019, ADR-029,
  ADR-032, ADR-033 and ADR-055 pages. Five relevant commits followed the last wiki watermark;
  checked the current source ADRs and procedures for the ruling and workflow.
- **0547 impact, flagged before the fix:** its brief and Sprint 12 row showed Backlog and its ID
  resolved uniquely, so the new lifecycle check should admit it. A session that already loaded the
  old procedure can still supply planning evidence for that version. It cannot verify the new guard.
  Use a fresh load of the generated procedure for post-fix live-loop evidence. No 0547 session
  transcript was inspected or task started by this worker.

### Scoped post-fix verification

| Check | Result |
|---|---|
| `env -u FKIT_CODEX_CHAIN npm test` with loopback available | **PASS**. Exit 0, 954 tests, 953 passed, 0 failed or cancelled, 1 optional benchmark skipped, 54.268 s runner. Local log `/private/tmp/fkit-0544-r2-npm-test.log`. `FKIT_CODEX_CHAIN` unset only for the test process because the earlier Build worker isolated an inherited-chain failure in the slow-consult fixture. |
| `installSkills(process.cwd())` and canonical/generated parity | **PASS** for the loop and nested planning procedure, including the Codex path rewrite and generated marker. The supported generator refreshed the loop. |
| Canonical identity and lifecycle source trace | **PASS** as source/corpus evidence only. Unique matching Done 0516 and Cancelled 0543 stop at the new folder check in the documented flow. Open 0544 and 0547 satisfy it. The global collision check precedes the new guard. Standalone ID fallback, step 4 and step 9 instructions retained. Existing uniqueness fixtures ran in `npm test`. |
| Staged and unstaged `git diff --check` | **PASS**. |
| Preservation | **PASS** for the approved plan blob, reviewer-owned ledger content and coverage, and the worktree paths captured at entry. Intentional edits: canonical and generated loop, README, changelog, coder section of `review.md` and this worklog. |

- Skipped the opt-in benchmark (`FKIT_BOARD_BENCH=1`). `test:unit` and `test:docs` are included in
  `npm test`; release, prove-red and manifest checks are outside the changed paths. No permanent test
  was added. Fresh public Codex loop acceptance is **NOT RUN** by this worker, including terminal
  rejection, true duplicate IDs, owner-approved Backlog transitions, and producer hand-off recovery.
  Earlier standalone criterion 2 evidence remains in the Build entry. Driver verification and
  separately authorized live tests are pending. No lifecycle status changes, wiki or settings edits,
  commits or pushes by this worker.

## Process-review worker — round 3, 2026-12-11

- Completed Steps 0–7 for R3 only. `CORRECT`, medium Defect, `✅ done`. Convergence recommendation:
  act on the new defect. Suppressed-as-settled and new residuals: none. Ledger remains
  `in-review` pending the driver's review of the changed work product. The Decision log records
  the standing approval and why this bounded fix qualified.
- Changed the canonical and generated single-task loop, the Codex README single-task section,
  the existing Unreleased entry, and the R3 coder row and worklog. The explicit recovery path
  takes the current canonical Done brief after global uniqueness and brief-ID checks. It requires
  the matching hand-off entry and the finalized packet. The entry establishes intent to dispatch.
  The recovered evidence governs what can be reported about the close.

### Scoped post-fix verification

| Check | Result |
|---|---|
| `env -u FKIT_CODEX_CHAIN npm test` with loopback available | **PASS** on the final loop. Exit 0, 954 tests, 953 passed, 0 failed or cancelled, 1 optional benchmark skipped. `FKIT_CODEX_CHAIN` unset for the test process only so its slow-consult fixture starts as a root caller. |
| Supported `installSkills(process.cwd())` generator and canonical/generated parity | **PASS** for the single-task loop and nested planning procedure, including the Codex path rewrite and generated marker. |
| Source-order and corpus probe | **PASS**, source evidence only. 0544 resolves uniquely in Backlog. Uniquely matching Done 0516 and Cancelled 0543 lack the new entry and stop on fresh kickoff. The global ID check precedes recovery, close eligibility precedes the entry, and a failed write stops before dispatch. The moved-folder branch uses read-only inspection and owner handling. |
| `git diff --check` and `git diff --cached --check` | **PASS**. |
| Preservation | **PASS**. Approved plan blob, earlier worklog and review records, reviewer-owned sections, other baseline files and staged diff preserved. |

- Skipped the opt-in benchmark. Release, prove-red and manifest checks were outside the changed
  paths. No permanent test was added. The earlier standalone criterion 2 evidence is in the Build
  entry. This worker made no commit, push, settings change, lifecycle status change or wiki edit.

### Remaining live acceptance — NOT RUN

- R3: in an authorized fresh coder session, exercise a successful hand-off, an interruption after
  the folder move before all references settle, and resume using the current Done brief. Check
  intent persistence before dispatch, failure to save intent, the single retry before a move, and
  exact stale-location reporting without renewed dispatch or alteration of a landed Done marker.
  Confirm a Done kickoff without the evidence and a Cancelled kickoff still stop. Retest the live
  ID propagation and missing, mismatched, unresolved and same-prefix duplicate input cases.
- Earlier pending checks: default incremental review and both final-gate revision branches, real
  approval and rejection, exact plan and single attempt persistence on re-entry, worklog and both
  Backlog status writes, close-out coverage and the `Codex unavailable` owner-close gate. Both
  opt-outs and zero-call/zero-attempt behaviors, default restoration, flag precedence and invalid
  flags, fresh headless refusal and worker isolation, interactive missing switch, and shared or
  unverified model degradation. Approval-dependent and interruption cases need separate live
  authorization. No live case or task 0547 was started by this worker.

## Process-review worker — round 4, 2026-12-11

- Completed Steps 0–7 for R4–R6. All three were verified as defects within the approved plan.
  Convergence was to act locally. No settled item was suppressed, no new residual was recorded,
  and no regression or oscillation was found in the traced earlier paths. The ledger remains
  `in-review` pending independent review. The Decision log records each fix and its authority.
- Changed the canonical and generated single-task loop, the existing Unreleased entry, the
  Codex README single-task section and these two task records. The approved plan and earlier
  worklog and review records were preserved. No lifecycle write, commit or push was performed.

| Check | Result |
|---|---|
| `env -u FKIT_CODEX_CHAIN npm test` with loopback available | **PASS**, exit 0. Final run: 954 tests, 953 passed, 0 failed or cancelled, 1 optional benchmark skipped. Runner 57.897 s. The earlier run before aligning the durable-state carve-out passed with the same counts. The unset variable applies only to the fixture process. |
| Codex `installSkills(process.cwd())` and canonical/generated parity | **PASS** for the single-task loop and nested plan procedure, including the path rewrite and generated marker. The initial sandboxed refresh hit `EPERM` in the protected directory. The supported generator succeeded with permission. |
| Source and corpus checks | **PASS**. 0544 resolves uniquely. The recovery branch covers explicit parent discovery, excludes writes and respawn, and reports stale locations. An allowed moved-folder status write requires an ended producer call. Post-approval exit instructions require finalization if writable and report write failure. These are source checks. |
| `git diff --check`, `git diff --cached --check`, and preservation check | **PASS**. Only the six scoped files changed among 1,927 compared paths. Staged diff, approved plan blob, reviewer-owned sections and earlier worklog and Coder response entries were preserved. |

The optional benchmark requires `FKIT_BOARD_BENCH=1`. Release, prove-red and manifest checks
were outside the changed paths. No new permanent test was added.

**Live acceptance NOT RUN.** Repeat the prior Round 3 live cases listed above after these fixes.
In particular, exercise a Done resume while the producer may still be writing, stale-location
reporting for a declared parent epic, and non-convergence or another post-approval stop with a
writable and an unwritable worklog. The title-only epic example is unverified. This worker had no
separate live-test approval and did not rerun the earlier standalone criterion 2 session.
