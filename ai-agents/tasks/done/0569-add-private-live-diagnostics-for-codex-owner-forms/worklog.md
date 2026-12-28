# 0569 — Private live diagnostics for Codex owner forms

## Standalone implementation · 2026-12-27

- Driver `fkit-lead` · ADR-055 · explicit approval under the ordinary delegation gate (0562).
- Owner request in live Codex chat on 2026-12-27 — “Implement 0569.”
- Brief blob `595bad7f11ee2f3f0ef4e513670c0428357140bc`. Exact plan in `plan.md`, 7021 UTF-8 bytes, Git blob `9863b06321b49b36a5e031968408b8de3a4ac1ae`.
- Plan review off — ordinary ad-hoc consultation without a driver switch. Architect supplied feasibility guidance only.
- Question via `fkit_ask_owner` — “Approve the exact nine-step plan presented above for 0569 (9863b063), including offline verification and independent review, with live activation disabled?”
- Owner answer via `fkit_ask_owner` at 2026-12-27 09:14:20 UTC — “Approve offline implementation of 0569”
- Offline implementation, checks and independent review only. Live activation stays disabled. No new permissions, task movement, sprint resumption, commit or push.

## Build · 2026-12-27 · ADR-055

- Ordinary Build from fkit-lead under the exact nine-step plan and approval above. The relay is trusted. The worker cannot independently prove the owner channel. Verified unique 0569, brief and plan blobs, Backlog row, owner and no dependencies. Preserved the original worklog bytes, 0562 gate, 0565–0568, sprint records and statuses. No live session, real form, loop, permissions change, commit, push or rollout.
- **🟡 Partial review — Codex unavailable**. Independent 0569 review pending with Lead. No usable diverse pass supplied to Build. Withhold agent closure. Live use stays blocked independently of the review.

### Decision log

- Reserved one explicit Lead launch option and exact English non-decision fixture in `codex/README.md`. The only shipped handoff provider returns unavailable. A flag, marker, user ID, terminal or isolated path cannot prove privacy. Positive tests substituted a boundary and display in disposable copies only. No diagnostic setting, environment switch, worker carry or tool schema.
- Chose a 3 s setup budget, 250 ms heartbeat, 1.5 s silence threshold and independent 90 s observer and viewer ceilings. Max 64 rows, 128 bytes per line and 4096 bytes total. These are offline bounds, never form deadlines or a live authorization. No event persistence. Failure closes observation alone.
- Child inheritance on this Mac cleared nonblocking mode for both FIFO ends. An empty read and full write stalled in disposable children. Adopted each inherited end with a paused Node Socket for libuv nonblocking mode, retaining direct bounded descriptor I/O. Repeated both after handoff and observed EAGAIN. No TCP connection or listener.
- Reused pending, active and settled-form routing. Unrelated or ambiguous traffic disarms before observation. Preserved the 0567 baseline and its stale suppression, mixed cancellation and malformed-expiry withdrawal. No delivery fixes, authority changes or decision inference.

### Exact change surface

Working Git blobs before and after this Build, including earlier uncommitted changes in the starting bytes.

| Path | Before | After |
| --- | --- | --- |
| `codex/fkit.mjs` | `6c30d3c389f9f4a709b164cd79e869edff42a487` | `eb6f18d91c2d2718ed56f78d9efd6234b33b13d2` |
| `codex/server.mjs` | `4813346c07243e9bae31e06e6438a87a0e4aeab6` | `476842d6abbbad63644ac50e6bd40746563be07a` |
| `codex/owner-question.mjs` | `037d457e07eea46c522f9b1c462c62cb867ed0cc` | `e7cfc7716ae641425c0f1e0b398fd033df2e3311` |
| `codex/owner-form-observer.mjs` | new | `8b32f99ae1bb2616599afa8bde0452c64153fa95` |
| `codex/owner-form-viewer.mjs` | new | `6c104118289235b7952075e2126cee90ab366228` |
| `codex/README.md` | `545e56f5f015d6e46b996cbee68b8268308618a9` | `1429e438655f7528fcb3d39179ab034bdc38addb` |
| `0569/worklog.md` (this file) | `369dc04a03fb70f5432186c448277624a1f0f45f` | append only, resulting blob returned separately |

### Offline evidence

- Node 24.13.0, macOS, disposable fixtures. 180 form runs (30 scenarios × two steps × baseline/off/on) matched values, send/withdraw counts and cleanup. Exercised all 27 categories, virtual 25/32 s successes, verbatim text, explanations, refusals, invalid input, errors, cancellation races, shutdown, stale replies, failed withdrawal, and expiry around timer execution. Standalone remained untimed past 660 s on the virtual clock. Timed fixtures used 300000 ms independently per step. Launch arguments retained the 660 s MCP timeout.
- 0566 second synchronous send throw after custom selection reproduced in direct and piped fixtures. Delivery failed, no answer or approval, no continuation authorized. Direct assertions verified empty pending/active maps, no timers and harmless late replies. This checks the result contract. No actual driver decision or downstream work ran.
- 140 synthetic piped server runs (101 plus 39) compared MCP output with generated IDs normalized. Covered missing support, marker without reader, wrong role, parent, mode, chain, language and runtime, mismatches, overlap, unrelated traffic, same-ID requests, mixed cancellation, language forms, stale and malformed replies, both send failures, backpressure, shutdown and no rearming. No unexpected stdout or stderr in the passing fixtures. Gate probes checked duplicate/unsupported options, initialization, physical root and metadata. Normal launch arguments matched after normalizing disposable kit paths.
- Simulated direct child handoff, heartbeat across a wait, descriptor inheritance, replacement, blocked and partial transfer, lost reader, limits, invalid categories, order, clocks, 12 incomplete/invalid streams, clean EOF, stalled reader/host, cutoff and process loss. Observation cutoff left the pending form active. No remaining test transport paths after cleanup.
- Syntax checks passed for the five changed modules. Scoped Git whitespace checks passed, including comparisons to the working preimages and new-file equivalents. Reproduced the recursive copy in `install.sh` and compared module bytes. The installer's separate required-file list omits the new modules. No installation or installer edit.
- **`npm test` failed on all three runs** (120.304 s, 125.193 s, 116.740 s). Each had 1058 tests, 978 passes, 78 failures, 2 skips. 77 failures reported `listen EPERM: operation not permitted` (58 in `test/board-reader-host.test.js`, 18 in `test/board/server.test.js`, one Lead board lookup in `test/codex-runtime.test.js`). The focused Lead lookup failed at listener setup before the ordering check. No sandbox expansion. `test/update-banner.test.js:523` failed `0284/no-stray` with `still running 2 s after a timed-out launch` in the full suite and in isolation. Cause unverified. Skips were the optional board benchmark and reclaim coverage without boot-session identity. No default-suite baseline run or idle-Mac budget conclusion.
- Skipped `test:release` and `test:prove-red` because none of their mapped paths changed in 0569. No permanent tests or mutants under ADR-057.

### Unverified and blocking live use

- Demonstrated a same-user reader opened before unlink taking a record. Mode, identity, link and replacement checks do not establish sole access. Killing setup immediately after FIFO creation left the empty FIFO and directory. The fixture verified and removed both. A blocked setup syscall or hard kill can defeat cleanup. Forced termination cannot guarantee screen clearing.
- The launcher passes MCP arguments to stock Codex. Direct simulation bypasses that process boundary. No verified exclusive descriptor handoff, one-shot access across restarts, isolated client storage, private non-recording terminal, history erasure or reliable crash cleanup. No real terminal, stock-client session, alternate client or additional permissions used. Other platforms and client versions unverified.
- No incident cause established. Local write results cannot prove receipt or display. Absent ingress cannot establish client behavior. Simulations, 31-second yields and 300.012 seconds are insufficient. Separate proof, review and owner authorization still required before any exercise.

## Process-review · Round 1 · 2026-12-28

- **🟡 Partial review — Codex unavailable**. Model diversity unverified. Keep `in-review` for independent re-review, withhold agent closure and keep live use blocked.
- Ordinary standalone delegation from `fkit-lead` under ADR-055 D5. Original owner approval via `fkit_ask_owner` (Codex AskUserQuestion), 2026-12-27 09:14:20 UTC — “Approve offline implementation of 0569”. Owner instruction in live Codex Lead chat, 2026-12-28 — “Fix R1 and R2.” No time supplied for that instruction. Both relayed by Lead, trusted without independent access to the owner channel.
- Verified unique 0569, Backlog brief and board row, coder ownership, no dependencies, original plan and approval, all six Build blobs and the prior records. Brief `595bad7f11ee2f3f0ef4e513670c0428357140bc` and plan `9863b06321b49b36a5e031968408b8de3a4ac1ae` unchanged. No earlier dispositions, accepted residuals, settled ADR conflict or oscillation. Both new defects belong in this review. No status, board or delivery changes.

### Decision log

- **R1 · CORRECT · medium.** False COMPLETE undermined the viewer's evidence. The original accepted six impossible traces across menu and text and rejected four legitimate cancellation races. `codex/owner-question.mjs:101–145` (`settle`, `respond`) and `:193–198` (`cancel`) determine the correct outcomes. Updated `codex/owner-form-viewer.mjs:161–187` (`transitions`) and `:222–238` (`ingress`) to require one removal and the cause-specific settlement, with withdrawal and its outcome mandatory for timer and expired malformed replies, optional for pending cancellation and forbidden otherwise. Only a valid unexpired result resolves. Repeated cancellation after settlement needs no further removal. Stale pairs require a settled request. Mechanical viewer-only validation under plan steps 2, 5–8. No form or record format change.
- **R2 · CORRECT · low.** Readiness at 2900 ms plus 1200 ms of startup armed the original writer at 4100 ms. This exceeded the offline setup limit without affecting the form deadline. `codex/owner-form-viewer.mjs:91–95` (`startServer`) hands the original absolute monotonic deadline to the private startup callback. `:107–145` (`receiveWriter(fd, deadline, start)`) checks the budget through writer activation. Missing, invalid or expired deadlines fail closed. Successful activation retains heartbeat freshness and independent lifetime limits. Local enforcement of the existing three seconds under steps 2, 6 and 8. No shipped caller, live handoff or new permission.
- No additional discretionary fixes. Viewer blob `6c104118289235b7952075e2126cee90ab366228` → `d2ef6991ca74e69d457ab4a383bfeb8763dacf8b`. Private preimage retained outside the project for Lead. Only `review.md` § Coder response changed there, ledger `68c5d9689f6bb647aa46efedbafce003356b4aa9` → `94c1a4318fe721b8d380ea6e521bcd6384925dac`. This append follows worklog blob `42266a7b96658bdfa8222bd7531d47930a1748b0`.

### Offline verification

- Node 24.13.0 on macOS. Disposable simulated display accepted 52 real `OwnerQuestions` traces across both steps and all 27 outcomes. Equal results and send/withdraw counts in 52 controls without observation. Empty pending and active maps and no remaining form timers. Included custom second-send failure, invalid action then cancellation, repeated cancellation after rejection, stale replies, direct close, backpressure and failed withdrawals. Two additional positive controls. Rejected 2174 negative cases including truncated and unclean EOF, missing/duplicate removal, incorrect settlement, invalid withdrawal, stale and step combinations, extra fields, limits and cutoff.
- 45 setup and heartbeat simulations passed, including startup, IPC and activation at 2999/3000/4100 ms, missing readiness and deadlines, invalid deadlines, 1499/1500 ms heartbeat age, loss, disconnect and continued liveness. Viewer and observer cutoff checked independently at 89999/90000 ms. Corrected a missing-readiness fixture that advanced from 2900 ms instead of zero.
- Three direct FIFO runs used disposable Node children, shared monotonic clock and a simulated display. Timely activation remained live beyond setup, viewer loss left the form pending and answerable, and delayed receipt after 3100 ms never armed. All six children exited successfully with no stdout/stderr, no remaining test FIFO paths and closed writer descriptors. Initial loss probe timed out waiting for the aggregate child close event despite a successful exit. Checked child exit and both stream closures separately on rerun.
- **`npm test` failed** in 114184.466583 ms. 1058 tests, 978 passed, 78 failed, 2 skipped. 77 `listen EPERM` failures (58 board-reader-host, 18 board/server, 1 codex-runtime). `test/update-banner.test.js:514` (`0284/no-stray`) reported “still running 2 s after a timed-out launch”. Cause unverified. Same counts as Build. No baseline attribution or permissions expansion. Skipped optional board benchmark and reclaim without boot-session identity. Sandbox denied process listing. No system-wide process audit.
- Five module syntax checks and scoped whitespace checks passed, including new-file equivalents and working preimages. Skipped release and prove-red per unchanged path mapping. No permanent tests or mutants under ADR-057. No live client, form, loop, rollout, commit or push. Original privacy, exclusive handoff, restart, display, storage and crash cleanup gaps remain. No incident cause established.

## Round 2 verification and closure preparation · 2026-12-28

**🟡 Partial review — Codex unavailable.** Both rounds had behavioral evidence but unverified model diversity. Withhold agent closure. Only the owner can decide whether to close 0569. **Live use remains blocked.**

- Ordinary `fkit-lead` Process-review under ADR-055 D5, within the original offline approval above. Owner request via live Codex chat on 2026-12-28, relayed by Lead without a time — “Prepare 0569 for closure and create the live activation follow-up task.” The worker trusts the relay and has no independent access to the owner channel. No task closure or live permission granted.
- Rechecked the unique Backlog brief, board row, coder ownership, no dependencies, exact 7021-byte plan and all six current Git blobs. Five match § Exact change surface. The viewer matches the Round 1 correction `d2ef6991ca74e69d457ab4a383bfeb8763dacf8b`. Incoming ledger `80023f1dbd8aa45ad3b6ee2ee8781c2e8bc25651`, prior worklog `356f3e4eb6a599ea6a592da5c1b2182cc43afddd`.

### Decision log

- Autonomous fixes and obvious-winner calls — none. R1 and R2 remain CORRECT, defects, ✅ done. No novel findings, suppressions, regressions, oscillation or new accepted residuals. No code change.
- ADR-034 and `fkit-process-stateful-review` Step 6 close only the offline review ledger. The reviewer found no further in-scope defect and recommended keeping it open before the successful run below. Round 2 accepted 168 real form traces in simulation, found zero false COMPLETE in 4,638 invalid cases and matched all 2,401 setup timings. Rechecked cause-specific settlement and the original setup deadline through activation in `codex/owner-form-viewer.mjs:161–187,222–238` (`transitions`, `waiting`) and `:61,88–145` (`deadline`, `receiveWriter`). No open offline finding. The brief explicitly requires blocking live use when proof fails. No privacy or cleanup gap was waived.

### Verification relayed by Lead

- Owner permission via `fkit_ask_owner` in live Codex Lead, 2026-12-28 08:20:04 UTC. Question — “For 0569 verification only, allow the Coder to run npm test once outside the sandbox for local listeners and process listing? No live forms, source edits or closure.” Selected answer — “Allow one offline test run”. **Fully spent** by the separate verifying Coder. This worker did not run the suite. The result predates these documentation edits.
- Lead relayed one outside-sandbox `npm test` run, exit 0. 43 suites, 1,058 tests, 1,057 passed, 0 failed, 1 skipped (optional board benchmark), 0 cancelled, 0 TODO. Process-reclaim coverage passed. All 78 previous failures cleared, including 77 listener failures. Lead board lookup passed in 6,132.094875 ms and `0284/no-stray` in 14,053.812208 ms.
- **120 s idle-Mac budget unverified.** Node reported 131,603.920542 ms under load on Apple M4 Pro, 14 cores, Darwin 27.2.0 arm64, Node 24.13.0. Load averages before 38.44 / 22.60 / 15.75 and after 31.02 / 33.51 / 21.89. No idle or CI timing conclusion.
- The verifier reported matching six reviewed blobs before and after, unchanged HEAD, index, status, all 50 changed or untracked paths and both Backlog rows. Release and prove-red skipped per CONTRIBUTING.md because their mapped paths were unchanged.
- Lead also relayed a separate read-only diagnosis of the Claude update-banner fixture (`test/update-banner.test.js:514–523`, “0284/no-stray”). With `ps` denied, the Git stub's sleep survived. Simulated child listing removed the survivor. This supports a sandbox explanation for that fixture, separate from the viewer. No baseline rerun or independent causal isolation.

### Remaining gates

- A same-user reader opened the FIFO before unlink and took a record. Abrupt setup death left the empty FIFO and directory until fixture cleanup. Direct simulation bypassed stock Codex startup. The simulated display cleared in the same turn as COMPLETE. Exclusive transfer, single use across restarts, isolated storage, private readable display without retained history and reliable cleanup after stalls or crashes remain unproved. The shipped `diagnosticBoundary` returns `undefined` (`codex/owner-form-observer.mjs:45–47`).
- Local writes cannot prove receipt or display. Missing ingress cannot establish client behavior. No incident cause follows from simulations, 31-second yields or 300.012 seconds.
- 0570 is a separate Backlog investigation of offline feasibility only. Neither task depends on or blocks the other. Filing or closing either grants no activation. Any later exercise requires the missing proofs, independent review and separate explicit owner authorization for the exact synthetic exercise, limit, viewer and isolated environment. No live client, form, rollout, status change to either task or board, staging, commit or push in this pass.

## Standalone closure intent · 2026-12-28T11:50:03Z

🟡 Partial review
⚠️ [NOT model-diverse — INCOMPLETE] Both historical rounds lack verified primary model identities. Each independent leaf reported `gpt-6.3-astra` (Codex CLI 0.180.0, exit 0, untruncated). Runtime default is a selector. The current evidence audit used `gpt-6.3-astra` and cannot establish the earlier primaries.

Owner instruction via live Codex Lead chat on 2026-12-28, limited to this offline close. Recorded at 2026-12-28T11:50:03Z.

> Close task 0569 as the offline diagnostics prototype.
>
> Verify that ADR-065 and ADR-064/v2 are active. Revalidate the current implementation, review records and closure eligibility.
>
> If both reviews are usable, shared or unverified model diversity must produce a prominent warning without blocking closure. Spawn the Producer yourself to perform the normal closure.
>
> Keep live diagnostics disabled. Live activation remains a separate task, 0570.
>
> Preserve all existing work, review records and uncommitted changes. Do not inherit previous execution permissions. Do not commit or push.
>
> Work autonomously. Ask me only if a genuine decision or additional permission is required. If so, explain exactly what I need to do and why.
>
> Stop after confirming 0569 is properly closed.

The 2026-12-28 owner ruling (ADR-065 D1–6, ADR-064/v2) supersedes only the diversity-based withholding in brief.md:111–113, plan.md:17, review.md:6–10,32,52 and worklog.md:16,57,77. The historical unavailable label does not describe the two usable passes. All independent gates and earlier records stand. No previous authority carries forward.

- Reviewer confirmed both independent passes cover the current offline changes. In round 1 the primary and fresh read-only leaf each used Node simulations. R1 (medium, wrong completion) and R2 (low, setup deadline) were correct, fixed and verified. Round 2 primary `node --input-type=module` accepted 168 traces, zero false completions across 4,638 invalid cases and 2,401 timings passed. Fresh read-only leaf `node --input-type=module -e` accepted 40 traces, rejected 932 mutations and 14 impossible cases, passed 162 timings and seven deadline checks. Ledger closed-out with zero open findings.
- Four reviewed files match exactly. Removing only 0571 policy edits in memory reproduced the reviewed server and README blobs. The recorded final 0571 test digest matched all 27 files. Earlier sandbox failures (77 listener failures and one timeout check) cleared. Both successful recorded suites passed 1,057 of 1,058, one optional benchmark skipped, no failures. No new suite or elevated run. Idle-Mac and CI timing remain unverified.
- Live use stays disabled. Exclusive transfer, restart isolation, private storage and display, and crash cleanup remain unproved. Only 0570 covers further feasibility. No activation or live test authorized.

- Current checks on Node 24.13.0 passed. Reviewer independently checked eight sequences, six timing cases and the disabled boundary. Coder verified syntax, whitespace, the 0567 baseline and in-memory behavior with `node --input-type=module` (33 pairs, 27 outcomes, 66 malformed or incomplete streams, five impossible traces, nine setup cases, six limit or failure checks, five launch refusals, five exercise mismatches and 20 dispatcher checks). Corrected a missing heartbeat constant in the disposable fixture and reran successfully. No live exercise.
- Lead authorizes only the ordinary Producer mover for 0569 with `✅ Done (agent-closed — not owner-verified)` and associated link repairs. Intent 61532c69-0018-4e8f-ad87-1bd9f5958e53/0569/1. Original worklog `91b150a97ff053c6c967be9af01976dc1c731781`, brief `595bad7f11ee2f3f0ef4e513670c0428357140bc`, plan `9863b06321b49b36a5e031968408b8de3a4ac1ae`, review `27bfcc7292f25f5cab96dea6496a0056758c3c4a`. Pre-close hashes recorded separately before handoff.
