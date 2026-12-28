# Worklog — 0567

## Process-review · 2026-12-26

**🟡 Partial review — Codex unavailable** (ADR-042 D1).
⚠️ **[NOT model-diverse — INCOMPLETE]** The second pass used `gpt-6.3-astra`.
Diversity was unverified. Withhold agent closure. Lead owns independent re-review and re-verification.

Ordinary `fkit-lead` relay under ADR-055, outside the ship loops.
Lead reported this owner answer via `fkit_ask_owner` at 2026-12-26T16:32:00Z.

> Approve the localized R1 correction and Backlog record (Rec)

The worker relies on the relay and cannot independently verify that channel.
The pasted scope matched [plan.md](plan.md) byte for byte (781 UTF-8 bytes,
Git blob `7d589675192c76d26cf19ad77affbc6ff7683a69`).
Verified the unique Backlog task, owner, status, lack of dependencies and input
blobs before edits. No task or board status changes.

## Decision log

- R1 — CORRECT, low-severity defect. The missing pending entry let malformed
  replies reach unknown-method dispatch. Reproduced 12 extra errors across
  six cases without any additional answer. No settled tradeoff or regression
  conflict. Applied only the explicitly approved, localized change in
  `codex/owner-question.mjs` at `settledOwnerForms`. Record the exact ID when
  an owner step settles. Check membership after the string-method guard and
  only when no step is pending. The existing server dispatch already honors
  this return value. Language steps never enter the set. Exact membership
  preserves unrelated IDs and same-ID requests. The set retains one ID per
  settled owner step for the lifetime of the instance, with no answers or
  expiry. No other fixes or autonomous choices.

## Verification

Node v24.13.0. Synthetic inputs via stdin, disposable roots, piped clients,
virtual deadlines and a 10 s watchdog per case. Reconstructed the checks from
the handoff. The original probe script was not supplied.

- Before and after R1, 95 piped cases and eight in-memory cases passed their
  respective expectations. Completion, timeout and outer cancellation on menu
  and custom text produced 12 then zero unwanted `-32601` responses to ID-only
  and null-method replies. Valid late replies stayed silent. Same-ID pings
  before and after settlement returned exactly once. Unrelated requests kept
  their responses. A second pending form delivered its exact answer.
- Eight additional pre-repair controls using the original Git blobs for both
  modules reproduced blockage for queuing and busy-rejecting clients on both
  steps and stop paths. In the repaired runs, honoring the single matching
  withdrawal allowed independent delivery. Ignored or failed withdrawal left
  the first operation stopped even when the second could not proceed. The first
  probe draft incorrectly expected a second withdrawal to arrive while all
  withdrawal sends were forced to fail. Corrected that expectation and reran.
- Checked dropped and late replies, delayed timers, RPC and send failures,
  invalid envelopes, actions and answers, decline, cancellation, shutdown,
  broken pipe, batch and microtask cancellation, wrong IDs, duplicates and
  out-of-order concurrency. Checked exact Unicode and whitespace, direct text,
  explanation, custom alone, 25 s, 32 s, 299 + 299 s, untimed calls, ping
  barriers, notification counts, cleanup and language behavior. One additional
  post-fix case passed with stale menu replies during custom text and multiple
  settled IDs after a later form.
- Both `node --check` commands and scoped `git diff --check` passed.
  Reversing the three R1 lines in memory reproduced the supplied source blob.
- `node --test --test-name-pattern='language receipts|language cancellation|a failed form' test/codex-runtime.test.js` passed 3/3.
  - language receipts bind displayed choices, session locale and exact custom answers
  - language cancellation and supersession cannot create form or chat authority
  - a failed form or an unsupported client allows one fresh chat choice and preserves the form markers
- Nonfatal warnings included Node module-type detection and Git temporary
  directory fallback in the isolated pre-repair controls.
- Skipped real forms, owner traffic, full runtime and required `npm test`
  under the owner's scope and listener/terminal restrictions. Release and
  prove-red checks inapplicable. No persistent tests, commit or push.
  These probes do not establish actual client delivery or the cause of 0566.

## Working blobs

| File | Before | After |
|---|---|---|
| `codex/owner-question.mjs` | `081fdbfb7a93c582cc44cddbe66c748c181050aa` | `f278abef9ffe2144a6362b9d7ffc2cded3ad413f` |
| `codex/server.mjs` | `4813346c07243e9bae31e06e6438a87a0e4aeab6` | unchanged |
| `test/codex-runtime.test.js` | `2b3b634419a384b344cd9697526727a6d176dd71` | unchanged |

## R1 plan history

Original plan, 781 bytes, blob 7d589675192c76d26cf19ad77affbc6ff7683a69. Delimiter newlines excluded. Owner via fkit_ask_owner 2026-12-26T16:32:00Z — "Approve the localized R1 correction and Backlog record (Rec)"

```text
Create one unscheduled Backlog task for the R1 correction, with its brief, Backlog row, plan, review and worklog. Do not change 0565, 0566, Sprint 18 or dependencies. No open task will wait on this new task.

In codex/owner-question.mjs and codex/server.mjs only, suppress malformed stale owner-form replies after completion, timeout or cancellation on both steps. Preserve valid incoming requests even with the same ID, language forms, unrelated traffic, all existing decision gates and the original repair. No retries or new permissions.

Repeat the six R1 cases, same-ID controls, offline form checks, syntax, scoped whitespace and the three focused runtime tests. No real forms, full suites, persistent tests, commit or push. Record the result and obtain independent re-review.
```

## Process-review · Round 2 · 2026-12-26

**🟡 Partial review — Codex unavailable** (ADR-042 D1).
⚠️ **[NOT model-diverse — INCOMPLETE]** Round 2 model diversity remains
unverified. Withhold closure. Lead owns independent stateful re-review and
re-verification.

Ordinary ADR-055 Process-review, outside both ship loops. Lead relayed the
owner's live `fkit_ask_owner` answer at 2026-12-26T16:58:19Z.

> Approve the combined repair as presented (Rec)

This worker relies on the declared relay and cannot verify the owner channel
independently. The approval extends the original R1 scope only to R2 and R3
as carried in [plan.md](plan.md). Exact paste verified against the file,
2,792 UTF-8 bytes excluding delimiter newlines. Unique 0567 Backlog row and
brief agree on fkit-coder ownership, status and no dependencies. Verified
all seven inputs before editing and rechecked them with the known edits
before each write. No status, board, dependency or earlier record changes.

### Decision log

- R2 — CORRECT, medium defect. The unmatched reply check intercepted a
  cancellation with extra reply fields before dispatch. A subsequent valid
  answer could succeed after cancellation. Changed only the no-waiter branch
  of `respond`. Settled owner IDs stay consumed after the existing method
  guard. Other unmatched reply fields are consumed only without a nonempty
  string method. Verified, local and explicitly in plan. Preserves R1,
  pending malformed rejection, language routing and existing server dispatch.
- R3 — CORRECT, low defect. Receipt before the delayed timer cleared it
  without withdrawing a malformed expired step. No answer was granted but
  the client could remain occupied. Separately test monotonic expiry and
  terminal envelope shape. Require JSON-RPC 2.0 with no method and exactly
  one object result or RPC error object with integer code and string message.
  Reject all expired owner replies. Request withdrawal only for expired
  malformed replies on this path through the existing once-only settlement.
  Verified, local and explicitly in plan. Payload checks stay separate.
- No suppressed findings, accepted residuals, conflicting prior fixes,
  additional fixes or autonomous choices.

### Verification

Node v24.13.0. Reconstructed offline stdin probes with synthetic piped
clients, disposable roots, virtual clocks and 10 s watchdogs. Before and
after, 162 piped cases and 61 in-memory cases met their respective
expectations, including the pre-fix failures below. The first probe draft
expected a tool error for non-string custom text. Corrected that expectation
to the existing `answered:false` and repeated the run.

- Both steps, both batch orders and both extra fields (`result:{}` and
  `error:null`) went from 8/8 answered despite cancellation to 0/8.
  Plain cancellation stopped 4/4 both times. Unrelated mixed pings went
  from 0/4 to 4/4. Pending and settled collisions did not dispatch. All six
  R1 combinations kept all 12 stale malformed replies silent. Same-ID
  requests returned once. Concurrent forms retained their own answers.
- At 299999 ms, 26 malformed cases stopped without withdrawal. At 300000
  and 300001 ms, 52 malformed cases went from zero withdrawals to one each
  for the exact step. No outer or duplicate withdrawal. Four real 25 ms
  deadlines blocked for at least 31 ms confirmed the change. Checked
  timer-first, late valid results, object results with invalid payloads,
  RPC errors, and cancellation races in both orders.
- After malformed expiry, clients honoring withdrawal went from 0/4 to
  4/4 independent deliveries across both steps and queued or busy-rejecting
  behavior. Ignored or throwing withdrawal stopped safely in all eight
  remaining cases. Timer and outer cancellation controls matched. A client
  that ignores withdrawal may still block the next request.
- Checked 25 s, 32 s, separate 299 + 299 s, untimed calls, Unicode and
  whitespace, direct text, custom alone, explanation, cancellation, decline,
  invalid actions and answers, wrong IDs, duplicates, send failures, RPC
  failures, microtask cancellation, shutdown, broken pipe, access, support,
  invocation marker, language and cleanup. 1,000 cancellations retained
  1,000 settled IDs, zero pending and zero active. A new instance had none.
- Both syntax checks and scoped `git diff --check` passed before and after.
  Both runs of the same focused command passed 3/3 with a nonfatal Node
  module-type warning.
  `node --test --test-name-pattern='language receipts|language cancellation|a failed form' test/codex-runtime.test.js`
  - language receipts bind displayed choices, session locale and exact custom answers
  - language cancellation and supersession cannot create form or chat authority
  - a failed form or an unsupported client allows one fresh chat choice and preserves the form markers
- No real forms or owner traffic, full runtime suite, default `npm test`,
  persistent tests, additional permissions, Git writes or sprint work under
  the approved scope. Release and prove-red checks inapplicable. Actual
  client delivery and the cause of 0566 remain unverified.

### Round 2 blobs

Reversing just the three source edits in memory reproduced the input blob.
Record hashes below identify the pre-edit records. Lead receives final hashes
separately.

| File | Input | Outcome |
|---|---|---|
| `codex/owner-question.mjs` | `f278abef9ffe2144a6362b9d7ffc2cded3ad413f` | `037d457e07eea46c522f9b1c462c62cb867ed0cc` |
| `codex/server.mjs` | `4813346c07243e9bae31e06e6438a87a0e4aeab6` | unchanged |
| `test/codex-runtime.test.js` | `2b3b634419a384b344cd9697526727a6d176dd71` | unchanged |
| `brief.md` | `bdb6a9215800156af1787a565329fdb1aeac62c1` | unchanged |
| `plan.md` | `6e41a22334d5fcbda4ca7228bfc9943b71a46cf9` | unchanged |
| `worklog.md` | `cec33aa692d449d5e10bd9b1c69e33a10b416a61` | appended |
| `review.md` | `d25cba183cb314b3ff109330dcc5483bfed2bd25` | `8bad54340aef1dfbe670c3dbe2c4c073b63039e6` (Coder response only) |
