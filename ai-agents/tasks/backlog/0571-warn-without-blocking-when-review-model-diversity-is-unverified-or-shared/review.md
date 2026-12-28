# Review — 0571

Task: [0571](brief.md)
File(s) under review: `codex/{materialize.mjs,server.mjs,README.md}`, `claude/agents/fkit-{reviewer,adversarial-reviewer,coder,lead,producer}.md`, `claude/skills/fkit-{review,stateful-review,adversarial-review,process-review,process-stateful-review,plan-task,task-ship-loop,sprint-ship-loop,task-done}/SKILL.md`, `{README,AGENTS,CLAUDE}.md`, `claude/README.md`, `ai-agents/README.md`, `ai-agents/knowledge-base/{PROJECT,architecture}.md`, `claude/scaffold/ai-agents/README.md`, `claude/structure-manifest.tsv`, `test/codex-runtime.test.js`, [worklog.md](worklog.md)
Status: closed-out
Coverage: both reviewers measured — ADR-042 D1, round 3. Primary `node --input-type=module -` exited 0 with five historical attempts, nine simulated immediate/waited response pairs and 268 dispatch checks per version. Fresh read-only Codex 0.180.0 exit 0, `node --input-type=module -e` passed 246 before and 340 revised dispatch checks. Both reproduced R4–R5 before and confirmed both fixes.

**Decision: 🟡 Partial review — model diversity unverified**
⚠️ [NOT model-diverse — INCOMPLETE] Round 3. Both selectors reported as `(runtime default)`. Primary exact runtime model unavailable here. Adversarial runtime reported `gpt-6.3-astra`, uncancelled and untruncated. Both current passes usable. No open defect in scope. Compare only with the enclosing round 3 result. Preserve independent verification and launch limits.

**Round 3 · same-run identity addendum · 2026-12-28 · 🟡 Partial review — confirmed shared model**
⚠️ [NOT model-diverse — INCOMPLETE] The caller supplied the enclosing round 3 `fkit-reviewer` header for 0571. Runtime: codex 0.180.0, Model: gpt-6.3-astra, Model requested: (runtime default), Exit: 0, Cancelled: false, Truncated: false. The recorded round 3 adversarial result also reported `gpt-6.3-astra`. Both measured. This resolves only the original round 3 identity gap. Under ADR-065, shared identity alone does not block otherwise authorized future work. Current launch and live-use limits stand.

**Round 2 · original evidence retained**

> Coverage: both reviewers measured — ADR-042 D1, round 2. Primary Codex CLI 0.180.0, `node --input-type=module` exit 0, nine simulated response pairs, 56 dispatch controls and 42 follow-up assertions per version, five generated skills and four role prompts. Fresh read-only Codex 0.180.0 exit 0, `node --input-type=module -e` passed 14 simulated response pairs and 52 dispatch assertions per version and checked three skills and four role prompts. Each pass reproduced R4 and R5.

**Decision: 🟡 Partial review — model diversity unverified**
⚠️ [NOT model-diverse — INCOMPLETE] Round 2. Both selectors reported as `(runtime default)`. Primary exact runtime model unknown here. Fresh adversarial runtime reported `gpt-6.3-astra`, uncancelled and untruncated. Both passes usable. Compare only with the enclosing round 2 result. Changes requested for two defects, one medium and one low.

**Round 2 · same-run identity addendum · 2026-12-28 · 🟡 Partial review — confirmed shared model**
⚠️ [NOT model-diverse — INCOMPLETE] Lead supplied the enclosing round 2 `fkit-reviewer` header for 0571. Runtime: codex 0.180.0, Model: gpt-6.3-astra, Model requested: (runtime default), Exit: 0, Cancelled: false, Truncated: false. The recorded round 2 adversarial result also reported `gpt-6.3-astra`. Both measured. This resolves only the round 2 identity gap. Original unknown evidence, decision, findings, commands, results and limits retained.

**Round 1 · original evidence retained**

> Coverage: both reviewers measured — ADR-042 D1, round 1. Primary Codex CLI 0.180.0, `node --input-type=module` exit 0, nine immediate/waited response pairs, 14 prompts and nine skills checked, reproduced R1–R2 through in-memory `dispatchRecord`. Fresh read-only Codex 0.180.0 exit 0, `node -e` matched eight immediate/waited pairs and reproduced R1–R2 in `validReview`, `node --input-type=module -e` checked nine skills and 14 prompts, accepted fresh v2 and rejected missing, v1 and mixed policies.

**Decision: 🟡 Partial review — model diversity unverified**
⚠️ [NOT model-diverse — INCOMPLETE] Both requested runtime defaults. Primary GPT-6 family, exact runtime identity unavailable in this worker. Adversarial runtime reported `gpt-6.3-astra`, uncancelled and untruncated. Two usable current passes. Compare the enclosing primary result at relay. Three open defects, two medium and one low. Changes requested.

**Round 1 · same-run identity addendum · 2026-12-28 · 🟡 Partial review — confirmed shared model**
⚠️ [NOT model-diverse — INCOMPLETE] Lead supplied the enclosing round 1 `fkit-reviewer` header for 0571. Runtime: codex 0.180.0, Model: gpt-6.3-astra, Model requested: (runtime default), Exit: 0, Cancelled: false, Truncated: false. The matching round 1 adversarial result above also reported `gpt-6.3-astra`. Both measured. This resolves only the original identity gap for round 1. Its decision, checks, finding history and launch limits stand.

## Reviewer findings

| # | Round | Sev | Location | Claim |
|---|---|---|---|---|
| R1 | 1 | medium | `codex/server.mjs:526` “Adversarial pass failed or incomplete”, `:88–96` `failedPass`, `:156` and `:253` review checks | A sprint plan record claiming completion can retain the dispatcher's explicit failure line and still pass validation for Build or Process-review. Reject this contradiction for the required pass while allowing a separately identified successful fallback. |
| R2 | 1 | medium | `codex/server.mjs:528–531` “no verified comparison here”, `:127` `lines.some(partialBanner)`, `claude/skills/fkit-plan-task/SKILL.md:73–76` “Keep any banner first” | Successful ordinary plan consults always get a provisional partial banner. Preserving it verbatim after verifying distinct models makes a truthful `Reviewed` record fail dispatch. Distinguish provisional dispatcher context from the reconciled round verdict while retaining genuine partial rounds. |
| R3 | 1 | low | `claude/skills/fkit-stateful-review/SKILL.md:199–203` “caller’s same-run comparison”, `claude/skills/fkit-process-stateful-review/SKILL.md:91–97` “verbatim”, `claude/agents/fkit-coder.md:212–218` “above it” | If only the enclosing result identifies the primary, the caller reconciles the relay but no step records that comparison in the ledger. Confirmed sharing can remain labelled unknown there. Preserve the original evidence and provide a same-round reviewer-owned addendum when new identity evidence arrives. |
| R4 | 2 | medium | `codex/server.mjs:78–80` `reviewStatus`, `:91–93` “status.search(failure) === 0”, `:156` “section.some(failedPass)” | R1 follow-up. A live exit-1 dispatcher line formatted as “- Adversarial pass failed or incomplete.” passes both completed outcomes in Build and Process-review. Recognize the status behind a list marker while keeping fenced fallback history and quoted findings separate. |
| R5 | 2 | low | `codex/server.mjs:83–85` `partialBanner`, `:127` “lines.some(partialBanner)”, `:528–530` “Dispatcher context (provisional)” | R2 regression. A single-line “🟡 Partial review — ⚠️ [NOT model-diverse — INCOMPLETE] adversarial runtime model unknown” in round details plus ordinary dispatcher output now passes as full `Reviewed`, even in an earlier round. Recognize the actual verdict while keeping provisional context neutral. |

### Round 1 evidence · 2026-12-28

- Standalone Lead review, outside both loops. Scoped patch SHA-256 `b90a833fad4b7e72123823889ed7319368aa7a79471c0be3a711a5549df53523`. Verified all 28 before/current blobs, section hashes and reconstructed bytes. Checked [ADR-065](../../../knowledge-base/decisions/adr-065-shared-or-unverified-review-models-warn-without-blocking.md) D1–6 and [[systems/review-and-model-diversity]]. The older installed procedure and active Lead retain their launch context. This assessment concerns future sessions only.
- R1 · Adversarial high, verified CORRECT → medium. The immediate and waited calls flag real errors. An inconsistent manually assembled record is required. With matching plan and review hashes, `Problems: none` and a completion claim, the full nonempty error response for exit 1, signal, cancellation or truncation passed both outcomes. Full empty-response output, explicit missing pass and stale blob were rejected. This exercises the record check only. Driver and worker still must stop on failures.
- R2 · Raised by both at medium, verified CORRECT. An ordinary plan call uses `secondOpinion=false`. With distinct identities recorded, preserving the two dispatcher lines returned `NEEDS-DECISION: missing or stale review`. The distinct control without those lines, a genuine partial record and a labelled fallback passed. No change to the rule for shared or unverified models.
- R3 · Adversarial medium, verified CORRECT → low by tracing instructions. The discrepancy is confined to the durable ledger. Lead and Coder can still correct the relay and worklog. Keep the original header and earlier rounds intact.
- Stale or irrelevant prose can travel over a successful call. Both loop procedures and Producer require current, grounded passes. Traced red checks, unresolved findings, judgment, approvals, handoff, marker and advancement rules. No live use, forms, task moves or full test reruns. In-memory checks used synthetic records and simulated filesystem reads, no actual dispatch or closure.
- No settled findings suppressed. Recommend addressing R1–R3 before closeout. No policy decision requested.

### Round 2 evidence · 2026-12-28

- Standalone Lead request, R1–R3 fixes and direct regressions only. Verified `delta.patch` SHA-256 `557d291aacfd69bc699d056fe211bca6382915e6f1588c8f3da1c221fddfb697` in `fkit-0571-round1.bR7L7OlG` before this update. All eight before/current blobs and per-section hashes matched. Rebuilt the patch byte for byte. Scope: `codex/server.mjs`, `claude/agents/fkit-{coder,lead}.md`, `claude/skills/fkit-{plan-task,stateful-review,process-stateful-review}/SKILL.md` and this task's `worklog.md` and `review.md` (Coder response). No broader Build review.
- R1 bare failures now stop both phases. Separate labelled fallback with fenced diagnostics passes. R4 · Adversarial medium, verified CORRECT → medium, Defect. Keeping the same nonempty failure with a single list prefix bypasses the start-of-line check. This case existed before and remains after the fix. A contradictory record with matching hashes is required. The original tool error and the driver's duty to stop remain.
- R2 distinct-model records with ordinary metadata now pass. R5 · Adversarial low, verified CORRECT → low, Defect. The combined warning already escaped recognition alone. With full ordinary output the old second banner caught the contradiction. The new provisional text no longer does. Both phases accepted the incorrect full outcome for the current or an earlier round. Separate warning lines still rejected it. Correct partial history followed by a distinct final round passed as `Reviewed (partial)`. Preserve that behavior and the R2 fix.
- R3 verified at instruction level. `claude/agents/fkit-lead.md:133–134` and `claude/agents/fkit-coder.md:217–218` route “matching leaf evidence”. `claude/skills/fkit-stateful-review/SKILL.md:99–105` requires a matched “same-round model addendum” and preserves prior evidence. `claude/skills/fkit-process-stateful-review/SKILL.md:91–93` carries the “updated comparison” forward. No defect found.
- In-memory response and dispatch checks used simulated reads and synthetic records, no live dispatch or closure. Fresh v2 accepted, v1 rejected. `node --check codex/server.mjs` and scoped tracked whitespace passed. No full suite, live forms or loops per Lead. Release and prove-red paths unchanged. ADR-065 assessed prospectively. Existing launch and live-use limits stand.
- No settled decisions suppressed. Recommend Coder review of R4–R5 before ledger closeout. No owner decision requested.

### Round 3 evidence · 2026-12-28

- Standalone Lead request. Only R4–R5 and direct regressions. Verified `fkit-0571-round2.RpVVrPVT/delta.patch` SHA-256 `28f4eca0878eec99ae717788d3327e53556fa582d06e56f2445f511bcb561dd4`. Rebuilt all three sections byte for byte and matched before/current blobs and section hashes for `codex/server.mjs`, [review.md](review.md) § Coder response and [worklog.md](worklog.md) § Process-review · round 2, before this ledger update.
- R4 verified fixed. `codex/server.mjs:78–82` (`reviewStatus`) exposes the bulleted exit-1 dispatcher failure to `failedPass` at `:90–98`. Both Build and Process-review rejected the contradiction for either completed outcome via `:158` (`section.some(failedPass)`) and `:255` (`validReview`). Bare R1 failures still stop. Quoted findings and separately labelled successful fallback with fenced diagnostics still pass under `claude/skills/fkit-plan-task/SKILL.md:74–82` (“fenced history block”).
- R5 verified fixed. `codex/server.mjs:85–87` (`partialBanner`) and `:129` (`lines.some(partialBanner)`) reject a full claim with the combined yellow verdict in either the current or an earlier round. A correctly marked earlier partial followed by distinct success passes as `Reviewed (partial)`. R2 ordinary provisional output remains neutral. R3 verified by tracing “same-round model addendum” in `claude/skills/fkit-stateful-review/SKILL.md:99–105` and its processing counterpart at `claude/skills/fkit-process-stateful-review/SKILL.md:91–93`, including generated skills.
- Primary replayed five historical partial attempts from 0382, 0555, 0564 and 0565 through `validReview` unchanged. All passed on both versions. Synthetic dispatch used in-memory reads and freshly rendered v2 skills. v1 rejected. Initial probe incorrectly expected the old parser to miss an asterisk bullet. It already stripped asterisks. Corrected that baseline and reran successfully. Syntax and scoped whitespace checks passed. Adversarial independently reported no significant issues in this delta.
- No novel defects, frontier moves or settled decisions suppressed. Recommend review closeout for this scope. No new permanent test requirement under ADR-057 D2.3. Checks cover governed formats, not arbitrary prose or semantic relevance. Full suites and live workflows excluded. No task close or authority change. ADR-065 is prospective. The installed Step 1 diversity-only restriction remains launch context, with the 2026-12-28 ruling governing future sessions.

## Coder response
| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|
| R1 | CORRECT | Defect | Medium. Rejected explicit failed-pass status in completion records. Preserved separate successful fallback. | ✅ done |
| R2 | CORRECT | Defect | Medium. Separated provisional dispatcher context from the reconciled plan verdict. Retained partial rounds. | ✅ done |
| R3 | CORRECT | Defect | Low. Routed same-run evidence to Reviewer for a ledger addendum and preserved it through processing. | ✅ done |
| R4 | CORRECT | Defect | Medium. Recognized list markers before live failure statuses. Kept quoted findings and fenced fallback history separate. | ✅ done |
| R5 | CORRECT | Defect | Low. Recognized yellow partial verdicts in current and earlier rounds. Left provisional dispatcher context neutral. | ✅ done |

**Round 3 · 2026-12-28 · ADR-034 closeout**

**🟡 Partial review — confirmed shared model**
⚠️ [NOT model-diverse — INCOMPLETE] Both measured passes reported `gpt-6.3-astra`
per the same-round addendum. Both requested runtime defaults. Original evidence retained.

No new findings or suppressed items. R1–R5 verified fixed. No code changes, new
residuals or outstanding work-product defects. Final `npm test` exited 0, 1057 passed,
one opt-in benchmark skipped. Busy Mac, 134970.849959 ms. Idle-Mac and CI budget
unverified. See [worklog.md](worklog.md) § Process-review · round 3. Ledger only.

## Accepted residuals (shared, do-not-re-litigate)
