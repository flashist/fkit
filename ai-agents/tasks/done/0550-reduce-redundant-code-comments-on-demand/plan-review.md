## Attempt 1 — 2026-12-18

===PLAN-REVIEW RECORD BEGIN===
Switch line: Plan review: on — the default for fkit-sprint-ship-loop runs (owner ruling 2026-10-24, ADR-059), run ai-agents/sprints/sprint-16.md started 2026-12-17T19:23:24Z

Times (UTC):
2026-12-17T19:26:36Z — draft 1 ready
2026-12-17T19:26:36Z — architect and producer asked in parallel
2026-12-17T19:28:00Z — architect and producer replies received
2026-12-17T19:28:05Z – 2026-12-17T19:30:57Z — Codex pass 1
2026-12-17T19:31:16Z — draft 2 ready
2026-12-17T19:31:16Z — architect and producer asked in parallel
2026-12-17T19:32:41Z — architect and producer replies received
2026-12-17T19:32:46Z – 2026-12-17T19:34:24Z — Codex pass 2
2026-12-17T19:34:35Z — draft 3 ready
2026-12-17T19:34:36Z — architect and producer asked in parallel
2026-12-17T19:35:54Z — architect and producer replies received
2026-12-17T19:35:57Z – 2026-12-17T19:37:40Z — Codex pass 3
2026-12-17T19:37:46Z — record returned

Classification: Product change — adds a user-invoked cleanup to installed FKit.

Round 1: architect — APPROVE — Product change is correct. Installed invocation, coder-only registration, ADR-055 delegation and verification match the brief. No new architecture decision required.
Round 1: producer — APPROVE — Both invocation paths preserve ownership and approval. Protection, reporting and repeatability meet 0550. Installed verification covers both paths. Scope remains separate from 0551 and 0552.
Changes, round 1: Frozen fingerprints carried through approval (X1), isolation of checks with side effects (X2), inbound-reference protection (X3), disposable negative cases (X4). Both approvers received the full revision and dispositions.

Codex 1:
[NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.

[codex] GPT-6. Exact model selector and diversity require dispatcher evidence.

- **X1 · Steps 2–3 · medium · concurrency** — `codex/server.mjs:162–174` (`args.prompt`), `claude/carry-check-hook.mjs:73` (`pointers.length === 0`). The plan never explicitly carries the frozen inventory and baseline fingerprints into the fresh Build worker. A file or local rule changed during approval can become that worker’s new baseline, defeating drift detection. Include the frozen fingerprints in the approved handoff.
- **X2 · Steps 3–4 · medium · edge** — `board/core/store.mjs:1043–1045` (`refreshSprint`), `board/cli/cli.mjs:375` (`fix: args.fix`). Project checks can themselves rewrite unrelated files, as `aiboard check --fix` demonstrates. Detecting drift afterward leaves those writes behind. Screen commands for side effects and isolate or skip unsafe checks.
- **X3 · Step 4 · low · regression** — `claude/fkit-claude.sh:3` and `ai-agents/knowledge-base/architecture.md:633` (`picking a role is an if/else`). Apparently redundant narration can serve as a documentation anchor. The plan omits inbound-reference checks, so deleting it can leave a broken reference despite unchanged executable behavior. Preserve referenced anchors.
- **X4 · Step 8 · low · missing-test · suggestion** — `claude/agents/fkit-coder.md:133–142` (`Still refuses`). Both proposed installed runs exercise successful approval. Neither exercises absent approval, malformed delegation or changed scope. Add disposable negative cases asserting zero source writes.

**Coverage** — [codex] `node --input-type=module -e` invoking `checkCarry()` allowed a deliberately mismatched source digest without a plan pointer. Read the brief, role gates, installer, materialization, ownership matrix and test rules. No implementation, live sessions or full suites executed.

Coder check: X1 — confirmed — server.mjs forwards args.prompt to the new worker and carry-check-hook.mjs allows absent pointers. Added the exact inventory, reproducible fingerprints, verbatim handoff and pre-write revalidation.
Coder check: X2 — confirmed — cmdCheck passes args.fix and store.mjs can call refreshSprint. Added command screening, disposable isolation or explicit skips.
Coder check: X3 — confirmed — architecture.md directly quotes the launcher comment. Added inbound-reference checks, anchor protection and fixture.
Coder check: X4 — confirmed — the coder's Still refuses section requires no writes under missing or invalid approval. Added missing approval, malformed handoff and drift cases.

Round 2: architect — APPROVE — Product classification correct. Coder-only registration fits ownership and materialization. ADR-055 preserved. X1–X4 addressed. Live acceptance pending.
Round 2: producer — APPROVE — Installed scope and delegation preserved. Frozen inputs, refusal cases, anchor protection and isolation address X1–X4. Verification covers all acceptance criteria.
Changes, round 2: Full handoff capacity check before approval, narrowing and oversized refusal test (X5). Passing mutating-check fixture with original sentinel preserved (X6). Both approvers received the full revision and prior dispositions.

Codex 2:
[NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.

[codex] GPT-6 · Exact model ID and diversity unverified.

**X5 · Plan §§2–3 · `codex/server.mjs:137` (`args.prompt.length > 1000000`) · low · edge**  
The mandatory verbatim inventory can exceed Lead’s consultation limit. An in-memory test of the actual guard admitted 1,000,000 characters and rejected 20,000 example paths totaling 1,020,000 characters, before fingerprints. Detect oversized plans before requesting approval and request a narrower scope.

**X6 · Plan §8 · `board/cli/cli.mjs:375`, `board/core/store.mjs:1043–1044` (`refreshSprint`) · low · missing-test · suggestion**  
The disposable fixture lacks an explicitly mutating check. A passing check that rewrites an unrelated file would exercise the new isolation requirement and verify the original remains untouched.

**Coverage** — [codex] Read X1–X4 and surrounding implementation. Executed `node --input-type=module -e` against the extracted prompt guard with results above. No installed sessions or cleanup runs.

**What's next?** Evaluate X5 and X6 before owner approval.

Coder check: X5 — confirmed — codex/server.mjs consult rejects args.prompt.length > 1000000. Added capacity preflight including approval-marker room, narrowing without truncation and disposable refusal coverage.
Coder check: X6 — confirmed — the demonstrated refreshSprint behavior supports exercising a successful command with side effects. Added an isolated sentinel-writing check.

Round 3: architect — APPROVE — Product classification correct. Coder-only ownership and ADR-055 preserved. X5 matches the actual prompt limit. X6 demonstrates isolation. Acceptance, refusal and repeatability covered. No unresolved architecture decision.
Round 3: producer — APPROVE — Installed workflow meets 0550 independently. Both paths preserve ownership and approval. X1–X6 addressed. Disposable verification covers the acceptance criteria, with unavailable live checks explicitly unverified.
Changes, round 3: None. X7 reinforces the existing sections 3 and 8 acceptance requirement.

Codex 3:
[NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.

[codex] GPT-6 per session instructions. Exact runtime model ID unavailable.

**X7 · Plan §8, “oversized handoff refusal” · low · missing-test · suggestion** — `codex/server.mjs:137` already rejects `args.prompt.length > 1000000`. An oversized handoff can therefore fail with zero writes even if §3’s preflight never runs. Require evidence that narrowing was requested **before approval**, with no Build dispatch attempted.

X1–X6 addressed in the revised plan. No other significant issues found.

**Coverage** — [codex] Ran `node --input-type=module` against the extracted prompt guard. It accepted 1,000,000 characters and rejected 1,000,001. Registry inspection confirmed 28 canonical skills and valid Lead → coder routing. Reviewed approval, carry, isolation, installation and test contracts. No implementation or live acceptance runs.

Coder check: X7 — confirmed — the server guard alone cannot demonstrate preflight. Section 3 already explicitly requires checking capacity and requesting narrower scope before approval. Section 8 explicitly exercises oversized refusal and captures delegation evidence. Retain that text. Accept the test only with evidence of the narrowing request before approval and no Build dispatch. A dispatcher rejection alone fails this test.

Disagreement: none.
Models: All three rounds, architect, producer and adversarial-reviewer reported gpt-6.3-astra, codex 0.178.0, runtime default requested. All nine returned exit 0 without truncation or cancellation. Fresh adversarial consultations produced usable evidence. Primary exact selector unavailable. Model diversity unverified as flagged by the dispatcher.
Problems: Model diversity unverified on every adversarial pass. No failed or denied spawn, malformed reply or hop-limit failure. No owner approval or owner revision.
===PLAN-REVIEW RECORD END===

===PLAN-REVIEW RECORD BEGIN===

Switch line: Plan review: on — the default for fkit-sprint-ship-loop runs (owner ruling 2026-10-24, ADR-059), run ai-agents/sprints/sprint-16.md started 2026-12-17T19:23:24Z

Continuation of the original attempt. Original rounds 1–3 retained by Lead.

**Historical banner, rounds 1–3**

[NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.

**Times (UTC), 2026-12-17**

| Event | Asked / started | Reply / completed |
|---|---|---|
| Supplemental Codex on draft 3 | 19:36:44.548 | 19:39:34.270 |
| Continuation coder accepted | 19:40:08.331 | — |
| Draft 4 ready | 19:41:23 | — |
| Architect 4 | 19:41:23.967 | 19:42:14.874 |
| Producer 4 | 19:41:54.247 | 19:42:36.369 |
| Draft 5 ready | 19:42:55 | — |
| Architect 5 | 19:42:55.868 | 19:43:30.863 |
| Producer 5 | 19:43:26.140 | 19:44:11.992 |
| Codex 5 | 19:44:17.092 | 19:46:19.044 |
| Draft 6 ready | 19:46:43 | — |
| Architect 6 | 19:46:43.391 | 19:47:40.484 |
| Producer 6 | 19:47:13.679 | 19:48:08.240 |
| Codex 6 | 19:48:12.043 | 19:50:31.501 |
| Draft 7 ready | 19:50:47 | — |
| Architect 7 | 19:50:47.626 | 19:51:24.650 |
| Producer 7 | 19:51:17.903 | 19:52:00.034 |
| Codex 7 | 19:52:02.664 | 19:54:37.778 |
| Record returned | 19:54:58 | — |

Consult times use dispatcher acceptance and settlement events. Each approver pair was requested concurrently. Dispatcher admission was staggered, with overlapping execution.

Classification: Product change — adds a user-invoked cleanup to installed FKit. Both approvers required throughout.

**Supplemental Codex — draft 3**

[codex] · GPT-6-based Codex · Exact model ID and diversity from Lead unverified in this session.

- **X7 · §3 · low · edge** — Preflight can pass before approval and still reject the Build handoff. The owner form accepts an unbounded custom reply, ADR-055 requires the exact quote, and the dispatcher caps the assembled prompt at 1,000,000 characters. Recheck the assembled handoff after approval. [owner-question.mjs:99](/private/tmp/fkit-s16-plan550.8GYSizYM/codex/owner-question.mjs:99) · [server.mjs:137](/private/tmp/fkit-s16-plan550.8GYSizYM/codex/server.mjs:137)
- **X8 · §§4, 8 · medium · correctness** — A repair command can pass inside an isolated copy after correcting a failure in the candidate. `aiboard check --fix` demonstrates the distinction by repairing stale state and returning success while the original state remains unchanged. Keep the mutating sentinel as an isolation check and require behavior checks that validate the candidate before any repairs. [store.mjs:1041](/private/tmp/fkit-s16-plan550.8GYSizYM/board/core/store.mjs:1041) · [cli.mjs:373](/private/tmp/fkit-s16-plan550.8GYSizYM/board/cli/cli.mjs:373)
- **X9 · §4 · medium · error-path** — The plan allows live edits before after-checks and only says to stop and report a regression. If a check catches a behavior change, the consuming project can be left with the failing edits. Validate the candidate before applying it, or specify how to undo only the cleanup’s own edits. [Brief, “What to build” — “Preserve behavior and unrelated edits”](/private/tmp/fkit-s16-plan550.8GYSizYM/ai-agents/tasks/backlog/0550-reduce-redundant-code-comments-on-demand/brief.md)

**changeSurface**  
Task 0550 draft 3. Read-only review. Task 0552 depends on 0550. No placement or dependency change proposed.

**evidence**  
Draft 3 addresses frozen inputs, isolation from live writes, cited anchors, approval refusal, drift, and sentinel coverage on paper. The materialized skill was missing, so I used the checked-in procedure.

**Coverage [codex]** — Two read-only `node --input-type=module -e` probes. The form preserved the custom quote verbatim, and the dispatcher guard accepted the 995,076-character fixed-option prompt and rejected the 1,005,496-character custom prompt. The CLI check probe with stubbed board results returned failure for stale state and success for the same state marked fixed. X9 was assessed by reading the plan and brief. No live acceptance sessions ran.

Coder check: S7 (supplemental X7) — confirmed — `codex/owner-question.mjs:99` sets minimum length only. `codex/server.mjs:137` limits the completed prompt. Added post-approval capacity check and custom-quote overflow case. Original X7's preapproval narrowing evidence is explicit too.

Coder check: S8 (supplemental X8) — confirmed — `board/core/store.mjs:1043–1045` refreshes stale lists. `board/cli/cli.mjs:375–382` excludes fixed problems from failure. Require independent non-repairing checks before application and test a masked candidate failure separately from sentinel isolation.

Coder check: S9 (supplemental X9) — confirmed — brief line 31 requires preservation. Draft 3 permitted failure discovery after writing. Added dirty baseline and candidate copies, validation before application, exact postimage recovery and interruption evidence.

Changes, round 4: Incorporated S7–S9 and explicit original X7 evidence. Both approvers received the complete draft and prior dispositions.

Round 4: architect — CHANGES REQUESTED — A4.1–2, racing saves during application and rollback. S7 and S8 accepted.

Round 4: producer — APPROVE — Both entry points, exact approval, dirty candidate validation, recovery and acceptance cases fit the brief.

Architect 4 findings verbatim:

1. **S9 leaves a race during both application and rollback.** An editor can save after the coder checks a file’s fingerprint and before the coder replaces it. The resulting bytes can match the validated candidate even though the editor’s change was lost. Specify a write that rejects a stale file version, or require exclusive access during application and rollback. If neither is available, leave the candidate unapplied and report why. [Brief, line 31](ai-agents/tasks/backlog/0550-reduce-redundant-code-comments-on-demand/brief.md#L31)
2. Make the S9 acceptance case exercise that exact interval on the **same file**, during both application and rollback. Assert that the concurrent edit survives byte-for-byte and that the report identifies any cleanup left applied. An interruption between files alone would miss the defect. [Brief, line 41](ai-agents/tasks/backlog/0550-reduce-redundant-code-comments-on-demand/brief.md#L41)
3. **S7 and S8 are addressed at plan level.** Lead checks the complete handoff with the owner’s exact reply before dispatch. The masked-failure case requires zero live cleanup writes even when a repair could make the check pass. Product-change classification and coder-only ownership fit the brief. Model diversity remains unverified. [Handoff contract, line 78](ai-agents/knowledge-base/decisions/adr-055-a-spawned-coder-writes-under-one-declared-approval-marker-from-either-driver.md#L78) · [Consult prompt limit, line 137](codex/server.mjs#L137) · [Brief, line 26](ai-agents/tasks/backlog/0550-reduce-redundant-code-comments-on-demand/brief.md#L26)

Coder check: A4.1 — confirmed — comparing bytes and replacing a file are separate operations. Added conditional writes or a single-writer window, with refusal when unavailable.

Coder check: A4.2 — confirmed — between-file interruption alone misses this interval. Added same-file save attempts during application and recovery, preservation and remaining-cleanup assertions.

No Codex pass on draft 4 because the architect requested changes.

Changes, round 5: A4.1–2 applied. Both approvers received the complete revision and prior dispositions.

Round 5: architect — APPROVE — A4.1–2 resolved. Existing role map, ADR-055 and both installed verification paths preserved.

Round 5: producer — APPROVE — Application and recovery safeguards, refusal, overflow, masked failure and acceptance checks meet 0550.

**Codex 5**

Primary model selected: gpt-6.3-astra; second pass reported: gpt-6.2-sol. Evaluate its evidence before a complete verdict.

- **D5.1 · Draft 5 §§5, 10 · medium · concurrency.** A conditional write on the source file leaves the rules and index outside its guard. If a rule changes after the final comparison to require the comment being removed, the last write can still succeed and pass the byte and diff checks. This violates the brief’s **What to build** requirement to “Keep required documentation” under the project’s rules.
- **D5.2 · Draft 5 §§5, 10 · medium · error-path.** A Lead-dispatched Build can be killed after replacing a file and before recording the result. The worker then cannot run the proposed rollback or report the remainder, and the plan leaves no recovery record a fresh worker can use. The interruption test can pass with a cooperative stop while missing the existing cancellation path, which escalates to `SIGKILL`. [Consult termination](/private/tmp/fkit-s16-plan550.8GYSizYM/codex/consult-runner.mjs:81)
- **D5.3 · Draft 5 §§2–3, 10 · low · error-path.** A valid custom approval can fit the transport budget and still fail dispatch. The carry hook scans the whole prompt, so a pointer example in the verbatim owner quote is treated as another plan to verify. The overflow check misses this case, and the plan gives Lead no recovery path for it. [Pointer parsing](/private/tmp/fkit-s16-plan550.8GYSizYM/claude/carry-check-hook.mjs:55)
- **D5.4 · Draft 5 §§1, 7, 9 · low · regression.** An existing project with an owner-managed `.agents/skills/fkit-reduce-comments/SKILL.md` would fail normal startup after the upgrade, even for Lead. Setup materializes every registered skill before launch and rejects unowned files at those paths. The two fresh acceptance projects miss this upgrade case. [Skill materialization](/private/tmp/fkit-s16-plan550.8GYSizYM/codex/materialize.mjs:102) · [Launch setup](/private/tmp/fkit-s16-plan550.8GYSizYM/codex/fkit.mjs:591)

[codex] Reviewed Draft 5 against the brief and launcher code. A read-only `node --input-type=module -e` probe against `claude/carry-check-hook.sh` allowed plain approval and denied the 193-byte prompt containing a pointer example. Remaining findings are from code reading. No live sessions ran.

Coder check: D5.1 — confirmed — conditional target writes cannot guard separate rule and index mutations. Removed that alternative. Require an agreed single-writer window for all relevant inputs.

Coder check: D5.2 — confirmed — `codex/consult-runner.mjs:81–92` escalates termination. Retain private disposable before/after copies through handoff, identify partial application read-only after forced stop, require fresh approval for further writes and exercise forced termination.

Coder check: D5.3 — confirmed — `claude/carry-check-hook.mjs:55–68` scans prompt lines. A pointer embedded in an approval quote can independently trigger denial. Added refusal and fresh plain approval without changing the original quote.

Coder check: D5.4 — confirmed — `codex/materialize.mjs:102–113` refuses unowned files and `codex/fkit.mjs:591` invokes setup. Preserve the existing refusal, document the collision and exercise it in an upgrade fixture.

Changes, round 6: D5.1–4 applied. Both approvers received the complete revision and prior dispositions.

Round 6: architect — APPROVE — Single-writer precondition, forced-stop recovery, exact approval handling and upgrade refusal fit existing architecture.

Round 6: producer — APPROVE — Both installed paths remain covered. Interruption recovery, collision and preservation checks fit the brief.

**Codex 6**

Primary model selected: gpt-6.3-astra; second pass reported: gpt-6.2-sol. Evaluate its evidence before a complete verdict.

- **D6.1 · Draft 6 §§5, 10 · medium · concurrency** — Stopping the Build CLI can leave its shell writer alive. A helper paused before replacement can still rename the file after reconciliation has classified it as untouched. Verify that write helpers have exited before reopening the window, and exercise termination with a helper paused at that boundary. [codex/consult-runner.mjs:67](/private/tmp/fkit-s16-plan550.8GYSizYM/codex/consult-runner.mjs:67)
- **D6.2 · Draft 6 §§3, 5 · medium · correctness** — The window covers targets, rules, scope and index, but checks can depend on files outside all four. If an ignored fixture used by the checks changes after the copies are made, both copies can pass against stale data and the candidate can still be applied. Include relevant check inputs in the final drift check. Brief §What to build, “Preserve behavior and unrelated edits.”
- **D6.3 · Draft 6 §§5, 10 · low · error-path** — Reconciliation inventories changed targets only. A kill after writing a sibling temporary file but before rename can leave that file in the project while the target is reported untouched. Exercise that boundary and account for replacement scratch files in the handoff. [codex/settings.mjs:29](/private/tmp/fkit-s16-plan550.8GYSizYM/codex/settings.mjs:29)
- **D6.4 · Draft 6 §9 · low · correctness** — Scope the upgrade preservation claim to the project’s `.agents/skills/fkit-reduce-comments/` path. Codex setup also runs the shared initializer, which deletes ordinary directories in the reserved `.claude/skills/fkit-*/` namespace. A refusal test under `.agents/` cannot establish preservation under `.claude/`. [codex/materialize.mjs:102](/private/tmp/fkit-s16-plan550.8GYSizYM/codex/materialize.mjs:102) · [codex/materialize.mjs:142](/private/tmp/fkit-s16-plan550.8GYSizYM/codex/materialize.mjs:142) · [claude/fkit-claude-init.sh:386](/private/tmp/fkit-s16-plan550.8GYSizYM/claude/fkit-claude-init.sh:386)

[codex] Read and reasoned over Draft 6, the brief and the existing runtime. No behavioral checks or live sessions ran. Cross-model diversity remains unverified.

Coder check: D6.1 — confirmed — `child.kill` signals the CLI child. Require evidence all helpers stopped, block on uncertainty and exercise paused-before-rename termination.

Coder check: D6.2 — confirmed — equivalent stale copies can both pass. Fingerprint relevant check inputs, including ignored and out-of-scope inputs, recheck before each write and at completion, refuse unsafe capture.

Coder check: D6.3 — confirmed — `codex/settings.mjs:29–41` illustrates sibling temporary files and cleanup in `finally`. Forced termination can preclude that cleanup. Include leftover scratch files in reconciliation and evidence.

Coder check: D6.4 — confirmed — `claude/fkit-claude-init.sh:386–391` refreshes reserved Claude skill directories destructively. Narrowed preservation claim to the Codex `.agents` collision.

Changes, round 7: D6.1–4 applied. Both approvers received the complete revision and prior dispositions.

Round 7: architect — APPROVE — Relevant check-input protection, writer termination evidence, scratch-file accounting, Codex collision scope and installed verification fit the brief.

Round 7: producer — APPROVE — D6.1–4 addressed. The single-writer window is an operational precondition for cooperating writers. Both installed trials cover acceptance.

**Codex 7**

Primary model selected: gpt-6.3-astra; second pass reported: gpt-6.2-sol. Evaluate its evidence before a complete verdict.

- **D7.1 · Draft 7 §§5, 10 · medium · concurrency** — Recovery requires proof that every writer has exited, but the plan never gives the fresh coder a way to identify a replacement helper after its parent dies. The runner signals only the CLI child and can close its pipes after exit. The paused-helper fixture can pass with a PID known to the test while real recovery remains blocked. [codex/consult-runner.mjs:67](/private/tmp/fkit-s16-plan550.8GYSizYM/codex/consult-runner.mjs:67)
- **D7.2 · Draft 7 §§2, 5, 9 · medium · correctness** — The normal review handoff lacks a cleanup-only diff against the approved working bytes. The reviewer includes staged, unstaged, and untracked work, so even filtering by target path mixes the owner’s existing same-file edits into the review of the cleanup. [claude/skills/fkit-review/SKILL.md:74](/private/tmp/fkit-s16-plan550.8GYSizYM/claude/skills/fkit-review/SKILL.md:74)
- **D7.3 · Draft 7 §§2–3 · low · edge** — For a Lead request with a task folder in a SHA-256 repository, the required blob pointer is denied even with an exact plan paste. The hook computes SHA-1 unconditionally, so fresh plain approval cannot resolve this denial. Surface the existing limit before asking for approval. [claude/agents/fkit-lead.md:146](/private/tmp/fkit-s16-plan550.8GYSizYM/claude/agents/fkit-lead.md:146) · [claude/carry-check-hook.mjs:32](/private/tmp/fkit-s16-plan550.8GYSizYM/claude/carry-check-hook.mjs:32)

[codex] Reviewed Draft 7 against the brief and runtime. A read-only `node` probe ran `bash claude/carry-check-hook.sh` with the same plan bytes for both hashes. SHA-1 was allowed and SHA-256 was denied for hash mismatch. Other findings are from source inspection. No live sessions ran.

Coder check: D7.1 — confirmed limitation — the runner signals only its CLI child. Section 5 already explicitly blocks uncertain recovery and release. Section 10 must demonstrate the fresh coder can establish writer termination using evidence available in real recovery, or report blocked. A harness-only PID cannot establish recoverability. Retain the plan. Guaranteed orphan discovery would require additional runtime machinery outside the approved skill design.

Coder check: D7.2 — confirmed review-scope limitation — `claude/skills/fkit-review/SKILL.md:74–77` includes existing dirty work. Sections 4–5 already require the working-byte baseline, scoped comparison and retention of both versions through handoff. Use that comparison as the review focus so the reviewer can attribute individual cleanup hunks. A working-tree diff alone fails the existing scoped comparison requirement. Preserve the normal reviewer procedure and its broader scope. No new review mechanism.

Coder check: D7.3 — confirmed inherited limitation — `claude/agents/fkit-lead.md:146–148` requires the task-folder blob pointer. `claude/carry-check-hook.mjs:32–37` computes SHA-1 only. This snapshot uses SHA-1. Surface incompatibility during existing applicable-carry preflight in SHA-256 repositories. Fresh plain approval addresses quote-induced denial only. Never retry an incompatible pointer as a quote problem or bypass the hook. Changing repository-format support falls outside 0550.

Changes, final round: None. D7.1–3 establish acceptance interpretations and existing limitations. The reviewed text already requires blocking uncertain recovery, baseline-scoped diff evidence and applicable carry rules. No new runtime or review protocol warranted.

Disagreement: None outstanding between assigned approvers. Architect's initial concurrency objection resolved in drafts 5–7. Final adversarial limitations retained explicitly. No owner decision inferred.

**Draft fidelity**

SHA-256 over the heading through the final approval sentence, without trailing newline. Checked against actual dispatcher prompt files.

| Draft | SHA-256 | Matching copies |
|---|---|---|
| 3 | `39a6b536fe5628274a44a7894630c680681c9c2451d42dd1bbd83c2193ba8d39` | Continuation input and supplemental pass |
| 4 | `430a9f39b28fa91c483f31b1c5ad6a83f6cf71e8421cf01d743ded40a2ea8ef1` | Architect, producer |
| 5 | `f81f4c4830d4d60094faab0aaf6973b404c55725e1e48fb86c7e4267ae8a43b0` | Architect, producer, adversarial |
| 6 | `112f69af016ab009fb9c8e89595d34ea2433bc7f0aca1d28ba33dd45eeff95a1` | Architect, producer, adversarial |
| 7 | `1a6b11cf9662b534817a14d0c4c3b810f6d53b7a5eccdcb9485309b6b40efd36` | Architect, producer, adversarial |

**Models and provenance**

- Original coder `gpt-6.3-astra` and supplemental reviewer `gpt-6.2-sol` from Lead-supplied CLI headers. Supplemental session `01a28581-d439-7593-83ba-82fa1f975fcd`, read-only, exit 0. Its missing materialized skill limitation retained.
- Continuation primary `gpt-6.3-astra` from dispatcher selection evidence. No independent primary CLI header available to this worker.
- Architect and producer rounds 4–7 each reported `gpt-6.2-astra`, matching requested model.
- Adversarial rounds 5–7 each reported `gpt-6.2-sol`, matching requested model. Dispatcher explicitly distinguished the selected primary and returned second-pass model in all three rounds. Draft 6 reviewer's own uncertainty retained verbatim.
- All eleven continuation consultations returned Codex 0.178.0, exit 0, uncancelled and untruncated. No fallback banner returned in continuation passes.
- No retrospective upgrade of original rounds 1–3.

Problems: No failed or denied continuation spawn, malformed reply or hop-limit failure. No owner approval, owner revision or implementation. Operational exclusivity depends on cooperation. Unknown helper state can block recovery. Task-folder carry retains its existing SHA-1 limitation. No live acceptance sessions run.

===PLAN-REVIEW RECORD END===

Presented to the owner on 2026-12-17 at approximately 19:59 UTC via AskUserQuestion (request_user_input_async). The verified packet was ready at 19:58:41 UTC. Exact form delivery time unavailable.
Owner decision on 2026-12-18 via AskUserQuestion, selected option relayed in this Lead session: “Утвердить план №7 и реализовать 0550 с проверками и ревью (рекомендую)”.
Approved draft 7 only, SHA-256 1a6b11cf9662b534817a14d0c4c3b810f6d53b7a5eccdcb9485309b6b40efd36. The final Coder CLI header confirms gpt-6.3-astra. No retroactive change to earlier review warnings.
