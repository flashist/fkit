# Plan review — 0547

## Attempt 1 — 2026-12-11

### Presented 2026-12-11T09:24:13.424Z — wider draft

**===PLAN-REVIEW RECORD BEGIN===**

Switch line: `fkit session: coder · Plan review: on — the default for fkit coder sessions (owner ruling 2026-10-24, ADR-060), launched 2026-12-11T08:48:30.996Z`  
Times (UTC): 2026-12-11. Plan drafted 08:50:15. Ask → final return times below. Record presented after the final result at 09:22:10.  
Classification: Product change — adds developer-visible local diagnostics and failure output for consults.

| Round | Approver | Ask → return UTC | Verdict and reasons |
|---|---|---|---|
| 1 | Architect | 08:50:15 → 08:52:46 | CHANGES REQUESTED — correct deadline premise, define cross-process snapshot and response evidence, name packaging and changelog. |
| 1 | Producer | 08:50:15 → 08:51:52 | CHANGES REQUESTED — locate the real deadline boundary, distinguish answers from fallbacks, remove raw paths from launch failures. |
| 2 | Architect | 08:53:47 → 08:55:01 | CHANGES REQUESTED — prove nested coverage despite a failed sibling write, include run ID in fast errors. |
| 2 | Producer | 08:53:47 → 08:55:27 | APPROVE — policy-preserving scope, frozen snapshot and path-free diagnostics. |
| 3 | Architect | 08:56:09 → 08:57:17 | CHANGES REQUESTED — seal after final child settlement, capture pre-exit answers, test diagnostic and filesystem boundaries. |
| 3 | Producer | 08:56:09 → 08:58:13 | CHANGES REQUESTED — establish Codex final-output evidence and protect silent live parents. |
| 4 | Architect | 08:59:06 → 09:00:20 | APPROVE — cutoff, response, privacy and liveness rules covered. |
| 4 | Producer | 08:59:06 → 09:01:04 | CHANGES REQUESTED — verify same-host ownership and spell out sealed and unsealed incident cases. |
| 5 | Architect | 09:01:47 → 09:03:08 | APPROVE — bounded slots, liveness and incident fixture. |
| 5 | Producer | 09:01:47 → 09:03:52 | CHANGES REQUESTED — distinguish session parents from missing nested parent records. |
| 6 | Architect | 09:04:14 → 09:05:49 | CHANGES REQUESTED — carry launch origin explicitly through both runtimes. |
| 6 | Producer | 09:04:14 → 09:05:50 | APPROVE — differentiated retention for session and missing consult parents. |
| 7 | Architect | 09:06:14 → 09:07:21 | CHANGES REQUESTED — guard pruning against a surviving dispatcher admitting a child. |
| 7 | Producer | 09:06:14 → 09:07:45 | APPROVE — origin and descendant-first pruning. |
| 8 | Architect | 09:08:07 → 09:09:33 | APPROVE — proof of closed admission and bounded fail-open recording. |
| 8 | Producer | 09:08:07 → 09:09:33 | APPROVE — race fixture and retention bounds. |
| 9 | Architect | 09:12:48 → 09:14:29 | CHANGES REQUESTED — independent generation evidence, late dispatcher, tracked-but-ignored fixture, CLI stream and exit contracts. |
| 9 | Producer | 09:12:48 → 09:14:29 | CHANGES REQUESTED — preserve CLI-specific limits and consult origin when recording is skipped. |
| 10 | Architect | 09:15:23 → 09:16:33 | CHANGES REQUESTED — a retired parent must stay distinguishable after deletion and slot reuse. |
| 10 | Producer | 09:15:23 → 09:17:16 | CHANGES REQUESTED — same retirement blocker and deletion/reuse fixture. |
| 11 | Architect | 09:17:41 → 09:18:52 | APPROVE — exact claim protects retired and reused slots. |
| 11 | Producer | 09:17:41 → 09:18:55 | APPROVE — recorded and skipped branches remain distinct. |
| 12 | Architect | 09:20:16 → 09:21:26 | APPROVE — combined Claude buffer, overflow failure and regression probe. |
| 12 | Producer | 09:20:16 → 09:21:26 | APPROVE — X6 fixed, current timeout policy and output contracts preserved. |

Changes, round 1 → 2: preserved removal of the historical timer, froze cutoff observations, specified real answers, sanitized fast failures, named packaging and changelog.  
Changes, round 2 → 3: added nested sequence and seal, protected known calls when totals are unknown, added run UUID to fast failures.  
Changes, round 3 → 4: sealed after admission and settlement, defined runtime response evidence, named the diagnostic privacy boundary, protected silent live runs.  
Changes, round 4 → 5: added local boot/namespace proof, absolute storage cap, exact sealed/unsealed incident cases.  
Changes, round 5 → 6: distinguished session and consult parents.  
Changes, round 6 → 7: carried launch origin through both runtimes and ordered pruning descendants first.  
Changes, round 7 → 8: required proof that admission closed before pruning and added the surviving-dispatcher race.  
Changes, adversarial pass 1 → round 9: handled multiple dispatcher generations, pre-MCP exits, descendant last work, ignore checks and public CLI coverage.  
Changes, round 9 → 10: specified independent generation input, tracked-but-ignored and late-dispatcher fixtures, CLI stream and exit policies, and origin on skipped recording.  
Changes, round 10 → 11: fixed retirement with an immutable launch claim, including deletion and slot reuse.  
Changes, adversarial pass 2 → round 12: restored the combined Claude byte limit and added the mixed-stream regression.  
Disagreement: timeout scope settled from the timer removal and the brief’s exclusion of timeout-policy changes. No earlier owner ruling required.  
Actual models: coder `gpt-6.2-sol`, architect and producer `gpt-6.2-sol`, adversarial `gpt-6.2-astra`. Runtime `codex 0.175.0`.  
FKit diversity result, all three runs: `Primary model selected: gpt-6.2-sol; second pass reported: gpt-6.2-astra. Evaluate its evidence before a complete verdict.`

**Codex pass 1 · 09:09:41 → 09:11:12 UTC · verbatim**

- **X1 · high · correctness** — Plan §§3, 5 · `codex/fkit.mjs:275`, `codex/server.mjs:15`. A seal proves that one dispatcher stopped accepting calls. A replacement dispatcher starts with the same worker run ID and a fresh in-memory sequence. If the first dispatcher seals and the second accepts a call whose journal write fails, the first seal can still appear to prove zero outstanding calls. Coverage needs to account for every dispatcher instance serving that run.
- **X2 · high · error-path** — Plan §4 · `codex/server.mjs:46`, `codex/diagnostics.mjs:5`. A CLI can spawn successfully, reject its arguments, and exit before starting MCP. That settled run can never produce a dispatcher seal or qualify as a pre-spawn failure. After 256 such runs, every slot can remain protected indefinitely, and fixing the CLI still leaves subsequent consults without timelines. The retention fixture needs this post-spawn, pre-dispatcher failure case.
- **X3 · medium · correctness** — Plan §§3, 5 · `codex/consult.mjs:12`, `codex/server.mjs:176`. A reviewer can finish an adversarial consult and then stall while its own caller is still waiting. Tracking only direct child acceptance and settlement dates the caller’s “last observed work” to the reviewer’s start, even though the linked adversarial settlement is newer. Keep direct-call counts separate from the timestamp used for last observed work.
- **X4 · medium · security** — Plan §§4, 5 · `codex/fkit.mjs:344`, `test/codex-runtime.test.js:74`. Public `fkit consult` skips setup, while the dispatcher fixture runs setup first. In a Git project without an existing `.fkit/` ignore rule, nested calls can therefore create a trackable journal. Verify effective ignore coverage before the first write on this entry path.
- **X5 · medium · correctness** — Plan §2 · `codex/fkit.mjs:298`, `codex/fkit.mjs:365` · brief, *What to build*, “Give each run an opaque ID and link it to its parent.” Public `fkit consult` launches its own worker through `spawnSync`, outside the proposed recorder. If that top-level consult fails after completing a nested review, the child journal links to a session ID with no corresponding parent timeline or failure summary.

**Coverage [codex]** — Read and reasoned through the brief, both launchers, dispatcher, diagnostics, and fixtures. No behavioral probe or test ran.

**Coder checks**

- X1 — confirmed. The runtime starts the dispatcher. Added per-instance registrations and independent evidence for complete counts. Otherwise totals stay unknown.
- X2 — confirmed. A successful OS spawn can fail before MCP startup. A terminal worker can close an empty registration gate. Added the failure case.
- X3 — confirmed. Adversarial consults can nest under a reviewer. Use descendants for last work and direct calls for counts.
- X4 — confirmed. The public consult path skips setup. Require effective ignore coverage and an untracked store. Test both boundaries.
- X5 — confirmed. Public consults bypass the existing MCP runner. Share lifecycle recording while preserving each entry point’s output and exit behavior.

**Codex pass 2 · 09:19:06 → 09:19:52 UTC · verbatim**

- **X6 · Plan §2 · [codex/fkit.mjs:298](/Users/mark.dolbyrev/Workspace/fkit/codex/fkit.mjs:298) · medium · regression.** Public Claude’s current `spawnSync` limit counts stdout and stderr together. The planned per-stream limits would let a consult succeed with a 4.5 MB valid response and 4.5 MB of stderr, where the current CLI fails with `ENOBUFS`. Preserve the combined 8,000,000-byte limit and test that mixed-stream case.

**Coverage [codex]** · Rechecked X1–X5 and rounds 9–10 against the plan. The revised plan addresses the prior findings apart from the public buffer contract above. A local `node --input-type=module -e` probe with `spawnSync` succeeded with 4.5 MB on either stream alone and returned `ENOBUFS` with both. Plan review only.

**Coder check**

- X6 — confirmed independently. At `maxBuffer: 8000000`, either 4,500,000-byte stream alone exited `0`. Both together returned `ENOBUFS`. The revised plan preserves the combined cap and overflow behavior.

**Codex pass 3 · 09:21:39 → 09:22:10 UTC · verbatim**

X6 resolved. No new findings. The mixed-stream case distinguishes a shared 8,000,000-byte limit from per-stream limits. Keep the same valid Claude result on stdout in all three cases so the combined case fails specifically on overflow. [Buffer and exit handling](/Users/mark.dolbyrev/Workspace/fkit/codex/fkit.mjs:298) · [Claude result decoding](/Users/mark.dolbyrev/Workspace/fkit/codex/claude.mjs:19)

Coverage [codex] — Read and reasoned through plan steps 2 and 5 against the public Claude path. No behavioral probe executed in this pass.

Coder check: final pass resolves X6. Use the same valid large response for the stdout-heavy and mixed cases, with a valid small response in the stderr-heavy case to isolate the size threshold. The plan text stands.  
Approval gate: instructional; no writes before actual owner approval.  
Owner revision: none.  
Problems: none with the review calls. Implementation verification pending.

**===PLAN-REVIEW RECORD END===**

### Presented 2026-12-11T09:43:59.093Z — revised Codex-only draft

**===PLAN-REVIEW RECORD BEGIN===**

Switch line: `fkit session: coder · Plan review: on — the default for fkit coder sessions (owner ruling 2026-10-24, ADR-060), launched 2026-12-11T08:48:30.996Z`  
Times (UTC): 2026-12-11. Revised draft started 09:30:11. Consult times below. Revised record presented after the final 09:42:25 adversarial result and the 09:42:26 state check.  
Classification: Product change — developer-visible diagnostics for Codex consultations.  
Earlier review: rounds 1–12 and three adversarial passes are in the first step-3 record in this session. Those passes covered the wider draft. Earlier X1–X5 dispositions carry into the Codex work. Earlier X6 covered Claude buffer behavior that the owner removed from scope.  
Owner revision: live `fkit_ask_owner` form, 2026-12-11 09:28:50 UTC, `Write another answer` — fresh review requested and performed.

> Revise 0547 to cover Codex consultations only. Remove Claude implementation and test changes from the plan. Keep the existing Claude path outside the new runner. If the Codex work cannot proceed without changing that path, explain the dependency and stop for my decision. Re-review the revised plan and bring it back to the approval gate.

| Codex-only round | Approver | Ask → return UTC | Verdict and reasons |
|---|---|---|---|
| 1 | Architect | 09:30:11 → 09:31:25 | CHANGES REQUESTED — reclaim an unsealed dispatcher slot after proven death. Confirmed Claude isolation. |
| 1 | Producer | 09:30:11 → 09:32:43 | CHANGES REQUESTED — carry the recorded worker claim to a shell-launched public consult. Confirmed Claude isolation. |
| 2 | Architect | 09:33:11 → 09:34:44 | APPROVE — verified-death reclaim and shell claim handoff can stay within Codex. |
| 2 | Producer | 09:33:11 → 09:35:10 | APPROVE — exact claim validation, unknown when filtered, and verified reclaim. |
| 3 | Architect | 09:37:48 → 09:38:57 | APPROVE — independent shell coverage, bounded pipe drain and multi-instance reclaim fixture. |
| 3 | Producer | 09:37:48 → 09:39:06 | APPROVE — all three adversarial dispositions preserve Codex-only scope and timeout policy. |
| 4 | Architect | 09:40:25 → 09:40:52 | APPROVE — existing grace applies in both exit/termination orders. |
| 4 | Producer | 09:40:25 → 09:41:30 | APPROVE — both orders verified in the planned fixture. |

Changes, round 1 → 2: added boot/namespace liveness proof and reclaim after verified worker/dispatcher death, keeping coverage incomplete. Added explicit shell handoff of the opaque Codex claim and real-CLI regression coverage.  
Changes, adversarial pass 1 → round 3: required positive coverage over shell work, bounded forced pipe drain after termination, and added the two-registration reclaim case.  
Changes, adversarial pass 2 → round 4: bounded the drain in either event order and added both orders to the fixture.  
Disagreement: none unresolved. All approvers and the adversarial reviewer found a Codex-only implementation path.  
Actual models: coder/architect/producer `gpt-6.2-sol`, adversarial `gpt-6.2-astra`, runtime `codex 0.175.0`.  
FKit diversity result, all three revised passes: `Primary model selected: gpt-6.2-sol; second pass reported: gpt-6.2-astra. Evaluate its evidence before a complete verdict.`

**Codex-only adversarial pass 1 · 09:35:22 → 09:37:00 UTC · verbatim**

- **X1 · Blocker · medium · correctness** — Plan §§2–3, “complete counts require independent launch evidence for every generation”; [codex/fkit.mjs:336](/Users/mark.dolbyrev/Workspace/fkit/codex/fkit.mjs:336). A shell-launched public consult bypasses the MCP dispatcher. If its parent claim is filtered, every MCP generation can seal cleanly while that consult is still running. Require positive evidence that the cutoff covers shell launches too before reporting zero outstanding. Exercise this with a sealed dispatcher and a claimless shell consult overlapping expiry.
- **X2 · Blocker · medium · error-path** — Plan §§2–3, “process exit, stdout/stderr closure … and settlement”; [codex/server.mjs:48](/Users/mark.dolbyrev/Workspace/fkit/codex/server.mjs:48), [codex/server.mjs:61](/Users/mark.dolbyrev/Workspace/fkit/codex/server.mjs:61). A worker can exit while a descendant still holds its output pipe open. TERM and KILL target the exited worker, so waiting for stream closure can leave cancellation or shutdown pending indefinitely. Specify when cleanup stops waiting, records incomplete streams, and settles with the initiating reason.
- **X3 · Suggestion · low · missing-test** — Plan §§4–5, “protect live or unverifiable instances”; [codex/fkit.mjs:275](/Users/mark.dolbyrev/Workspace/fkit/codex/fkit.mjs:275). Exercise verified-death reclaim with two registrations on one claim. With the worker and first dispatcher proven dead, a surviving second dispatcher must still protect the slot. After both dispatchers are proven dead, reclaim may proceed with coverage still incomplete.

**Coverage [codex]** — Read and reasoned through both launch paths, shutdown, and the proposed reclaim rules. No behavioral test executed. Found no dependency requiring a Claude change.

**Coder checks**

- X1 — confirmed. Public `fkit consult` can bypass MCP. Added shell coverage evidence and the claimless overlap fixture.
- X2 — confirmed. A Node probe observed worker `exit` at 24 ms and `close` at 547 ms with an inherited pipe. Added forced closure on the existing termination grace.
- X3 — adopted. Extend the liveness fixture to verify that any live registration protects the slot.

**Codex-only adversarial pass 2 · 09:39:20 → 09:40:00 UTC · verbatim**

- **X2 · Plan §2, “If termination was already initiated” · `codex/server.mjs:61`, `codex/server.mjs:127` · medium · error-path.** The drain bound covers termination followed by worker exit. If the worker exits first, a descendant can keep stdout open and the job remains cancellable until `close`. Cancellation then signals an already-exited worker, and the consult can hang indefinitely. Apply the grace deadline whenever termination is requested and pipes remain open, in either event order. Exercise both orders in §5.

**Coverage [codex]** — Rechecked X1 shell coverage and X3 multi-instance reclaim with no further findings. A local `node --input-type=module -e` probe observed worker exit at 22 ms, failed SIGTERM delivery at 44 ms with stdout still open, and `close` at 641 ms. Plan review only.

**Coder check**

- X2 — confirmed. A separate local probe returned `false` for SIGTERM delivery after worker exit while `close` was pending. Added both event orders to the plan and fixture.

**Codex-only adversarial pass 3 · 09:41:39 → 09:42:25 UTC · verbatim**

**X2 resolved in the plan.** Sections 2 and 5 apply the existing grace deadline in both event orders and require fixtures for both. No material regression found in the correction.

**Coverage [codex]** — A local `node --input-type=module -e` probe held both pipes open past worker exit. Closing them at the test deadline preserved `SIGTERM` when cancellation came first and exit code `0` when exit came first. The probe exited `0`. Implementation remains unverified.

Coder check: X2 resolved on the exact final text. The probe verifies the underlying pipe/exit behavior. The feature fixture and suite remain pending.  
Approval gate: instructional; no writes before actual owner approval.  
Problems: none with the required review calls. No dependency on changing Claude was found.

**===PLAN-REVIEW RECORD END===**

Presented: 2026-12-11T09:43:59.093Z
Owner decision: Approve the revised Codex-only plan (Recommended), live fkit_ask_owner form, 2026-12-11T10:09:19.769Z
