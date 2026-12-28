# Review — 0567

Task: [0567](brief.md)
File(s) under review: `codex/owner-question.mjs`, `codex/server.mjs`
Status: in-review
Coverage: Codex unavailable — ADR-042 D1, round 3. As in round 2, Codex CLI 0.180.0 leaf gpt-6.3-astra exited 0 and ran Node probes. The dispatcher could not verify the primary model for comparison.

## Reviewer findings

Seeded by Coder on the reviewer's behalf from the independent review relayed by Lead.

**Decision: 🟡 Partial review — Codex unavailable**

**Coverage: Codex unavailable** (ADR-042 D1). Codex CLI 0.180.0, exit 0. The second pass executed behavioral probes, but the dispatcher could not verify model diversity.

⚠️ **[NOT model-diverse — INCOMPLETE]** Withhold agent closure. The second pass used `gpt-6.3-astra`. Its findings remain usable as supporting evidence.

**Reviewers run** — Primary Codex reviewer and adversarial Codex leaf. Both confirmed the requested blobs. The leaf reported no significant issues.

| # | Round | Sev | Location | Claim |
|---|---|---|---|---|
| R1 | 1 | Low | `codex/owner-question.mjs:50–54`, `codex/server.mjs:584,669` | stale malformed replies without `result`, `error` or a string method fall through to dispatch and emit an extra `-32601` response. |
| R2 | 2 | Medium | `codex/owner-question.mjs:51–54` (`return reply`), `codex/server.mjs:584–589` (`notifications/cancelled`) | With no matching form ID, a top-level `result` or `error` swallows even an outer cancellation before dispatch. A subsequent acceptance returns `answered:true` on either step. Unrelated pings with those extra fields also disappear. |
| R3 | 2 | Low | `codex/owner-question.mjs:82–99` (`clearTimeout(timer)`, `performance.now() >= deadline`) | An ID-only or null-method reply after expiry but before timer execution rejects without withdrawal and clears the timer. A client still holding that form can refuse the next independent request. |

**R1 evidence** — Reproduced after both successful completion and outer cancellation, on both menu and text steps. ID-only and `method:null` envelopes each produced an unwanted error. Valid stale replies stayed silent. No incorrect approval occurred. This pre-existing edge case remains against the plan’s stale-reply requirement.

**Checks**
- Primary — 30 in-memory cases passed. Synthetic piped-client checks passed except R1. Both syntax checks and scoped diff check passed.
- Adversarial — reported 30 owner cases, concurrency, language compatibility, eight synthetic server cases and silent shutdown passing after correcting a probe timing error.
- Coder-reported — 95 synthetic cases before and after, three focused runtime cases. Not independently repeated in full.
- Skipped — full runtime suite, `npm test`, real forms and owner traffic, as instructed. Release and prove-red checks inapplicable.

**Re-litigates settled decisions (suppressed)** — None.

**Convergence** — One low-severity plan gap. Withdrawal, deadline enforcement and cancellation cleanup passed the reviewed probes. Recommend addressing R1 while preserving valid same-ID incoming requests. No source edits or ledger.

### Round 2 — original repair and R1 correction

⚠️ **[NOT model-diverse — INCOMPLETE]** Withhold agent closure. Both reviewers ran. The adversarial leaf found no significant issues. The primary reviewer reproduced R2 and R3 independently. Both are defects in the original repair, outside the three-line R1 change. No settled residuals or conflicting prior fixes.

**R1 verified fixed.** The six menu/text × completion/timeout/outer cancellation cases produced 12 extra responses on the original blobs, 12 before R1 and zero now. All 12 same-ID ping controls and six independent answers passed. Normal timeout and outer cancellation withdrew exactly once in 4/4 cases. Reversing only the three membership changes reproduced the pre-R1 blob.

**R2 reproduction.** Send a synthetic `notifications/cancelled` with the correct outer request ID in params and an extra top-level `result:{}` or `error:null`, then a valid answer for the outstanding step. Original dispatch stopped 4/4. Final dispatch returned an answer 4/4. Plain cancellations stopped both steps. The extra fields make these mixed envelopes. No fabricated answer or actual approval observed. Preserve unrelated method dispatch while keeping malformed replies to pending owner IDs fail-closed and stale replies silent.

**R3 reproduction.** Hold the synthetic client busy until withdrawal. At 300001 virtual ms on a 300000 ms step, deliver malformed input before firing the timer. Repeated with a 25 ms deadline and 31 ms blocked event loop. On both steps and both malformed shapes, the first call stopped safely but sent no withdrawal and the client refused the next call. Timer-first and outer cancellation each withdrew once and restored delivery. A valid late answer stopped safely with the client already free. Preserve single settlement and quiet shutdown.

**Other controls.** Eight piped cases, 32 step checks, separate 299 + 299 seconds, untimed calls, exact custom text, explanation, failures and cancellation races passed. At `codex/owner-question.mjs:42,84` (`settledOwnerForms`), 1,000 cancelled steps left 1,000 IDs, zero pending and zero active. A new instance retained none. Session memory grows by one ID per settled owner step, excluding language forms. No expiry means arbitrarily late replies remain recognizable.

**Checks.** Both syntax checks and scoped whitespace passed. Node v24.13.0 ran the three focused runtime tests below, 3/3 passed with a nonfatal module-type warning. The leaf reported six dispatch cases and 19 additional gate checks after correcting its probe rejection handler. No live forms, owner traffic, full suites, release or prove-red checks. Actual delivery and the cause of 0566 remain unverified.

- language receipts bind displayed choices, session locale and exact custom answers
- language cancellation and supersession cannot create form or chat authority
- a failed form or an unsupported client allows one fresh chat choice and preserves the form markers

**Convergence.** R1 resolved. Two new defects, neither a settled tradeoff. Recommend separate disposition through Lead. Keep the ledger in review.

### Round 3 — R2 and R3 corrections and regression controls

**Decision: 🟡 Partial review — Codex unavailable**

⚠️ **[NOT model-diverse — INCOMPLETE]** Primary Codex (GPT-6 based, exact ID unverified) and adversarial leaf both ran. No new confirmed defects. Withhold agent closure.

**Scope.** All seven supplied input hashes matched. The prior working blob was absent from Git. Reversing exactly the three source hunks in memory reproduced `f278abef9ffe2144a6362b9d7ffc2cded3ad413f` from `037d457e07eea46c522f9b1c462c62cb867ed0cc`. Removing R1 as a control reproduced `081fdbfb7a93c582cc44cddbe66c748c181050aa`. Server, tests and approved plan matched the recorded inputs. Reversing only the coder additions in memory reproduced both prior record hashes.

**Primary checks.** Node v24.13.0 stdin probes used synthetic piped server requests, injected step budgets, virtual clocks and 10 s watchdogs. Compared the verified prior and current source.

- **R1 preserved** — `codex/owner-question.mjs:59–63,93–95` (`settledOwnerForms`). Across both steps and completion, timeout and cancellation, malformed stale replies produced 12 extra responses before R1, zero before and after R2/R3. Same-ID pings returned once. Concurrent answers stayed separate.
- **R2 resolved** — `codex/owner-question.mjs:57–67` (`respond`), `codex/server.mjs:584–589` (`notifications/cancelled`). Mixed cancellations allowing an answer fell from 8/8 to 0/8 across both batch orders. Plain cancellation stopped 4/4. Mixed pings returned once in 4/4, previously 0/4. Mixed pending and settled collisions stayed contained.
- **R3 resolved** — `codex/owner-question.mjs:36–41,92–114` (`terminalReply`, `settle`, `expired`). At 299999 ms, 32 malformed replies stopped without withdrawal. At 300000 and 300001 ms, exact single withdrawals rose from 0/64 to 64/64, with no outer withdrawal. All 20 late terminal cases stopped without withdrawal. Four blocked 25 ms timers confirmed the correction. Independent delivery after malformed expiry rose from 0/4 to 4/4 when queued or busy clients honored withdrawal. Ignored or failed withdrawal stopped safely in 8/8 but may leave a client busy.
- **Other controls** — Timer-first, cancellation races, wrong IDs, 25 s, 32 s, 299 + 299 s, untimed calls, exact text, explanation, invalid replies, decline, send failure, shutdown and broken pipe behaved as expected. After 1,000 cancellations, 1,000 settled IDs remained with zero active or pending. A fresh instance had none. The 300000 ms step and 660 s tool limits remain at `codex/server.mjs:666` (`questions.ask`) and `codex/fkit.mjs:324` (`tool_timeout_sec`).
- Both syntax checks and scoped whitespace passed. The same three focused tests named in Round 2 passed 3/3 with the nonfatal Node module-type warning. No live forms, owner traffic, full suites or persistent tests. Actual delivery remains unverified.

**Adversarial evidence.** The leaf reported no significant issues. It ran `node --input-type=module -` after correcting probe setup errors. It independently reported 12 silent stale replies, 8/8 mixed cancellations stopped, 4/4 mixed pings restored, 72/72 exact withdrawals, four blocked-timer checks and 42 gate, failure, access and language controls passing.

**Re-litigates settled decisions (suppressed)** — None. No accepted residuals.

**Convergence.** R1 and the original repair held. R2 and R3 resolved within the approved scope. No further source correction recommended. Keep the ledger in review pending Lead verification and verified model diversity.

## Coder response

| # | Verdict | Defect / Frontier | Action | Status |
|---|---|---|---|---|
| R1 | CORRECT | Defect (low) | Recorded settled owner step IDs and consumed their late replies after the string-method guard. | ✅ done |
| R2 | CORRECT | Defect (medium) | Restored unrelated mixed method dispatch in the no-waiter branch. Kept owner-ID collisions contained. | ✅ done |
| R3 | CORRECT | Defect (low) | Rejected expired replies and requested one step withdrawal for malformed envelopes through existing settlement. | ✅ done |

At baseline `codex/owner-question.mjs:50–54` returned only `reply` when no step was waiting. In `codex/server.mjs:584` the false return let ID-only and null-method messages reach the unknown-method branch at `codex/server.mjs:669`. Six piped cases produced 12 extra errors. No extra answer or change to another pending form occurred. No settled decision or earlier Coder response conflicts with R1.

Under the relayed ADR-055 approval, `codex/owner-question.mjs:42,54,84` now checks `settledOwnerForms` only when no step is waiting. The six cases emitted zero extra errors after the correction. Same-ID pings each returned once. See [verification and decision log](worklog.md). Independent re-review remains pending.

### Round 2 — R2 and R3

No settled residual or ADR covers either defect. No conflict with R1. Both
qualified for the explicitly approved local repair. No additional judgment call.

- R2 — The old no-waiter return consumed unrelated methods with reply fields
  before `codex/server.mjs:584–589` reached `notifications/cancelled`. A valid
  answer then succeeded in 8/8 mixed cancellation batches. No fabricated answer.
  At `codex/owner-question.mjs:57–66`, `respond` now preserves ordinary string
  methods, including reused IDs, and filters mixed replies by ID and method.
  All eight batches stopped. Four unrelated mixed pings now returned once.
- R3 — The old deadline branch cleared the pending timer without withdrawing
  a malformed, expired step. The call stopped but the next form could be
  refused. At `codex/owner-question.mjs:36–41,107–114`, `terminalReply` and
  `expired` separate envelope validity from deadline and payload. At and past
  expiry all 52 malformed cases now withdrew exactly once, previously zero.
  Late terminal replies still stopped without withdrawal. The same
  `settle` guard at `codex/owner-question.mjs:92–101` prevents duplicates.

See [verification and decision log](worklog.md). Independent re-review and
Lead re-verification remain pending. Withhold closure.

## Accepted residuals (shared, do-not-re-litigate)

None.
