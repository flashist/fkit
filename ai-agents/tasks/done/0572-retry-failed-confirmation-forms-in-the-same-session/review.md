# Review — 0572

Task: `ai-agents/tasks/done/0572-retry-failed-confirmation-forms-in-the-same-session/brief.md`
File(s) under review: `codex/owner-question.mjs`, `codex/server.mjs`, `codex/materialize.mjs`, `codex/README.md`, `claude/agents/fkit-lead.md`, `claude/agents/fkit-coder.md`, `claude/skills/fkit-plan-task/SKILL.md`, `claude/skills/fkit-task-ship-loop/SKILL.md`, `claude/skills/fkit-sprint-ship-loop/SKILL.md`, `test/codex-runtime.test.js`, `ai-agents/knowledge-base/decisions/adr-064-codex-ship-loops-continue-within-authorized-scope-after-planning.md`, `ai-agents/knowledge-base/decisions/adr-066-owner-requested-retry-of-failed-codex-confirmation-forms.md`
Status: closed-out
Coverage: both reviewers measured (ADR-042 D1) — Round 3. Independent offline Node v24.13.0 probes exited 0 on both passes. Primary simulated 102 calls and 51 form IDs. Leaf simulated 47 fields. Full evidence below.
**Decision: 🟡 Partial review — model diversity unverified. No open confirmed defects. R1–R5 resolved.**

⚠️ [NOT model-diverse — INCOMPLETE] Both requested the runtime default. The dispatcher reported leaf Model `gpt-6.3-astra` and could not see the enclosing Round 3 primary Model. Rounds 1 and 2 each confirmed shared `gpt-6.3-astra` only for that round. Warning only under ADR-065. All independent gates stand.

### Round 3 — 2026-12-29 · Reviewers run

- **Primary · Codex**, requested default, actual Model, CLI version and enclosing exit unknown here. No new defects across the 12 files. `node --input-type=module` simulated MCP with filesystem writes disabled on the server. Exit 0 for client and server. Verified fresh IDs, repeated failures, sanitized errors, identical questions and choices, withdrawal order, stale replies, overlap guards, cancellation races, decline, “No”, exact custom text, both language explanation paths and single-use token dismissal. `node --permission '--allow-fs-read=*' --input-type=module` passed 18 menu/text cases covering deadlines, send and withdrawal failures, backpressure, expired replies, cancellation and fresh calls. Unsupported forms and reused language parent ID passed. Missing, stale and mixed policies rejected, simulated fresh v3 accepted. Inspected generated Lead and Coder root and worker instructions and both loops. Four syntax checks and scoped tracked whitespace check passed. No whitespace errors in untracked ADR-066.
- **Adversarial · [codex]**, fresh read-only run `bdd0db26-78f6-47d2-aa6c-617f72ada2ab`, Codex 0.180.0, requested default, dispatcher-reported Model `gpt-6.3-astra`, exit 0, complete, no fallback. Explicitly clean across the same 12 files, R1–R5 resolved. `node --permission '--allow-fs-read=*' --input-type=module -e` passed 47-field simulated MCP recovery, 20 deadline and transport cases, unsupported forms, worker restrictions, language isolation and simulated v3 policy checks. Inspected generated instructions. Syntax, scoped whitespace and ADR-066 checks passed.

### Round 3 — Scope and limits

- Full header scope against `b88025c`, including untracked ADR-066 and ADR-064’s D2 notice. Both passes matched all 12 file hashes and the approved plan blob `f930afbea3f074c1f5f78c9ee428efb63773db0c`. Primary rechecked the diff against leaf input. Ordinary Lead delegation under ADR-055. Later authority covers only Sprint 19 activation and P3 placement for 0572. Boards and unrelated work excluded.
- Installed v2 rejected. Load v3 once on fresh launch. Recovery then stays in-session. Explicit retry, refusal interpretation, evidence checks before retry and continuation, exact-plan approval and dispatch remain instructional. Withdrawal cannot prove client display or dismissal. Underlying delivery cause unresolved.
- Neither pass ran live forms, diagnostics, release checks or the full fixture suite. Coder evidence only, worklog.md § Round 2 verification · offline (“144.93 s exceeded the 120 s budget.”) — focused 7/7, authorized `npm test` exit 0, 1,061 passed, 0 failed, 1 optional skip. ADR-057 D10 timing remains unverified on an idle Mac or CI. Earlier sandbox failures and reruns retained below.

### Round 3 — Same-round model evidence addendum (ADR-065)

🟡 Partial review — shared model confirmed.

⚠️ [NOT model-diverse — INCOMPLETE] Both usable passes requested the runtime default and ran on `gpt-6.3-astra`.

- **Primary** — Caller-supplied enclosing `fkit-reviewer` result for run `e3609a15-b7b7-4e3e-a599-8211f98f7b70`, Codex 0.180.0, actual Model `gpt-6.3-astra`, exit 0, complete.
- **Adversarial [codex]** — Same-run read-only leaf `bdd0db26-78f6-47d2-aa6c-617f72ada2ab` recorded above, Codex 0.180.0, actual Model `gpt-6.3-astra`, exit 0, complete, no fallback.

This resolves only the original uncertainty about model identity. Shared identity is warning-only under the 2026-12-28 owner ruling (ADR-065). R1–R5 remain resolved with no open defects. All timing, authority and live-use limits stand. No rerun.

### Historical coverage · Round 2

Round 2 coverage: both reviewers measured (ADR-042 D1) — Round 2. Independent write-free Node v24.13.0 probes exited 0 on each pass and reproduced R4.
**Decision: 🟡 Partial review — model diversity unverified. Changes requested — 2 confirmed defects (1 medium, 1 low, none blocking).**

⚠️ [NOT model-diverse — INCOMPLETE] Both requested the runtime default. The leaf reported `gpt-6.3-astra`. The enclosing Round 2 primary Model is unavailable to this dispatcher. Round 1's shared identity cannot establish Round 2's. Warning only under ADR-065.

**Regression risk** — Keep R3’s required confirmation channel when scoping the next-turn rule for R5. Preserve language supersession and single-use tokens for R4.

### Round 2 — 2026-12-29 · Reviewers run

- **Primary · Codex**, requested default, actual model, CLI version and enclosing exit unknown here. `node --input-type=module` with a simulated MCP client and write-disabled server verified 24 fresh form IDs, R1 withdrawal before error, both active overlap guards, RPC and unusable replies, cancellation, decline, explanation, exact custom text, stale replies and single-use language token dismissal. Separate transport probes reproduced R4 on menu and text for cancellation, supersession and malformed responses. Direct probes passed 16 deadline, send, withdrawal and cancellation cases plus unsupported forms. Generated Lead and Coder root/worker instructions and both loops inspected for R3 and R5. Missing and mixed policy rejected, simulated fresh v3 accepted. Node probes, four syntax checks and tracked whitespace check exited 0. Untracked ADR-066 had no whitespace errors.
- **Adversarial · [codex]**, fresh read-only run `7e12d3e3-6634-4245-84e3-aab02844008f`, Codex 0.180.0, requested default, dispatcher-reported Model `gpt-6.3-astra`, exit 0, complete, no fallback. `node --permission '--allow-fs-read=*' --input-type=module -e` reproduced R4 on cancellation and supersession at both steps. Withdrawal, active guards, stale isolation, cancellation races, deadlines, send failure, language tokens and simulated v3 passed. Installed v2 rejected. Inspected generated instructions and loops for R3 and R5. Syntax and scoped whitespace checks passed. All 12 hashes matched.

### Round 2 — Scope and limits

- Full 12 files above against `b88025c`, including untracked ADR-066. Same diff rechecked against leaf input. Approved plan blob `f930afbea3f074c1f5f78c9ee428efb63773db0c` matched. Later authority covers only Sprint 19 activation and P3 placement for 0572. No other tasks or board edits reviewed.
- Installed ship skills still v2. Load v3 once on a fresh launch. Explicit retry, refusal interpretation, live rechecks, exact-plan approval and dispatch remain instructional. Transport cannot establish client display or dismissal. Underlying delivery cause unresolved.
- No live forms, diagnostics, fixture writes or full suite on either pass. Coder evidence only from worklog.md § Round 1 verification · offline (“Sandboxed `npm test` exited 1”) — 981 passed, 79 failed, 2 skipped, including listen restrictions, timeout snapshot and process cleanup. Authorized rerun exited 0 with 1,061 passed, 0 failed, 1 optional skip, 149.30 s over the 120 s budget.

### Round 2 — Same-round model evidence addendum (ADR-065)

🟡 Partial review — shared model confirmed.

⚠️ [NOT model-diverse — INCOMPLETE] Both usable passes ran on `gpt-6.3-astra`. Both requested the runtime default.

- **Primary** — Caller-supplied enclosing `fkit-reviewer` result for run `9da39681-8eb5-4baf-9dbe-8bc9c6ef88b5`, Codex 0.180.0, actual Model `gpt-6.3-astra`, exit 0, complete.
- **Adversarial [codex]** — Same-run read-only leaf `7e12d3e3-6634-4245-84e3-aab02844008f` recorded above, Codex 0.180.0, actual Model `gpt-6.3-astra`, exit 0, complete, no fallback.

Only the original model uncertainty is resolved. Shared identity is warning-only under the 2026-12-28 owner ruling (ADR-065). Changes requested for R4–R5 (neither blocking). All scope and validation limits stand. No rerun.

### Historical coverage · Round 1

Round 1 coverage: both reviewers measured (ADR-042 D1) — Both ran offline behavioral checks on Node v24.13.0, exit 0.

**Round 1 — Same-session confirmation recovery · Original ad hoc review**

**Decision: 🟡 Partial review — model diversity unverified. Changes requested — 3 confirmed defects (none blocking).**

⚠️ [NOT model-diverse — INCOMPLETE] Primary runtime model unavailable to this dispatcher. Adversarial runtime model verified as `gpt-6.3-astra`. Both requested runtime defaults. Diversity alone imposes no additional gate.

### Reviewers run

- **Primary — Codex.** `node --input-type=module` probes verified fresh IDs, stale-reply isolation, timeout withdrawal, cancellation precedence and policy rejection. Simulated MCP transport with filesystem writes disabled reproduced R2.
- **Adversarial — Codex 0.180.0**, exit 0, complete, no fallback. Offline `node --input-type=module -e` probes reproduced R1–R2 and verified R3’s conflicting instructions. Timer withdrawal, cancellation and stale isolation passed. Installed policy rejected as mixed. Simulated fresh v3 passed.

### Drift and limits

- All 12 scoped files remained unchanged during review against `b88025c`. Coordinated source policy generation is `ADR-064/v3`.
- Existing installed instructions are stale. One fresh launch is required to load the update.
- Full fixture suite skipped because it writes files. No live forms or diagnostics. Sprint 19 and other excluded files were not inspected.
- Explicit retry authorization and live evidence rechecks remain instructional.

### Round 1 — Same-round model evidence addendum (ADR-065)

🟡 Partial review

⚠️ [NOT model-diverse — INCOMPLETE] Both runtime models verified as gpt-6.3-astra from enclosing reviewer and same-run leaf. Both measured passes usable.

- **Primary** — Lead supplied the enclosing `fkit-reviewer` result for run `c50fc0a5-3f67-47a6-9e28-4f4a4429a56e`, Codex 0.180.0, default selector, runtime Model: `gpt-6.3-astra`, exit 0, complete, no fallback.
- **Adversarial** — Same-run read-only leaf, Codex 0.180.0, default selector, reported runtime Model: `gpt-6.3-astra`, exit 0, complete, no fallback.
- Lead reported unchanged scopes verified by hashes. This addendum resolves only the original uncertainty about model identity. Confirmed sharing is warning-only under the 2026-12-28 owner ruling (ADR-065). The decision, findings and limits stand. No rerun.

## Reviewer findings

| # | Round | Sev | Location | Claim |
|---|-------|-----|----------|-------|
| R1 | 1 | medium | `codex/owner-question.mjs:140–142` — `return settle(reject, failed())` | **Both · Medium / medium · CORRECT → medium · Defect.** A malformed, nonterminal reply before expiry clears the pending request without withdrawing the client form. Retry can leave two visible forms. Reproduced at both steps. |
| R2 | 1 | medium | `codex/owner-question.mjs:79` — `ownerForm && this.active.size`, `codex/server.mjs:691–693` — `language.dispatch` | **Adversarial `[codex]` · Medium · CORRECT → medium · Defect.** The overlap guard applies only to incoming confirmations. A language question can open during a pending retry. Independently reproduced two simultaneous requests. |
| R3 | 1 | medium | `codex/materialize.mjs:217,231–233` — “accept a chat decision after failure” / “unless it settles the choice”, `claude/skills/fkit-sprint-ship-loop/SKILL.md:529–532` — “unless that message is the answer (take it)” | **Both · Medium / medium · CORRECT → medium · Defect.** After failure → retry → explanation, the next-turn rule permits accepting a chat answer and dispatching work. Conflicts with ADR-066 D3’s required decision channel. |
| R4 | 2 | medium | `codex/owner-question.mjs:119,137–150,206,219` — “ownerForm && withdraw”, “this.active.delete” · `codex/owner-language.mjs:84` — “this.questions.cancel” | **Adversarial [codex] · medium · CORRECT → medium · Defect.** R2 remains partial. Cancelling the parent language call or superseding it drops the still-pending client form without withdrawal. A confirmation retry can then open alongside it. Primary also verified this on malformed language envelopes. Both steps affected. Stale answers ignored. |
| R5 | 2 | low | `codex/materialize.mjs:225,231–236` — “overrides any role or skill instruction” · `claude/agents/fkit-lead.md:121` — “only if form support was absent” · `codex/skills/fkit-language/SKILL.md:42–51` — “Do not open a confirmation form” | **Adversarial [codex] · low · CORRECT → low · Defect.** The R3 override also directs Lead to repeat a confirmation after a language explanation despite the separate pending token. A fresh chat language choice should consume that token once. The token works, but the instructions conflict. |

### Round 1 — Historical dispositions and convergence

**Re-litigates settled decisions (suppressed)** — None. ADR-066 expressly requires request isolation and actual consent.

**Convergence** — Three actionable defects. Recommend correction and focused re-review. No ledger, source edits, commit or push during the original ad hoc review.

**What's next?** Coder should address R1–R3, preserving language fallback and the existing approval gates.

### Round 2 — Prior dispositions and convergence

- **R1 resolved.** `codex/owner-question.mjs:147` (“!terminal”) now withdraws before reporting failure at either step.
- **R2 partially resolved.** `codex/server.mjs:694` (“assertCanAsk”) and `codex/owner-question.mjs:78–84` (“this.active.size”) reject both active overlap orders without losing a pending language choice. R4 covers a different path after local cleanup.
- **R3 resolved for confirmations.** `codex/materialize.mjs:233–236` (“wait for its answer”), task loop `claude/skills/fkit-task-ship-loop/SKILL.md:70–74` (“even after retry or a chat ‘yes’”) and sprint loop `claude/skills/fkit-sprint-ship-loop/SKILL.md:529–535` (“Only after the actual answer”) require the form before dispatch. **Regression risk:** keep this gate when limiting the override to confirmations for R5. Preserve language supersession and token isolation for R4.

**Re-litigates settled decisions (suppressed)** — None. ADR-066 D2 and D5 require isolation and the separate language path. No accepted residuals.

**Convergence** — Two actionable defects. Recommend Coder processing and fresh review. No new owner disposition required.

**What's next?** Coder to process R4–R5 and return the corrected scope for review.

### Round 3 — Prior dispositions and convergence

- **R1 · medium · resolved.** `codex/owner-question.mjs:119–126,147` (“if (withdraw)”, “!terminal”) withdraws malformed nonterminal requests before failure at both steps.
- **R2 · medium · resolved.** `codex/owner-question.mjs:78–84` and `codex/server.mjs:694` (“assertCanAsk”) reject overlap in either order before a language ask can supersede a pending token.
- **R3 · medium · resolved.** `codex/materialize.mjs:231–237` (“wait for its answer”), `claude/skills/fkit-task-ship-loop/SKILL.md:70–75` (“even after retry”) and `claude/skills/fkit-sprint-ship-loop/SKILL.md:529–535` (“Only after the actual answer”) retain the required form after an explanation or typed question. A chat “yes” cannot release work.
- **R4 · medium · resolved.** `codex/owner-question.mjs:119,147,205,218` (“if (withdraw)”, “=== state”) withdraws cancelled, superseded and malformed language requests at either step. Old cleanup preserves the replacement.
- **R5 · low · resolved.** `codex/materialize.mjs:231–241` (“once for language only”) and `claude/agents/fkit-lead.md:121–122` (“single-use pending token”) agree with `codex/skills/fkit-language/SKILL.md:42–51` (“Do not open a confirmation form”). Both explanation paths retain single-use language choice without weakening R3.

**Re-litigates settled decisions (suppressed)** — None. No accepted residuals or new frontier decisions.

**Convergence** — No new finding rows. Recommend review closeout. No new owner decision or diversity-only retry. Existing timing, authority and live-use limits stand. No task move or merge authorized here.

**What's next?** Coder to process the clean round. Lead to reconcile the enclosing Model with this leaf and retain the timing caveat.

## Coder response

| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|
| R1 | CORRECT | Defect · medium | Withdraw the nonterminal form before returning failure at either step. Keep terminal replies settled. | ✅ done |
| R2 | CORRECT | Defect · medium | Reject language asks during confirmation before changing language state. Preserve language supersession and pending tokens. | ✅ done |
| R3 | CORRECT | Defect · medium | Require the original decision channel after an explanation or typed question, including after retry. A chat answer cannot replace a required form. | ✅ done |
| R4 | CORRECT | Defect · medium | Withdraw pending language forms on parent cancellation, supersession and malformed envelopes at both steps. Keep the replacement active through old cleanup. | ✅ done |
| R5 | CORRECT | Defect · low | Scoped the next-turn rule to confirmations. A fresh language choice can use the current pending token once after an explanation. | ✅ done |

Round 1 · ADR-055 ordinary Lead Process-review. No settled items or new residuals.
All three localized fixes applied under the relayed plan. Re-review pending.

Round 2 · ADR-055 ordinary Lead Process-review.

🟡 Partial review

⚠️ [NOT model-diverse — INCOMPLETE] In each of Rounds 1 and 2, the primary and same-run adversarial reviewer both ran on `gpt-6.3-astra`. Both passes in each round were usable. See the model addenda above.

No suppressed findings or new residuals. R4 extends R2 cleanup. R5 keeps R3's confirmation gate.
Offline checks passed, with the full suite over budget. Fresh independent review pending.

Round 3 · 2026-12-29 · ADR-055 ordinary Lead Process-review.

🟡 Partial review

⚠️ [NOT model-diverse — INCOMPLETE] In each of Rounds 1–3, the enclosing reviewer and its same-run adversarial leaf both ran on `gpt-6.3-astra`. All six passes were usable. Shared identity is warning-only under ADR-065.

No new findings. R1–R5 remain resolved. No suppressions, accepted residuals or code changes.
All 12 reviewed files and the approved plan match the Round 3 hashes. Review closed under ADR-034.
Offline evidence only. The suite took 144.93 s against 120 s. Idle Mac and CI timing remain unverified.
Installed skills remain v2. Loading v3 requires one fresh launch. Task status unchanged.

## Accepted residuals (shared, do-not-re-litigate)
