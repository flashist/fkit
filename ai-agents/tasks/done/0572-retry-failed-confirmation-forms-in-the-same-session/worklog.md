# Worklog — 0572

## Ordinary Lead delegation · 2026-12-29

Initial owner request “Implement same-session recovery for failed confirmation forms. Inform the human and offer an explicit retry. Remove the mandatory session restart restriction. Preserve actual consent requirements. Keep Sprint 19 unchanged.” Then after ad hoc approved plan, Build and review, owner now in live chat 2026-12-29 (observed 09:46:20 UTC) “/goal Let's work on this issue until it's fixed. You can create all the needed new tasks realted to it, but don't move them to the backlog sprint, keep them in the current sprint, to make sure we will work through them now.”
Explicit owner exception to Sprint 19 placement restriction via live fkit_ask_owner 2026-12-29 09:48:30 UTC (receipt) “Activate Sprint 19 and append 0572 as P3” for “Which sprint should Producer activate for recovery task 0572?”

Live fkit_ask_owner approval received 2026-12-29 09:23:36 UTC for “Approve this exact plan, including the narrow ADR-064 D2 exception for explicit same-session retry?” — “Approve the plan and D2 exception (Recommended)”. Exact approved plan copied after filing to plan.md, blob `f930afbea3f074c1f5f78c9ee428efb63773db0c`. Ordinary ad hoc plan, no sprint-loop authority or independent plan review. The later placement ruling supersedes only the Sprint 19 restriction for 0572 and activation. No Backlog-board change.

Architect recorded ADR-066. Initial ad hoc Build completed before filing. Coder reported syntax and scoped whitespace checks, 7/7 focused checks, synthetic timeout, send failure and cancellation probes, and generated instruction inspection passed. Initial sandbox board and process cleanup failures. Authorized npm test rerun 1,061 passed, 0 failed, 1 optional skip, 142.49s over 120s budget. Offline only. No live diagnostics, release or prove-red checks.

🟡 Partial review

⚠️ [NOT model-diverse — INCOMPLETE] Round 1 primary and adversarial runtime models both verified as gpt-6.3-astra. Both measured passes usable. See review.md for evidence. Three medium findings R1–R3 require correction. No closure authorized by this record.

## Decision log

### Round 1 · 2026-12-29 · Coder Process-review

🟡 Partial review

⚠️ [NOT model-diverse — INCOMPLETE] Round 1 primary and same-run adversarial runtime models both verified as gpt-6.3-astra. Both measured passes usable. The original review and same-round addendum stand. Fresh review of the corrections is pending.

Ordinary Lead delegation under ADR-055. Compared the verbatim paste and `plan.md` with `git hash-object --stdin`. Both matched the approved blob `f930afbea3f074c1f5f78c9ee428efb63773db0c`. Relied on the Lead relay recorded above. No loop or new approval. Verified unique brief, P3, Coder ownership, no dependencies and matching In progress status. No accepted residuals, prior dispositions or judgment calls.

- **R1 · CORRECT · medium · defect.** The nonterminal path removed the local request without notifying the client. In `codex/owner-question.mjs:147` (“!terminal”), pass the same withdrawal flag as the expired path. A localized cleanup fix under plan step 2 and ADR-066 D2. The existing harness now checks the exact withdrawal before the error at both steps. Terminal replies need no withdrawal.
- **R2 · CORRECT · medium · defect.** Only incoming confirmations checked active questions. In `codex/owner-question.mjs:78–84` (“assertCanAsk”), track confirmation state and reject overlap in either order. Check before language dispatch in `codex/server.mjs:693–695` (“pending language choice”) so a rejected ask cannot consume a pending token. Local isolation fix under steps 3–4. Language-to-language supersession remains available. Harness checks both orders at both steps, repeated calls and one-use language fallback.
- **R3 · CORRECT · medium · defect.** The next-turn exception allowed chat to settle a decision after a form explanation. Clarified the channel in `codex/materialize.mjs:232–236` (“wait for its answer”), both Lead and Coder role instructions, both loop skills and `codex/README.md`. Local wording fix under steps 3–5 and ADR-066 D3. After failure → explicit retry → explanation or typed question, explain and end the turn. A subsequent chat “yes” requires the same form and an actual answer before dispatch. Chat can decide only when forms were unavailable before asking.

### Round 1 verification · offline

- Node v24.13.0. `node --check` on owner-question, server, materialize and the runtime test passed. Scoped `git diff --check` passed. Focused `node --test --test-name-pattern` on `test/codex-runtime.test.js` passed 7/7, including missing and mixed generation rejection, recovery, stale replies, cancellation, exact custom answers, language isolation and permissions.
- Temporary `node --input-type=module` checks passed 10/10 across menu and text. Short synthetic deadlines, send exceptions, failed withdrawal, expired cancellation and expired malformed reply. Checked cleanup, stale isolation and fresh calls after failure. Withdrawal signaling cannot prove client display or dismissal.
- Inspected generated Lead and Coder root and worker instructions plus both loop sources. Verified the two evidence rechecks, drift stops, consent path, worker limits, per-step timing and private diagnostic restriction by inspection. The explicit retry request, refusal interpretation, dispatch and live rechecks remain instructional. Installed skills still v2 and rejected as mixed with v3 as expected. Fresh setup fixture passed. Load the new instructions once on fresh launch.
- Sandboxed `npm test` exited 1 with 981 passed, 79 failed and 2 skipped in 157.03 s. Board fixtures reported `listen EPERM`. Timeout snapshot reported `true !== false` at `test/codex-runtime.test.js:480` (“snapshot.complete”). The `0284/no-stray` check reported a surviving process after 2 s, absent on later inspection. Authorized rerun outside sandbox exited 0, 1,061 passed, 0 failed, 1 optional board benchmark skipped in 149.30 s, over the 120 s budget. No underlying cause established for intermittent delivery. No live forms, diagnostics, release checks, prove-red runs, task moves, commit or push.

### Round 2 · 2026-12-29 · Coder Process-review

🟡 Partial review

⚠️ [NOT model-diverse — INCOMPLETE] Both usable passes in each of Rounds 1 and 2 ran on `gpt-6.3-astra`, confirmed by each enclosing reviewer and its same-run adversarial leaf. Both model addenda stand. Fresh review of these corrections pending via Lead.

Ordinary Lead delegation under ADR-055. Relied on the quoted live approval above. Read the exact `plan.md` with `cat` and compared the full paste byte for byte. Both matched `git hash-object --stdin` blob `f930afbea3f074c1f5f78c9ee428efb63773db0c`. Checked the unique task, brief, Sprint 19 P3 row, In progress status, Coder ownership, no dependencies, records and scope before edits. No ship loop. No suppression, frontier change, regression against R1–R3 or new owner decision.

- **R4 · CORRECT · medium · defect.** The withdrawal guard excluded language forms even when a parent cancelled or a newer ask superseded one. The language path also skipped envelope checks. At `codex/owner-question.mjs:119,136–149` (“if (withdraw)” and “terminalReply”), apply withdrawal to both form types and reject malformed language envelopes without issuing a receipt or token. Valid language RPC failures retain their one-use chat fallback. At `codex/owner-question.mjs:205` (“=== state”), old cleanup cannot delete a replacement using the same parent ID. Local isolation fixes under steps 2–4 and ADR-066 D2/D5. Extended `test/codex-runtime.test.js:1724–1755` (“const older”) to verify withdrawal order, active exclusion, invalid replies and a fresh confirmation at both steps.
- **R5 · CORRECT · low · defect.** The blanket next-turn override contradicted `codex/skills/fkit-language/SKILL.md:42–51` (“Do not open a confirmation form”). Scoped it to confirmations in `codex/materialize.mjs:207–208,231–241` (“For fkit_ask_owner confirmations”), `claude/agents/fkit-lead.md:121–122` (“For Codex confirmations”) and `codex/README.md` § Recovering a failed confirmation. Local wording fix under steps 3–5 and ADR-066 D3/D5. A pending language choice can be used once after either explanation path. A chat “yes” after retry and explanation still cannot settle a required confirmation.

### Round 2 verification · offline

- Node v24.13.0. Syntax checks on owner-question, server, materialize and codex-runtime.test plus scoped `git diff --check` passed. Focused runtime tests passed 7/7, including fresh v3 setup, missing and mixed policy rejection, root permissions, confirmation recovery, language cancellation, supersession, receipts, explanations and fallback.
- Temporary `node --input-type=module` probes passed 18 menu/text confirmation cases plus unsupported forms, 26 language cases and two concurrent language-token and confirmation checks. Covered short deadlines, cancellation races, send exceptions, withdrawal failure and backpressure, stale responses, malformed language envelopes, reused parent IDs, both explanation paths and single-use tokens. No pending or active request remained after settlement. Withdrawal signaling cannot establish client display or dismissal.
- Inspected generated Lead and Coder root and worker instructions and both loop sources. Failure pauses, explicit request, fresh identical form, refusal and explanation handling, private restriction, timing, both live rechecks, drift stops, exact approval and dispatch remain subject to the documented gates. Owner intent and driver behavior were checked by reading instructions only. Installed v2 skills correctly rejected with v3. One fresh launch needed to load v3.
- Authorized offline `npm test` outside the sandbox for fixture listeners and child cleanup exited 0. **1,061 passed, 0 failed, 1 optional board benchmark skipped. 144.93 s exceeded the 120 s budget.** No live forms, live diagnostics, release checks, prove-red cases, new test files, task moves, commit or push. Underlying delivery cause unresolved.

### Round 3 · 2026-12-29 · Coder Process-review closeout

🟡 Partial review

⚠️ [NOT model-diverse — INCOMPLETE] In each of Rounds 1–3, the enclosing reviewer and its same-run adversarial leaf both ran on `gpt-6.3-astra`. All six passes were usable. Shared identity is warning-only under ADR-065.

- **Decision log — none.** No autonomous fixes or judgment calls. No new findings, suppressions or accepted residuals. R1–R5 remain resolved. Closed only the review ledger under ADR-034.
- Ordinary ADR-055 Lead relay under the approval recorded above. Read `plan.md` with `cat` and compared the pasted bytes and `git hash-object --stdin` result. Both match `f930afbea3f074c1f5f78c9ee428efb63773db0c`. Verified the unique In progress brief and Sprint 19 P3 row, Coder ownership and no dependencies. All 12 files match the Round 3 leaf manifest against `b88025c`, including ADR-066. No ship loop or task transition.
- Both Round 3 reviewers ran independent offline Node v24.13.0 probes, exit 0, without fallback. Primary covered 102 calls, 51 form IDs and 18 transport cases. Leaf covered 47 fields and 20 transport cases. See `review.md` § Round 3 — 2026-12-29 · Reviewers run and its same-round model addendum. Existing verification suffices for review closeout. No suite rerun for these records.
- Round 2 focused 7/7. Authorized `npm test` exited 0 with 1,061 passed, 0 failed and 1 optional skip. **144.93 s exceeded the 120 s budget.** ADR-057 D10 timing remains unverified on an idle Mac or CI. Prior sandbox failures and reruns stand.
- Offline only. Retry intent, refusal, live rechecks, exact approval and dispatch remain instructional. Withdrawal cannot prove client display or dismissal. No live forms, diagnostics, release or prove-red checks. Delivery cause unresolved. Installed v2 requires one fresh launch to load v3. Subsequent form recovery stays in-session.
