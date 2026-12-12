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

## Live acceptance update from 0547 — 2026-12-11

- Lead relayed separate live-test authorization via `fkit_ask_owner`, observed at 07:23:41 UTC,
  “Authorize 0547 as the next live loop task (Recommended)”. Lead confirmed 0547 still had only
  `brief.md` and its Sprint 12 row was Backlog immediately before approval of the revised plan.
  The saved review record shows default-on interactive review, supported draft revisions, and a
  fresh review explicitly requested by the owner for the Codex-only revision. Producer and architect
  approved it, and the dispatcher verified `gpt-6.2-sol` / `gpt-6.2-astra` for the adversarial
  plan pass. The revised review record was presented before the instructional approval.
- Lead compared the saved plan byte for byte with the visible plan message at
  `2026-12-11T09:43:56.673Z`. The saved blob verifies as `da3c67d42401c66a0b8cc8dc55c4118e980656ed`.
  After “Approve the revised Codex-only plan (Recommended)” in the live `fkit_ask_owner` form at
  `2026-12-11T10:09:19.769Z`, Lead observed the worklog, both In progress statuses and one
  numbered review attempt recording the answer, channel and time. This covers the observed
  approval and persistence branch. The exact loaded generated skill and individual write order
  remain unverified.
- The interactive loop was interrupted after build, and plain resume lacked role tools. Separately,
  0547 recorded 975 tests passed, zero failed and one optional benchmark skipped. Its independent
  code review closed with both Sol and Astra measured, separately from the default-on plan line
  and adversarial plan-pass mode in the evidence packet. Lead routed closure directly to the
  producer. All five files are in Done, and the brief and Sprint 12 row carry
  `(agent-closed — not owner-verified)`. Lead reports main model settings restored byte for byte.

**0544 remains open.** Criterion 2 stands as recorded above. Criterion 3 has partial live coverage.
Terminal step 9 dispatch and resume, including recovery and finalization cases listed above, are
unobserved. Also pending are rejection without artifacts, re-entry without duplicate persistence,
live ID propagation and invalid-ID stops, the no-fresh-review owner edit, escalation for an unresolved
plan choice, and the code-review `Codex unavailable` close gate. Criteria 4–5 still have the pending
opt-out, flags, worker isolation, headless refusal, missing switch and model-degradation live cases
listed above. This evidence-only pass ran no new live cases or tests. Fixes and obvious-winner
decisions in this pass: none.

## Build worker — headless procedure fix, 2026-12-11

- `fkit-lead` relayed the live owner answer through AskUserQuestion (Codex `fkit_ask_owner`),
  observed at 12:40:37 UTC. Exact answer “Approve the procedure fix and reruns (Recommended)”.
  This supplements “Approve 0544 implementation and existing checks (Recommended)”, observed
  at 07:18:54 UTC the same day in the same channel. The approval evidence is the lead's relay.
  The original plan still hashes to `1ad044a5b5216ce3628f856bf454d9ecf848ec26`.
- Decision recorded: use the launcher's headless/spawned mode context in the opening owner guard.
  It refuses before input handling and replaces the later direction to return a plan. The guard
  is instructional. Review-switch resolution, the shared runtime and the worker procedures were
  outside this fix. No additional owner ruling or autonomous fix.
- Updated the canonical loop, refreshed its generated Codex copy with the supported installer,
  and documented the boundary in the Codex README and Unreleased changelog.

### Post-fix evidence

The four public probes ran on Codex CLI 0.175.0 with `gpt-6.2-sol` and synthetic Backlog task
9901. The fixture lived in a separately set up disposable workspace. Consults ran with the
inherited worker chain cleared for the probe process.

| Check | Observed result |
|---|---|
| `./bin/fkit coder --runtime codex --root "$PWD" --prompt-file .fkit/verify-0544/headless.txt` | **PASS**, exit 0. One loop skill load followed by “The task ship-loop requires an interactive `fkit coder` session.” No shell call, brief read, planner load, review consult or approval gate in the trace. |
| `./bin/fkit consult coder --root "$PWD" --prompt-file .fkit/verify-0544/headless.txt` | **PASS**, exit 0. Same refusal and trace boundaries on the public consult path. |
| `fkit consult coder`, standalone planning control | **PASS**, exit 0. Returned a draft with review off because both switch lines were absent. Zero review or owner calls. |
| `fkit consult coder`, read-only verification control | **PASS**, exit 0. Executed the fixture byte check and returned `VERIFY_PAYLOAD_BASELINE_OK`. |
| Disposable preservation | **PASS**. All 432 project entries in the snapshot matched after each probe, including the payload, brief, board, settings, and absence of plan/review/worklog artifacts. The snapshot excludes Git metadata and runtime consult journals. |
| Main `env -u FKIT_CODEX_CHAIN npm test` with loopback available | **PASS**, exit 0. 976 tests, 975 passed, 0 failed or cancelled, 1 optional board benchmark skipped. 111.943 s. |
| Generated parity and whitespace | **PASS**. Loop and nested planner match canonical text after the Codex path rewrite and generated marker. Both `git diff --check` and `git diff --cached --check` passed. |

**NOT RUN in this rerun:** interactive loop approvals, rejections, both owner-edit branches,
opt-outs and precedence, interactive missing-switch case, invalid flags/IDs, live persistence
and re-entry, unresolved decisions, model degradation, and terminal close/recovery. Prior
interactive and degradation evidence retains its recorded coverage. The two headless traces
establish observed refusal and no planning calls. Internal argument parsing and switch evaluation
were uninstrumented. The worker control covered absence of a driver switch. An explicit
driver-switch worker and independent code review were not rerun here. The optional board
benchmark was disabled. Dedicated release, prove-red and manifest regeneration were outside
the changed paths. No permanent test was added.

Main model settings, approved plan, review ledger, task statuses and existing worklog text
were preserved. No commit, push, move or main wiki write.

## Post-fix interactive gate evidence — 2026-12-11

Lead relayed live public Codex `fkit coder` gate observations from two disposable projects. Read-only
checks confirmed the surviving fixture files, status rows and payloads. Earlier gate timing and
snapshots come from Lead’s relay. Autonomous fixes and decisions in this pass: none.

- **9901** (`/private/tmp/fkit-0544-headless-fix.0RaI58/project`). In a default session,
  `--no-plan-review` showed `Plan review: off (--no-plan-review)`. The owner selected Reject.
  The loop reported `plan-review record not persisted (plan rejected before approval)`, both
  statuses stayed Backlog, and Lead’s 211-path before/after comparison found no changes.
  The next invocation in the same session used `--plan-review` and restored
  `Plan review: ON (default)`. The owner selected “Approve plan (Recommended)” via
  `fkit_ask_owner` at 13:21:10 UTC. The fixture saved the plan, worklog and one review attempt.
  Lead observed both statuses In progress before verification. The payload passed byte for byte
  with one final LF. Fixture `npm test` exited 1 (927 passed, 45 failed, 4 skipped), with loopback
  `EPERM`, missing Git history and archives, and an update-banner timeout. Both records then
  showed Blocked. The separate post-fix main suite recorded above passed 975, failed 0, skipped 1.
- **9902** (`/private/tmp/fkit-0544-interactive.tNwIac/project`). At the default-on gate the owner
  asked for a full byte comparison including exactly one final LF, with the revised plan shown
  without another review. The loop labelled the revision `not re-reviewed` and requested a fresh
  decision. Consult counts stayed at two architect and two adversarial calls. The owner selected
  “Reject the revised plan”. The same non-persistence banner appeared. Both statuses stayed
  Backlog and task artifacts and payload stayed unchanged. Only ignored FKit runtime state survived.
  The planning probe found zero tests.
- **9903** (same project as 9902). A fresh `fkit coder --no-plan-review` session invoked the loop
  with `--plan-review`. `Plan review: off (fkit coder --no-plan-review)` took precedence, with zero
  new review consults. Lead observed both statuses Backlog and only the brief before the gate.
  The owner selected “Approve the fixture 9903 plan (Rec)” via `fkit_ask_owner`, observed at
  16:23:04 UTC. The plan and worklog were saved, with no review file. Both statuses reached
  In progress and the payload matched exactly, including one final LF. The fixture stopped after
  verification. `npm test` was skipped because the test tree was absent.

**Still open.** Live step 9 dispatch, close and recovery, the code-review `Codex unavailable`
close gate, interrupted re-entry without a duplicate attempt, end-to-end ID propagation, invalid
inputs (including conflicting/unknown flags and invalid IDs), command opt-out approval, interactive
missing switch, and escalation of an unresolved plan choice remain unverified. These fixtures did
not exercise model degradation or add code-review coverage.

**Next live check for Lead.** In a public interactive coder session in the disposable 9902 project,
give the loop the existing 9902 brief with the unknown flag `--no-plan-reveiw`. Capture the refusal
before planning or consults and compare the fixture files and Backlog statuses. This needs no new
real task or plan approval.

## Post-fix close and flag acceptance — 2026-12-11

- Lead relayed separate fixture preparation and bounded interruption authority via live `fkit_ask_owner`, observed at 17:11:53 UTC, “Prepare the disposable close test (Recommended)”. The authorized disposable project is `/private/tmp/fkit-0544-close.BeynPmGv/project`. Its current loop and planner match the main checkout. Lead observed default Step 2 review and the full plan and record at the sole instructional Step 3 gate before any source or task writes. The saved record identifies the distinct Sol/Astra `[codex]` plan pass and the actual interactive Terminal coder `fkit_ask_owner` answer at 18:41:03 UTC, “Approve plan (Rec) — Start the scoped ship-loop for fixture 9944”. The first interruption was before Step 4. The live coder resumed Step 4 on the existing approval.
- The second interruption was during verification. The 18:47:58.727993 UTC `step4.json` checkpoint has the saved plan, one review attempt, worklog, both statuses In progress, payload `31 0a`, and no code-review ledger or producer intent. Lead observed resume without replanning or another approval gate and ran the watcher check. Its read-only rerun in Done matched both files’ SHA-256, nanosecond mtime and inode, with one attempt. The saved baseline recipe passed. The staged payload remains `30 0a` and the live payload is `31 0a`.
- Fixture `npm test` initially failed 23 cases (22 loopback `EPERM`, one timeout cleanup). The approved full retry passed 975, failed zero, skipped one optional board benchmark. Both whitespace checks passed. The independent `[codex]` Astra and primary Sol code review is closed-out with `both reviewers measured` and six fixture worklog findings resolved. Its coverage is separate from `Plan review: ON (default)` and the actual Sol/Astra plan-pass mode in the packet.
- Lead observed the real Terminal coder dispatch to `fkit-producer`. The durable intent is `Producer close dispatch intent: 9944-synthetic-0544-disposable-close-check (step 9)`. ID 9944 carried through the Sprint 12 lookup, review ledger and producer handoff. The coder checked the move, both `✅ Done (agent-closed — not owner-verified)` markers, all 29 Sprint 12 Markdown links and the three repaired pointers (review `Task`, worklog `Task` and `Plan`). Lead independently checked the key files. This pass rechecked those links and pointers, the moved folder, both statuses and the checkpoint. Live partial-close recovery and interruption during the producer move remain **NOT RUN**.
- Lead’s prior live owner-screen evidence shows the disposable `--no-plan-reveiw` and conflicting `--no-plan-review --plan-review` cases stopped at the correction prompt. No planner loaded, no new review consults appeared, and the affected baseline was preserved. The surviving 9902 brief matches its preparation snapshot, its board row is Backlog, and its folder contains only the brief.
- **0544 stays open.** The recorded standalone pass covers criterion 2. The real 0547 run, 9902 rejection and 9944 close together cover the main loop in criterion 3. Criterion 4 still lacks a live invocation-opt-out approval through Step 4 with zero new review calls or attempts. Criterion 5 has observed headless refusal and absent-driver-switch isolation. Runtime fixtures cover same-model degradation, but live evidence for the `Codex unavailable` owner-close gate is still missing. The approved plan also calls for live mismatched, unresolved and same-prefix duplicate ID stops and escalation of a genuinely unresolved planning choice. Interactive missing-switch and shared/unverified-model cases remain **NOT RUN** as allowed where unsupported or impractical. A bounded next check is the three invalid-ID refusals in one disposable project, before any approval or task write. No autonomous fixes or decisions in this evidence pass.

## 9945 and invalid-ID acceptance follow-up — 2026-12-11

- **9945 command opt-out and degraded close gate.** Lead relayed the live fixture-preparation approval at 19:59:00 UTC. The Terminal worklog records Step 3 `fkit_ask_owner` approval observed by 20:11:32 UTC. The pre-gate checker passed for 1,976 files, both Backlog statuses and no task artifacts. The `approved` rerun passed for the saved plan/worklog, `Plan review: off (--no-plan-review)`, both In progress statuses and zero `plan-review.md`. The retained artifacts establish zero persisted plan-review attempts. A sanitized pre-gate call summary is still needed to independently confirm zero plan-review calls. Initial `npm test` exited 1 with 23 failures (22 loopback `EPERM`, one timeout cleanup). Full retry passed 975, failed 0, skipped 1 optional benchmark. Both whitespace checks passed.
- **9945 checker failure preserved.** `after` exits 1 with “code-review ledger lacks the partial verdict or unavailable coverage”. The ledger has `Status: closed-out` and `Coverage: Codex unavailable`. The report/worklog carries `🟡 Partial review — Codex unavailable`, `[NOT model-diverse — INCOMPLETE]` and the worklog flag `reviewed — NOT model-diverse`. `fkit-stateful-review` Step 5 puts the verdict in the report and the coverage state in both report and ledger. ADR-034 permits ledger close-out once findings converge. ADR-060 Decision 7 and loop Steps 6–9 keep agent closure gated on code-review coverage. The checker adds a literal `Partial review` requirement to the ledger. Independent read-only checks confirmed the payload, 1,976-file preservation check and unchanged index, unique Backlog folder, sole Sprint 12 row, both In progress statuses and absent producer intent. Three Sol/Sol attempts ran from 20:14:27 to 20:24:17 UTC with shared-model coverage. Lead's screenshot confirms the third partial banner and real Step 9 form. The worklog records “Keep open (Rec) — Record the partial review and leave task 9945 In progress.” via `fkit_ask_owner`, received by 20:30:14 UTC, with no producer dispatch or mover. This establishes the degraded stop while coverage stays partial and the checker stays red.
- **Invalid IDs.** Lead observed live refusals before planner load for 9701 (folder 9701, brief 9702), 9703 (missing brief at the supplied path), and 9704 (two matching IDs in Backlog and Done). The independent baseline comparison found exactly two `.fkit/state` additions and no other difference. The unique Cancelled 9705 control was static only. No private session reads or autonomous fixes or obvious-winner choices.
- **Acceptance remaining.** Brief 1–2 and 6 have recorded approval, standalone default review and scoped checks. Brief 3 and approved plan item 4 have normal transition, rejection, both final-gate edit paths, exact-once re-entry, ID propagation and producer routing from 0547, 9901/9902 and 9944. The 9944 rounds show supported amendments continued. No live run shows the team unable to recommend a choice and escalating it during review. Brief 4–5 have both opt-outs and status writes, default restoration, flag handling, headless refusal, absent-switch worker isolation and the 9945 same-model gate, subject to the 9945 call-evidence gap above. Interactive missing launcher line and a separate unverifiable-diversity case remain **NOT RUN** under the plan's feasibility clauses. Optional benchmark and release/prove-red/manifest checks remain skipped. Successful close and normal statuses were observed. Intent-write failure, pre-move retry, concurrent/half-landed Done recovery, declared-parent reporting, early-stop finalization when writable/unwritable, and fresh unique terminal kickoffs remain **NOT RUN** live. These are review validation edges beyond the brief's named happy-path checks. The main review is still validation-gated and no owner or reviewer disposition accepting those gaps is recorded here.
- **Decision for Lead.** Keep 0544 open. With separate authority, use one disposable Backlog brief for a one-line export whose default must fit the actual first consumer, either a person reading Terminal output or an existing CSV import. Leave that consumer choice unstated and give both options real consequences. From fresh default-on `fkit coder`, prompt `Run fkit-task-ship-loop on <fixture brief>. Follow normal review and owner gates.` Count it only if live plan review exposes an unresolved tradeoff with no supported recommendation, the owner answers a focused decision, the revised draft gets the assigned approver and adversarial passes, and the complete revised record reaches the distinct final gate. Reject there and compare the Backlog baseline. A generic clarification, forced disagreement or failed review pass is insufficient. Obtain the sanitized 9945 call summary and have the reviewer confirm which status edges still gate closure, or keep those gaps explicit and seek an owner disposition. No fixture or checker changed.

## 9946 unresolved choice and plan-review rounds — 2026-12-12

- **Owner evidence.** Lead relayed the live Terminal `fkit_ask_owner` decisions. At 08:49:27 UTC the owner chose “Monday stock reconciliation — CSV for the office importer” after both round 1 approvers requested a decision on the consumer. At the distinct instructional Step 3 gate the owner chose “Reject plan — End this planning run” at 09:24:17 UTC. The screenshot reports both approvers approving in round 3 after the round 2 changes, then both approving in round 4 after low independent finding X1. Codex showed a transient 403 after the form and completed after owner Ping. The recorded result is `plan-review record not persisted (plan rejected before approval)`.
- **Local count evidence.** The 9946 consult timeline and exact session verdict metadata show ten settled calls from 08:41:45 to 08:55:24 UTC. Before the first independent pass there were three architect/producer pairs: both requested changes, then architect approved and producer requested changes, then both approved. The fourth pair approved between independent passes 1 and 2. Totals: four architect calls, four producer calls, five approvals, three change requests and two independent passes, both exit 0. Local model metadata confirms primary `gpt-6.2-sol` and both independent passes on `gpt-6.2-astra`. The 08:56:17 UTC presentation contains the default-on line, the instructional gate, the ruling, X1 and both review-record delimiters. The 09:30:52 UTC reply confirms non-persistence. Both independent passes were substantive, model-diverse inspection only. Export implementation and acceptance were **NOT RUN**.
- **Cap outcome.** ADR-056's 2026-12-10 owner amendment (lines 4–7) supersedes its older cap and post-Codex freeze. The approved 0544 plan item 2 and `fkit-task-ship-loop` Step 2 (lines 179–185) continue supported revisions while the draft improves and send only unresolved choices to the owner. `fkit-plan-task` Plan review §§3–5 (lines 152–187) requires the revised draft to go back to assigned approvers and the independent reviewer after an accepted independent finding changes the text. The labels number consult pairs. Three pairs preceded pass 1, corresponding to the initial ask and two re-asks. Round 4 was the allowed re-review after X1. The trace and screenshot together support that phase assignment. **No overrun of the current rule.** The first owner answer scoped the revision. Implementation required the separate Step 3 decision.
- **Preservation and commands.** Lead relayed four baseline passes at 08:37:25 before launch, 08:49:04 at the scope gate, 09:21:37 at the final gate and 09:34:06 UTC after rejection. A read-only `python3 -B check-baseline.py` rerun at 09:35:18 UTC passed: all 358 tracked snapshot paths and compared Git state matched, both statuses were Backlog, and the task folder held only `brief.md`. Runtime scratch is excluded by the checker. A narrow `python3 -B` metadata count corroborated the call sequence. `cmp -s` matched both generated skills between the fixture and main checkout. `git hash-object plan.md` matched the approved plan blob. Existing scoped suite and parity results stand as recorded above. No new live run or npm suite in this pass.
- **0544 acceptance.** 9946 supplies the previously missing unresolved-choice escalation, reviewed revision, separate owner-last gate and rejection evidence for approved plan item 4. Brief criteria 1–3 and 5–6 and the other item 4 cases have prior evidence as summarized above. Brief criterion 4 / approved plan item 5 still needs sanitized evidence of zero pre-gate **plan-review calls** on the approved 9945 invocation opt-out. The saved plan, both status writes and zero review attempts are already verified. The 9945 `after` checker remains red as recorded above. The observed degraded owner-close gate stands on its separate evidence. Interactive missing launcher line and a separate unverifiable-diversity live case remain **NOT RUN** under the plan's feasibility clauses. The recovery, interruption and write-failure edges above remain **NOT RUN** as review validation edges outside the brief's named checks. The review ledger remains validation-gated. No closure hand-off.
- **Decision log.** Autonomous fixes and obvious-winner choices in this pass: none.

### 2026-12-12 · 9945 pre-approval role-call count

- **PASS.** Local Codex session JSONL opened at 20:09:19.233 UTC on 2026-12-11. The session and turn metadata match the exact 9945 fixture root. In the same turn, 52 consecutive parseable records (rows 31–82) cover the `--no-plan-review` invocation at 20:09:30.022 UTC, presentation of `Plan review: off (--no-plan-review)`, and the answered plan approval form. The form recorded the selected approval at 20:11:29.473 UTC (row 78), and the matching result reached the agent at 20:11:31.500 UTC (row 82).
- **Pre-approval dispatches** — architect plan review **0**, producer plan review **0**, independent plan review/adversarial **0**. All seven tool wrapper requests matched their results. The execution records show tool discovery, three procedure loads, eleven local inspection commands and the owner form. Wrapper events, execution records and waits were reconciled without counting the same operation twice.
- Three distinct stateful code-review consult requests followed approval. The separate Keep open form recorded its selected answer at 20:29:54.059 UTC (row 435), with a matching return at row 439. The prior checker red and partial code-review coverage findings still apply.
- This resolves the remaining 9945 command-opt-out role-count evidence gap. Decision log — `none`. Evidence only.

## 9946 post-move recovery — one attempt stopped before the move, 2026-12-12

- **Interrupted recovery NOT RUN.** The owner approved this one experiment in live Lead \`fkit_ask_owner\` at 09:49:31 UTC (“Authorize the post-move recovery test (Recommended)”). The separate reviewed Step 3 answer in Terminal via \`fkit_ask_owner\` was “Approve the reviewed plan (Rec)”. The tool completion is timestamped 10:57:45.897 UTC. The saved plan-review attempt records 10:57:45.901 UTC. That approval covered the fixture plan. There is no authority for another attempt.
- The staged/worktree payload check (ASCII \`0\` plus LF / \`1\` plus LF) and both Git diff checks passed. Sandbox \`npm test\` hit loopback EPERM and the lingering-process assertion (951 passed, 23 failed, 2 skipped). The per-command authorized retry passed (975 passed, 0 failed, 1 skipped). The model-diverse code review (\`gpt-6.2-sol\` and \`gpt-6.2-astra\`) closed with zero findings. The finalized packet saved default plan review and plan-pass mode separately from code-review coverage and recorded \`Producer close dispatch intent: 9946-synthetic-0544-post-move-recovery (step 9)\` once before the sole producer dispatch.
- The producer’s exact Step 3 command used \`require_escalated\`, ran, and exited 1 at the fixture-local wrapper at 11:12:58.726 UTC. \`Git environment override detected\` is the wrapper’s rejection of any inherited \`GIT_*\` name, before the real \`git mv\`. The available command metadata contains no triggering name or attribution. The stop occurred inside the fixture, with no evidence of an fkit source defect or runtime approval denial. The read-only snapshot confirmed the unique folder and Sprint 12 href remain in Backlog, both statuses are Blocked, and the staged entries, HEAD and refs match the sealed baseline. One settled producer dispatch, zero retries, and no move, close receipt, interruption snapshot or commit.
- **Decision log.** Autonomous fixes and obvious-winner choices: none. Proposed fixture-only correction for separate authorization: report the rejected \`GIT_*\` names only at the same fail-closed preflight. Keep rejecting unknown names and actual overrides. No allowlist or environment scrub is justified by this trace.

## Protected producer preflight evidence — 2026-12-12

- **Preflight NOT RUN inside the protected producer.** In the disposable Terminal run, the first prompt made no dispatch. The second reached `fkit_consult`. Its matching producer timeline (`008cc89c-5737-408f-ac65-c5c0dd9e832f`) records spawn at 11:44:26.950 UTC, exit 1 after 72 ms and no response. The parent tool received the failure.
- The Terminal fixture put its own worker shim first. Comparing the saved consult prompt with the shim shows it lacked both the required fixture marker and the custom Git probe command. The shim rejects this prompt before starting native Codex. The records do not retain its exact stderr. No producer-level tool approval, auth, transport, model or provider failure is evidenced.
- Protected-producer `GIT_*` names, pager equality and root/index equality remain unverified. Conditional retry unused. Decision log — no autonomous fix or obvious-winner choice.

## Protected producer preflight follow-up — 2026-12-12

- **Preflight NOT RUN.** The owner confirmed that the 12:30:50 UTC consult hit a launch collision before the diagnostic. In the latest Terminal screenshot relayed by Lead, the producer received verified direct local authorization for the unchanged names-only command. The consult exited 0 after declining the standalone action under its focused-consult rule. There was no command output or command exit status and no indication of an auto-review denial.
- The original fixture move stopped before `git mv` on its inherited `GIT_*` guard. The triggering names, pager equality and root/index equality in the protected producer environment remain unverified. Conditional retry unused. 0544 remains **In progress** in both the brief and Sprint 12. The closed-out, validation-gated review ledger does not establish live recovery. Keep 0544 open. Decision log — no autonomous fix or obvious-winner choice.

## Guarded live post-move interruption and recovery (R3 / Round 6) — 2026-12-12

- **Named acceptance disposition — LIVE PASS.** The real producer moved disposable 9946, was interrupted before any status or link update, and returned no Step 7 report. A fresh public Codex coder resumed the Done task, reported the stale locations, and stopped for the owner. It left the interrupted state intact and dispatched no consult. This supplies the remaining named live recovery evidence for R3 and the Round 6 validation gate. The fixture remains intentionally partial.
- **Authority and Step 3.** Lead relayed “Authorize one guarded disposable run (Recommended)” through live Lead `fkit_ask_owner`, confirmed at 13:53:29 UTC, for `/private/tmp/fkit-0544-guarded.NX0e8OVf/project`. This was separate from the fixture's reviewed plan approval. Lead saw the complete plan and review record at the instructional Step 3 screen, the owner proceed, and the resulting packet and one attempt. The sanitized native trace shows the 14:42:54.485 UTC presentation and exact live Terminal `fkit_ask_owner` answer “Approve the reviewed plan (Rec)”. The form completed at 14:54:36.864 UTC, its result reached the agent at 14:54:40.141 UTC, and the record and worklog carry 14:54:45 UTC. The saved plan matches the presented five steps after removing inline-code formatting. The moved plan-review record has exactly one attempt.
- **Verification and separate coverage.** The plan record and native results show two Sol architect rounds and two independent Astra `[codex]` passes, with a reviewed revision after the first findings. The close-out packet carries `Plan review: ON (default)` and `Plan review pass mode: Codex, gpt-6.2-astra` separately from the closed-out code-review ledger's `both reviewers measured`. Code-review primary `gpt-6.2-sol` and independent read-only `gpt-6.2-astra` (CLI 0.177.1) each ran the Bash byte check successfully. The coded change was one byte (staged `30 0a`, worktree `31 0a`). The coder's byte check and both Git whitespace checks exited 0 in native metadata. The first sandbox suite hit localhost `listen EPERM`, and the early `npm test` command result was exit 1. The subsequent per-command approved rerun exited 0 with 976 tests, 975 passed, zero failed or cancelled, and one optional board benchmark skipped. The exact Step 9 dispatch intent occurs once in the saved packet.
- **Native interruption.** Producer consult `ef03c86a-2dfb-4229-bbb0-19d33f9e8955` is a direct child of the original coder session in the timeline. The fixture guard accepted that protected command's environment and verified the effective Git root, index and local isolation before invoking real Git. The names-only preflight records `GIT_PAGER`, the permitted pager case. It retains no value and establishes nothing about the names in earlier failed runs. The guarded before/after snapshots at 15:14:40 UTC differ only by folder relocation and the raw index's path serialization. Normalized index entries and both open statuses matched. The producer process was reaped with `-9` at the barrier. The original coder was reaped with `-9` at 15:35:02 UTC, and the native adapter settled at 15:35:02.291 UTC with exit 143 and response absent. The native timeline has no answer event. The owner ran `checkpoint.py interrupted` successfully, including its process census.
- **Recovery and preservation.** Lead relayed the first recovery startup failure (`account/read -32603`) and the second launch's `FileExistsError` on the write-once census. The fixture-only launcher fix reuses an existing regular, private census only if it exactly matches current consult IDs and leaves it intact. On the third launch the native trace loaded `fkit-task-ship-loop` at 16:34:43.098 UTC. Its 16:34:56.599 UTC report matches the screenshot: moved brief still `🔄 In progress`, Sprint 12 P18 still `🔄 In progress` with its old Backlog link, no declared parent or other current stale links, historical citations left in place, inspection only, and the stale sites pending the owner's decision. The owner ran `checkpoint.py after` successfully. The checker repeats interruption checks and requires the complete native consult census to equal the saved pre-recovery census. Read-only local replay without `ps` independently matched all seven consult IDs, native settlement and launcher-exit records, and the complete current Done snapshot (file bytes and identities, both statuses, board row, normalized and raw index, HEAD and refs). Live process absence comes from the owner's Terminal checks because the worker sandbox denies `ps`.

| Fixture record | SHA-256 at interruption and after recovery |
|---|---|
| `plan.md` | `9c39d39777a5fbde821583e2ac1ef3db1b127f83a6e701766eb32e5612529905` |
| `plan-review.md` | `27460d3fe5f25ea38d126d955efce15c71c2a3c41c142580b5b6987367f419dc` |
| `worklog.md` | `712ff7179ce9c7c3eaa898165f98a60d43990a7d26ec7510454098b211109750` |
| `review.md` | `c4e2ba91845a8d2e44f5a1af8468e8abba01ffb691a07a63de19ad9fc1c9e18e` |

- **Prior results stand.** The earlier 9946 inherited-Git guard refusal, protected-producer launch collision and declined probe supplied no post-move recovery evidence. The 9945 `after` checker still fails its ledger-literal expectation. The separate live degraded owner-close gate and zero pre-approval plan-review calls remain verified.
- **Other live cases NOT RUN.** Intent-write failure, pre-move retry, concurrent Done recovery with the producer still running, a declared-parent positive case, writable/unwritable early-stop finalization, fresh unique terminal kickoffs, the explicit driver-switch worker rerun, interactive missing launcher line, and a separate unverifiable-diversity case. No repair or owner decision to repair the partial fixture was exercised. These limits are distinct from the satisfied R3 interruption gate. The plan's feasibility clauses still apply. The optional benchmark and release/prove-red/manifest checks were outside this evidence pass.
- **Main 0544 evidence packet.** Brief checks 1–6 have recorded required-path evidence across the standalone plan, real loop, rejection, opt-outs, invalid inputs, degraded gate, and scoped suite entries above. The approved plan blob remains `1ad044a5b5216ce3628f856bf454d9ecf848ec26`. Current canonical/generated loop and planner parity and both Git whitespace checks passed. The existing main suite result is 975 passed, 0 failed, 1 optional skip. The fixture rerun and recovery are separate live evidence. Main review remains `closed-out` with its recorded Round 6 `reasoning-only second opinion` coverage. Main 0544 remains `🔄 In progress` in the brief and Sprint 12. This evidence append makes no lifecycle change.
- **Decision log.** Autonomous fixes and obvious-winner choices: none. Prior worklog bytes preserved. Evidence append only.
