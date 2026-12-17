## Attempt 1 — 2026-12-16

===PLAN-REVIEW RECORD BEGIN===
Switch line: Plan review: on — the default for fkit-sprint-ship-loop runs (owner ruling 2026-10-24, ADR-059), run ai-agents/sprints/sprint-15.md started 2026-12-16 10:36:09 UTC

Times (UTC): 2026-12-16. Plan drafted 10:40:10. Round 1 architect asked 10:40:10, settled 10:41:26 (reply lost during collection), replacement asked 10:42:01, returned 10:43:21. Producer asked 10:40:10, returned 10:41:42. Codex started 10:43:27, returned 10:45:15. Round 2 draft 10:46:01, architect and producer asked 10:46:01, both collected 10:47:52. Codex started 10:47:56, returned 10:49:50. Round 3 draft 10:50:29, architect and producer asked 10:50:29, architect returned 10:52:41, producer returned 10:53:04. Codex requested 10:53:08, preparation failed 10:53:18. Record returned 10:53:28.

Classification: product change — installed `fkit board` gains shared launches, project URLs and a picker.

Round 1: architect — APPROVE — replacement review confirmed scope, project isolation, page adaptation and verification. Apply the existing 30-second timeout explicitly to startup and registration probes.
Round 1: producer — APPROVE — meets all five verification requirements, preserves overrides and read-only access, excludes later startup and migration work.
Changes, round 1: Made the timeout explicit. Incorporated Codex X1–X5 into draft 2 through safe rendering, native directory identity, reader workers, scoped diagnostics and incompatible-peer verification.

Round 2: architect — APPROVE — affirmed X1–X5 dispositions and the worker approach. Guard the same-file worker entry against recursive CLI startup.
Round 2: producer — APPROVE — all five verification requirements covered, appropriate scope and safeguards.
Changes, round 2: Incorporated the worker entry guard and Codex X1–X3 residuals and X6–X8 into draft 3. Added priority class allowlisting, physical root resolution before normalization, bounded worker retirement, identity checks around reads, single-flight polling and disabled creation controls from first paint.

Round 3: architect — APPROVE — X1–X8 addressed at plan level. No new architecture decision or owner question.
Round 3: producer — APPROVE — all acceptance steps covered, project isolation and responsiveness preserved, scope confined to 0549.
Changes, round 3: None. Required adversarial pass failed before launch.
Disagreement: none. Both approvers accepted all amended drafts. No owner rulings requested or received.

Codex: round 1
[NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.

- **X1 · Step 5 · `bin/fkit-board.mjs:327`, `vendor/aiboard/index.html:241–248,292` · high · security** — Task priority enters HTML unescaped. Sharing an origin expands the existing injection risk to every registered project. Using text nodes for picker labels leaves this exposure intact.
- **X2 · Steps 1, 4 · `bin/fkit-board.mjs:201,725` · medium · correctness** — The existing `realpathSync` returns different strings for case variants of the same directory on this Mac. Using those strings as map keys creates duplicate registrations and URLs. `realpathSync.native` resolved both identically in my probe.
- **X3 · Steps 1, 3, 4 · `bin/fkit-board.mjs:260–261,295,361–362,489–491` · medium · concurrency** — Synchronous dashboard and file reads block every project and handshake deadline. A stalled dashboard blocks the listener for 30 seconds. A named pipe at `brief.md` can block indefinitely because the reader never checks that the brief is a regular file. Separate caches cannot isolate either failure.
- **X4 · Step 4 · `bin/fkit-board.mjs:450–452` · low · correctness** — Duplicate-board warnings name the unprefixed sprint API. For project B, following that diagnostic opens project A’s sprint or returns 404. Scope the diagnostic to the requesting project.
- **X5 · Steps 3, 6–7 · `test/board-reader-host.test.js:55–70` · low · missing-test (suggestion)** — The unrelated-listener check covers ordinary conflicts. Add a peer that starts the expected handshake but returns an incorrect challenge or incompatible identity. Verify the CLI exits nonzero without transmitting the root.

**Runtime evidence** — `[codex]` Codex CLI 0.177.4, session metadata `gpt-6.3-astra`, read-only sandbox. **[NOT model-diverse — INCOMPLETE]** Primary model unavailable for comparison. No further consultation.

**Coverage** — `[codex]` Reviewed all seven steps. `node --input-type=module -e` confirmed the alias mismatch and measured a 1 ms timer delayed 274 ms by `makeReader().snapshot()` across 555 tasks. Remaining findings reasoned from source. No implementation, browser or handshake tests run. Wiki watermark trails two commits.

Coder check: X1 — confirmed — `readTask` takes priority directly from the brief. Card and drawer templates interpolate it without escaping. Draft 2 adds escaping and restrictive script/resource policy.
Coder check: X2 — confirmed — current CLI uses `realpathSync`. Reviewer measured divergent case aliases. Draft 2 uses native resolution and directory identity.
Coder check: X3 — confirmed — synchronous snapshot, dashboard and file operations share the event loop. Brief listing checks timestamps without regular-file validation. Draft 2 isolates project work and validates file types.
Coder check: X4 — confirmed — `readBoards` constructs the duplicate-board message with an absolute unprefixed API path. Draft 2 scopes warning links.
Coder check: X5 — confirmed — existing Host tests exercise HTTP answers, not a partially compatible registration peer. Draft 2 includes the suggested negative test.

Codex: round 2
[NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.

**[codex] GPT-6 · [NOT model-diverse — INCOMPLETE]** Runtime identity from session instructions. Exact model selector and caller diversity unverified here. Dispatcher records both independently (`codex/server.mjs:97–124`).

- **X1 residual · Step 6 · `vendor/aiboard/index.html:78–79,241,243` · medium · correctness** — HTML escaping preserves CSS class tokens. Priority `overlay open` still turns a card into a full-screen overlay that obstructs navigation. Allowlist priority classes separately from displayed text.
- **X2 residual · Steps 1, 4 · `bin/fkit-board.mjs:154–168,201` · medium · edge** — Existing path normalization collapses `..` before resolving symlinks. Applying native realpath to the returned path is too late. An explicit root containing `symlink/..` can select the wrong valid project.
- **X3 residual · Step 4 · `bin/fkit-board.mjs:293–295,360–362` · medium · error-path** — Worker termination waits for blocking native operations. Awaiting termination can stall recovery indefinitely. Starting replacements without limiting outstanding workers can exhaust resources.
- **X6 · Steps 4–5 · `bin/fkit-board.mjs:480–491,519–526` · high · correctness** — Registration checks directory identity, but subsequent reads reopen paths. Rename A and put another valid project at its former path. A’s published URL can serve the replacement without explicit registration. Recheck identity before reads and recovery.
- **X7 · Steps 4, 6, 8 · `vendor/aiboard/index.html:204–219,438` · medium · concurrency** — Polls overlap indefinitely during slow reads. Six requests can accumulate in 15 seconds, potentially occupying the browser’s shared HTTP connection pool and delaying B despite worker isolation. Check concurrent browser responsiveness and prevent overlapping polls.
- **X8 · Steps 6, 9 · `vendor/aiboard/index.html:122–123,215–219,436–439` · low · regression** — Creation controls remain enabled until the first successful snapshot. A stalled or failed worker leaves writable-looking forms available indefinitely. HTTP refusal still prevents writes.

**Coverage — [codex]** Read brief, reader, page, dashboard, launcher and tests. `node --input-type=module -e` probes confirmed escaped overlay classes, native versus lexical path divergence, 930 ms worker termination delay, six pending simulated polls and enabled creation controls. X4/X5 addressed in plan. No implementation, browser or suite execution.

Coder check: X1 residual — confirmed — page CSS defines `.overlay.open` and card markup accepts arbitrary priority classes. Draft 3 separates allowlisted classes from escaped text.
Coder check: X2 residual — confirmed — `resolveRoot` returns `resolve(dir)` after validation. Draft 3 resolves the original path physically first and adds the symlink/.. check.
Coder check: X3 residual — confirmed — reviewer measured delayed termination. Draft 3 separates timeout responses from worker termination and counts retiring workers before replacement.
Coder check: X6 — confirmed — cached entries retain filesystem paths and reopen them for subsequent reads. Draft 3 pins directory identities, rejects mismatched results and requires a fresh explicit registration for replacements.
Coder check: X7 — confirmed — the page schedules `load()` every three seconds without an in-flight guard. Draft 3 bounds refreshes and includes a stalled-reader browser check.
Coder check: X8 — confirmed — buttons initially lack disabled attributes and are disabled only after data arrives. Draft 3 disables them immediately.

Codex: round 3 — plan review incomplete: Codex pass not run (consult preparation failed).
Diagnostic: Consult preparation failed; run 3a2ecde9-8196-44a8-af5f-e31edd63b505; final response: absent

Runtime evidence: All usable role results reported Codex CLI 0.177.4, gpt-6.3-astra, runtime default. Architect reported high reasoning effort. Producer did not independently verify its exact variant. Adversarial rounds 1 and 2 returned findings with the dispatcher’s model-diversity warning. No model evidence exists for round 3 because preparation failed. Planning-only restriction instructional. No owner approval.
Problems: First architect result lost during caller-side collection. Its timeline confirms successful settlement, but its verdict was unavailable. A fresh review of the unchanged draft supplied the recorded approval. Final adversarial consult failed during preparation, confirmed by its settled timeline event. No retry under fkit-plan-task §5. Final approval withheld.

**Resumption — 2026-12-16**

Owner decision: "Resume the missing pass when Codex reconnects (recommended)" — live Lead question, 2026-12-16, relayed by Lead. Exact answer time unavailable. Authorization limited to resuming review. No implementation approval.

Previous resumption attempt: d40c30b3-4649-4491-9e6d-777754430273 timed out connecting before a planning worker returned, as reported by Lead. No findings available from that attempt.

Times (UTC): 2026-12-16. Round 3 resumed Codex asked 12:05:42, returned 12:07:27. Round 4 draft and both approvers asked 12:07:44, architect returned 12:09:15, producer returned 12:09:20. Codex asked 12:09:29, returned 12:11:28. Round 5 draft and both approvers asked 12:11:47, both returned 12:13:16. Codex asked 12:13:21, returned 12:15:20. Round 6 draft and both approvers asked 12:15:36, architect returned 12:16:21, producer returned 12:16:51. Codex asked 12:16:56, returned 12:18:51. Round 7 draft and both approvers asked 12:19:09, producer returned 12:19:57, architect returned 12:20:14. Codex asked 12:20:17, returned 12:21:54. Record returned 12:22:11.

Classification: product change throughout — shared installed launches, project URLs and picker navigation change the user experience.

Codex: round 3 resumed — run 410a6028-f6b8-47c9-ba03-dec9779d2630
[NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.

- **X9 · §5 · `bin/fkit-board.mjs:365–367,487,513` · medium · error-path** — The dashboard’s own timeout returns a diagnostic snapshot that the reader caches indefinitely. If it fires before the worker deadline, subsequent polls never rerun the dashboard until files change. Exclude failed probes from caching and test recovery without filesystem changes.
- **X10 · §§3–4 · `bin/fkit-board.mjs:157` · medium · correctness** — Default Node filesystem statistics lose precision on large inode numbers. Two distinct directories measured here shared the same numeric device/inode pair. Use lossless identity values throughout registration, comparison and transport.
- **X11 · §7 · `vendor/aiboard/index.html:199–201,212–219` · medium · regression** — First-paint disabling is insufficient. An interrupted successful response becomes `{error: 'bad response'}`, whose missing `read_only` re-enables both creation buttons before rendering fails. Keep controls disabled throughout failed refreshes.

**Coverage [codex]** — GPT-6-based Codex per session instructions, exact model ID and model diversity unverified. Round 3 only, X1–X8 revisited. `node --input-type=module -e` probes confirmed one dashboard invocation across two failed reads, distinct BigInt inodes collapsing to one numeric identity, and both creation buttons enabled after malformed HTTP 200 JSON. Plan and existing code reviewed only, no implementation, browser or full-suite execution.

Coder check: X9 — confirmed — `selectActive` reports failed probes as problems, while `snapshot` caches regardless of those problems. A read-only probe using a missing dashboard marker returned `failed: true, reused: true`. Draft 4 excludes failed probes from caching, preserves valid exit 3 and verifies recovery without project changes.
Coder check: X10 — confirmed — default stats return numbers. A Node probe showed `9007199254740992n` and `9007199254740993n` collapse to identical numbers but survive decimal-string JSON transport distinctly. Draft 4 requires bigint statistics and lossless comparisons and transport.
Coder check: X11 — confirmed — running the shipped `api` and `load` functions against malformed HTTP 200 JSON produced `{error: 'bad response'}` and both buttons had `disabled: false`. Draft 4 keeps creation disabled unconditionally and rejects invalid snapshots before replacing state.

Changes, round 3 resumed: X9–X11 incorporated into draft 4, with explicit verification. Previous decisions retained.

Round 4: architect — APPROVE — X9 preserves normal exit 3, X10 protects exact identities, X11 protects the last valid snapshot. X1–X8 retained. No architecture decision.
Round 4: producer — APPROVE — all five verification requirements covered. X9–X11 remain confined to 0549. Later startup, Lead messaging and migration excluded.

Codex: round 4 — run a7ea8318-9dc5-428c-8336-b5916e476690
[NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.

- **X12 · §5 · `bin/fkit-board.mjs:572–573,623–626` · medium · error-path** — X9 makes a failed snapshot uncached, but `/api/check` requests problems and warnings through separate snapshots. One request can run two 30-second probes, exceed its deadline or combine failure diagnostics with recovered warnings. Read both from one snapshot.
- **X13 · §7 · `vendor/aiboard/index.html:170–176,190–191,299,319`, `bin/fkit-board.mjs:295` · medium · edge** — The existing Markdown renderer loops indefinitely on CRLF headings. Opening such a brief or sprint freezes the tab, including the new picker. Normalize line endings in the adapted renderer and ensure each iteration advances.
- **X14 · §§7,10 · `vendor/aiboard/index.html:199–218` · low · missing-test (suggestion)** — Checking disabled creation controls after malformed HTTP 200 cannot detect state replacement once X11 disables them unconditionally. Verify the previous board remains usable and a subsequent valid refresh succeeds.

**Coverage** — `[codex]` GPT-6-based Codex per runtime instructions, exact model ID and caller diversity unverified. `node --input-type=module -e` executed the shipped renderer in `vm`; CRLF headings timed out at 50 and 120 ms, LF controls passed. Reviewed draft 4 and X1–X11 against source and brief. X12/X14 reasoned only. No implementation, browser or installed-server tests.

Coder check: X12 — confirmed — `problems()` and `warnings()` call `snapshot()` independently, and `/api/check` invokes both. Uncached probe failures permit duplicate work. Draft 5 uses one snapshot and defers failed-probe retries to the next request.
Coder check: X13 — confirmed — the heading expression rejects trailing carriage returns while the paragraph expression refuses to consume the heading. An independent Node VM probe rendered LF as `<h1>Board</h1>` and timed out on CRLF at 40 ms. Draft 5 normalizes line endings and guarantees renderer progress in the adapted page.
Coder check: X14 — confirmed — the X11 probe established that state replacement and button state can fail independently. Draft 5 verifies the previous board remains usable and the next valid refresh updates it.

Changes, round 4: X12–X14 incorporated into draft 5. Added single-snapshot diagnostics, failed-probe retry discipline, renderer progress and corresponding checks.

Round 5: architect — APPROVE — X12 prevents duplicate probes, X13 preserves the vendored file, X14 verifies preservation and recovery. X1–X11 remain covered.
Round 5: producer — APPROVE — all five acceptance requirements covered. X12–X14 address diagnostics, CRLF rendering and malformed refresh recovery without scope expansion.

Codex: round 5 — run fd23f4f0-b90b-4960-82ff-473885b712a6
[NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.

X15 · §7, §10 · `vendor/aiboard/index.html:281–283,308–310,411–413` · medium · concurrency · Single-flight refreshes leave drawer requests unbounded. Repeated clicks during a stalled read can occupy the shared origin’s browser connections and delay the other project despite worker isolation. Bound outstanding detail requests and test repeated clicks during the stall.

X16 · §5, §10 · `bin/fkit-board.mjs:519–528,549–556` · low · missing-test · **Suggestion.** X12 covers the intended retry rule, but verification counts only `/api/check` probes. Both existing detail lookup loops retry an uncached miss, so test missing task and sprint IDs during a failed probe too.

[codex] GPT-6 per session identity, independent model diversity unverified. `node --input-type=module -e` measured eight pending drawer requests, two probes per missing detail with simulated failed-cache suppression, and CRLF renderer timeout versus successful LF rendering. Reviewed draft 5 against 0549 and X1–X14. No implementation, browser or installed-server execution.

Coder check: X15 — confirmed — task and sprint click handlers independently invoke asynchronous requests, with no shared limit or stale-response guard. The reviewer measured eight pending requests. Draft 6 shares one bounded slot, retains only the latest selection, clears pending work on close and tests repeated clicks.
Coder check: X16 — confirmed — both detail functions loop twice when a missing item has an uncached snapshot. Draft 6 extends failed-probe invocation counts to missing task and sprint details.

Changes, round 5: X15–X16 incorporated into draft 6. Added bounded drawer requests, stale-result handling and explicit missing-detail checks.

Round 6: architect — APPROVE — shared drawer request limit and cancellation feasible. X16 covers both existing retry loops. X1–X14 retained.
Round 6: producer — APPROVE — X15 preserves responsiveness and X16 closes the failed-probe verification gap. All five brief requirements covered.

Codex: round 6 — run e17f51de-7c73-41cc-8d27-b3e207b0ccc3
[NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.

No significant defects found in 0549 draft 6. X1–X16 retained and acceptance criteria covered.

X17 · §10 / `vendor/aiboard/index.html:281–283,308–310` · low · missing-test **(suggestion)** · The stall check could pass if every pending click is discarded. Verify the latest selection opens automatically after recovery without another click, separately from closing the drawer during a stall.

**[codex]** Codex, GPT-6 per runtime instructions. Model diversity unverified. Reviewed brief, reader, page, launcher and tests. `node --input-type=module -e` reproduced CRLF timeout, two concurrent drawer requests and two reopenings after close, plus two failed probes per check and missing detail in an in-memory cache simulation. Draft 6 addresses these. No implementation, browser or installed-server verification.

Coder check: X17 — confirmed — `closeDrawer` only clears current state, while each asynchronous detail completion sets `state.open` again. Dropping all pending clicks could satisfy the previous negative check without delivering the retained selection. Draft 7 separates automatic latest-selection recovery from explicit cancellation.

Changes, round 6: X17 incorporated into draft 7. Only §10 changed. Explicitly verify both drawer recovery outcomes.

Round 7: architect — APPROVE — X17 separately verifies automatic recovery and cancellation. X1–X16 retained. No new architectural conflict or decision.
Round 7: producer — APPROVE — five verification requirements covered, X17 verifies both recovery outcomes, read-only scope preserved, no new dependency or owner decision.

Codex: round 7 — run acb74890-2988-4f69-8b56-2665fc0e5529
[NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.

**No significant issues found in 0549 draft 7.** X1–X17 retained. All five brief verification steps covered.

- **X18 · §§7, 10 · low · missing-test (suggestion)** — The stall check verifies the other tab responds but never switches projects in the stalled tab. A picker blocked by that tab’s pending board request could pass. Verify switching before releasing the stall.

**Coverage** — [codex] GPT-6 Codex session per runtime instructions. Independent model diversity unverified. Read the brief, launcher, reader, dashboard, UI and tests. `node --input-type=module -e` reproduced CRLF renderer timeouts and, with caching disabled in memory, two failed probes per check and missing-detail request. Draft 7 addresses both. Plan only, no implementation or browser verification. No retry.

**What's next?** Consider X18 during browser verification.

Coder check: X18 — confirmed — the existing page awaits the board response before rendering at `vendor/aiboard/index.html:204–219`. An independent picker must remain usable during that wait. Accept the suggested timing as execution guidance for the already required §7 slow-read picker and §10 switching checks. Switch the stalled tab before releasing its reader, separately from the drawer recovery scenarios. This exercises an existing requirement without changing the reviewed design, scope or verification obligations. No draft change.

Changes, round 7: None. Draft 7 stands. No significant issues reported. X18 recorded for browser verification.

Disagreement: none. No unresolved technical or product decisions. Owner authorization covered review resumption only.

Runtime evidence: All five resumed adversarial results and all eight new approver results reported `codex 0.177.4`, `gpt-6.3-astra`, model requested `(runtime default)`, exit 0, cancelled false, truncated false. The reviewer described its session identity as GPT-6. The dispatcher could not verify model diversity and supplied the warning preserved above. The authoring context identifies GPT-6 without a verified exact selector. Separate role processes do not establish independent models.

Consult evidence: Round 4 architect 94ada8f7-bbda-4018-9184-341bfa499c1c, producer 90814ee4-c997-4ee5-a8be-b517f723a7d8. Round 5 architect afa246bf-e969-422b-bad3-e46e28bd2d70, producer ad270d0c-6714-490c-b52c-8787e7edbf03. Round 6 architect 6e793e2d-69e3-4863-9498-89d1e65b60fe, producer 1b549141-3c50-418c-b21f-9e43a8ca98c5. Round 7 architect 170743d2-934b-45e7-bc0b-971d189f820f, producer 899e926e-7f10-4d51-877f-f74cf3c2f6f4. Each consultation used its original run ID through completion. No automatic retry.

Project evidence: Current 0549 brief checked directly. Prior reader contracts checked against `docs/board.md`, `bin/fkit-board.mjs`, `vendor/aiboard/index.html`, `test/board-reader-host.test.js`, `install.sh`, `CONTRIBUTING.md`, `package.json`, and [[systems/install-and-self-update]]. The test mapping requires `npm test` for the approved change surface. No permanent new test file proposed.

Note: 2 commit(s) touched `ai-agents/` since the wiki was last synced (`0b0d7992f3b9c3423ed6d23e0510c3dfb4c3359b`) — this answer may not reflect the latest changes. Consider running /fkit-wiki-sync.

Problems: Historical collection failure, failed preparation and timed-out resumption preserved above. Required missing pass now returned usable findings. No further consult failures. Model diversity remains unverified. Preserve the partial-review warning and withhold agent closure.

Planning restriction: instructional. No source or planning files written. No implementation, installed-server verification, browser acceptance checks, npm suite, release checks or prove-red execution in this planning-only invocation. Existing working-tree edits preserved.

Owner approval: pending. No implementation approval received.
===PLAN-REVIEW RECORD END===

Presented: 2026-12-16 12:25:20 UTC
Owner decision: “Approve draft 7 and implement 0549” — 2026-12-16, live Codex driver question answered in text via Dot, recorded 2026-12-16 14:15:52 UTC. Only 0549 implementation and checks. No automatic startup, 0553, 0554 or agent closure.
