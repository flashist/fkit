# Review — 0547

Task: ai-agents/tasks/done/0547-explain-codex-consult-timeouts-with-a-local-run-timeline/brief.md
File(s) under review: codex/consult-runner.mjs, codex/consult-timeline.mjs, Codex branches in codex/server.mjs and codex/fkit.mjs, codex/diagnostics.mjs, lifecycle fixtures in test/codex-runtime.test.js, consult timeline section of codex/README.md, install.sh module additions, CHANGELOG.md consult timeline entry
Status: closed-out
Coverage: both reviewers measured — round 5. The dispatcher identified the primary as `gpt-6.2-sol` and reported the independent worker as `gpt-6.2-astra` (codex-cli 0.175.0, exit 0). The primary ran 13 focused checks and a before/after in-memory probe. Astra ran `node -` with six gate and nine cutoff cases (exit 0).

## Reviewer findings

| #  | Round | Sev  | Location | Claim |
|----|-------|------|----------|-------|
| R1 | 1 | high | codex/consult-timeline.mjs:85 | Defect. The `check-ignore` probe checks the directory alone. A negated slot can be trackable even when the directory probe reports ignored and `ls-files` is empty. Recording can expose run metadata to Git. |
| R2 | 1 | high | codex/consult-timeline.mjs:177 | Defect. `rmSync(retired, { recursive: true })` deletes unrelated files inside an otherwise valid claim when its journal is pruned. The symlink fixture checks a sibling directory. |
| R3 | 1 | high | codex/consult-timeline.mjs:174 | Defect. The `ENOENT` catch treats an already removed dead lease as proof that the entire gate was closed. Two pruners can race on one dead lease and retire the claim while another dispatcher still holds a live lease. |
| R4 | 1 | medium | codex/consult-timeline.mjs:144 | Defect. `inactive` can include a parent with a dead recorder and a surviving worker or dispatcher. Pruning then deletes completed child evidence before checking the gate that protects the parent. |
| R5 | 1 | medium | codex/fkit.mjs:302, codex/fkit.mjs:312, codex/consult-timeline.mjs:153 | Defect. Ordinary Codex launches omit the shell's session origin. The public fallback marks a session ID as an `unrecorded` consult. Cleanup permanently protects its settled children, which can exhaust all 256 slots. |
| R6 | 1 | medium | codex/consult-runner.mjs:140 | Defect. A closed downstream pipe makes `.pipe(pipe.destination)` emit an unhandled EPIPE. The CLI exits before settling the consult or sealing its registration. Both passes reproduced it. |
| R7 | 1 | medium | codex/consult-timeline.mjs:304 | Defect. Iterating only `[accepted, settled]` ignores a descendant's observed answer before cutoff. When the descendant stalls before settling, the report gives the age of older work. |
| R8 | 1 | medium | codex/consult-timeline.mjs:366 | Defect. The no-claim cutoff fallback hard-codes `last: null` even when the runner observed the parent spawn or answer in memory. The diagnostic misreports available evidence when the store is unavailable. |
| R9 | 1 | medium | codex/fkit.mjs:373, codex/fkit.mjs:407 | Defect. `readFileSync` loads the public prompt before the Codex consult enters its fixed preparation-failure path. An unreadable prompt exposes the local path in the generic error and has no run ID. Both passes reproduced it. |
| R10 | 1 | medium | test/codex-runtime.test.js:265 | Defect. The cutoff fixture builds its independent launch list from `instancesPath`, the registry under test. A missing generation disappears from both sides of the check. The fixture also omits the approved generation-at-cutoff case. |
| R11 | 1 | medium | test/codex-runtime.test.js:540 | Defect. The reclaim fixture imports `startConsultTimeline`, manufactures worker lifecycle events and overwrites dispatcher PIDs. It can pass if the real dispatcher stops recording reclamation evidence and misses abandoned-recorder reclaim because it writes `settled.json` before pruning. The file-deletion path needs an external behavior test under ADR-057. |
| R12 | 1 | low | codex/consult-timeline.mjs:157, codex/consult-timeline.mjs:323 | Defect. Cleanup keeps `KEEP` settled runs before allocating the next slot. A sequential run can leave 201 eligible settled journals after completion despite the documented cap of 200. |
| R13 | 1 | low | codex/consult-runner.mjs:57, codex/consult-runner.mjs:132 | Defect. The output is sliced after cancellation, but `tooLarge` depends on the initiating reason. A worker emitting 8.1M characters during cancellation returned 8M with `Truncated: false`. |
| R14 | 1 | low | codex/consult-timeline.mjs:14, codex/consult-timeline.mjs:381 | Defect. The `SIGNALS` allowlist silently drops valid OS termination signals. A real child exited on SIGVTALRM and both the exit row and diagnostic omitted it. |
| R15 | 1 | medium | codex/consult-timeline.mjs:288 | Defect. When a cutoff is observed without the fixture evidence pipe, an unavailable boot fingerprint makes `sameClock` false and drops every observed child. The macOS sandbox denies that fingerprint. Preserve known child observations with unknown cutoff timing and totals in that case. |
| R16 | 2 | medium | codex/consult-timeline.mjs:268, codex/consult-timeline.mjs:439 | Defect. `ignoredPaths` checks admission. Subsequent `appendFileSync` writes can continue when a Git ignore or tracking change makes the journal visible during a run. The admission defect in R1 is fixed. |
| R17 | 2 | medium | codex/consult-timeline.mjs:213, codex/consult-timeline.mjs:241, codex/consult-timeline.mjs:303 | Defect. `inactive` is computed before pruning. A late instance can acquire its lease after the scan and retain the parent at `closeGate`, after the same sweep has deleted evidence for a completed child. R4's already-present lease case is fixed. |
| R18 | 2 | medium | codex/consult-timeline.mjs:393, test/codex-runtime.test.js:324 | Defect. `[accepted, settled, ...answers]` omits a descendant `spawned` event and can prefer an earlier answer over a later settlement with the same millisecond tick. R7's observed answer is now included. |
| R19 | 2 | medium | codex/consult-timeline.mjs:386, codex/consult-timeline.mjs:390 | Defect. A `nested-start` sharing the cutoff tick disappears. A `nested-finish` sharing it is rendered as observed outstanding. The individual observations have unknown cutoff timing even when totals are marked unknown. R15's incomparable-clock case is fixed. |
| R20 | 2 | low | test/codex-runtime.test.js:265, test/codex-runtime.test.js:273, test/codex-runtime.test.js:332 | Defect. The boundary test spawns after the cutoff signal and sets `boundary` from the scenario name. Its `snapshot.complete` assertion could still pass with the generation and its PID removed. R10's independent PID list is fixed. |
| R21 | 2 | low | test/codex-runtime.test.js:364, test/codex-runtime.test.js:631 | Defect. The launch-failure fixture requires no `spawned` event and the retention fixture seeds `settled.json` directly. The approved repeated post-spawn rejection before MCP starts has no fixture verifying actual reclamation, a project-file deletion path on the ADR-057 §D2.3 key list. R11's real abandoned-recorder fixture is fixed. |
| R22 | 3 | medium | codex/consult-timeline.mjs:86, codex/consult-timeline.mjs:469 | Defect, raised by both. The per-write `pathIgnored` check protects the active journal path. Forcing a different file in the store into Git after admission still allows the consult to append events and write settlement metadata, with no incomplete-coverage diagnostic. The approved write condition requires an untracked store. |
| R23 | 3 | medium | codex/consult-timeline.mjs:498, codex/consult-timeline.mjs:156 | Defect. If ignore coverage lapses when `spawned` is observed, the worker identity is skipped. The sticky `!degraded` guard then skips terminal evidence even if coverage recovers before the observed exit, leaving a slot that cannot pass the seven-day reclaim check. |
| R24 | 3 | low | codex/consult-runner.mjs:19, codex/consult-timeline.mjs:381 | Defect. `launches.map` includes generations whose earliest launch is after the cutoff. In the controlled evidence path, an unregistered future generation makes complete counts at the earlier cutoff unknown. Production still uses the approved unknown totals. |
| R25 | 3 | low | test/codex-runtime.test.js:752, codex/consult-timeline.mjs:274 | Defect. The post-spawn rejection fixture checks for removed journals and one remaining owner. Both assertions pass when the three empty numbered directories still occupy slots, which the allocator skips on `EEXIST`. Actual slot reclamation is the project-file deletion behavior required by ADR-057 §D2.3. |
| R26 | 4 | medium | codex/consult-timeline.mjs:235, codex/consult-timeline.mjs:469, codex/consult-timeline.mjs:545 | Defect. The `parents.has(entry.id)` branch adds three synchronous Git subprocesses per retained parent per sweep even when the gate is already absent. The admission and settlement sweeps block the MCP dispatcher from handling polls and cancellation. A probe with 99 settled pairs measured 3,439 ms at admission and 3,414 ms at settlement, versus 115 ms and 68 ms on the Round 3 baseline. |
| R27 | 4 | low | codex/consult-timeline.mjs:435, test/codex-runtime.test.js:287 | Defect, raised by both. The `!settled` completeness check runs even when a linked call's observed start is strictly after the cutoff and its unregistered dispatcher gives it no instance ID. It changes known zero totals to unknown if the call is still open. The fixture's `await arrivalClosed` covers the case where the later call finishes before snapshotting. Production still uses the approved unknown totals. |

### Round 3 verification

**Decision: ⚠️ Changes requested — 4 defects (none blocking)**

- R16 stops writes when the active journal itself becomes visible. R22 covers a tracked sibling and R23 covers recording recovery after a temporary ignore change.
- R17 closes admission before linked evidence becomes eligible and rechecks for children before deleting a parent. The real reclaim fixture passed with OS identity access.
- R18 includes descendant launches and orders current same-millisecond observations by nanoseconds. The older-format claim needs pre-release rows without `orderNs`. Current writers record it for these observation events.
- R19 preserves exact start and finish ties as known calls with unknown cutoff state. The cutoff and equal-time fixtures passed.
- R20 now uses spawned PIDs and checks that the second dispatcher registered. The fixture supplies the deadline as the lower bound for a subprocess spawned after the signal. It tests an interval that touches the cutoff. An independently measured launch interval spanning the cutoff remains unverified.
- R21 runs three real public workers that spawn and reject their arguments before registering MCP. The fixture removes their journals. R25 covers the missing check for released capacity.
- Primary measurement: all six targeted lifecycle fixtures passed with zero skips, including real abandoned-recorder reclaim. A disposable runner probe staged a synthetic sibling and still observed five new journal events and settlement, exit 0, and no diagnostic. A second probe restored the ignore rule after spawn, observed exit 0 with incomplete coverage and no worker or terminal marker, then found the eight-day-old claim retained after its recorder exited. A controlled cutoff probe changed known zero counts to unknown solely by adding a generation launched during post-cutoff cleanup. The rejection fixture's two final assertions passed against three empty occupied slots and one healthy slot.
- Scope: compared the saved round-2 snapshot with the scoped current files. The product delta is in the runner and timeline modules. The test delta is in the lifecycle fixtures. The isolated install is coder-reported.
- Suppressed as settled: none. The owner-approved production census limit and timeout policy still apply.
- Convergence: address R22–R25 within the approved Codex scope. The findings concern remaining behavior and verification gaps.

### Round 4 verification

**Decision: ⚠️ Changes requested — 2 defects (none blocking)**

- R22, R23 and R25: targeted fixtures verified the tracked-sibling pause and preservation of aged records, terminal metadata recovery with incomplete coverage, and actual numbered-slot reuse and release. R26 concerns repeated checks after a gate is already closed. Keep both store-wide and concrete path checks before filesystem mutations.
- R24: targeted fixtures verified the registered and settled-unregistered post-cutoff cases, the cutoff tie, and the unknown census for unexplained registrations. R27 extends the verification to a still-open unregistered post-cutoff call. The primary probe on real temporary journals returned complete zero totals in the control and settled-late cases. Adding only a strictly late start without settlement made those totals unknown.
- Primary validation: 13 targeted fixtures passed across the focused lifecycle, integration, and liveness runs. The sandbox skipped the liveness fixture initially. It passed on rerun with boot-session access. Syntax, installer shell syntax, and tracked whitespace checks passed. The full suite result of 970 passed, zero failed and one opt-in board benchmark skipped is coder-reported.
- Scope: compared the three repaired files with the saved Round 3 baseline and traced the normal Codex MCP and CLI entries. Neither production entry passes a worker deadline or a launch census. The Claude branch stays outside the runner.
- Suppressed as settled: none. The approved production timeout policy and unknown aggregate counts remain applicable.
- Convergence: keep this ledger in review for R26 and R27. Both findings are inside the approved Codex scope.

### Round 5 verification

**Decision: ✅ Ready to merge**

- R26 fixed. In the public retention test, the retained parent with a closed gate received zero path probes. The open gate and pruned child received one each, and both the open gate and the child's slot were removed. A separate before/after probe exercised the changed cleanup branch. Denying the open gate's path or store check prevented closure and protected the child. Losing store visibility before child cleanup also prevented pruning. Unreadable or invalid gates stayed conservative. See `codex/consult-timeline.mjs:237` (`lstatSync(contained(...))`), `codex/consult-timeline.mjs:270` (`ignoredPaths` before pruning), and `test/codex-runtime.test.js:869` (`probesFor`).
- R27 fixed. With a complete census, the open unregistered start one nanosecond after cutoff kept known zero completed and outstanding calls. The prior code made that census incomplete. A tie, imprecise time, clock mismatch, earlier open call, sequence gap, or missing census kept totals unknown. See `codex/consult-timeline.mjs:440` (`unregisteredAfterCutoff`) and `test/codex-runtime.test.js:461` (`empty census` and open call controls).
- Primary validation: 13 focused tests passed with zero failures or skips, including the real dispatcher cutoff fixture. Both changed files passed syntax and delta whitespace checks. The full suite result of 975 passed, zero failed, and one optional benchmark skipped is coder-reported.
- Suppressed as settled: none. The production cutoff and census limits in `plan.md` §1 “Scope and deadline policy” and §3 “Derive the cutoff snapshot from recorded events” remain applicable.
- Convergence: R26 and R27 are resolved. No new confirmed defects or owner dispositions. Closed this review ledger under the Round 5 closeout instruction.

## Coder response

| #  | Verdict | Defect / Frontier | Action | Status |
|----|---------|-------------------|--------|--------|
| R1 | CORRECT | Defect | Require effective ignore matches on each concrete claim file before admission; skip a Git-visible slot. | ✅ done |
| R2 | CORRECT | Defect | Retire the owner marker in place. Remove only the validated layout's files nonrecursively and defer claims containing unrelated entries. | ✅ done |
| R3 | CORRECT | Defect | Handle an already removed lease separately and still require successful or already-completed removal of the gate itself. | ✅ done |
| R4 | CORRECT | Defect | Treat unverified worker or lease liveness as active when protecting descendant records. | ✅ done |
| R5 | CORRECT | Defect | Set an explicit shell session origin on ordinary Codex launches. Verified through an ordinary launch invoking a public consult. | ✅ done |
| R6 | CORRECT | Defect | Handle output stream errors inside the public consult so a broken pipe settles and seals. | ✅ done |
| R7 | CORRECT | Defect | Include a descendant answer observed before expiry in the latest-work selection. | ✅ done |
| R8 | CORRECT | Defect | Use the recorder's in-memory evidence for local work even when it cannot claim storage. | ✅ done |
| R9 | CORRECT | Defect | Read the prompt in the Codex public preparation handler after allocating a run UUID, and emit a fixed diagnostic on failure. | ✅ done |
| R10 | CORRECT | Defect | The fixture derives expected instance PIDs from subprocess launches, independently of the registry. Added a generation at expiry. | ✅ done |
| R11 | CORRECT | Defect | Replaced fabricated lifecycle evidence with real runner, worker, and dispatcher subprocesses. Crashed the recorder and verified liveness protection and prune recovery. | ✅ done |
| R12 | CORRECT | Defect | Apply retention after settlement as well as before admission. Added the 200/201 boundary case. | ✅ done |
| R13 | CORRECT | Defect | Derive truncation from the output cap independently of the initiating reason. | ✅ done |
| R14 | CORRECT | Defect | Use the runtime's OS signal names as the allowlist. Verified real SIGVTALRM exit. | ✅ done |
| R15 | CORRECT | Defect | Retain known nested records with explicit unknown cutoff timing if their monotonic clocks cannot be compared. | ✅ done |
| R16 | CORRECT | Defect | Recheck the concrete Git path before journal appends and metadata writes. A live fixture verifies both ignore removal and forced tracking. | ✅ done |
| R17 | CORRECT | Defect | Close each inactive parent's admission gate before making its descendants eligible. Recheck for children after closing the gate before retiring a claim. | ✅ done |
| R18 | CORRECT | Defect | Include descendant spawn events and preserve nanosecond ordering for observations within the same millisecond. | ✅ done |
| R19 | CORRECT | Defect | Classify exact or unresolved cutoff ties as known observations with unknown cutoff state. The regression covers both a start and a finish at the cutoff. | ✅ done |
| R20 | CORRECT | Defect | Derive boundary coverage from actual spawned PIDs and launch observation intervals. The cutoff fixture verifies that the additional dispatcher registered. | ✅ done |
| R21 | CORRECT | Defect | Use repeated real CLI workers that reject arguments after spawn, then verify a healthy public consult reclaims their eligible empty gates. | ✅ done |
| R22 | CORRECT | Defect | Check current Git ignore and tracking state for the store and affected paths before writing or pruning. A tracked sibling now leaves the journal and aged records intact and reports incomplete coverage. | ✅ done |
| R23 | CORRECT | Defect | Retry the observed worker identity after an ignore lapse and write the actual terminal reason once safe. The partial journal keeps its incomplete-coverage diagnostic and becomes eligible for reclamation. | ✅ done |
| R24 | CORRECT | Defect | Exclude launches strictly after cutoff and their uniquely matched registrations from the cutoff census. Boundary intervals and unexplained registrations keep totals unknown. | ✅ done |
| R25 | CORRECT | Defect | Assert that the next public consult reuses the first retired slot and that the other numbered directories are gone. Verify changed Git visibility, recovery, and cutoff behavior in the existing fixture. | ✅ done |
| R26 | CORRECT | Defect | Skip repeated Git probes on ENOENT for the contained gate. A public consult verified zero probes for the closed gate and one each for closing the open gate and pruning the child. | ✅ done |
| R27 | CORRECT | Defect | Waive missing finish only for an unregistered call observed strictly after cutoff. The open call leaves known zero totals. Boundary, earlier-start and sequence-gap controls keep totals unknown. | ✅ done |

### Round 4 coder verification

- Approval relayed by `fkit-lead` from the live `fkit_ask_owner` (`AskUserQuestion`) form, 2026-12-11, clock observed after the answer at 11:47:20 UTC. Verbatim “Approve the two 0547 fixes and checks (Recommended)”. The worker relied on the relay under ADR-055.
- Both regressions reproduced on the original runtime. Focused checks passed (12 passed, 0 failed). `npm test` passed (975 passed, 0 failed, 1 opt-in board benchmark skipped) with the crashed-recorder liveness case exercised. Runtime and test syntax, tracked and scoped whitespace checks passed. Release and prove-red checks are outside the mapped paths.

## Accepted residuals (shared, do-not-re-litigate)
