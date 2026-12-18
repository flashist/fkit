## Attempt 1 — 2026-12-17

===PLAN-REVIEW RECORD BEGIN===
Switch line: Plan review: on — the default for fkit-sprint-ship-loop runs (owner ruling 2026-10-24, ADR-059), run ai-agents/sprints/sprint-15.md started 2026-12-17T10:02:26Z

Times (UTC): 2026-12-17.
Round 1: drafted 10:08:18. Architect asked 10:08:29, returned 10:09:41. Producer asked 10:08:29, returned 10:10:10. Codex deferred until both approvals.
Round 2: revised by 10:10:36. Architect asked 10:10:36, returned 10:12:06. Producer asked 10:10:36, returned 10:12:06. Codex 10:12:11–10:14:36.
Round 3: revised 10:15:14. Architect asked 10:15:14, returned 10:16:11. Producer asked 10:15:14, returned 10:16:38. Codex 10:16:43–10:18:26.
Round 4: revised 10:19:00. Architect asked 10:19:00, returned 10:20:25. Producer asked 10:19:00, returned 10:20:25. Codex 10:20:30–10:22:20.
Round 5: revised 10:22:35. Architect asked 10:22:35, returned 10:23:35. Producer asked 10:22:35, returned 10:23:53. Codex 10:23:59–10:25:38.
Record returned: 10:25:44 UTC.

Classification: product change — interactive launch can expose project data locally and changes reader lifetime.

Model evidence: active coder turn_context gpt-6.3-astra. Architect, producer and adversarial dispatcher reports all gpt-6.3-astra, Codex 0.177.4, exit 0, uncancelled, untruncated. Runtime-default model requested. All four adversarial passes returned usable source-based reasoning. Same-model evidence confirms incomplete diversity. Preserve Codex unavailable independent-review gate.

Round 1: architect — CHANGES REQUESTED — automatic recovery could switch unscoped A requests to B. Form invocation precedes validation and proves neither delivery nor acceptance. Separate implementation approval required.
Round 1: producer — APPROVE — covers all five verification groups, conditional readiness gate and preserved sprint boundaries.
Changes, round 1: Automatic-origin readers refuse unscoped project reads across restart. Root form requires completed validated answered response. Added recovery and failed-form checks, clarified identity timing, isolation and cleanup. Addresses architect 1–3.

Round 2: architect — APPROVE — prior blockers resolved, readiness and cleanup explicitly unverified.
Round 2: producer — APPROVE — consent, eligibility, isolation, cleanup and manual coexistence covered.
Changes, round 2: Added parallel pre-setup identity probes with positive qualification checks, re-admission following liveness expiry on an existing reader, and rejection of embedded NUL before framing. Addresses X1–X3.

Round 3: architect — APPROVE — X1–X3 resolved in design with shared selector contract preserved.
Round 3: producer — APPROVE — verification includes negative controls, recovery and malformed records. No additional product decision.
Changes, round 3: Replaced launcher filesystem probes with disposable system stat child and explicit cancellation. Freeze the executing reader bundle across in-place updates. Added stalled-exit and installed replacement verification. Addresses X4–X5.

Round 4: architect — APPROVE — X4–X5 resolved in design, earlier safeguards retained.
Round 4: producer — APPROVE — all five brief verification groups covered, no additional blocking question.
Changes, round 4: Refuse pipelined reads, track generations until flush, destroy unfinished responses on revocation, add expiry tests. Preserve byte order and test Unicode ties. Addresses X6–X7.

Round 5: architect — APPROVE — queued disclosure and selector ordering addressed, all prior safeguards intact.
Round 5: producer — APPROVE — consent, project isolation, cancellation, recovery and manual compatibility covered. Separate owner approval mandatory.
Changes, round 5: None. Both approvers accepted the exact final text. Final adversarial pass confirmed X1–X7 addressed and reported no significant issues.

Disagreement: No unresolved design dispute. Applied all supported findings. Owner decision remains outstanding. Approval of scoping does not release the implementation gate.

Codex: round 2

[NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.

- **X1 · Plan §2 · `codex/fkit.mjs:377,414`, `codex/settings.mjs:64–75` · medium · correctness** — Normal pre-setup launch reads settings under `.fkit`, supplying no `ai-agents` identity. Define how the nonblocking pin is obtained before setup and prove ordinary consenting launches actually qualify. Otherwise the skip rule can disable automatic access entirely.
- **X2 · Plan §§8,11 · Brief “What to build” — “including quiet sessions” · medium · error-path** — A suspended launcher can lose its claim while B keeps the reader alive. Recovery specifies reader crashes only. Require fresh admission after liveness expiry for a surviving role and test resume against the still-running reader.
- **X3 · Plan §5 · `claude/skills/fkit-status/dashboard.sh:121,235,464–467` · medium · correctness** — Sprint lines can contain embedded NUL bytes, making the proposed framing ambiguous. Reject such input before framing and verify that malformed records cannot shift another sprint’s identity or status.

**[codex] — Model diversity unverified.** Codex GPT-6, exact model ID unavailable for comparison with reported coder `gpt-6.3-astra`. Read and reasoned only across the revised plan, brief, launcher, reader and dashboard. No tests, launches or second CLI.

Coder check: X1 — confirmed — `loadSettings` and `contained` check the settings path. No pre-setup tree identity exists. Added explicit collection alongside setup preparation and repeated positive qualification checks. Refined under X4.
Coder check: X2 — confirmed — a surviving reader need not restart after losing one project. Added expiry and resume recovery against B’s existing reader, fresh verification and ID renewal after removal.
Coder check: X3 — confirmed — captured sprint text is input data. A NUL separator needs unambiguous framing. Added pre-framing rejection and malformed-record isolation checks.

Codex: round 3

[NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.

**[NOT model-diverse — INCOMPLETE]** Both sessions report `gpt-6.3-astra` in `turn_context`.

- **X4 · Plan §§2–3,11 · `codex/fkit.mjs:435,443` · medium · error-path** — Discarding late `lstat` results leaves outstanding filesystem requests keeping Node alive. A stalled pin can prevent launcher exit after role termination or menu cancellation. Require bounded exit with the probe still stalled.
- **X5 · Plan §§4–6,8 · `install.sh:75–83,94–99`, `bin/fkit-board.mjs:364,1280–1281` · medium · regression** — An in-place update replaces the dashboard and reader while the live server retains its startup fingerprint. Subsequent child launches can execute incompatible code under the old fingerprint. Require version consistency through child startup and test replacement during a live session.

**Coverage — [codex]** Same-model pass. Read and reasoned through the revised plan, brief and relevant source only. No launches, tests, edits or second CLI. Prior X2 and X3 addressed. X4 concerns the revised X1 mechanism.

Coder check: X4 — confirmed — `codex/fkit.mjs:435,443` relies on normal process termination. Ignoring a pending filesystem result does not cancel its underlying operation. Replaced probes with disposable stat child, teardown and bounded-exit verification.
Coder check: X5 — confirmed — `install.sh:75–83,94–99` replaces installed runtime and reader files. The reader fingerprints bytes once but loads later workers and dashboard from paths. Added immutable startup bundle, matching executable fingerprint and update-during-service checks.

Codex: round 4

[NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.

[NOT model-diverse — INCOMPLETE] Coder reports `gpt-6.3-astra`. This Codex session identifies as GPT-6, exact variant unverified.

- **X6 · Plan §§7–8,11 · `bin/fkit-board.mjs:1131–1137,1165–1172` · medium · security** — `res.end()` can queue A’s response behind a stalled earlier HTTP request on the same connection. A can expire while B keeps the reader alive, then the queued bytes can reach the client. Require revocation of unsent responses and test pipelined requests across expiry.
- **X7 · Plan §§5,10 · `bin/fkit-board.mjs:234,283`, `claude/skills/fkit-status/dashboard.sh:75,462,529–533` · low · correctness** — JavaScript’s default filename sort differs from the dashboard’s byte order for some Unicode names. Feeding that order into the selector can reverse a same-identity tie and change which active marker wins. Require byte-ordered input and a Unicode parity fixture.

[codex] Read and reasoned only. Reviewed all revised sections and X1–X5 against source and brief. No implementation, launches, tests or second CLI.

Coder check: X6 — confirmed — `startServer` calls `res.end()` without tracking unfinished response ownership. Added single-read connections, refusal of pipelines, generation tracking through flush, cancellation and stalled-response tests. Bytes transferred to the OS remain outside revocation.
Coder check: X7 — confirmed — `entries()` uses JavaScript default sorting. Dashboard uses `LC_ALL=C` and first-wins ties. Require byte-ordered capture and a Unicode parity case in the existing selector suite.

Codex: round 5

[NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.

[NOT model-diverse — INCOMPLETE] Both turn contexts report `gpt-6.3-astra`.

No significant issues found in revised 0556 §§1–11. X1–X7 addressed in the plan.

[codex] Read and reasoned against the brief and source only. No launches, tests or second CLI. Runtime guarantees remain unverified.

Coder check: No new findings. Exact final plan retained. All seven earlier findings have explicit implementation and verification dispositions.

Problems: No denied, failed or malformed consultations. All four adversarial consultations returned a partial verdict because diversity was unverified by their dispatcher. Actual reported identities confirm the same model. No independent model-diverse review. No owner implementation approval received. No plan record persisted by this worker.
===PLAN-REVIEW RECORD END===


Supplemental adversarial review of 0556 draft 3 by a separate typed fkit-adversarial-reviewer in a read-only sandbox, fresh local copy with working tree contents matched (1,935 files). The CLI header and per-session turn_context confirm gpt-6.2-sol, session 01a28381-ee12-7780-8871-b260e1f7712f, versus gpt-6.3-astra for the originating coder, session 01a28376-1e09-7f53-bb7f-9a29d1337c36. The reviewer's self-reported uncertainty below is preserved. IDs local to this pass. Draft sent via codex-port-d5b673d3-f596-4be7-8e3b-510891efce79-adversarial-prompt.md with hop attribution adjusted to direct consult. Check against the most recent draft before acting. No owner approval, applies to planning only.

- **X4 · Plan §2 · `codex/fkit.mjs:435,443` · medium · error-path** — Discarding a late `lstat` result leaves the filesystem request active. A stalled pre-pin can keep the launcher alive after the role exits. Isolate the probes or explicitly bound launcher exit, and verify exit while a probe remains stalled.
- **X5 · Plan §§2–3 · `codex/fkit.mjs:312–314` · medium · correctness** — The CLI receives a pathname for its working directory. If that pathname is replaced between the launcher’s pin check and the CLI entering it, then restored before admission, readiness can come from a different directory while the original pin still passes. Require physical cwd identity from the launched process before accepting readiness.
- **X6 · Plan §8 · `bin/fkit-board.mjs:1131–1136,1179–1185` · medium · error-path** — A slow client can keep an active HTTP response open when the last claim disappears. Closing the listener and destroying idle keepalives and upgrade sockets leaves that response able to hold the reader open. Track and close active HTTP sockets during final teardown.
- **X7 · Plan §5 · `bin/fkit-board.mjs:233–234`; `claude/skills/fkit-status/dashboard.sh:462,497–505` · low · correctness** — The selector takes the first same-identity candidate in Bash byte order. Reusing the Node listing’s default sort for framed input can reverse that order for Unicode filenames and change the selected sprint. Require byte ordering and a parity case that distinguishes the two sorts.

[codex] Read the full revised plan, brief and relevant source. Findings are based on reading and reasoning only. No tests or second CLI. Coder `turn_context` was supplied as `gpt-6.3-astra`. Exact reviewer model evidence is unavailable in this session, so diversity remains unverified.


Supplemental independent plan review of exact draft 5, 2026-12-17. Launch header plus session turn_context confirmed gpt-6.2-sol 01a2838a-5599-75d0-9701-adb65809f248. Supplied exact text matched returned coder draft in full. The reviewer's own uncertainty is retained. This supplements the original same-model review. No code review or verification implied.

- **Supplemental X5 · Plan §§2–3, 11 · `codex/fkit.mjs:312–314` · medium · correctness** — The CLI receives a pathname for its working directory. If that pathname is replaced between the launcher’s pin check and the CLI entering it, then restored before admission, readiness can come from a different directory while the original pin still passes. Require physical cwd identity from the launched process before accepting readiness. **Still open:** §3 binds the proof to the configured root without requiring the CLI’s actual directory identity. Make the swap-and-restore window explicit in §11.
- **X8 · Plan §§6–8, 11 · `bin/fkit-board.mjs:819–828` · medium · concurrency** — If A1 owns the probe grants for validation shared with A2, cancelling A1 revokes those grants and can strand A2. The current registry keeps shared validation alive while any waiter remains. Specify how A2 continues or restarts validation under its own grants, and exercise cancellation during a shared probe.
- **X9 · Plan §§7–8, 11 · `bin/fkit-board.mjs:1131–1137,1179–1185` · medium · error-path** — An accepted connection with incomplete headers has no request or response to track. It can outlive the 10-second shutdown bound if teardown closes only the listener, keepalives, upgrades and tracked responses. Require final teardown to destroy every accepted socket, and check rebind with an incomplete request still open.

Primary prior X1–X7 are addressed in the draft. Supplemental X4 is addressed by disposable pin probes and stalled-exit checks in §§2 and 11. Supplemental X6’s active-response case is addressed through flush in §7. X9 covers the earlier connection phase. Supplemental X7 is addressed by byte ordering and the Unicode parity case in §§5 and 10.

[codex] Read the full revised 0556 plan, brief and relevant source. Findings are based on reading and reasoning only. No tests or second CLI. Coder `turn_context` was supplied as `gpt-6.3-astra`. Exact reviewer model evidence is unavailable for this run. **Model diversity remains unverified.**


## Coder addendum for supplemental review · pending decision

NEEDS-DECISION {
  question: "Should automatic board access require --session-board on every invocation, or allow revocable consent once per physical project?",
  options: [
    "Require --session-board every invocation. Omission grants no access.",
    "Allow revocable project consent. Subsequent eligible ordinary launches participate until revoked."
  ],
  recommendation: "Await the owner's existing decision through Lead. Neither option selected.",
  context: |
    - **Three confirmed gaps** — supplemental X5, X8, X9. Exact amendments below.
    - **Three already addressed** — supplemental X4, X6, X7. Preserve existing safeguards.
    - **2026-12-17 10:31:06 UTC** — planning-only addendum against draft 5, HEAD `5e3c17d`. No new review round, approval, writes, tests, launches, commits or pushes.
    - **Coverage** — retain the original same-model warning and supplied Sol reports verbatim in the carried record. Lead supplied distinct-model evidence for Sol. This worker did not independently inspect those session records. Combined revision remains unreviewed.

    ### Exact draft amendments

    **Supplemental X5 — CONFIRMED, both Sol passes.**

    `codex/fkit.mjs:269,312–314` passes both Codex `--cd` and process cwd by pathname. `codex/hook.mjs:257–266` and `codex/server.mjs:234–236` establish event context without proving the actual CLI directory. Brief `0556:33–39` requires the session's physical project.

    §2 replace `Compare after setup, at CLI spawn and on admission/recovery.` with:

    > Compare after setup, against the directory actually entered by the launched CLI, and on admission/recovery. A pathname checked before spawn or resolved again afterwards cannot establish the CLI's physical cwd.

    §3 insert after `Preserve hook trust and Stop decisions.`:

    > Bind readiness to the actual live root CLI process and its physical working directory. Obtain device/inode evidence from the entered directory itself, independently of the configured root string. Verify the CLI's effective cwd at readiness, including any Codex --cd transition, using a bounded disposable OS process probe tied to the actual CLI process lifetime. Prove the process attribution and directory observation on each supported runtime and platform before enabling this path. A wrapper PID, environment variable, event pathname, or hook/MCP cwd without demonstrated inheritance is insufficient. Reject mismatches, ambiguous descendants, process replacement, exit, unavailable evidence and late replies. Never fall back to re-statting the configured pathname. Keep role execution independent of the probe and retain the verified identity for recovery.

    §11 insert after `Hold a pin probe through menu cancellation and role exit, require prompt launcher exit and bounded cleanup.`:

    > For both runtimes, pause after the final launcher pathname check, substitute B at A's path, let the CLI enter B, restore A before readiness and admission, then emit an otherwise qualifying root event. Assert no automatic claim or publication for either project even though A's original pins match again. Repeat with a genuine matching cwd as the positive control, an intermediate wrapper, unavailable or stalled process observation, CLI exit during observation and a late successful reply. Verify prompt role interaction and bounded launcher exit throughout.

    **X8 — CONFIRMED.**

    `bin/fkit-board.mjs:814–831,855–874` shares pending validation and retains live waiters. Draft §7 introduces connection-specific grants. Sharing the first client's grants would undermine the existing waiter guarantee. Brief `0556:40–43,52–61`.

    §6 replace `Pending reservations coalesce validation by physical identity but each session has its own live socket and generation.` with:

    > Coalesce bounded project preparation and identity validation by physical identity under one pending reservation and one staged project ID. Each session has its own live control socket, generation, deadline, probe grants and confirmation. Share no connection-owned probe result. Keep shared preparation alive while any eligible waiter remains. Serialize final publication against the reservation so concurrent successful sessions attach to one entry.

    §7 insert after `Drop late frames/results and revoke on disconnect.`:

    > On cancellation, expiry or disconnect, revoke only that waiter's grants and abort its outstanding probes. Other live waiters continue or restart their complete scoped probe sequence with fresh grants of their own within their original deadlines. Never transfer a grant or confirmation. Discard unpublished preparation only after its last waiter disappears. Retain separately confirmed and manual claims. Ignore late completion from a retired generation even after another waiter publishes.

    §11 insert after `Interrupt bind, validation, join and confirmation, lose replies, kill role, launcher and reader, measure cleanup bounds, surviving sessions and restart including B recovering first after A disappears, old scoped and unscoped reads refused.`:

    > On cold and warm A1+A2 joins, hold A1 during each scoped probe with A2 waiting, disconnect or expire A1, and release its late result before and after A2 confirms. Require A1's grants and confirmation to fail, A2 to complete independent probes and confirmation within its original deadline, exactly one A entry and uninterrupted B. Repeat with both waiters lost before confirmation, verify no new publication or leaked reservation, then admit a fresh session. Repeat against an existing manual A claim and preserve its ID and access.

    **X9 — CONFIRMED. Supplemental X6 active-response case already addressed by §7.**

    `bin/fkit-board.mjs:909–925,1129–1137,1179–1185` tracks upgraded sockets and handles parsed requests. No accepted-socket inventory covers incomplete headers. Cleanup currently starts on server close. Brief `0556:40–43,57–61`.

    §8 replace `stop listening immediately after final obligation, destroy keepalives/upgrades and reap owned helpers within 10 s of abandonment on a scheduling host.` with:

    > Track every accepted TCP socket from the server connection event until socket close, before HTTP parsing or upgrade. On final obligation loss or empty-start timeout, enter terminal shutdown, stop listening immediately, reject racing accepts and destroy every remaining accepted socket, including silent connections, incomplete headers, active or stalled responses, keepalives, probes and upgrades. Begin cancellation and helper cleanup without waiting for the server close event. Complete reader exit and owned helper cleanup within 10 s of abandonment on a scheduling host. During individual project revocation retain §7's generation-scoped cancellation and preserve unrelated live obligations.

    §11 insert after `Pipeline and stall reads across expiry, verify no queued A disclosure while independent B reads continue.`:

    > Hold separate accepted TCP connections silent, mid-header, during a stalled large response, idle after a request and mid-upgrade. Remove the final obligation without closing clients. Verify server-side connection termination, reader and helper exit within the approved bound and successful immediate port rebind after shutdown. Repeat for empty automatic startup timeout. With B or a manual controller still live, verify A's revocation preserves unrelated access.

    ### Exact automated-test amendment

    §10 insert after `Adapt thread-specific fixtures and prior internal-link expectations without losing move, timeout, cache or isolation coverage.`:

    > In test/codex-runtime.test.js extend the external CLI fixtures for matching versus substituted-and-restored physical cwd, wrapper attribution, missing evidence, late evidence after exit and stalled-probe cancellation. In test/board-reader-host.test.js exercise independent connection-bound grants under simultaneous same-project joins, first-waiter loss and late completion, all-waiter loss, preserved manual claims, and final shutdown with raw silent, partial-header, stalled-response and upgrade sockets still open. Assert scoped HTTP outcomes, process exit, socket closure and successful rebind. In test/dashboard-contract.test.js use two In progress files with the same H1 identity and filenames differing at U+E000 versus U+10000, plus a lower active sprint. Put the active marker on each twin in turn. Require the U+E000 candidate to win the byte-order tie, the losing marker to be ignored, and identical active, board, candidate and collision records from normal and framed selectors. Use external synchronization and bounded event deadlines, no fixed sleeps or product-only test switches.

    Existing test anchors — `test/codex-runtime.test.js:17–43`, `test/board-reader-host.test.js:68–78,791–823`, `test/dashboard-contract.test.js:3421,3593`. `CONTRIBUTING.md:65–85,103–111` supports shipped-process checks and the existing test-file boundary.

    Retain §10 commands, including `node --test test/board-reader-host.test.js test/codex-runtime.test.js test/dashboard-contract.test.js`, `npm test` and `git diff --check`. Retain existing skips and installed checks. None executed.

    ### Remaining dispositions

    | Sol finding | Coder check | Disposition |
    |---|---|---|
    | Supplemental X4 | `codex/fkit.mjs:425–435,443` relies on normal process termination. Outstanding pin work could delay exit. | Confirmed risk. Already covered by disposable stat child, cutoff, kill/unref and stalled-exit checks in §§2,11. |
    | Supplemental X6 | `bin/fkit-board.mjs:1131–1137,1165–1172` sends responses without tracking unfinished ownership. | Confirmed risk. Existing §7 covers active responses through flush. X9 extends final teardown to every accepted socket. |
    | Supplemental X7 | `bin/fkit-board.mjs:233–234,279–285` uses default JS sorting. `claude/skills/fkit-status/dashboard.sh:75,462,497–505,529–546,554–573` requires byte-order first-wins selection. | Confirmed risk. §§5,10 already address it. Exact discriminating fixture specified above. |

    No change to primary X1–X7 dispositions. No placement or dependency changes. `ai-agents/sprints/sprint-15.md:16–26` keeps 0554 blocked pending separate approval, implementation and verification.

    Wiki context — `[[systems/role-locked-sessions]]`, `[[decisions/adr-057-fkits-tests-cover-shipped-script-behaviour-only]]`, `[[decisions/adr-058-the-read-only-board-reader-ships-to-every-fkit-user-as-fkit-board-ahead-of-the-merge]]`. Current lifecycle evidence comes from the brief, source and 0553 assessment. Consider `/fkit-wiki-ingest` for that assessment.

    Note: 3 commit(s) touched `ai-agents/` since the wiki was last synced (`0b0d7992f3b9c3423ed6d23e0510c3dfb4c3359b`) — this answer may not reflect the latest changes. Consider running /fkit-wiki-sync.

    **What's next?**

    Lead awaits the existing consent answer, then combines these amendments with that decision and resumes full classification, approvals and adversarial review. Implementation remains unapproved.
}


## Continuation of attempt 1 — default on, rounds 6–12

===PLAN-REVIEW RECORD BEGIN===
Switch line: Plan review: on — the default for fkit-sprint-ship-loop runs (owner ruling 2026-10-24, ADR-059), run ai-agents/sprints/sprint-15.md started 2026-12-17T10:02:26Z

Continuation: Original rounds 1–5 record returned 2026-12-17 10:25:44 UTC, supplemental Sol reports and coder addendum 10:31:06 UTC retained by Lead. Historical same-model warning preserved.

Times (UTC): 2026-12-17.
Round 6: drafted and both asked 11:02:42. Architect returned 11:04:28, producer 11:04:21. Codex 11:04:32–11:07:49.
Round 7: revised and both asked 11:08:48. Architect and producer returned 11:10:28. Codex 11:10:33–11:13:27.
Round 8: revised and both asked 11:14:04. Architect and producer returned 11:15:44. Codex 11:15:48–11:19:00.
Round 9: revised and both asked 11:19:20. Architect and producer returned 11:20:52. Codex 11:20:55–11:25:41.
Round 10: revised and both asked 11:25:58. Architect returned 11:27:29, producer 11:27:30. Codex 11:27:34–11:31:11.
Round 11: revised and both asked 11:31:40. Architect returned 11:33:11, producer 11:33:22. Codex 11:33:26–11:37:04.
Round 12: revised and both asked 11:37:21. Architect and producer returned 11:38:53. Codex 11:38:57–11:44:14.
Record returned: 11:44:35 UTC.

Classification: product change — ordinary interactive launches expose project data locally by default, introduce a setting and change reader lifetime. Reaffirmed every round.

Disagreement: Consent settled 2026-12-17 via direct live owner chat to Lead. Lead offered «включить AI Board по умолчанию для всех проектов и предусмотреть возможность отключения через настройки FKit. Тогда никаких дополнительных вопросов при запуске не потребуется» subject to project isolation and background cleanup. Owner chose «Давай реализуем 3й вариант, как ты предложил». No exact owner-message timestamp supplied. Separate implementation approval outstanding. No remaining product preference required.

Model evidence: coder gpt-6.3-astra. Every architect and producer gpt-6.3-astra. Every adversarial-reviewer gpt-6.2-sol requested and reported. All 21 consultations Codex 0.177.4, exit 0, uncancelled and untruncated. Verified matching turn_context and full plan bodies. Adversarial session IDs in order:
R6 01a283ac-e637-7ef1-a83f-adb550c5a71e
R7 01a283b2-6567-78a3-be42-55f6efa26542
R8 01a283b7-3860-78c2-9a72-85f08e5b8f8e
R9 01a283bb-eb70-7120-abe8-d6afaa727e2b
R10 01a283c1-fb55-7771-80fc-b4b196737248
R11 01a283c7-60b1-71b1-8f05-bdeb028f9cc3
R12 01a283cc-70a1-7253-9462-b452929d1f94

Round 6: architect — APPROVE — default-on ruling, project isolation, independent admission and teardown supported. Require actual CLI identity through renewal.
Round 6: producer — APPROVE — all five verification groups, separate approval and sprint boundaries preserved.
Changes, round 6: Applied owner ruling and supplemental X5/X8/X9. After review, addressed R6 X1–X4 and architect renewal reminder in round 7.

Round 7: architect — APPROVE — completion evidence and continuous CLI identity required. Nonblocking reminder about installation completeness if helper becomes mandatory.
Round 7: producer — APPROVE — settings, oversized data, surviving wrappers and readiness gates covered.
Changes, round 7: Added raw settings-root checks, clean-profile readiness, post-decision proof, ongoing CLI observation and pre-IPC limits. After review, addressed R7 X1–X4 and kept helper optional in round 8.

Round 8: architect — APPROVE — physical-directory writes, CLI-confirmed readiness, bounded construction and socket pressure covered.
Round 8: producer — APPROVE — all brief verification requirements retained, decision history reconciled.
Changes, round 8: Added held-directory writes, CLI-confirmed form delivery, allocation limits, pre-routing quotas and optional helper verification. After review, addressed R8 X1–X2 in round 9.

Round 9: architect — APPROVE — append-only saving and project quotas through actual socket close address identified races.
Round 9: producer — APPROVE — default-on scope, recovery and all five verification groups retained.
Changes, round 9: Added append-only ignore handling for board settings and per-project serving capacity. After review, addressed R9 X1–X2 in round 10.

Round 10: architect — APPROVE — early physical identity and setup append changes supported.
Round 10: producer — APPROVE — owner ruling and verification scope preserved.
Changes, round 10: Captured checkout identity before model settings, extended append-only behavior to Codex skills setup. After review, addressed R10 X2 in round 11. Declined scope expansion for R10 X1 with evidence.

Round 11: architect — APPROVE — both early pins, existing setup-work reuse and separate shell risk supported.
Round 11: producer — APPROVE — existing shell risk remains separate, no material scope gap.
Changes, round 11: Required both checkout and ai-agents identity before model settings. After review, addressed R11 X1–X2 in round 12.

Round 12: architect — APPROVE — readiness gates, containment, independent claims, revocation and manual coexistence supported.
Round 12: producer — APPROVE — Git-local preferences and clean interpreter environments address both preceding findings.
Changes, round 12: Added actual Git visibility checks and isolated board-owned interpreter launches. Retained exact round 12 text after final pass. X1 and X2 identify implementation cases already governed by §§2,5,11,13,15. Dispositions below.

Codex: round 6

- **X1 · high · security · Plan §§2, 4** — The raw-root check covers automatic launches, but the settings command can lose the raw path before it checks for links. Today `--root` is normalized before containment runs, so a symlink followed by `..` can make `off` succeed in one checkout while the intended checkout stays default-on. Validate the raw root before any settings write. [codex/fkit.mjs:67](/private/tmp/fkit-0556-plan.9qY7YkLR/check/codex/fkit.mjs:67) · [codex/settings.mjs:9](/private/tmp/fkit-0556-plan.9qY7YkLR/check/codex/settings.mjs:9)
- **X2 · medium · correctness · Plan §§3, 13** — A clean Codex profile can complete an ordinary text-only session without either readiness signal. Stop requires local hook trust, and the MCP path requires an answered form. Both menu and direct launches could pass verification with pretrusted hooks while ordinary launches on a clean profile never publish. [codex/README.md:85](/private/tmp/fkit-0556-plan.9qY7YkLR/check/codex/README.md:85) · [codex/server.mjs:234](/private/tmp/fkit-0556-plan.9qY7YkLR/check/codex/server.mjs:234)
- **X3 · medium · correctness · Plan §3** — A datagram sent from inside Stop can reach the launcher before the CLI accepts the Stop outcome. A block or interruption after the relay can therefore publish a board before the required successful turn. The existing hook can emit its own decision and see a prior block, but it has no post-decision acknowledgement. [codex/hook.mjs:260](/private/tmp/fkit-0556-plan.9qY7YkLR/check/codex/hook.mjs:260)
- **X4 · medium · concurrency · Plan §§6, 8, 10–11** — Bounding child lifetime leaves the shared listener exposed to unbounded result size. The reader loads a whole worklog and the listener serializes the whole result synchronously. A large regular worklog can stall revocation and other projects during IPC decoding or JSON serialization. The byte bound needs to apply before results reach the shared listener. [bin/fkit-board.mjs:548](/private/tmp/fkit-0556-plan.9qY7YkLR/check/bin/fkit-board.mjs:548) · [bin/fkit-board.mjs:1134](/private/tmp/fkit-0556-plan.9qY7YkLR/check/bin/fkit-board.mjs:1134)

**Coverage [codex]** — Session identifies as Codex/GPT‑6. Caller model unavailable for comparison. Read and reasoned from the Round 6 plan and repository files. No behavioral checks executed.

Coder check: R6 X1 — confirmed — parse resolves the root before contained sees it. Added original-component checks for settings before writes.
Coder check: R6 X2 — confirmed — codex/README.md documents optional hook trust. Added independent native completion evidence and clean-profile text-only qualification.
Coder check: R6 X3 — confirmed — hook.mjs can block before final acceptance. Stop is only a hint. Require final successful CLI evidence.
Coder check: R6 X4 — confirmed — taskDetail loads complete worklogs and listener serializes data. Added bounded input, child encoding and shared output credits.

Codex: round 7

- **X1 · §2 · high · security** — Reusing `configure`’s path-based writes leaves a race after the final root check. If the checkout or `.fkit` is replaced before the temporary file is opened or renamed, the command can change another checkout’s automatic exposure setting. The `link/..` test covers a preexisting alias and misses this write-time swap. [codex/fkit.mjs](/private/tmp/fkit-0556-plan.9qY7YkLR/check/codex/fkit.mjs:138) · [codex/settings.mjs](/private/tmp/fkit-0556-plan.9qY7YkLR/check/codex/settings.mjs:24)
- **X2 · §3 · medium · correctness** — `questions.ask()` resolves after validating the form answer, before the MCP tool result reaches Codex. If the result is canceled or its pipe closes while the CLI stays live, the proposed datagram can publish the board without a completed tool call. Require CLI-side completion evidence for the form path. [codex/owner-question.mjs](/private/tmp/fkit-0556-plan.9qY7YkLR/check/codex/owner-question.mjs:106) · [codex/server.mjs](/private/tmp/fkit-0556-plan.9qY7YkLR/check/codex/server.mjs:234)
- **X3 · §6 · high · error-path** — The input and pre-IPC byte caps leave response construction unbounded. The snapshot builds a separate task-ID array for every sprint file, and duplicate sprint IDs are allowed with a warning. Ten thousand small files claiming one sprint with ten thousand tasks can create 100 million array entries before encoding, exhausting memory and jeopardizing B before A reaches the response cap. [bin/fkit-board.mjs](/private/tmp/fkit-0556-plan.9qY7YkLR/check/bin/fkit-board.mjs:442) · [bin/fkit-board.mjs](/private/tmp/fkit-0556-plan.9qY7YkLR/check/bin/fkit-board.mjs:480)
- **X4 · §§8, 11 · medium · concurrency** — Tracking all sockets makes teardown possible, but the existing capacity limit counts upgrades only. While B keeps the listener alive, silent or partial-header connections can consume descriptors before project fairness or output credits apply. Bound pre-routing connections and verify B can still open a new connection under that load. [bin/fkit-board.mjs](/private/tmp/fkit-0556-plan.9qY7YkLR/check/bin/fkit-board.mjs:909) · [bin/fkit-board.mjs](/private/tmp/fkit-0556-plan.9qY7YkLR/check/bin/fkit-board.mjs:1129)

**Coverage [codex]** — Session identifies as GPT-6-based. Exact CLI model ID and model diversity are unverified. Reviewed Round 7 against the brief and source by reading and reasoning only. No tests, launches, builds, writes, or status changes.

Coder check: R7 X1 — confirmed — atomicWrite resolves mutable ancestors for temp creation and rename. Added relative writes from held verified parents and substitution checks.
Coder check: R7 X2 — confirmed — server.mjs sends the result after questions.ask resolves. Require matching successful native CLI tool completion.
Coder check: R7 X3 — confirmed — readBoards filters members and maps IDs per file. Added shared indexing and allocation budgets before duplicate expansion.
Coder check: R7 X4 — confirmed — acceptJoins limits upgraded sockets only. Added pre-routing bounds, deadlines, pressure handling and independent B verification.

Codex: round 8

- **X1 · §2 · medium · concurrency.** The `.gitignore` version check and rename leave a race with ordinary setup. Setup can append its managed ignore rules between those operations, then the settings save can erase them and still report success. Holding the directory prevents writes to a substitute checkout, but it does not coordinate writes inside the same checkout. [fkit-claude-init.sh:472](/private/tmp/fkit-0556-plan.9qY7YkLR/check/claude/fkit-claude-init.sh:472)
- **X2 · §§6, 11, 14 · medium · concurrency.** The plan budgets output bytes and sheds unrouted sockets, but leaves routed sockets without a per-project limit through close. A’s slow clients can occupy every serving slot after their reader jobs finish, so B’s fresh requests can be refused before output fairness applies. [fkit-board.mjs:752](/private/tmp/fkit-0556-plan.9qY7YkLR/check/bin/fkit-board.mjs:752) · [fkit-board.mjs:1164](/private/tmp/fkit-0556-plan.9qY7YkLR/check/bin/fkit-board.mjs:1164)

[codex] Reviewed the Round 8 plan, brief and relevant source by reading and reasoning only. No tests or launches. No CLI-reported model ID was available.

Coder check: R8 X1 — confirmed — initializer appends ignore rules. Replaced proposed whole-file settings rewrite with protected append and race verification.
Coder check: R8 X2 — confirmed — worker completion precedes HTTP socket completion. Bound each project’s serving sockets and credits through close with separate capacity.

Codex: round 9

- **X1 · §§2, 4, 13 · medium · concurrency** — The first root pin must precede the first project settings read. Today the launcher reads model settings before setup. With an explicit `--root`, a checkout swap between that read and the proposed pin can leave the CLI configured from A while every later pin, cwd, and HTTP check agrees on B, publishing B’s board. [codex/fkit.mjs](/private/tmp/fkit-0556-plan.9qY7YkLR/check/codex/fkit.mjs:377)
- **X2 · §§2, 4 · medium · concurrency** — The append-only rule needs to cover ordinary setup too. Setup still reads `.gitignore` and atomically replaces it when the Codex skills rule is missing, so an owner’s rule appended between that read and the rename is lost even when the settings writer uses `O_APPEND`. [codex/materialize.mjs](/private/tmp/fkit-0556-plan.9qY7YkLR/check/codex/materialize.mjs:136)

**[codex]** Runtime identifies GPT-6 as the base model. Exact CLI model and caller model were unavailable for comparison. Reviewed the plan, brief, and source by inspection only. No behavioral checks ran.

Coder check: R9 X1 — confirmed — loadSettings precedes setup. Moved physical root observation before settings, subsequently strengthened to both pins.
Coder check: R9 X2 — confirmed — materialize.mjs uses atomicWrite for its skills rule. Extended protected append discipline to that rule.

Codex: round 10

- **X1 · §§2, 4 · medium · concurrency.** Ordinary setup still invokes the shell initializer before the protected Codex skills-rule append. If `.gitignore` is swapped after the initial check, the initializer can append through a symlink into B or block opening a FIFO while the launcher waits synchronously. The setup protection needs to cover the initializer’s ignore writes too. [codex/materialize.mjs:126](/private/tmp/fkit-0556-plan.9qY7YkLR/check/codex/materialize.mjs:126), [claude/fkit-claude-init.sh:472](/private/tmp/fkit-0556-plan.9qY7YkLR/check/claude/fkit-claude-init.sh:472)
- **X2 · §§4–6 · medium · security.** The early pin covers the checkout, while `ai-agents/` first gets pinned after model settings load. If B’s real `ai-agents/` directory is moved into A during that gap, A’s root and CLI cwd still match, and the later checks can publish B’s data under A. The planned checkout-swap test misses this tree-only substitution. [codex/fkit.mjs:377](/private/tmp/fkit-0556-plan.9qY7YkLR/check/codex/fkit.mjs:377), [bin/fkit-board.mjs:640](/private/tmp/fkit-0556-plan.9qY7YkLR/check/bin/fkit-board.mjs:640)

**Coverage [codex]** · Read and reasoned from the Round 10 plan, brief, and repository files. No behavioral checks executed. Exact CLI model ID unavailable in this session.

Coder check: R10 X1 — confirmed existing risk, scope expansion declined — shell initializer already performs these synchronous writes independently of board participation. Settings saves never invoke setup. Both approvers accepted separate treatment.
Coder check: R10 X2 — confirmed — identify() uses both directory identities. Require both pins before model settings and exercise the tree-only substitution separately.

Codex: round 11

- **X1 · §2 · medium · correctness.** A literal `.fkit/` line can be overridden by a later negation, and it cannot hide an already tracked `.fkit/auto-board`. The save can report `off` as checkout-local while Git still manages the file. A branch switch can then remove it and silently restore default-on. Verify effective ignore and tracked status before reporting success in a Git checkout. [Initializer rule check](/private/tmp/fkit-0556-plan.9qY7YkLR/check/claude/fkit-claude-init.sh:473) · [Existing local-state guard](/private/tmp/fkit-0556-plan.9qY7YkLR/check/codex/consult-timeline.mjs:87)
- **X2 · §§8, 13–14 · medium · regression.** The fingerprint covers the shipped files, but the plan leaves inherited interpreter startup options unspecified. If A starts the shared reader with a `NODE_OPTIONS` preload and that file is later removed, B can match the fingerprint while its new helpers fail before running the frozen code. Isolate startup options for board-owned processes and cover that case outside the clean-profile check. [Helper launch](/private/tmp/fkit-0556-plan.9qY7YkLR/check/bin/fkit-board.mjs:714) · [Fingerprint](/private/tmp/fkit-0556-plan.9qY7YkLR/check/bin/fkit-board.mjs:1280)

**Coverage [codex]** · Runtime binding identifies Codex. Exact model ID unavailable. Read and reasoned from the brief, launcher, settings, and reader code. No tests or product launches.

Coder check: R11 X1 — confirmed — consult-timeline.mjs checks effective ignore and tracked state. Applied both safeguards to the preference, including negation and failure fixtures.
Coder check: R11 X2 — confirmed — fork inherits interpreter configuration outside the fingerprint. Added isolated board-owned interpreter startup and preload-removal verification.

Codex: round 12

- **X1 · §2 · [codex/consult-timeline.mjs:83](/private/tmp/fkit-0556-plan.9qY7YkLR/check/codex/consult-timeline.mjs:83) · medium · correctness** — The proposed Git checks need to account for case aliases. On case-insensitive APFS, a literal `git ls-files` check for `.fkit/auto-board` can miss tracked `.fkit/Auto-Board`, while the preference rename replaces that same file. Require the save to refuse this case before either write.
- **X2 · §§5, 11, 15 · [codex/fkit.mjs:302](/private/tmp/fkit-0556-plan.9qY7YkLR/check/codex/fkit.mjs:302) · medium · error-path** — Killing only the launcher can leave its CLI child alive. The launcher owns the sole control socket and recovery loop, so the reader revokes the claim on disconnect and the surviving CLI cannot rejoin. Define whether launcher death ends eligibility and test that case separately from CLI death and reader death.

**Coverage [codex]** — Read and reasoned from the 0556 plan, brief and relevant source. No tests or launches. Codex runtime confirmed by the session binding. Actual CLI model ID unavailable.

Coder check: R12 X1 — confirmed implementation hazard, existing requirement retained — §2 checks the actual preference path and refuses tracked state before edits. Literal-only matching would violate it. Include case-equivalent tracked paths in the existing tracking fixture, refuse before either write and fail closed on ambiguity. APFS behavior unmeasured.
Coder check: R12 X2 — confirmed consequence, existing ownership retained — §§5,11 require both live launcher control and current CLI evidence. Launcher death ends that registration even if its CLI survives. §15’s separate launcher-kill case must verify release without orphan rejoining. Only surviving launcher/CLI pairs recover. This preserves draft 5 §8.

Problems: No denied, failed, cancelled, truncated or malformed consultations. All required passes completed. Reviewer self-reported model uncertainty preserved verbatim. Dispatcher and session records independently establish distinct model IDs. No implementation approval received. No review record persisted by this worker.
===PLAN-REVIEW RECORD END===

Presented by Lead via AskUserQuestion (interactive owner form) at 2026-12-17 11:49:01 UTC. Exact round 12 plan, Git blob a59d1d3a81591eacd9d03fde92a2e50d953dd4a1 with final LF. All three final prompt bodies matched the presented text.

Owner approved via AskUserQuestion at 2026-12-17 11:49:11 UTC.

> Утвердить план №12 и реализовать 0556 с проверками и ревью (рекомендую)

Approval applies to 0556 plan 12, implementation, checks and review. The product decision is reflected in the brief and Sprint 15. Keep 0554 unstarted until verified delivery.
