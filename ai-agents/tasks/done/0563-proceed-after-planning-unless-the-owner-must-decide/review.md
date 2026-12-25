# Review — 0563

Task: ai-agents/tasks/done/0563-proceed-after-planning-unless-the-owner-must-decide/brief.md
File(s) under review: ai-agents/knowledge-base/architecture.md, ai-agents/knowledge-base/decisions/adr-019-autonomous-coder-ship-loop-default-autonomy-owner-gates.md, ai-agents/knowledge-base/decisions/adr-020-per-task-plan-and-worklog-artifacts.md, ai-agents/knowledge-base/decisions/adr-032-fkit-sprint-ship-loop-autonomy-and-consent-model.md, ai-agents/knowledge-base/decisions/adr-055-a-spawned-coder-writes-under-one-declared-approval-marker-from-either-driver.md, ai-agents/knowledge-base/decisions/adr-056-opt-in-plan-review-per-sprint-loop-run-off-by-default.md, ai-agents/knowledge-base/decisions/adr-059-plan-review-on-by-default-with-a-no-plan-review-opt-out-sprint-loop-runs-first-provisional.md, ai-agents/knowledge-base/decisions/adr-060-plan-review-on-by-default-in-coder-sessions-by-a-launcher-session-line-with-no-plan-review-opt-outs-provisional.md, ai-agents/tasks/README.md, claude/agents/fkit-coder.md, claude/agents/fkit-lead.md, claude/scaffold/ai-agents/tasks/README.md, claude/skills/fkit-plan-task/SKILL.md, claude/skills/fkit-sprint-ship-loop/SKILL.md, claude/skills/fkit-task-ship-loop/SKILL.md, claude/structure-manifest.tsv, codex/README.md, codex/fkit.mjs, codex/materialize.mjs, codex/owner-language.mjs, codex/owner-question.mjs, codex/server.mjs, test/codex-runtime.test.js, ai-agents/knowledge-base/decisions/adr-064-codex-ship-loops-continue-within-authorized-scope-after-planning.md
Status: closed-out
Coverage: both reviewers measured — round 9, R31 only. Dispatcher selected gpt-6.2-sol and reported gpt-6.3-astra (Codex CLI 0.179.0, exit 0, uncancelled, untruncated). Both ran node --input-type=module -e with simulated filesystem state and verified server blobs 26ea5263527c220b180944ba36a4950c4b80939e and 4a31bae83860197a44c1bd8fbc6f52f0f42f06c3. Primary reproduced four prior rejections and passed 208 candidate cases at dispatch and entry. Adversarial passed 232/232 checks across both blobs. R31 fixed for Build and Process-review. Punctuation and the authentic 0552 banner retained their gates. No new findings.

## Reviewer findings
| # | Round | Sev | Location | Claim |
|---|---|---|---|---|
| R1 | 1 | high | codex/server.mjs:79,138–146 | Dispatch accepts a changed completed intent for the same worker and a missing older result after a second completion. Reconcile all prior bindings and results before another writing call. |
| R2 | 1 | high | codex/server.mjs:49–60,102–103 | A two-space-indented Markdown fence leaves its archived Authority and In progress brief lines eligible as live evidence. |
| R3 | 1 | high | codex/server.mjs:112–115 | A matching hash, attempt heading and plan blob authorize dispatch with the required review record absent or explicitly reporting a missing pass. |
| R4 | 1 | medium | codex/server.mjs:275–282, codex/claude.mjs:5 | Claude Lead in native-owner mode cannot dispatch a sprint Coder with the caller header. Omitting expectedRuntime fails and supplying it hits the missing Codex policy check. |
| R5 | 1 | medium | codex/server.mjs:486–493,509, claude/skills/fkit-sprint-ship-loop/SKILL.md:478 | Loading a loop applies the five-minute deadline to later standalone owner questions for the entire session. The sprint relay still promises no timer. |
| R6 | 1 | medium | codex/server.mjs:138–142, claude/skills/fkit-sprint-ship-loop/SKILL.md:240–242 | A fresh eligible invocation in the same Lead session cannot dispatch a new attempt after a completed and reconciled prior attempt. The previous attempt number remains pinned. |
| R7 | 1 | medium | codex/server.mjs:149, CONTRIBUTING.md:86–93 | The new project-state write binding an intent to a worker lacks a permanent runtime test required by key-list item 4. Cover the write and duplicate rejection through the dispatcher. |
| R8 | 2 | high | codex/server.mjs:84–102,165–170 | Review validation accepts missing or off Switch line in a review-on record, Codex: not run with failed spawn, and a malformed later CHANGES REQUESTED row. An opt-out can also carry an incomplete outcome. Each bound Build. |
| R9 | 2 | high | codex/server.mjs:119–123,197–204,455 | First reconciliation of a collected worker accepts a changed role or a DONE result for a NEEDS-DECISION response. Either admitted Process-review. Compare the recorded completion to the actual worker and response before the next binding. |
| R10 | 2 | high | codex/server.mjs:155–157 | The answers array admits an unanswered question with a null or empty answer, missing channel and missing UTC. Matching resolved flags let Build bind despite the unresolved record. |
| R11 | 2 | medium | codex/server.mjs:201,438,453–456 | A returned nonzero exit sets collected false permanently. Even with a recorded failure, resolved decision and fresh matching attempt, the same Lead rejects the next binding. Distinguish a reconciled returned failure from missing or uncertain results. |
| R12 | 2 | medium | codex/fkit.mjs:278–280, claude/skills/fkit-plan-task/SKILL.md:38–41 | Codex Lead with Claude Coder loses the server parent on the Plan launch. The nested Plan worker requires this evidence and must stop. Preserve the explicit Claude gate while carrying the parent and policy. |
| R13 | 3 | medium | codex/server.mjs:84–105, claude/skills/fkit-plan-task/SKILL.md:46–58,215–218 | The attempt-wide `one` rejects repeated Classification or Codex fields. A normalized 9301 three-round record fails Build even with one classification and three completed Codex passes. Preserve all rounds and distinguish passes by revision. |
| R14 | 3 | high | codex/server.mjs:94–125,472–475 | `validReview` accepts a lone earlier Codex pass as final, a separate `no usable response` banner and a later `CHANGES REQUESTED` after the record end. Require coherent final evidence and reject conflicting live rows across the attempt. |
| R15 | 3 | medium | codex/server.mjs:100–105,471–475 | A `[codex]` pass with the shared or unverified model banner accepts `Reviewed` instead of the required `Reviewed (partial)`. Preserve partial labels across the full history. |
| R16 | 3 | high | codex/server.mjs:69–73,180–183, codex/owner-question.mjs:106–109 | `validAnswer` accepts the actual explanation response with `answered:false` and `kind:explain` as a scoped answer or explicit approval when channel and UTC are supplied. Both admit Build. |
| R17 | 3 | medium | codex/server.mjs:176–183 | The `fields` check accepts `unknown` for execution and presentation UTC and an explicit approval timestamp before presentation. Require valid timestamps and consistent release order. |
| R18 | 3 | medium | codex/server.mjs:452–457,491 | The `markers` scan collects DONE when an indented NEEDS-DECISION envelope follows it. Reject ambiguous responses before reconciliation. |
| R19 | 3 | medium | codex/server.mjs:143–149,240–242 | The `current` pending intent can already carry `result:BLOCKED` and `decision:pending` and still bind when the attempt is resolved. Reject contradictory state on the outstanding intent. |
| R20 | 3 | medium | codex/server.mjs:199–206 | The `instructions` suffix accepts a second `Worker role: Build` after a valid Process-review paste and ruling. Reject contradictory handoff headers outside the plan. |
| R21 | 3 | medium | claude/skills/fkit-task-ship-loop/SKILL.md:62,128–129, codex/server.mjs:587–589,610–612 | Direct skill selection permits an early loop question before `fkit_skill` sets shipLoop. The form fails with `Missing or mismatched ship loop`. Require activation before planning on both entry routes. |
| R22 | 3 | low | codex/server.mjs:174–188 | The `briefText.replace` reversal assumes LF. A CRLF brief with only the prescribed status change fails the original blob check. Preserve the original line ending. |
| R23 | 4 | medium | codex/server.mjs:100–102,146–149, claude/skills/fkit-plan-task/SKILL.md:198–203 | `reviewRound` requires a Codex pass on a draft sent back with CHANGES REQUESTED before approver agreement. A fully reviewed revision then fails Build. Preserve the earlier votes and require Codex on the agreed draft. |
| R24 | 4 | medium | codex/server.mjs:133–134, claude/skills/fkit-plan-task/SKILL.md:228 | The `no usable response` scan treats a verbatim finding quoting that phrase as a failed pass. A complete review stops before Build. Check failure evidence in its status fields. |
| R25 | 4 | medium | codex/server.mjs:220–225 | The `Plan review: off` branch admits Build with an on-record for the same attempt and plan. Reject the conflict while preserving earlier attempts. |
| R26 | 5 | medium | codex/server.mjs:236–241,127–130 | The opt-out `heading` check admits attempt 2 with a live `## Attempt 3 —` review. A competing later review visible at dispatch or worker entry supersedes this evidence. Stop on same or later attempts and preserve earlier history. |
| R27 | 5 | medium | codex/server.mjs:77–85,119,160, claude/skills/fkit-plan-task/SKILL.md:68–71 | `partialBanner` treats any occurrence of `NOT model-diverse` as coverage evidence. A verbatim finding quoting the label blocks Build after a complete independent review. Match actual banners and mode fields while preserving quoted findings. |
| R28 | 6 | medium | codex/server.mjs:90–93,154 `failedPass`, claude/skills/fkit-plan-task/SKILL.md:68–71 `Keep any banner first` | A real partial banner sends the entire Codex mode line through `failure.test(line)` before quote removal. In normalized 9301 rounds 2 and 3, appending a finding quoting “no usable response” blocks Build at dispatch and entry. The same finding passes in round 1. Distinguish the banner reason from findings and keep genuine failures blocked. |
| R29 | 6 | medium | codex/server.mjs:82–83,125 `partialBanner`, claude/skills/fkit-plan-task/SKILL.md:69 `Preserve full findings` | A complete review containing “Partial writes leave the brief and board out of sync.” fails dispatch and entry. `PARTIAL` matches an ordinary sentence as a banner. Recognize the actual coverage marker and keep true partial history binding. |
| R30 | 7 | medium | codex/server.mjs:82–84,126,167–171 `partialBanner`, claude/skills/fkit-plan-task/SKILL.md:67–69 `Keep any banner first` | R29 regression. The verbatim 0552 plan-review.md § Codex pass 6 banner “⚠️ **Partial review — model diversity unverified.**” first in round 2 mode details passes dispatch and entry with conflicting `completed` and `Reviewed` labels. The boundary misses `review —`. Preserve the partial gate for this banner and ordinary prose acceptance. |
| R31 | 8 | medium | codex/server.mjs:83,126,167,252,275,311 `partialBanner`, claude/skills/fkit-plan-task/SKILL.md:69 `Preserve full findings` | R30 regression. A complete review with the ordinary finding “Partial review.md writes can corrupt the ledger.” passes round 7 but now fails dispatch and worker entry with `missing or stale review` in Build and Process-review. The period inside `review.md` matches the banner boundary. Preserve filename prose and the 0552 banner gate. |

## Coder response
| # | Verdict | Defect / Frontier | Action | Status |
|---|---|---|---|---|
| R1 | CORRECT | Defect | Reconciled every collected worker, intent, authority and recorded result against ordered history before binding. | ✅ done |
| R2 | CORRECT | Defect | Excluded indented backtick and tilde fences from live evidence. | ✅ done |
| R3 | CORRECT | Defect | Required the latest attempt heading, full record, final approvals, pass blobs and matching outcome. | ✅ done |
| R4 | CORRECT | Defect | Restored native Claude Lead dispatch under the existing explicit gate. | ✅ done |
| R5 | CORRECT | Defect | Scoped the per-step timer to named loop forms and aligned instructions. | ✅ done |
| R6 | CORRECT | Defect | Allowed a newer attempt after reconciliation and rejected competing or superseded attempts. | ✅ done |
| R7 | CORRECT | Defect | Tested the bound file, actual worker prompt and duplicate rejection through the existing runtime suite. | ✅ done |
| R8 | CORRECT | Defect | Required the default-on switch, valid round rows, completed pass evidence and matching review or opt-out outcome. | ✅ done |
| R9 | CORRECT | Defect | Matched each completion's role and result to the collected worker before binding. | ✅ done |
| R10 | CORRECT | Defect | Required scoped questions, nonblank answers, channels and valid UTC timestamps. | ✅ done |
| R11 | CORRECT | Defect | Allowed a reconciled nonzero exit only on a fresh eligible attempt. | ✅ done |
| R12 | CORRECT | Defect | Carried the server parent and policy into Claude Coder planning under the explicit gate. | ✅ done |
| R13 | CORRECT | Defect | Bound each revision to its draft, classification, votes and Codex result. | ✅ done |
| R14 | CORRECT | Defect | Required every assigned pass and matching final summary, rejecting conflicting live rows. | ✅ done |
| R15 | CORRECT | Defect | Kept partial coverage across rounds and checked known banners. | ✅ done |
| R16 | CORRECT | Defect | Rejected explicit non-answer and explanation metadata for decisions and approval. | ✅ done |
| R17 | CORRECT | Defect | Checked execution, presentation and approval UTC order. | ✅ done |
| R18 | CORRECT | Defect | Rejected ambiguous return markers including indented envelopes. | ✅ done |
| R19 | CORRECT | Defect | Rejected a pending or bound intent carrying a result or unresolved decision. | ✅ done |
| R20 | CORRECT | Defect | Rejected repeated handoff headers after the exact plan paste. | ✅ done |
| R21 | CORRECT | Defect | Required loop activation through fkit_skill even after direct selection. | ✅ done |
| R22 | CORRECT | Defect | Preserved CRLF during status reversal for the original brief hash. | ✅ done |
| R23 | CORRECT | Defect | Accepted pre-Codex rejection with all votes and a revised draft. Required Codex after agreement and on the final draft. | ✅ done |
| R24 | CORRECT | Defect | Checked failure signals in status lines and banners while preserving quoted findings. | ✅ done |
| R25 | CORRECT | Defect | Rejected a live review for the opt-out attempt and preserved earlier attempts. | ✅ done |
| R26 | CORRECT | Defect | Rejected same or newer live review headings on opt-out and preserved earlier and fenced history. | ✅ done |
| R27 | CORRECT | Defect | Matched coverage and incomplete status at banner and mode boundaries. Preserved quoted findings and required pass checks. | ✅ done |
| R28 | CORRECT | Defect | Matched failure clauses in mode details and banners outside quoted findings. Rechecked R24 single quotes. | ✅ done |
| R29 | CORRECT | Defect | Required a coverage marker boundary and preserved partial coverage across all rounds. | ✅ done |
| R30 | CORRECT | Defect | Matched Partial review at the existing marker boundary. Verified the 0552 banner, partial history and R29 prose at dispatch and entry. | ✅ done |
| R31 | CORRECT | Defect | Guarded the period boundary in partialBanner against following word characters. Verified filename prose, punctuation and R29–30 controls for both roles. | ✅ done |

## Accepted residuals (shared, do-not-re-litigate)
