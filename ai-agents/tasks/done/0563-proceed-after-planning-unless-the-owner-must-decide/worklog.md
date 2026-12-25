# 0563 — Codex ship-loop continuation

## Build · 2026-12-25

Sprint 17, Lead → Coder, hop 1 of 2. Attempt 1, plan 12. Explicit approval under the
existing gate. The live driver relayed the decision and exact plan. This Build worker
received the relay, not the owner's form directly.

- Live Lead chat, 2026-12-24, project material and execution authorization
  > Да, для всей 0563, включая план, реализацию после утверждения, проверки и ревью
- Live Lead chat, 2026-12-25, parallel work ruling
  > Согласен с твоим предложением, продолжай
  This answered the proposal to keep parallel work, check the task and stop on conflict
  without a common lock. See the Disagreement entry in plan-review.md.
- Lead presentation recorded in plan-review.md. Approval form opened
  2026-12-25T15:52:28.383Z. Live Lead Codex AskUserQuestion equivalent
  (request_user_input_async), selection received 2026-12-25T15:54:39.526Z
  > Утвердить план №12, зафиксировать решение с Architect и реализовать 0563 с проверками и ревью (рекомендую)

Plan review ON, attempt 1. The record reports the final approvers and Codex
adversarial pass on draft 12. The driver supplied no live root ID for this pre-policy
handoff. Sprint row and brief already showed In progress. Verified the accepted
ADR-064 and dated notices in ADR-019, 020, 032, 055, 056, 059 and 060 before editing.
Architect recorded those decisions separately. Wiki context included
[[systems/role-locked-sessions]], [[systems/review-and-model-diversity]] and
[[tasks/turn-plan-review-on-by-default-in-fkit-task-ship-loop]]. One commit touched
ai-agents/ since the watermark. The wiki describes the prior gate.

Git blobs before and after Build

- plan.md · 6a85158faf7f359ae5c7b977b65e13f4179eeb9e
- plan-review.md · 0384bfb600f408368076b467c57dfbce22d8b389
- brief.md · aa628279ba50e1c30c0e3dd35f3546c3311f7bfd

## Decision log

- Applied ADR-064/v1 only to the two Codex loop contexts. 0563 retains its explicit
  gate. Future Lead single-task delegation still needs resolution of 0562's approval
  conflict. Kept the 0546 and 0387 boundaries.
- Used compact JSON authority and a per-attempt dispatch list. The live Lead server
  claims the pending intent synchronously and records its worker ID. The worker checks
  the binding on entry. A duplicate or stale claim stops. Driver and worker instructions
  handle scope, board and dependency checks, evidence persistence, resume and close.
  These checks are non-atomic. A sibling mover can race a write. The records and
  fail-open carry hook cannot establish human consent or prevent every write.
- Distinguished unavailable forms from delivery failures. Used a five-minute timeout
  per form step after loading a ship loop. Kept the language preference dialogue's
  separate fresh-chat recovery for delivery failures.
- Build only. Autonomous code-review fixes and obvious-winner review calls this step
  were none. Independent verification and review follow with separate workers.

## Change surface

- claude/agents/fkit-{lead,coder}.md and
  claude/skills/fkit-{sprint-ship-loop,task-ship-loop,plan-task}/SKILL.md
- codex/{fkit,server,materialize,owner-question,owner-language}.mjs
- ai-agents/knowledge-base/architecture.md, codex/README.md, ai-agents/tasks/README.md,
  claude/scaffold/ai-agents/tasks/README.md and claude/structure-manifest.tsv
- This worklog. No commit, push, move or wiki write.

## Build checks

- Static · node --check on all five changed modules, git diff --check on the tracked
  Build paths, README byte comparison and scaffold hash against the manifest passed.
  npm run generate:manifest wrote 98 entries.
- Disposable · /private/tmp/fkit-0563-build.QsfMuA7n/probe.mjs, passing fixture
  /private/tmp/fkit-0563-build.QsfMuA7n/c43476c1-84b8-4a5e-a755-81aa3e31b856.
  Inspected generated Codex and Claude instructions. Exercised unsupported forms,
  both RPC failure stages and an accelerated timeout. The initial probe missed the
  second form turn and needed a yield. The carry hook initially rejected a truncated
  paste before the dispatch diagnostic. Moved validation ahead of the hook and reran.
- Simulated MCP with stub CLI · missing expectedRuntime, settings drift, mixed skill
  policy, altered plan and review bytes, pointer-only and truncated carry, missing
  attempt, wrong root, unresolved decision, fenced-only evidence, duplicate concurrent
  dispatch, replay, worker entry, Process-review ruling and superseded worker checks
  passed. No live owner response or production task in the probe.
- Pending · Verify owns npm test and additional fixtures. Lead owns interactive
  acceptance, including presentation, decisions, re-review, opt-outs, status changes,
  recovery, parallel work and close gates. No live loop, independent code review,
  release or prove-red run by Build.

## Decision log · Process-review 1 · 2026-12-25

Lead → Coder, hop 1 of 2. Explicit plan 12 approval above, standing Process-review
authority under ADR-032 and ADR-055. Mark's 2026-12-25 ruling, ADR-064 D5, covers
verified localized in-plan fixes under ADR-037. 0563 itself uses the explicit gate.
All seven findings were new. No accepted residual, regression or oscillation.
ADR-064's re-raise conditions apply to stale evidence and missing passes.
Each fix below was verified CORRECT and local to the approved plan.

- R1 · high. A changed intent or lost older result could admit another writer.
  Compare all collected bindings in order, including authority and reconciled
  entries, before binding. Plan 8, server.mjs:193, history.
- R2 · high. Archived authority and status could qualify as live. Recognize
  Markdown fences with up to three spaces and matching closing runs. Plan 7,
  server.mjs:49, liveLines.
- R3 · high. A hash alone admitted absent or incomplete review. Verify the
  latest attempt, final assigned approvals, adversarial completion, exact
  outcome and final pass blobs. Preserve partial coverage. Plan 4–8,
  server.mjs:64, validReview, and the Plan and sprint skills.
- R4 · medium. The Codex check blocked native Claude Lead even on explicit
  delegation. Exclude native-owner from the Codex protocol and retain runtime
  mismatch checks. Plan 2–3, server.mjs:340, codexSprint.
- R5 · medium. Loading a skill timed later standalone forms. Require the named
  active loop on timed questions. Keep five minutes per step and stop on failure.
  Plan 4, server.mjs:575, shipLoop, materialize.mjs, both loop skills and
  codex/README.md. Claude retains its untimed relay.
- R6 · medium. A pinned attempt prevented fresh eligible work. Reconcile
  prior attempts and allow a higher number only with matching current evidence.
  Plan 6–8, server.mjs:193, history.
- R7 · medium. The new project write lacked a regression check. CONTRIBUTING.md
  key list item 4 and ADR-057 require coverage. Added one external dispatcher
  check in test/codex-runtime.test.js for the bound file and duplicate rejection.
  No new file, prompt test or prove-red case.

### Independent Verify failures

Reproduced all three admissions before edits in .fkit/tmp/probe-0563/verify.mjs.
All three stopped on rerun. Missing attempt heading shared R3's review fix.
Competing bound attempt in a fresh server with the same root required checking
other attempt files as part of R1/R6. Indented Caller with dispatch omitted
required recognizing malformed sprint headers before ordinary routing, plan 8.
The original case proved admission only. No extra reviewer rows.

### Verification evidence

- Static · plan blob matched ADR-064. Node syntax checks on server and materialize
  and scoped git diff --check passed. Generated instructions inspected by probe.
  Wiki watermark trails HEAD by one relevant commit. ADR-064 supersedes its gate.
- Stub · focused dispatcher test passed 1/1. Node emitted a module type warning.
  verify.mjs exited 0 after updating its positive review fixture to the new record.
  Prior negative cases retained. Checked altered history, missing results, indented
  fences, missing or conflicting passes, partial product review, native Claude
  routing, duplicate dispatch, failed workers and a reconciled second attempt.
  timer.mjs passed accelerated first and custom-step failures, late replies,
  mismatched loop and standalone questions on both paths.
- Independent review · ledger reports gpt-6.2-sol and gpt-6.3-astra, confirmed
  from sessions by Lead. Both used simulated dispatch and timer probes.
- Initial suite per Lead · stable candidate npm test 1053 passed, one optional
  board benchmark skipped, zero failures, 117.11 s. Earlier moving candidate
  124.19 s. Post-fix suite and independent re-review pending with Lead.
- Initial live evidence per Lead · direct Coder wrote correct report.txt on
  opt-out and changed-answer runs using Mark's relayed parallel-work answer.
  9104 remained partial despite separate model metadata. Lead stopped on lost
  child and invalid wait token. Saved 9101 exposed mixed skill versions and
  noncanonical basis and byte label in replay. 9103 polling took “until” from
  “run_id until” in the regex. Neither failed worker was retried. Fresh 9201
  opt-out reached correct Build. 9202 reruns planning with the relayed answer.
  Individual final checks pending. No post-fix live runs by this worker.
- Pending · Lead owns final interactive checks, full suite and review. No new
  models, release, prove-red, commit, staging, push, move or wiki write here.

## Decision log · Process-review 2 · 2026-12-25

Lead → Coder, hop 1 of 2. Existing explicit approval for 0563, plan 12,
Lead form selection 2026-12-25T15:54:39.526Z. Mark's 2026-12-25 ruling,
ADR-064 D5 under ADR-037, covers verified localized in-plan fixes only.
The new automatic release does not authorize 0563 itself. Checked the brief,
Sprint 17 row, approval, plan blob, review and ADR. Accepted residuals empty.
No suppressed findings, regression or oscillation. R8, R9 and R11 exercise
remaining cases beyond R3, R1 and R6 respectively. Act on all five defects.

- R8 · high · plan 4–5, 7–8. Missing, off or duplicate switches, failed Codex
  spawn, malformed later requests and incomplete opt-out still admitted a worker.
  Required the default-on line, completed mode, Problems: none, well-formed
  round rows and matching outcome in server.mjs:75–130,192. Canonical review
  labels retain partial coverage and exact opt-out. Local record check.
- R9 · high · plan 8. Changed role and DONE for NEEDS-DECISION admitted
  Process-review. Matched the recorded role and result against the collected
  worker on first reconciliation and later checks in server.mjs:227,452–458,491.
  Use one leading return marker. Local comparison at the existing binding gate.
- R10 · high · plan 4, 7–8. Null and blank answers, missing channel and missing
  UTC bypassed the decision gate. Checked question, answer, channel and UTC
  in server.mjs:64–73,181–183. Same answer check for explicit approval.
- R11 · medium · plan 6–8. A returned exit 1 prevented a fresh attempt even
  after a matching recorded result and resolved decision. Matched EXIT N only
  after collection of a definite nonzero exit. Keep failure and BLOCKED out of
  same-attempt dispatch. Missing, uncertain and mismatched results stop.
  Local fix in the R9 comparison. No retry of the failed intent.
- R12 · medium · plan 2–3. Claude Coder received no parent in the generated
  Plan instructions. Set the parent before runtime selection in fkit.mjs:279–280
  and relay it in materialize.mjs:305. Preserved explicit approval and marker.
  Local instruction fix. Aligned sprint and plan skills and codex/README.md
  with the record formats. No other autonomous decisions.

### Round 2 evidence

- Executable · Node syntax checks, git diff --check, manifest regeneration
  (98 entries), manifest tests 5/5 and focused runtime tests 2/2 passed.
  Node emitted the existing module type warning.
- Simulated · .fkit/tmp/probe-0563/round2.mjs --before reproduced all five.
  Post-fix run passed. Real server with stub children checked conflicting
  records, mismatched role and outcome, clean and failed returns, matching
  fresh attempt and same-attempt stop. Claude parent checked in generated argv.
  verify-r2.mjs replay passed including partial product review, mixed skills,
  loss, duplicate, forged completion and fresh attempt. First replay stopped
  at line 226 with outstanding or superseded writing dispatch because the
  Codex stub returned Claude JSON. Corrected stub to plain Codex text and
  reran. timer.mjs and wait.mjs exited 0. No permanent tests added.
- Static · checked generated Codex and Claude instructions. Stale generated
  skills in the unlaunched scratch copy stopped correctly. installSkills on
  isolated fixtures followed by checkShipPolicy passed. Board-only changes
  require driver checks. See .fkit/tmp/0563-verify-matrix.md for earlier
  executable, simulated and static coverage.
- Earlier snapshots per Lead · post-R1–7 stable npm test 1054 pass, 0 fail,
  1 optional skip, 111.70 s. Moving rerun 114.90 s. verify, timer and wait
  exited 0. Live 9202 re-reviewed the revision, delivered parallel+LF, reported
  partial review and stopped before Producer. Live 9301 used refreshed
  post-R1–7 skill bytes. Pending decision left both statuses Backlog with
  no release. Fixture form supplied the owner's prior parallel choice.
  Remainder pending.
- Unrun here · post-R2 full npm test, independent re-review and live model
  runs including Claude. Lead owns suite and re-review. No release or prove-red
  for these paths. No staging, commit, push, moves or wiki edits.

## Decision log · Process-review 3 · 2026-12-25

Explicit plan 12, Lead form selection 2026-12-25T15:54:39.526Z. Mark's 2026-12-25
ruling, ADR-064 D5 under ADR-037, covers verified localized in-plan fixes only.
No automatic release for 0563. Accepted residuals empty. No suppression. ADR-064
covers missing decisions, passes and conflicting evidence. R13 reproduced a
legitimate stop after revision. Grouping repeated fields reopens R8. Act on
all ten defects under plan §§2, 4, 5, 7, 8. Keep the final summary independent
of round rows. No scope or product choice.

- R13 · medium · A complete three-round record stopped before Build. Replace the attempt-wide unique fields with one ordered set per draft.
- R14 · high · Missing passes and stray votes admitted Build. Check roles, outcomes and hashes per round, then compare final passes to the last draft.
- R15 · medium · A shared or unverified pass could appear fully reviewed. Preserve the partial label for any partial round and keep the original banners.
- R16 · high · The form explanation could act as consent. Reject non-accept actions, unanswered entries and explanation kind in the common answer check.
- R17 · medium · Invalid or premature evidence admitted Build. Validate UTC and require execution through presentation through approval in order.
- R18 · medium · A second indented outcome let the next writer bind. Count indented markers before collecting the result.
- R19 · medium · A pending intent with a block and unresolved decision could bind. Check the current entry alongside the attempt.
- R20 · medium · Contradictory role text could reach a writing worker. Reserve the header prefix outside plan bytes.
- R21 · medium · Direct selection could fail the first form. Activate the existing server loop before planning or forms on either entry route.
- R22 · low · The LF-only replacement blocked a valid brief. Keep the matched line ending during the sole status reversal.

### Round 3 evidence

- Executable · codex/server.mjs review, authority, dispatch and collection.
  Node syntax and git diff --check passed. Regenerated 98-entry manifest.
  Combined runtime and manifest suite 45 passed, 1 failed, 1 skipped.
  Board lookup test at test/codex-runtime.test.js:62 failed on local listener
  setup. Isolated rerun reproduced `listen EPERM: operation not permitted 127.0.0.1`.
  Reclaim skipped for unavailable boot-session identity. Manifest alone 5/5.
  Existing Node module type warning. No sandbox escalation.
- Disposable · .fkit/tmp/probe-0563/replay9301-r3.mjs, round3.mjs,
  round2-r3.mjs, verify-r2-r3.mjs, activation3.mjs and wait.mjs exited 0.
  Original replay9301.mjs and round3.mjs --before reproduced the defects.
  Re-encoded 9301 from recorded hashes in a disposable copy. Full history
  and partial banners preserved. Accepted three rounds, one round, earlier
  revision request, fallback and opt-out. Rejected missing, duplicate,
  conflicting, failed and wrong-blob passes and false coverage. Archive
  review and plan hashes rechecked. No live retry. Initial synthetic full
  controls retained partial notes and failed. Rebuilt the full control and
  removed conflicting notes in the earlier-only partial control. Updated
  duplicate pointer expectation for the earlier conflict rejection.
  Stub sessions confirmed both indented marker conflicts stop reconciliation.
  Accelerated form timeouts and pre-activation rejection checked on both loops.
- Static · aligned plan, sprint and task skills, Lead and Coder roles, runtime
  instructions and codex/README.md. Inspected generated Codex and Claude
  instructions. The server checks recorded rows, hashes and known banners.
  The driver checks original pastes, actual responses, scope, board, review
  prose and presentation. Historical round bytes cannot be recovered from
  hashes alone. No actual model calls, live sessions or five-minute waits.
- Lead reported post-R2 npm test 1054 pass, 0 fail, 1 optional skip.
  Post-R3 full suite and independent review remain with Lead. No permanent
  prompt tests, release, prove-red, staging, commits, pushes, moves or wiki edits.

## Decision log · Process-review 4 · 2026-12-25

Lead → Coder, hop 1 of 2. Existing explicit plan 12 approval, live Lead form
2026-12-25T15:54:39.526Z. Mark's 2026-12-25 ruling, ADR-064 D5 under ADR-037,
limits fixes to verified local defects within plan. 0563 uses its original gate.
Checked brief, Sprint 17 row, no dependencies, exact 9297-byte paste and blob,
approval, review and ADR. Accepted residuals empty. None suppressed. ADR-064
allows re-raising conflicting evidence. No oscillation. R14 still requires
complete passes and rejects failure evidence. Step 4 briefly used pending
approval from the base skill. The sprint override supplies standing approval
and the final rows record the completed fixes.

- R23 · medium · plan 4–5, 7–8. A valid revision stopped at worker admission
  when the producer requested changes before Codex was due. Local correction
  in codex/server.mjs:114,164 and the plan and sprint skills. Require all votes,
  a changed next draft and Codex after agreement. Validate every recorded pass,
  including prior partial results. A missing assigned vote, missing due pass,
  wrong hash, failed pass or unchanged draft still stops.
- R24 · medium · plan 4–5, 8. A verbatim finding with a failure phrase stopped
  a completed review. Scoped the check to status lines, standalone failure
  signals and banners in codex/server.mjs:82,149. Quoted phrases in findings,
  checks and vote reasons passed. Actual failure banners, mode fields and
  standalone signals stopped. This preserves R14's structural gate.
- R25 · medium · plan 7–8. The server accepted conflicting opt-out evidence
  at admission. The driver also checks records, limiting impact to an escaped
  conflict. codex/server.mjs:237 now checks live attempt headings in an existing
  review file. Same-attempt and indented conflicts stopped. Earlier attempts,
  fenced history and absent files passed. Aligned the sprint skill and
  codex/README.md with R23 and R25.
- Round 4 custom response concern · plan 4, 7. Simulated two-step input
  preserved the exact typed string with spaces in comment. The writer guide
  omitted its location. Clarified verbatim extraction for kind=custom in
  codex/materialize.mjs:202 and codex/owner-question.mjs:117. Local instruction
  fix only. No new answer interpretation or approval rule.

### Verification · Process-review 4

- Disposable · .fkit/tmp/probe-0563/replay9301-r4.mjs and custom-r4.mjs
  reproduced the three defects and missing guidance with --before. The
  original opt-out controls retained a same-attempt review. The new guard
  stopped those controls in the first R4 replay and round2-r3.mjs. Separated
  conflicting and clean cases in R4 copies. The earlier-attempt control
  initially lacked a completed predecessor. Added one and reran.
- Eight probes exited 0 on the final candidate in .fkit/tmp/probe-0563/
  including replay9301-r4.mjs, round2-r4.mjs, custom-r4.mjs, round3.mjs,
  verify-r2-r3.mjs, activation3.mjs, timer.mjs and wait.mjs. Rechecked
  archive hashes and re-encoded 9301 with three rounds and two partial
  banners. Worker startup rejected the opt-out conflict. Accelerated both
  form timeouts. Generated runtime instructions checked statically.
- Node syntax checks on the three changed modules and git diff --check HEAD
  passed. Lead reported stable post-R3 npm test 1054 passed, 0 failed,
  1 optional benchmark skipped in 108.07 s with hashes checked. Lead also
  reported 47/47 runtime and manifest checks after loopback retry and verified
  reviewer models gpt-6.2-sol and gpt-6.3-astra via turn metadata.
- Post-R4 full suite and independent review remain with Lead. No live retry,
  model calls, permanent prompt tests, staging, commits, pushes, moves or
  wiki changes by this worker.

## Decision log · Process-review 5 · 2026-12-25

Explicit plan 12, Lead form selection 2026-12-25T15:54:39.526Z.
Mark's 2026-12-25 ruling, ADR-064 D5 under ADR-037, covers verified
localized fixes within this plan. 0563 uses the existing explicit gate.
No accepted residual matched. Both defects are medium. No judgment call.

- R26 · plan 7–8. Attempt 2 admitted live attempt 3 and indented attempt
  10 at opt-out. The shared dispatchRecord check at dispatch and worker
  entry in codex/server.mjs now compares live heading numbers against the
  current attempt. Same or newer evidence stops. Earlier and fenced
  history still passes. This extends R25 to visible supersession.
- R27 · plan 4–5, 7–8. A quoted NOT model-diverse label stopped a
  complete independent review, including a revision before Codex.
  codex/server.mjs now checks coverage at the start of standalone banners
  and mode details and uses the same status boundary for incomplete
  passes. Preserved R23–24, fallback mode, partial history and required
  passes. No new interpretation of malformed prose or typed refusal.

### Verification · Process-review 5

- Disposable .fkit/tmp/probe-0563/replay9301-r5.mjs reproduced both
  defects with --before and passed after fixes. Rechecked archive hashes
  and re-encoded 9301. Simulated dispatch checks included earlier, same,
  later, fenced and quoted headings, quoted labels, standalone and mode
  banners, incomplete status, failed passes and partial history.
- round2-r4.mjs, round3.mjs, verify-r2-r3.mjs and custom-r4.mjs in the
  same directory exited 0. Node syntax and git diff --check HEAD passed.
- Lead reported stable post-R4 npm test 1054 passed, 0 failed, 1 optional
  benchmark skipped in 108.96 s, eight R4 probes passed with hashes checked.
  Round 5 models gpt-6.2-sol and gpt-6.3-astra confirmed by session metadata.
  Lead owns post-R5 full suite and independent review. No live retry, new
  permanent tests, staging, commits, pushes, moves or wiki changes here.

## Decision log · Process-review 6 · 2026-12-25

Explicit plan 12, Lead form selection 2026-12-25T15:54:39.526Z.
Mark's 2026-12-25 ruling, ADR-064 D5 under ADR-037, covers verified
localized in-plan fixes. 0563 uses the existing explicit gate. No settled
exception matched. Both defects are medium because valid reviews stop
before Build at dispatch and worker entry. No judgment call.

- R28 · plan 4–5, 7–8. In normalized 9301 rounds 2 and 3, a finding
  quoting “no usable response” halted dispatch and entry. Round 1 passed.
  R24 also failed with single quotes. codex/server.mjs now checks failure
  clauses outside quoted text for both banners and mode details. Preserved
  genuine failure stops, including a failure after a quoted finding.
- R29 · same scope. A full review with “Partial writes leave the brief and
  board out of sync.” stopped both checks. Coverage detection now requires
  a marker boundary. Partial banners and partial passes still bind across
  rounds. R24 stays a single ledger row.

### Verification · Process-review 6

- Disposable .fkit/tmp/probe-0563/replay9301-r6.mjs verified the archive
  hashes and reproduced the defects before edits. The final normalized
  replay passed at pending and bound checks, including real failure
  reasons, quotes, prose, partial history, missing passes, votes, opt-outs
  and competing headings. Server blob b07fc0fa1c4ddf10938f92c675523c1f9402e76f.
- In that directory round2-r4.mjs, round3.mjs, custom-r4.mjs,
  verify-r2-r3.mjs, activation3.mjs, timer.mjs and wait.mjs exited 0.
  Node syntax and git diff --check HEAD passed.
- Lead reported post-R5 npm test 1054 passed, 0 failed, 1 optional
  board benchmark skipped in 113.55 s with matching hashes. Round 6
  reviewers measured via launcher. Lead owns the post-R6 suite and
  independent review. No live retry, model calls, permanent tests,
  staging, commits, pushes, moves or wiki edits here.

## Decision log · Process-review 7 · 2026-12-25

Explicit plan 12, Lead form selection 2026-12-25T15:54:39.526Z.
Mark's 2026-12-25 ruling, ADR-064 D5 under ADR-037, limits automatic
Process-review to verified localized fixes within plan. This run uses
the earlier explicit gate and standing approval under ADR-032 and ADR-055.

- R30 · CORRECT, medium defect. R29 missed the literal 0552 banner
  “⚠️ **Partial review — model diversity unverified.**”. Both dispatch
  and entry accepted a full label for a partial round. The same review
  validator serves both. Independent code review and close gates still apply.
  Plan 4–5, 7–9 require partial history to bind the outcome. Extended
  partialBanner in codex/server.mjs to accept the optional word review
  before the existing punctuation or end boundary. Local mechanical fix.
  Ordinary prose and quoted findings passed. No settled residual applies.

### Verification · Process-review 7

- Lead reported eight post-R6 disposable probes passed. Stable npm test
  after R6 had 1054 passes, 1 optional skip and 0 failures in 132.01 s.
  One-minute load 15.12 on 14 CPUs during parallel probes, over the idle
  budget. Lead will retime the final candidate separately.
- Round 7 both reviewers measured on b07fc0fa1c4ddf10938f92c675523c1f9402e76f.
  Disposable .fkit/tmp/probe-0563/replay0552-r7.mjs reproduced R30 on
  that blob. All 33 cases passed on 26ea5263527c220b180944ba36a4950c4b80939e
  at pending dispatch and bound entry. Normalized 9301 record with the
  literal 0552 banner in round 2, clean text, mismatched labels, punctuation,
  standalone banners, R29 prose, quoted and genuine failures.
- Node syntax and git diff --check HEAD for codex/server.mjs passed.
  Lead owns the full post-fix suite, broader probes and independent review.
  No new live sessions or permanent tests.


## Decision log · Process-review 8 · 2026-12-25

Explicit plan 12, Lead form selection 2026-12-25T15:54:39.526Z.
Mark's 2026-12-25 ruling, ADR-064 D5 under ADR-037, limits automatic
Process-review to verified localized fixes within plan. This run uses
the earlier explicit gate and standing approval under ADR-032 and ADR-055.

- R31 · CORRECT, medium defect. R30 treated the period in “Partial review.md
  writes can corrupt the ledger.” as a banner boundary. The shared validator
  rejected a complete review at dispatch and worker entry for both roles.
  Plan 4–5, 7–9 require matching coverage evidence. In codex/server.mjs:83
  partialBanner now excludes periods followed by Unicode letters, marks,
  numbers or underscore. Local mechanical fix preserving marker names and
  the other boundaries. No settled residual or unresolved tradeoff.

### Verification · Process-review 8

- Disposable .fkit/tmp/probe-0563/replay0552-r8.mjs, based on replay0552-r7.mjs.
  Reproduced R31 on 26ea5263527c220b180944ba36a4950c4b80939e with 9301
  fixtures. The first inline run used incorrect import paths. Corrected them
  before reproduction. On 4a31bae83860197a44c1bd8fbc6f52f0f42f06c3,
  71 cases per role passed at pending dispatch and bound entry. Nine filename
  examples in mode details and standalone prose, punctuation, 0552 banner,
  matching and conflicting labels, R29 prose and quoted and genuine failures.
- Node syntax and git diff --check HEAD for codex/server.mjs passed.
  Lead owns the full post-fix suite and independent review.
  No new live sessions or permanent tests.

## Decision log · Process-review 9 · 2026-12-25

Explicit plan 12, Lead form selection 2026-12-25T15:54:39.526Z.
Mark's 2026-12-25 ruling, ADR-064 D5 under ADR-037, limits automatic
Process-review to verified localized fixes within plan. The existing
explicit gate governs 0563. Round 9 confirmed R31 fixed for Build and
Process-review. Ready to merge within the focused review scope. No new
findings, regressions, suppressed findings or residuals. All 31 findings
have Coder responses. Fixes and autonomous choices this round — none.
Review closed-out. Task In progress for owner disposition.

### Final verification · Lead relay and .fkit/tmp/0563-round-9.md

- Lead verified stable codex/server.mjs Git blob
  4a31bae83860197a44c1bd8fbc6f52f0f42f06c3 and matching working file
  SHA-256 hashes. Repeated .fkit/tmp/probe-0563/replay0552-r8.mjs exited 0.
  All 71 cases per role passed at dispatch and worker entry.
- Lead confirmed the actual reviewer models in session turn_context.
  Primary gpt-6.2-sol passed 208 candidate cases. Independent gpt-6.3-astra
  passed 232/232 checks across both versions. Both simulated filesystem
  state. The prior blob 26ea5263527c220b180944ba36a4950c4b80939e reproduced
  all four rejections. The candidate accepted filename prose and preserved
  punctuation and 0552 banner checks. Review git diff --check HEAD passed.
- Final npm test · 1054 passed, 0 failed, 1 optional AI Board benchmark
  skipped. Wall time 122.33 s (Node 122193.7855 ms), 2.33 s over ADR-057's
  120 s idle target. Idle conditions unverified. CPU sampled at 66.62% idle
  before launch, with one-minute load 8.53 on 14 logical CPUs at launch.
  Nine lower-load samples after the sessions ranged from 68.33% to 79.045%
  idle, below the 80% diagnostic threshold. No additional suite run.
  CI and idle timing remain unverified.
- 9301 · Earlier re-encoded disposable replay passed. No final live rerun
  after the original rejection. This worker recorded the evidence only.
  No new tests or model calls, staging, commit, push or closure.
