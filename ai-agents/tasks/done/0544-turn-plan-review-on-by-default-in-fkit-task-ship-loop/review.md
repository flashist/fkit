# Review — 0544

Task: ai-agents/tasks/done/0544-turn-plan-review-on-by-default-in-fkit-task-ship-loop/brief.md
File(s) under review: Dec 11 supplemental headless guard — claude/skills/fkit-task-ship-loop/SKILL.md, .agents/skills/fkit-task-ship-loop/SKILL.md, codex/README.md § Single-task loop, and the matching Unreleased CHANGELOG.md addition
Status: closed-out
Coverage: reasoning-only second opinion — the dispatcher selected `gpt-6.2-sol` for the primary and verified the fresh read-only leaf reported the requested `gpt-6.2-astra` (Codex CLI 0.175.0, exit 0, no cancellation or truncation). Astra inspected the diff and source. Sol measured launcher argument generation only.

## Reviewer findings

| # | Round | Sev | Location | Claim |
|---|-------|-----|----------|-------|
| R1 | 1 | medium | claude/skills/fkit-task-ship-loop/SKILL.md:193, step 4 | CORRECT · Defect · Adversarial X2: “If a required write fails, report it and stop before implementation” stops an approved build even when plan.md persisted and only the review-record append failed. ADR-060 Decision 5 expressly makes that record failure a Problems entry and says “the work goes on”; no failure-policy override appears in the approved plan. Distinguish failure to save the approved plan from failure to append its review record; report the latter truthfully without adding this stop gate. |
| R2 | 2 | medium | claude/skills/fkit-task-ship-loop/SKILL.md:89, “Exactly one folder must match”; :221, “Set … In progress” | CORRECT · Defect · Primary: The new canonical preflight admits a unique supplied Done or Cancelled brief. The fresh-run path has no open-task check before step 4 writes the plan and marks the brief and sprint row In progress. The producer mover refuses those folders afterward, leaving the task in a terminal folder with open status. Require an open backlog task for a fresh run while still searching all three boards for ID collisions. |
| R3 | 3 | medium | claude/skills/fkit-task-ship-loop/SKILL.md:104, “durable evidence of a prior producer hand-off”; :257, “Finalize the report” | CORRECT · Defect · Both: step 9 requires durable proof of dispatch to resume on a moved Done brief, but the task files are finalized before dispatch and the procedure records no hand-off there. If the producer moves the folder then stops before updating its status or links, a resume from the prescribed files can stop at the lifecycle guard without identifying the stale location or routing the partial close to the owner. |
| R4 | 4 | medium | claude/skills/fkit-task-ship-loop/SKILL.md:291, “without the producer's report”, and :306, “only where an open-work status is stale” | CORRECT · Defect · Astra X1: a Done resume can read an open status while the producer is still running. The producer can write Done before the resumed coder writes Blocked at the same location. Keep report-free recovery read-only while producer completion is unknown. |
| R5 | 4 | low | claude/skills/fkit-task-ship-loop/SKILL.md:291, “use `fkit-task-done` steps 4–5”, and claude/skills/fkit-task-done/SKILL.md:146, “if step 2 found” | PARTIALLY CORRECT · Defect · Astra X3: report-free recovery skips the step that captures the declared parent epic. Explicitly load that parent for inspection so the owner gets its stale location when the folder-name sweep alone cannot identify it. |
| R6 | 4 | low | claude/skills/fkit-task-ship-loop/SKILL.md:315, “record the reason”, and :397, “records its outcome” | CORRECT · Defect · Astra X4: the generic R3 change drops finalization on exits such as step 7 non-convergence even with a writable worklog. Preserve finalization when writable and keep the failure fallback for an unwritable worklog. |

### Round 1 — 2026-12-10

Decision: ⚠️ Changes requested — 1 defects (none blocking).

- Primary review: fresh Codex reviewer context; dispatcher identifies the selected primary model as `gpt-6.1-sol`. Independent adversarial role: Codex 0.175.0, requested/reported model `gpt-6.2-sol`, exit 0, not timed out or truncated. Dispatcher returned distinct-model evidence without a partial flag. This establishes separate review contexts and concrete distinct model selections; the plan's earlier missing review is separate history.
- Adversarial prompt: `.fkit/tmp/0544-r1-de99702e-222f-43ce-b869-8aad37d0c841-adversarial-prompt.md`. Full original adversarial findings are relayed verbatim in the worker return. Both claims were checked against the current procedure and ADR-060 rather than adopted automatically.
- R1 verification: step 4 first persists the approved plan and then appends the review record. A failure confined to that append reaches the new unconditional stop at line 193. ADR-060 Decision 5 explicitly includes the single-task loop and, at `ai-agents/knowledge-base/decisions/adr-060-plan-review-on-by-default-in-coder-sessions-by-a-launcher-session-line-with-no-plan-review-opt-outs-provisional.md:298`, says “A failed Write after approval is a Problems: entry; the work goes on.” The current Codex binding replaces native plan-mode mechanics, not this failure policy. Approved plan item 3 requires honest post-approval records but does not authorize a new failure gate. Severity medium: avoidable interruption of approved work, not an approval bypass or data-loss finding. Restoring this record-only failure policy must retain the stop when the approved implementation plan itself is not durable.
- Adversarial X1, raw medium, was not retained as a confirmed defect. Its missing explicit plan-to-attempt binding is a real observation, but the claimed unsafe resume omits the existing fail-safe at `claude/skills/fkit-task-ship-loop/SKILL.md:133`: “returns to the nearest owner gate” if approval cannot be established from durable files. Step 4 also says not to append the same attempt twice. No flow demonstrating an allowed false approval or duplicate attempt was established. This is a possible hardening suggestion, not an additional required fix; crash/resume behavior remains unmeasured.
- Primary's own pre-second-pass source review found no separate confirmed integration defect. Scope stayed within 0544; runtime sources were context only. The new nesting exception yields at workflow step 7 and section 6, preserving the loop's single final gate and persistence owner.

### Verification and limitations

- Primary executed a write-free launchArgs probe: interactive default → on; interactive session opt-out → off; headless worker → no session switch; instructional binding present in each case. Exit 0. This validates only runtime argument generation, not interactive planning or behavioral headless refusal.
- Adversarial reported launchArgs and MCP probes, with commands and concrete results. Its dashboard invocation `bash .agents/skills/fkit-status/dashboard.sh ai-agents/sprints/sprint-12.md` exited 0 but reported a sandbox here-document failure: drift absence was NOT established.
- Primary freshly compared both generated procedures against canonical bytes after path rewrite and generated marker: PASS. Both staged and unstaged `git diff --check`: PASS. Approved plan blob remains `f09d538dc015b8c7c6badd550ea70c2ba2d740a9`: PASS. These are source/artifact checks, not behavioral acceptance.
- Current Verify evidence is inherited, with saved summaries read back during review: sandbox npm test FAIL (953 total, 929 pass, 23 fail, 1 skipped); outside-sandbox rerun PASS (953 total, 952 pass, 0 fail, 1 skipped; 54.645 s wall). Twenty-two listener EPERM failures disappeared. `0284/no-stray` liveness failed initially and did not recur; its cause remains unproven. No suite rerun by this reviewer.
- Historical earlier run failures and recovery remain in worklog.md § Verification update — first run and § Verification update — final automated run; they are not erased by the latest green result.
- Skips: optional snapshot benchmark (`FKIT_BOARD_BENCH=1`) not run; test:unit and test:docs not run separately because included in npm test; test:prove-red, test:release and generate:manifest not selected by the bounded changed paths. Setup not rerun by reviewer; current parity was checked directly. No permanent prompt-text tests added or proposed, in accordance with CONTRIBUTING.md and ADR-057.
- Brief acceptance 2–5 remains NOT RUN: fresh default plain-plan review; real loop approval/rejection, pre-approval no-write sequence and exactly-one persistence; invocation/session opt-outs, resumption, no-op/conflicting/typo flags; behavioral headless refusal, worker-switch isolation and degraded-diversity close behavior. Source inspection and runtime probes do not satisfy them.
- Saved-plan reapproval was an actual owner decision in the sprint-loop run, with no new plan review; no completed prior approver/adversarial plan pass is represented as passed. Code-review eligibility is separate from this plan-pass history.

### Re-litigates settled decisions (suppressed)

None. No prior ledger or accepted residuals existed. Instructional gating, self-recording and no rejected-attempt persistence are settled costs, not new findings (ADR-060 and current Codex scope).

### Convergence call

One novel confirmed defect, R1; recommend coder processing of that bounded policy mismatch. X1 does not justify a new repair round or a transaction redesign on the evidence available. Code-review convergence is not task acceptance: retain the outstanding live checks before task closure. No new owner disposition, placement or dependency decision is requested by this review.

### Round 2 — 2026-12-11

Decision: ⚠️ Changes requested — 1 defects (none blocking).

- Scope: the Dec 11 Build against the pre-Build worktree named in plan.md § Approved plan for task 0544 and worklog.md § Reviewed Build worker (the “saved blob” `1ad044a5b5216ce3628f856bf454d9ecf848ec26`). Reversed the saved diff in memory and matched the Build's SHA-256 baseline for all four scoped files, including the generated loop. Matched its current generated parity. plan-attempt-1.md and closed R1 are prior scope.
- Dispatcher selected primary `gpt-6.2-sol` and requested/reported leaf `gpt-6.2-astra`. It returned distinct-model evidence. The normal read-only leaf returned a usable, diff-grounded no-findings verdict, without cancellation or truncation. Its own measurement is in the header. No degradation banner.
- R2 verification: the procedure describes “one backlog task” at claude/skills/fkit-task-ship-loop/SKILL.md:47. Read-only corpus checks found one matching folder and brief ID each for Done task 0516 and Cancelled task 0543, so each satisfies the new identity tests. Step 1 (“resolve the task-id”) has no terminal-folder rejection. Step 4 would persist the approved artifacts and write In progress in both locations after an actual approval. The producer mover's “Stop with a clear message if” block at claude/skills/fkit-task-done/SKILL.md:78 refuses Done and Cancelled folders on the ordinary agent close path. Medium severity because the wrong brief must be supplied and approved, and the resulting status/artifact inconsistency cannot be completed through the ordinary hand-off. Source-level trace and actual input check only. No live invocation on either closed task.
- Verification evidence from the existing logs: `npm test` 953 passed of 954, 0 failed or cancelled, 1 optional benchmark skipped. The earlier Build run hit a consult-fixture timeout with inherited `FKIT_CODEX_CHAIN`; the clean rerun recovered it. Current staged and unstaged whitespace checks and current loop parity passed. The recorded standalone run supports brief criterion 2 (worklog.md § Brief criterion 2 — verified from the recorded standalone session). Automated checks and standalone planning leave the fresh loop checks open.
- Live gaps from worklog.md § Remaining post-change live checks — NOT RUN: 0547 Backlog status transition, default loop review and both gate-edit paths, pre-gate preservation, live ID propagation/rejections, approval and rejection with exact-once persistence/re-entry, both opt-outs and flag precedence/errors, headless and worker isolation including a missing switch, degraded diversity, and producer close routing.

#### Re-litigates settled decisions (suppressed)

None raised. R1's corrected record-append failure policy predates this delta.

#### Convergence call

One new bounded defect. Recommend coder processing R2, then checking the affected live loop paths before closeout.

### Round 3 — 2026-12-11

Decision: ⚠️ Changes requested — 1 defect (none blocking).

- Scope: Dec 11 R2 fix to the canonical and generated task loop, Codex README single-task section and Unreleased changelog. The dispatcher selected primary `gpt-6.2-sol`. The fresh independent leaf requested and reported `gpt-6.2-astra` using Codex CLI 0.175.0, exit 0, with no cancellation or truncation. The dispatcher accepted the distinct model IDs. The leaf returned a source-grounded finding and concrete probe results. The owner-approved pins were already in force for this run.
- R2 convergence: the Backlog requirement follows the three-board collision check and gates planning and build. The corpus probe found one matching folder and brief ID each for Backlog 0544 and 0547, Done 0516, and Cancelled 0543. A second matching folder fails preflight before the lifecycle gate. The existing Backlog resume and step 4 record-append policy remain intact. These are source and corpus checks.
- R3 verification: the “durable, git-tracked, task-id-keyed files” in `claude/skills/fkit-task-ship-loop/SKILL.md:130` end at step 8’s evidence packet. Step 9 dispatches afterward and specifies no durable task-side dispatch record. The Codex dispatcher writes the prompt to ignored scratch and holds the result in memory (`codex/server.mjs:20`, “jobs = new Map”; `:35–46`, “consult-” and “.fkit/tmp”). The producer moves the folder before updating references and statuses (`claude/skills/fkit-task-done/SKILL.md:123`, “Move the task FOLDER”; `:171`, “Update each tracked location”). With only the durable task files after an interruption, the moved folder and finalized packet establish relocation and readiness. They do not establish this loop’s dispatch. Even with the current Done path, the new exception can fail before step 9’s stale-location diagnosis and owner stop (`claude/skills/fkit-task-ship-loop/SKILL.md:280`, “The folder moved but a status or href is stale”). Medium severity: interruption can suppress the required partial-close report; the lifecycle guard still prevents a build on a terminal task. The source trace establishes the gap. An interrupted live run remains unobserved.
- Reverification log checked: 953 passed, 0 failed or cancelled, 1 optional benchmark skipped. The saved headless probe reports refusal at entry. Current canonical/generated parity for both procedures, staged and unstaged whitespace checks, and the approved plan blob `1ad044a5b5216ce3628f856bf454d9ecf848ec26` passed. The full suite and headless probe are prior driver measurements. Interactive 0547 acceptance and live terminal/duplicate rejection and recovery remain pending.
- Historical Round 2 header evidence: the primary Sprint 12 dashboard derived `0544 depends="nothing"` (exit 0); the independent uniqueness selection passed 22 checks (Codex CLI 0.175.0, exit 0).

#### Re-litigates settled decisions (suppressed)

None raised. No accepted residuals recorded.

#### Convergence call

R2’s kickoff guard converges. Process R3 by making the hand-off evidence recoverable across the move, while preserving global ID checks, terminal kickoff rejection, and owner-only repair after a partial close. Verify the interrupted recovery on an authorized live case with the other pending acceptance checks before closeout.

### Round 4 — 2026-12-11

Decision: ⚠️ Changes requested — 3 defects (none blocking).

- Scope: worklog.md § Process-review worker — round 3, “Changed the canonical and generated single-task loop”. The exact delta for those two files, the Codex README and Unreleased changelog matched the fixer's four pre-R3 hashes. No scoped changes were staged. The dispatcher selected primary `gpt-6.2-sol` and requested and reported `gpt-6.2-astra` for the fresh read-only leaf. It returned distinct model evidence, exit 0, without cancellation or truncation.
- R3 converges at source level. The scope's three-board uniqueness and matching brief ID precede the Done guard. The guard requires an explicit interrupted-close resume, the finalized packet and the exact matching task-folder entry outside fences. Step 9 saves and verifies that entry before dispatch and stops on save failure. The mover takes the worklog with the folder. The entry proves dispatch intent only. See `claude/skills/fkit-task-ship-loop/SKILL.md:89` (“Exactly one folder”), `:102` (“An explicit resume”), `:273` (“Record the hand-off before dispatch”), and `claude/skills/fkit-task-done/SKILL.md:123` (“Move the task FOLDER”).
- R4 trace: the producer moves first (`claude/skills/fkit-task-done/SKILL.md:123`, “Move the task FOLDER”) and writes the status later (`:171`, “Update each tracked location”, and `:291`, “The moved brief's OWN”). The dispatcher can return `RUNNING` and release that observation while the job continues (`codex/server.mjs:102`, “if (job.result)”, and `:106`, “RUNNING”). If observation is interrupted, the guarded Done path has no corresponding end-of-call check before branching from a stale read into a Blocked write. A producer write between those actions can be overwritten. The existing instruction to preserve landed Done does not close that interval.
- R5 trace: the mover captures the `## Parent / Epic` path in step 2 (`claude/skills/fkit-task-done/SKILL.md:118`, “a path to an epic file”) and names it explicitly in the step 4 sweep (`:146`, “the parent epic file”). Slug-bearing rows under `ai-agents/` are still discoverable by grep (`:149`). The supported explicit-parent discovery is the missing instruction. This corpus has no brief with that field, so the leaf's title-only example was not observed. Recovery still stops for the owner if it cannot verify the close.
- R6 trace: ADR-019 § Decision item 7 says “Every terminal state the loop reaches finalizes the worklog”. The verification-budget row still explicitly finalizes it (`claude/skills/fkit-task-ship-loop/SKILL.md:385`, “finalize worklog”). The non-convergence row (`:386`, “surface the convergence call”) and the generic post-approval exit now require the status and reason without requiring finalization. A failed intent save justifies the condition on writability.
- Astra X2 identifies a pre-existing limit. The single retry and the general resume rule already existed in the verified pre-R3 snapshot, with no persisted retry count. The new entry establishes readiness and the new resume exception applies only under Done. It supplies no new authority to retry from Backlog, so this does not add a Round 4 row.
- Fresh checks: canonical/generated parity for the loop and nested planning skill, and staged and unstaged whitespace, passed. The fixer's saved suite log reports 953 passed, 0 failed or cancelled, and 1 optional benchmark skipped. The separate Verify run was pending at review. Live hand-off, interruption/resume and the outstanding live acceptance in the worklog were not run in this review.
- Historical Round 3 header evidence: the primary ran the 22-check identity selection (exit 0). The leaf ran the live-corpus uniqueness subtest (1 passed, exit 0) and `git check-ignore -v --no-index .fkit/tmp/consult-producer-probe.md` (exit 0, matched `.gitignore:8`).

#### Re-litigates settled decisions (suppressed)

None. Producer-only moves and owner-only repair of a half-landed close remain the agreed boundaries.

#### Convergence call

The R3 dispatch-intent gap is resolved. The overall R3 delta has three new defects. Process R4–R6, then re-review the affected instructions. Keep live acceptance pending and keep the ledger in review.

### Round 5 — 2026-12-11

Decision: ✅ Ready to merge (validation-gated).

- Scope: R4–R6 only, as recorded in worklog.md § Process-review worker — round 4 ("Changed the canonical and generated single-task loop"). Verified all four pre-fix snapshot hashes and reviewed their deltas: canonical loop, generated loop, Codex README and Unreleased changelog. No staged delta on those paths. The current generated loop matches the canonical source after the generator's path rewrite and marker. Staged and unstaged whitespace checks passed.
- The dispatcher selected the approved primary `gpt-6.2-sol` and requested and reported `gpt-6.2-astra` for the independent read-only leaf. It returned distinct-model evidence, with no cancellation or truncation. Neither pass found a new defect. No findings rows added.
- R4 converges. The guarded Done resume can enter only step 9, and the report-free branch stops with an owner report without writing a status, href or worklog or re-spawning. The separate status-write branch requires the producer call to have ended. The durable-state and terminal rules preserve these limits. See `claude/skills/fkit-task-ship-loop/SKILL.md:102` ("can enter only step 9"), `:156` ("follow step 9's status-write limits"), `:289–309` ("Keep this recovery read-only"), and `:397–402` ("subject to step 9's read-only recovery").
- R5 converges. Recovery reads the moved brief's `## Parent / Epic`, explicitly includes that file in the sweep, and reports a declared parent it could not inspect. This matches mover discovery independently of the folder-name search. See `claude/skills/fkit-task-ship-loop/SKILL.md:290–293` ("include the declared parent explicitly") and `claude/skills/fkit-task-done/SKILL.md:118` ("a path to an epic file"), `:146` ("the parent epic file"). The illustrative title-only case remains unverified. No task brief in this checkout declares the field.
- R6 converges. The shared post-approval exit rule covers step 7 non-convergence and other early stops, requires finalization when writable, and requires reporting both the exit reason and any save failure. The invariant carries the report-free exception, consistent with the narrower safety rule from R4. See `claude/skills/fkit-task-ship-loop/SKILL.md:313–320` ("finalize the worklog if it is writable") and `:399–402` ("Every post-approval exit"), and ADR-019 Decision 7.
- Read the saved final suite log: 953 passed, 0 failed or cancelled, 1 optional benchmark skipped. The separately assigned focused Verify result was outside this review. **Live acceptance NOT RUN** for concurrent Done recovery, declared-parent reporting, writable and unwritable finalization, and the other outstanding loop cases in worklog.md § Process-review worker — round 4.
- Historical Round 4 header evidence: Sol ran `node --test --test-name-pattern='^(findDuplicates|readId|the live)' test/task-id-uniqueness.test.js` (exit 0, 22 passed). Astra, Codex CLI 0.175.0 (exit 0), ran `node --test --test-name-pattern='^the live' test/task-id-uniqueness.test.js` (exit 0, 1 passed). Those checks measured identity. Round 4 recovery findings came from source inspection.

#### Re-litigates settled decisions (suppressed)

None raised. No accepted residuals recorded.

#### Convergence call

R4–R6 converge with no new work-product defect. Close out this code-review ledger under ADR-034. The task remains pending live acceptance before any closure hand-off.

### Round 6 — 2026-12-11

Decision: ✅ Ready to merge (validation-gated).

- Scope is the owner-approved procedure-only fix in worklog.md § Build worker — headless procedure fix, 2026-12-11 (“Approve the procedure fix and reruns (Recommended)”). Both reviewers found zero new defects. No findings rows added.
- The canonical and generated opening guards check the launcher mode before handling inputs. Interactive coder entry with the owner reachable continues to the ordinary argument and review-switch steps. Headless and spawned entry end the turn with only the refusal. The later session rules now refer back to the guard. See `claude/skills/fkit-task-ship-loop/SKILL.md:14` (“Check the launcher-supplied runtime mode first”), `:67` (“Argument”), `:130` (“Apply the opening owner guard”), and `:411` (“Follow the opening owner guard”).
- The mode comes from launcher arguments and bindings. The session refusal is a procedure instruction. The README states that boundary and the changelog describes the resulting refusal. The standalone planner keeps its own driver-switch rules, and a worker can still perform separately requested read-only validation. See `codex/fkit.mjs:255` (“interactive: !headless”), `codex/materialize.mjs:159` (“Headless worker”), `claude/skills/fkit-plan-task/SKILL.md:49` (“a spawn with no driver's switch line”), `codex/README.md:61` (“This boundary is instructional”), and `CHANGELOG.md:40` (“stop at the loop's session guard”).
- Fresh reviewer checks: an inline `node --input-type=module` probe over `launchArgs()` passed for interactive default, interactive session opt-out, direct headless and spawned coder modes (exit 0). It checked owner-mode instructions and tool configuration, switch output, and planner availability. The initial probe failed because it assumed a dedicated validation skill. The corrected probe checks the actual planner, and the saved verification control covers standalone validation. Generated loop and planner parity and staged and unstaged whitespace checks passed.
- Saved evidence from worklog.md § Post-fix evidence (“The four public probes ran”): both public headless routes returned the refusal before any observed brief read or planner call. Standalone planning without a driver switch and read-only verification passed. The suite recorded 975 passed, zero failed or cancelled, and one optional benchmark skipped. Neither review pass reran those live routes or the suite. Internal argument parsing and switch evaluation were uninstrumented in the saved live probes.
- Pending live acceptance includes interactive rejection, opt-outs, recovery, the explicit driver-switch worker case and the other unobserved cases listed in worklog.md § Post-fix evidence (“NOT RUN in this rerun”). The in-memory launcher probe does not exercise any live owner gate.
- Historical Round 5 header evidence: Sol ran an inline `node --input-type=module` probe (exit 0). Astra, Codex CLI 0.175.0 (exit 0), ran an inline `node --input-type=module -e` probe (exit 0). Both executed `observe()` on an in-memory job and confirmed that `RUNNING` retains it and a final response returns the result and removes the job. The recovery and finalization instructions were reviewed by source inspection.

#### Re-litigates settled decisions (suppressed)

None.

#### Convergence call

The bounded code review is clean. Keep the review ledger closed out under ADR-034 and complete the pending live acceptance before handing off task closure.

## Coder response

| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|
| R1 | CORRECT | Defect | Step 4 now stops if the approved plan cannot be saved; a review-record append failure after the plan is durable becomes Problems in the worklog/report and approved work continues (ADR-060 Decision 5). Generated procedure refreshed; npm test PASS, 952 pass / 0 fail / 1 skipped. | ✅ done |
| R2 | CORRECT | Defect | Medium. Require a canonical Backlog brief for planning or build after checking identity across all three lifecycle folders. Preserve step 9 recovery on an evidenced producer hand-off. Refreshed generated procedure; npm test PASS, 953 passed, 0 failed, 1 skipped. | ✅ done |
| R3 | CORRECT | Defect | Medium. Save the task-bound dispatch intent in the finalized worklog before consulting the producer. A matching entry on explicit Done resume admits only step 9 inspection. Report stale locations to the owner. Generated loop refreshed. npm test PASS, 953 passed, 0 failed, 1 skipped. Live recovery NOT RUN. | ✅ done |
| R4 | CORRECT | Defect | Medium. Made report-free Done resume read-only. Report observed disagreements to the owner without changing statuses, hrefs or the worklog. | ✅ done |
| R5 | CORRECT | Defect | Low. Added the mover's documented parent-epic discovery to the read-only sweep. The title-only example remains unverified. | ✅ done |
| R6 | CORRECT | Defect | Low. Restored writable worklog finalization on post-approval exits and reporting of write failures. | ✅ done |

### Coder processing — round 1, 2026-12-10

- Steps 0–2: read the brief, complete saved plan, worklog, plan-review history and ledger. Accepted
  residuals were `None recorded`; R1 was the only finding without a Coder response. Checked the
  relevant ADR-019/032/055 autonomy and re-raise boundaries, ADR-056/060 presentation/persistence
  rules, ADR-057 test scope and ADR-034 ledger-close bar. **Suppressed-as-settled: none.** R1 reports
  a breach of ADR-060 Decision 5, not an attempt to reopen that decision. No re-raise condition fired.
- Steps 3–3.5: traced step 3's real approval → step 4's durable plan → review append → implementation,
  plus the durable-state resume rule. R1 (original adversarial X2, as quoted in Reviewer findings)
  is `CORRECT`, independently medium: a record-only failure unnecessarily stops authorized work;
  it does not establish approval bypass, data loss or a critical-path failure. This is a defect,
  not a frontier-move. No earlier Coder response exists to oscillate against; retaining the plan-save
  stop and existing owner-gate/no-duplicate resume rules introduces no identified regression.
- X1 is not a second ledger finding. Its claim is assessed from the reviewer's preserved report
  context; the full raw adversarial return was not included in this spawn. The absence of an explicit
  plan-to-attempt binding does not demonstrate the claimed unsafe resume: Durable state says the
  loop “returns to the nearest owner gate” when approval cannot be established, and step 4 forbids
  appending the same attempt twice. No transaction redesign or new accepted tradeoff is inferred.
  Actual crash/resume behavior remains unmeasured.
- Steps 4–6: wrote R1's verdict before applying the fix; its temporary `blocked` meant the authorized
  fix/checks had not yet run, not an owner-approval gate. Reported the summary and convergence call;
  applied the localized in-plan fix under the driver's declared standing approval (ADR-032/055).
  Approval is trusted relay, not independently proven. Refreshed the generated copy through the
  supported `installSkills` export from `codex/materialize.mjs`; no hand edit of generated text.
  The worklog Decision log records the finding, exact change and why autonomous application qualified.
- Step 7 evidence: one post-fix `npm test`, outside sandbox because the earlier run demonstrated
  listener EPERM restrictions: exit 0, 953 tests, 952 pass, 0 fail, 1 skipped; 54.046 s wall,
  53.921 s runner. Optional snapshot benchmark skipped; no new permanent prompt-text test.
  Canonical/generated parity for both scoped procedures PASS. Reviewer-owned findings and Coverage
  preserved byte for byte; saved plan blob unchanged. Final whitespace and preservation checks are
  recorded in the worklog.
- Convergence: **act on R1 completed; no remaining novel blocking finding, no re-litigation and no
  new residual.** Header is `closed-out` for this review ledger only. Coverage remains the reviewer's
  `both reviewers measured` with its bounded-probe evidence; this worker did not rerun independent
  review. Brief acceptance **2–5 remains NOT RUN** and is separate from ledger closure. No lifecycle
  close, wiki write, commit or push performed.

### Coder processing — round 2, 2026-12-11

- Steps 0–2: resolved 0544 uniquely, matched the worktree plan to the relayed approved blob
  `1ad044a5b5216ce3628f856bf454d9ecf848ec26`, read the ledger and loaded `None recorded` from
  Accepted residuals. Only R2 was novel. **Suppressed-as-settled: none.** ADR-029's global task
  identity and ADR-033's producer-only close support the finding. Neither the ADR-019/032/055
  standing-approval boundary nor the ADR-056/060 planning and persistence decisions are reopened.
- Steps 3–3.5: independent verdict `CORRECT`, medium defect. Done 0516 and Cancelled 0543 are each
  unique and their folder IDs match their briefs. The pre-fix rule could send either through planning
  and, on actual owner approval, step 4's artifact and In progress writes. The spawned producer would
  then refuse the terminal folder at `claude/skills/fkit-task-done/SKILL.md:78` (“already in … done/”)
  or its Cancelled counterpart. An operator must supply the terminal brief and approve, but the
  resulting lifecycle inconsistency strands the normal hand-off. No approval bypass demonstrated.
  Preserve global collision detection, standalone resolution, the R1 append-failure policy and step 9
  recovery. No conflict with the prior finding and no regression or oscillation identified in source.
- Steps 4–6: recorded the verdict before editing, reported the table and convergence, then applied
  the localized plan-item-2 fix under the substituted standing approval. Temporary `blocked` meant
  the fix and checks were pending. The relay is accepted as authority from the driver, with no
  independent owner-channel proof. The worklog Decision log records why the fix qualified.
- Step 7: R2 `✅ done`; scoped verification passed. Coverage and Reviewer findings are preserved.
  No new residuals. `Status: in-review` pending driver verification and review of the changed work
  product (Step 6 and ADR-034). The live loop checks remain open. No commit by this worker.

### Coder processing — round 3, 2026-12-11

- Steps 0–2. Resolved 0544 uniquely across Backlog, Done and Cancelled. The approved plan matched
  the relayed blob. R3 was the only novel finding. **Suppressed-as-settled: none.** ADR-019/020
  require durable resume evidence, ADR-029 supplies the identity, and ADR-033 reserves the mover
  for the producer. ADR-048's proposed reconcile mode is obsolete under ADR-052 and was never
  shipped. Neither that mode nor ADR-032/055's consent boundary needs reopening.
- Steps 3–3.5. `CORRECT`, medium Defect. The loop finalized its worklog before producer dispatch.
  `codex/server.mjs:20` (“jobs = new Map”) and `:41` (“.fkit/tmp”) cannot supply task-side
  evidence on re-entry. The mover relocates the folder at
  `claude/skills/fkit-task-done/SKILL.md:123` (“Move the task FOLDER”) before its reference sweep
  and status writes at `:133` (“Find every place the task is referenced”) and `:171` (“Update
  each tracked location”). An interrupted call could therefore leave a unique Done folder with
  stale status or href but no step 9 evidence. The guard still prevents planning/build on that
  folder. This is a defect in the shipped procedure under ADR-034. No regression or oscillation
  with R1's persistence policy or R2's Backlog and global-ID guards.
- Steps 4–6. Recorded the verdict before editing. **Convergence: act on the new defect.** The
  standing sprint-loop approval covers the localized change. The step 9 entry survives the
  folder move, records intent, and grants access only to the existing confirmation or partial
  close handling. Failed persistence stops before dispatch. A live consult must finish before
  the existing single retry. After a move, inspect stale status and hrefs even if the consult
  report was lost, then preserve landed Done markers and refer any unresolved close to the owner.
- Step 7. R3 `✅ done`. **Status remains `in-review`** under ADR-034 pending driver verification
  of the changed work product. Reviewer findings, Coverage and earlier responses preserved. No
  new residuals or commit. Fresh public Codex acceptance remains NOT RUN by this worker.

### Coder processing — round 4, 2026-12-11

- Steps 0–2. Resolved 0544 uniquely in Backlog and matched the relayed plan blob.
  R4–R6 had no prior coder rows. **Suppressed-as-settled: none.** ADR-019/020 require an audit
  trail, ADR-029 supplies task identity, ADR-033 governs producer-only close and owner repair,
  and ADR-034 leaves the shipped procedure in scope. No residual or re-raise rule settles these
  defects. The ADR-032/055 relay is standing approval for the localized fixes.
- Steps 3–3.5. R4 is medium. The mover relocates the folder before setting Done
  (`claude/skills/fkit-task-done/SKILL.md:123`, “Move the task FOLDER”, and `:171`, “Update each
  tracked location”). A non-final `RUNNING` response leaves the job in flight
  (`codex/server.mjs:102`, “if (job.result)”, and `:106`, “RUNNING”). A report-free resume
  previously branched from a stale read into a Blocked write. R5 is low. The mover reads the
  declared parent at step 2 (`claude/skills/fkit-task-done/SKILL.md:118`, “a path to an epic
  file”) and includes it at step 4 (`:146`, “the parent epic file”). The old recovery entry
  skipped that discovery. The ledger's proposed discovery is correct. The illustrative
  title-only case is unverified: slug-bearing rows are already searchable and no task brief
  in this corpus declares that field. R6 is low. A step 7 stop could skip step 8, and the R3
  fallback recorded a reason without requiring finalization. This dropped ADR-019 Decision 7
  on an otherwise writable path. All three are defects. The fixes preserve R1 persistence,
  R2 terminal input checks and R3 intent-based entry, including the existing single retry
  after an ended call before the move. No further regression or oscillation was identified in
  the traced paths. The leaf's retry-counter concern concerns a pre-existing limit and is
  outside these rows. No shared close redesign is needed for these fixes.
- Steps 4–6. Recorded the three verdicts before editing. **Convergence: act on the new defects.**
  The relayed standing approval replaced the per-round approval step. The matching worklog
  Decision log records each applied fix and why it qualified. The initial temporary ledger
  label `pending approval` was corrected to `blocked` while verification ran. No owner gate
  was opened. No new residual was proposed.
- Step 7. R4–R6 `✅ done`. The final `npm test` passed with 953 passed, 0 failed or cancelled and
  1 optional benchmark skipped. Both parity checks, staged and unstaged whitespace, and the
  preservation check passed. The ledger stays `in-review` for independent review of this delta.
  Reviewer findings, Coverage and prior records were preserved. Live recovery, finalization and
  the remaining loop acceptance cases are **NOT RUN**. This worker made no commit.

## Accepted residuals (shared, do-not-re-litigate)

None recorded.
