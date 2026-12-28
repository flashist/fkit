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
