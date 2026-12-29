# 0565 — Worklog

## Attempt 1 — 2026-12-26

Authority: {"policy":"ADR-064/v1","root":"8047b587-2c57-4a58-acd6-f94c0d66fe21","task":"0565","attempt":1,"folder":"ai-agents/tasks/backlog/0565-stabilize-the-lead-board-lookup-timing-fixture","brief":"1c10b277aedd131a8026db2a7196e3e811bb0117","plan":"2bfa316e9400f429630b47f7c226ada43d9d7f9a","review":"plan-review.md#Attempt 1","reviewBlob":"60a0b9a181f2d3e32c57d59d57ed94186f27c460","outcome":"Reviewed (partial)","presented":"2026-12-26T14:14:54Z","execution":"$fkit-sprint-ship-loop","channel":"Codex chat","utc":"2026-12-26T14:07:20Z","answers":[],"basis":"ADR-064"}
In progress brief: fedc6a6af01879e03821b56c8a5b9045bebb0892

### Build — attempt 1

Moved the single Lead board lookup registration from Board settings to file scope immediately after Codex role sessions in `test/codex-runtime.test.js`. With the planned Node commands, top-level tests run serially. The concurrent suite finishes its synchronous launches and Stop hooks before lookup starts. Later tests wait for lookup to finish.

- Working file Git blobs, before `84d5e74be78af7120819de93a66b32acd07339b0`, after `2b3b634419a384b344cd9697526727a6d176dd71`.
- One registration. Reversing the move in memory restored the exact starting bytes, including R1 and 0382. Name, 30000 ms timeout, callback, deadlines and assertions unchanged. Scoped `git diff --check` passed.
- Lead assigned all three test commands to Verify. No runs, tracing or special access in Build. The fixture opens a local listener. Earlier permissions do not carry over. Runtime order, exits, timing, idle-Mac budget and CI remain unverified. Plan review remains partial due to unverified model diversity.

### Decision log

none

## Attempt 2 — 2026-12-26

### Prior plan history — attempt 1

Attempt 1 · 2105 UTF-8 bytes · blob 2bfa316e9400f429630b47f7c226ada43d9d7f9a · delimiter newlines excluded

```text
# 0565 — Isolate the Lead board lookup fixture

1. Recheck the released scope and starting bytes of `test/codex-runtime.test.js` (84d5e74be78af7120819de93a66b32acd07339b0). Stop on drift. Preserve all existing work, including 0555/R1 and 0382.
2. Move only the existing Lead board lookup test registration from Board settings to file scope immediately after Codex role sessions. Keep its name, 30000 ms timeout and boardLinkTransport callback. Under the requested Node commands, top-level tests in this file run serially. The concurrent suite finishes its synchronous launches and Stop hooks before lookup starts, and later tests wait for lookup to finish. Leave all other scheduling, helpers, deadlines, assertions and production code intact. No retries, tracing, diagnostics, new files, mutations or prove-red cases.
3. Compare against the starting working copy. Require exactly one registration and verify reversing the move in memory restores the original bytes. Check whitespace. Use only authorized access. Return any need for special permissions to Lead. Run separately without tracing:
   - `node --test --test-name-pattern='Lead board lookup' test/codex-runtime.test.js`
   - `node --test test/codex-runtime.test.js`
   - `npm test`
4. Require all three to pass with the case running once each and R1 and 0382 passing in both full runs. Check scoped, disposable, single-use access. In cancel, kill and timeout, retain the stalled lookup marker then ping 4 as the next reply ahead of lookup 3. Kill the server in kill mode. Require empty 3 and successful ping 5 only for cancellation and natural timeout. Check child and supervisor exits in all three. Marker and order alone cannot prove exact timing under OS load.
5. Record exit, pass/fail/skip counts, wall time, machine and load per run. Flag failures, skips, access limits and unverified checks. Serialization may add wall time. Assess the 120 s default budget separately on an idle Mac, otherwise mark it unverified. Flag overruns and unverified CI. CONTRIBUTING maps this change to npm test. Skip release and prove-red lanes as unrelated.
```

Authority: {"policy":"ADR-064/v1","root":"8047b587-2c57-4a58-acd6-f94c0d66fe21","task":"0565","attempt":2,"folder":"ai-agents/tasks/backlog/0565-stabilize-the-lead-board-lookup-timing-fixture","brief":"1c10b277aedd131a8026db2a7196e3e811bb0117","plan":"648c34f2cc30db96dd5927d715bbd3115c7b739c","review":"plan-review.md#Attempt 2","reviewBlob":"3c71fdbcd3fb34a8ef938864e3e475d685d32bf3","outcome":"Reviewed (partial)","presented":"2026-12-26T14:58:58Z","execution":"Recover task 0565, preserve all existing work, and restart Sprint 18 with a fresh attempt","channel":"Codex chat","utc":"2026-12-26T14:48:44Z","answers":[{"question":"For fresh Sprint 18 attempt 2 on 0565, allow local loopback listeners outside the sandbox for the focused board test, Codex runtime suite and npm test only?","answer":"Allow local listeners for 0565 verification only (Rec)","channel":"fkit_ask_owner","utc":"2026-12-26T14:52:06Z"}],"basis":"ADR-064"}
In progress brief: fedc6a6af01879e03821b56c8a5b9045bebb0892

### Build — attempt 2

Validated the existing move in `test/codex-runtime.test.js` without replay or source edits. The ADR-064/v1 Build binding, Sprint 18 row, brief, dependencies, prior plan history, 2137-byte plan and partial review matched the release.

- Current working blob `2b3b634419a384b344cd9697526727a6d176dd71`. Moving the one registration back to the end of Board settings in memory, restoring indentation and spacing, recovered the original working blob `84d5e74be78af7120819de93a66b32acd07339b0` exactly. R1, 0382, case name, 30000 ms timeout, `boardLinkTransport`, deadlines and strict assertions are unchanged. Scoped `git diff --check` passed.
- The registration immediately follows Codex role sessions at file scope. Node v24.13.0 defaults to one top-level test at a time. The concurrent suite finishes its synchronous launches and Stop hooks before lookup starts. Later tests wait for lookup to finish. OS delays can still make the marker stale.
- No tests, listeners, tracing or special permissions in Build. Verify alone has the scoped local loopback permission for the focused case, Codex runtime suite and default `npm test`. Recheck the current blob before and after verification. Runtime behavior, timing, 120 s idle-Mac budget and CI remain unverified. Plan review remains partial due to unverified model diversity.

### Decision log

none

### Verification — attempt 2

Lead supplied these fresh Verify results. Attempt 1 Build finished, then the sandbox denied the loopback listener with `EPERM` in Verify. For attempt 2 the owner allowed Verify alone to use local loopback listeners outside the sandbox for these three commands. All three listener runs succeeded. No extra terminal rights, retries, tracing or diagnostics. Process-review did not rerun tests or use special access.

All runs used an Apple M4 Pro, 14 logical CPUs, Darwin 27.2.0 arm64, Node v24.13.0 and npm 11.6.2. Load averages cover 1/5/15 minutes.

| Command | Exit | Pass | Fail | Skip | Cancelled | Wall (s) | Board (ms) | Load before | Load after |
|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| `node --test --test-name-pattern='Lead board lookup' test/codex-runtime.test.js` | 0 | 1 | 0 | 0 | 0 | 5.792 | 5710.209 | 22.10/14.34/10.71 | 18.78/14.13/10.72 |
| `node --test test/codex-runtime.test.js` | 0 | 45 | 0 | 0 | 0 | 115.32 | 5700.181208 | 18.78/14.13/10.72 | 7.08/11.19/10.02 |
| `npm test` | 0 | 1057 | 0 | 1 | 0 | 132.37 | 6311.338542 | 7.08/11.19/10.02 | 11.05/13.08/11.11 |

- Correctness passed. The board case ran once per command. In both full runs Codex role sessions finished before lookup, then Lead writing-intent dispatch ran. R1 and 0382 passed in both. The working test blob stayed `2b3b634419a384b344cd9697526727a6d176dd71` before and after Verify. Scoped whitespace passed and Verify reported unchanged diff and status fingerprints.
- Scoped, disposable and single-use access passed. After the stalled marker, ping 4 was the next reply in cancel, kill and timeout. Kill followed 4. Only cancel and natural timeout required empty lookup 3 then successful ping 5. Both child and supervisor exited in every mode. Reply order alone cannot prove marker freshness or exact ping timing.
- **Budget unverified.** The busy Mac took 132.37 s for `npm test`, 12.37 s over 120 s. Load reached 17.07/14.12/11.27 during the run. The serialization cost cannot be isolated. Idle-Mac compliance and CI remain unverified (ADR-057 D10).
- The optional snapshot benchmark at `test/board/snapshot-index.test.js:188` requires `FKIT_BOARD_BENCH=1`. It was the only skip. All three runs emitted the existing `MODULE_TYPELESS_PACKAGE_JSON` warning. CI was not run. Release and prove-red lanes were outside scope.

### Process-review — attempt 2, round 1

**Decision: 🟡 Partial review — Codex unavailable**

⚠️ [NOT model-diverse — INCOMPLETE] Both passes ran. Withhold agent closure.

Plan review remains Reviewed (partial). Code review coverage remains Codex unavailable. The reviewer could not independently confirm the primary model. Lead reported both runtime headers as `gpt-6.3-astra`. The adversarial pass returned a complete response with exit 0. Neither reviewer reran tests.

- Matched the ADR-064/v1 binding, authority, status, dependencies and exact 2137-byte plan against live records. Mark's 2026-12-25 ruling, ADR-064 D5, under ADR-037 permits only verified localized in-plan fixes. This plan permits no source edits.
- Reversing the single registration move in memory recovered `84d5e74be78af7120819de93a66b32acd07339b0`. Checked `test/codex-runtime.test.js:54–68` (“Codex role sessions” then “Lead board lookup”), synchronous launches and Stop hooks at 1720–1739, strict next-response ID in `result` at 1223–1225, and access, stall and exit checks in `boardLinkTransport` at 2194–2355. Scoped `git diff --check` passed.
- No finding IDs, prior dispositions or accepted residuals. No ADR re-raise, suppression, missing-test claim, regression or oscillation. No severity, defect or frontier verdicts to assign. Zero Coder rows. No fixes. Ledger `closed-out` under ADR-034. Task remains In progress. Lead must put closure to the owner under the degraded review gate.

### Decision log — Process-review

none

## Attempt 3 — 2026-12-28

### Prior plan history — attempt 2

Attempt 2 · 2137 UTF-8 bytes · blob 648c34f2cc30db96dd5927d715bbd3115c7b739c · delimiter newlines excluded

```text
# 0565 — Validate the existing Lead board fixture move (attempt 2)

1. Build checks the fresh ADR-064/v1 binding, brief, row and dependencies. Preserve attempt 1 as history and all existing work. No source edits or replay. Stop on drift. Require test/codex-runtime.test.js blob 2b3b634419a384b344cd9697526727a6d176dd71 before and after verification.
2. Confirm one Lead board lookup registration at file scope immediately after Codex role sessions. Reverse only that move in memory to the end of Board settings, restoring indentation and spacing. Require original working blob 84d5e74be78af7120819de93a66b32acd07339b0 and check scoped whitespace. This preserves R1, 0382, the name, 30000 ms timeout, boardLinkTransport, deadlines and strict assertions. With serial top-level tests the concurrent suite finishes synchronous launches and Stop hooks before lookup starts. Later tests wait. OS delays can still make the marker stale.
3. Verify alone may use local loopback listeners outside the sandbox for these separate runs only. No added terminal rights, tracing, diagnostics, retries, new files, mutations, production changes or unrelated fixes. Report access limits to Lead.
   - `node --test --test-name-pattern='Lead board lookup' test/codex-runtime.test.js`
   - `node --test test/codex-runtime.test.js`
   - `npm test`
4. Require all three to pass with the case running once each and R1 and 0382 passing in both full runs. Check scoped, disposable, single-use access. After the stalled lookup marker require ping 4 as the next reply before 3 in cancel, server kill and timeout. Kill the server after 4 in kill mode. Only cancel and natural timeout expect empty 3 then successful ping 5. Require child and supervisor exits in all three. Order alone cannot prove exact timing.
5. Record exit, pass/fail/skip counts, wall time, machine and load per run. Flag failures, skips, overruns and unverified checks including CI. Serialization may cost time. Assess the 120 s npm test budget separately on an idle Mac or mark it unverified. CONTRIBUTING and ADR-057 require the default suite here. Skip unrelated release and prove-red lanes.
```

Authority: {"policy":"ADR-064/v2","root":"61532c69-0018-4e8f-ad87-1bd9f5958e53","task":"0565","attempt":3,"folder":"ai-agents/tasks/backlog/0565-stabilize-the-lead-board-lookup-timing-fixture","brief":"1c10b277aedd131a8026db2a7196e3e811bb0117","plan":"377e77478e373c808d36526398a76a3aea823f18","review":"plan-review.md#Attempt 3","reviewBlob":"acfd1f1d21e70146287017ebeecdfca30813809d","outcome":"Reviewed (partial)","presented":"2026-12-28T12:54:22Z","execution":"$fkit-sprint-ship-loop","channel":"Codex chat","utc":"2026-12-28T12:44:01Z","answers":[{"question":"Allow Verify to run the focused Lead board test, Codex runtime suite and npm test once each outside the sandbox with local loopback listeners for 0565 attempt 3 only?","answer":"Allow scoped listener access (Rec)","channel":"fkit_ask_owner","utc":"2026-12-28T12:53:13Z"}],"basis":"ADR-064"}

## Attempt 4 — 2026-12-28

### Prior plan history — attempt 3

Attempt 3 · 2451 UTF-8 bytes · blob 377e77478e373c808d36526398a76a3aea823f18 · delimiter newlines excluded

```text
# 0565 — Verify the existing Lead board lookup isolation, attempt 3

1. Build rechecks the ADR-064/v2 binding, release, brief, Sprint 18 row and dependencies. Stop on drift. Preserve prior work and records. No source edits. Require test/codex-runtime.test.js blob 8a9753fb0ab92cc99221f35b890a95d1de492a59 before and after verification.
2. Check the single file-scope registration immediately after Codex role sessions. In memory only, substitute the c393891 span from the Lead writing-intent test through the shared-model assertion for its current counterpart through assert.doesNotMatch(shared.content...). Require attempt 2 blob 2b3b634419a384b344cd9697526727a6d176dd71. Then move just the registration back to the end of Board settings with original spacing and require starting blob 84d5e74be78af7120819de93a66b32acd07339b0. Check scoped whitespace. Keep current policy tests, R1, 0382, case name, 30000 ms timeout, boardLinkTransport, deadlines and strict assertions intact.
3. Confirm serial top-level scheduling under these commands. The concurrent suite finishes its synchronous launches and Stop hooks before lookup starts. Later cases wait. OS delays can still leave a stale marker. Reply order cannot establish exact ping timing.
4. Verify needs fresh permission for local loopback listeners outside the sandbox for these three separate untraced runs only. No inherited access, extra terminal rights, live diagnostics, retries, new tests, mutations or unrelated repairs.
   - `node --test --test-name-pattern='Lead board lookup' test/codex-runtime.test.js`
   - `node --test test/codex-runtime.test.js`
   - `npm test`
5. Require three passes, lookup once each and R1 and 0382 passing in both full runs. Check scoped, disposable, single-use access. After the waiting marker require ping 4 next ahead of lookup 3 in cancel, kill and timeout. Kill the server after 4 in kill mode. Only cancellation and natural timeout expect empty 3 then successful ping 5. Require child and supervisor exits in all modes.
6. Record exit, pass/fail/skip counts, wall time, machine and load per run. Flag failures, skips, access limits, overruns and unverified checks including CI. Serialization may cost time. Assess the 120 s npm test budget separately on an idle Mac or mark it unverified. Skip unrelated release and prove-red lanes per CONTRIBUTING and ADR-057. Require fresh independent code review of the isolated move even with a clean working tree.

```

Attempt 3 stopped between status writes before dispatch. The owner requested recovery. Producer reconciled the brief with the Backlog row. Attempt 3 authority and listener permission do not carry forward. ADR-065 (2026-12-28) supersedes only the diversity hold in review.md:8,16,23 and attempt 2 worklog. Earlier records remain historical.

Authority: {"policy":"ADR-064/v2","root":"61532c69-0018-4e8f-ad87-1bd9f5958e53","task":"0565","attempt":4,"folder":"ai-agents/tasks/backlog/0565-stabilize-the-lead-board-lookup-timing-fixture","brief":"1c10b277aedd131a8026db2a7196e3e811bb0117","plan":"b3e262badf66398f98da7cc54f7b7f579d326b99","review":"plan-review.md#Attempt 4","reviewBlob":"a1b63e84a7661563b48dec94b3c523981ed68947","outcome":"Reviewed (partial)","presented":"2026-12-28T13:08:21Z","execution":"Recover 0565 and continue Sprint 18.","channel":"Codex chat","utc":"2026-12-28T12:56:23Z","answers":[{"question":"Allow Verify to run the focused Lead board test, Codex runtime suite and npm test once each outside the sandbox for local loopback listeners only, for 0565 attempt 4?","answer":"Allow scoped listener access (Rec)","channel":"fkit_ask_owner","utc":"2026-12-28T13:07:10Z"}],"basis":"ADR-064"}
In progress brief: fedc6a6af01879e03821b56c8a5b9045bebb0892

### Build — attempt 4

🟡 Partial review
⚠️ [NOT model-diverse — INCOMPLETE] Both plan reviewers ran `gpt-6.3-astra`. Static checks only. The 2026-12-28 owner ruling (ADR-065 §6) supersedes only the diversity hold in `review.md:8,16,23` and attempt 2 `worklog.md:75,81`. History, access limits, fresh verification and separate two-pass code review remain in force.

- Rechecked the ADR-064/v2 server parent, worker, sole bound Build intent, exact live prompt, latest unfenced authority, 2,367-byte plan and full review against the release. The unique Coder brief and Sprint 18 P5 row both show In progress. Reversing only their status changes restored both release inputs. No dependencies. Blocks 0555, 0382 and 0144.
- `test/codex-runtime.test.js` matches HEAD at `8a9753fb0ab92cc99221f35b890a95d1de492a59`. In memory, replacing lines 68–177 with the corresponding writing-intent through last shared.content assertion span from `c393891` restored `2b3b634419a384b344cd9697526727a6d176dd71`. Returning only the registration to Board settings with original spacing restored `84d5e74be78af7120819de93a66b32acd07339b0`. Scoped whitespace checks passed. Current policy tests, R1 (1351) and 0382 (1268) unchanged.
- One file-scope registration (66) immediately follows Codex role sessions (54–64), same name, 30000 ms timeout and `boardLinkTransport`. Node v24.13.0 queues file-level tests serially. The suite awaits its children, including synchronous launches and Stop hooks (1724–1740). Later tests wait for lookup. Serialization may cost time. OS delays can still leave a stale marker. Reply order cannot prove exact ping timing.
- Static checks only. Scoped single-use access and disposal assertions remain intact (2198–2356). The 1500 ms deadline remains in `codex/server.mjs:379–396`. The next reply must match its ID (1227–1230). After the waiting marker, cancel, kill and timeout require ping 4 before lookup 3. Kill follows 4. Only cancel and timeout require empty 3 then successful ping 5. Both child and supervisor must exit in all modes.
- No source changes, behavioral runs, tracing or special access. Verify alone has the recorded attempt 4 loopback permission for the three separate untraced commands once each. Recheck the fixture blob before and after. CI and the 120 s idle-Mac budget remain unverified.

### Decision log — Build

none

### Recovery authority — attempt 4, round 2

Lead relay, separate from the original ADR-064/v2 release. The first three Reviewer calls timed out in workspace routing with no result or ledger edits. The failed form conveyed no decision. The following ruling covers one additional review of the unchanged fixture. No renewed test permission.

{"execution":"Recover 0565 and continue Sprint 18.","channel":"Codex chat","utc":"2026-12-28T18:46:06Z","ruling":{"question":"Authorize one additional Reviewer call for a fresh primary and adversarial code review of unchanged 0565 attempt 4, beyond the three-call limit?","answer":"Authorize one fresh two-pass review (Rec)","channel":"fkit_ask_owner","utc":"2026-12-28T18:51:53Z"},"prior":"Three Reviewer routing timeouts. No result or review edits. Form failed, no prior decision.","scope":"One fresh two-pass code review, unchanged 0565 attempt 4. Existing verification only, no special access."}

### Verify — attempt 4

Independent Verify via Lead, worker `31eaadf9-2a34-4265-9c54-05f1ade5cedd`. Commands in plan.md §4, in order.

Darwin arm64, Node v24.13.0. Wall times from Node’s reported elapsed durations. Load averages at start, 1/5/15 minutes.

| Command | Exit | Pass/fail/skip | Wall time | Load |
|---|---:|---:|---:|---|
| Focused Lead board | 0 | 1/0/0 | 5.83 s | 15.58/13.54/13.04 |
| Codex runtime | 0 | 45/0/0 | 120.62 s | 15.41/13.66/13.10 |
| `npm test` | 0 | 1057/0/1 | 128.57 s | 12.08/12.96/12.90 |

- Board lookup passed exactly once per run. R1 and 0382 passed once each in both full runs.
- Scoped, disposable, single-use access passed. Cancel, kill and timeout require ping 4 before lookup 3. Kill follows 4. Cancel and timeout require empty 3 then successful ping 5. Both child and supervisor exit in all modes. Exact ping timing remains unproven.
- One opt-in board benchmark skipped. Node emitted `MODULE_TYPELESS_PACKAGE_JSON` warnings. No failures, cancellations or access errors.
- Parent, ADR-064/v2, attempt 4 authority, completed Build, canonical brief, Sprint 18 row, dependencies, plan and review matched. Fixture unchanged before and after at `8a9753fb0ab92cc99221f35b890a95d1de492a59`.
- Verification allowance exhausted. Three separate, untraced runs, once each, scoped listener access only. No retries, extra tests, diagnostics, artifact writes or inherited permissions.
- Busy Mac default run exceeded 120 s by 8.57 s. Idle-Mac budget and CI unverified (ADR-057 D10). Serialization cost unknown. OS delay can leave a stale waiting marker. Release and prove-red lanes outside scope.

### Process-review — attempt 4, round 2

🟡 Partial review
⚠️ [NOT model-diverse — INCOMPLETE] Both fresh code passes used gpt-6.3-astra, as did the plan reviewers. Both selectors runtime default. Coverage reasoning-only second opinion. Primary ca5cefe3-b330-4956-b47e-4e5ba96b2f7e and read-only leaf 5deb96b2-f49f-4b75-972d-f5a44a1d892b, both Codex 0.180.0 exit 0, not truncated or cancelled. Static reasoning and hash checks, no behavioral commands by reviewers. No findings or suppressions.

- The enclosing primary header and matching leaf evidence resolve the primary uncertainty in the original round 2 header. Primary checked source, records and hashes. Leaf reviewed source statically. Both explicitly found the isolated move clean. Plan review stays Reviewed (partial).
- The 2026-12-28 owner ruling (ADR-065 §6) supersedes only the diversity hold in pre-refresh review.md (historical header “withhold agent closure”, round 1 findings “refer closure to the owner”, Coder response “Task closure requires the owner”) and worklog.md § Process-review — attempt 2, round 1 (“Withhold agent closure”, “Lead must put closure to the owner”). No diversity-only retry or owner gate. All other gates, live-use limits and Producer-only moves remain.
- Matched the server parent, sole bound Process-review intent and worker, latest unfenced authority, 2,367-byte plan, review record, brief, Sprint 18 P5 row, dependencies and recovery evidence. Mark's 2026-12-25 ruling, ADR-064 D5 under ADR-037 permits only verified localized in-plan fixes. The plan allows no source edits.
- Reconstructed both historical blobs in memory as in Build. Checked `test/codex-runtime.test.js:54–68` (“Lead board lookup” after “Codex role sessions”), synchronous launches and Stop hooks (1724–1740), strict next reply in `result` (1227–1230), scoped access and cleanup in `boardLinkTransport` (2245–2276, 2323–2356) and the 1500 ms deadline in `codex/server.mjs:379–396` (`boardLink`). No behavioral runs by Process-review. Scoped whitespace passed. The wider check flags two preserved Markdown hard breaks under “Adversarial findings verbatim” in plan-review.md attempts 3 and 4.
- Zero novel IDs, prior verdicts, residuals, settled ADR matches or missing-test claims. No regression or oscillation. No severity, defect or frontier verdicts to assign. Zero Coder rows, no fixes. Ledger `closed-out` under ADR-034. Task remains In progress.

### Decision log — Process-review, attempt 4, round 2

none
