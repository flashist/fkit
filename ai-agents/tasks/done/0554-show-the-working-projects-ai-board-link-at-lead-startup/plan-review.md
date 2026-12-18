## Attempt 1 — 2026-12-17

===PLAN-REVIEW RECORD BEGIN===
Switch line: Plan review: on — the default for fkit-sprint-ship-loop runs (owner ruling 2026-10-24, ADR-059), run ai-agents/sprints/sprint-15.md started 2026-12-17T15:16:55Z

Times (UTC): 2026-12-17.
Round 1: drafted 15:21:41. Architect asked 15:21:49, returned 15:23:13. Producer asked 15:21:49, returned 15:23:17. Codex deferred.
Round 2: revised 15:23:35. Architect asked 15:23:35, returned 15:24:15. Producer asked 15:23:35, returned 15:24:55. Codex 15:25:00–15:27:17.
Round 3: revised 15:27:47. Architect asked 15:27:47, returned 15:32:41. Producer asked 15:27:47, returned 15:29:48. Codex deferred.
Round 4: revised 15:32:48. Architect asked 15:32:48, returned 15:33:37. Producer asked 15:32:48, returned 15:34:19. Codex 15:34:22–15:36:38.
Round 5: revised 15:37:21. Architect asked 15:37:21, returned 15:38:55. Producer asked 15:37:21, returned 15:38:15. Codex deferred.
Round 6: revised 15:39:06. Architect asked 15:39:06, returned 15:42:50. Producer asked 15:39:06, returned 15:42:50. Codex 15:42:53–15:45:12.
Round 7: revised 15:45:35. Architect asked 15:45:35, returned 15:46:13. Producer asked 15:45:35, returned 15:46:57. Codex 15:47:00–15:50:00.
Round 8: revised 15:50:18. Architect asked 15:50:19, returned 15:51:07. Producer asked 15:50:19, returned 15:52:42. Codex 15:52:45–15:55:44.
Record returned: 15:56:01 UTC.

Classification: product change — new user-visible Lead message.

Model evidence: active coder turn_context `gpt-6.3-astra`. All architect and producer dispatcher reports `gpt-6.2-astra`. All adversarial dispatcher reports `gpt-6.2-sol`, with primary selected `gpt-6.3-astra`. Distinct actual coder and adversarial models. Typed approvers share a model. All 21 consultations returned usable output, Codex CLI 0.177.4, exit 0, uncancelled, untruncated. No fallback banner.

Round 1: architect — CHANGES REQUESTED — retain original pin.path and isolate lookup upgrades before control socket accounting.
Round 1: producer — APPROVE — pickup, timing, failure handling and installed acceptance match brief.
Changes, round 1: preserved pre-normalization path checks and separated four lookup slots from 48 controls, with contention tests. Answers architect 1–2.

Round 2: architect — APPROVE — both original requests resolved.
Round 2: producer — APPROVE — raw path, separate capacity and installed checks covered.
Changes, round 2: require visible nonempty completed greeting before discovery, reserve socket and output headroom. Answers Codex X1–X2.

Round 3: architect — CHANGES REQUESTED — reserve public queue capacity before enqueue.
Round 3: producer — CHANGES REQUESTED — same 15-job admission case.
Changes, round 3: lower marked queue ceiling to 12 and add 15-job refusal and admission check. Answers both approvers.

Round 4: architect — APPROVE — queue reservation and greeting safeguards accepted.
Round 4: producer — APPROVE — queue, activation and installed acceptance covered.
Changes, round 4: idle-only public reads supersede 12-job ceiling. Isolate marked cancellation from ordinary jobs. Preserve existing pre-header policy and document its limit. Answers Codex X1–X3.

Round 5: architect — CHANGES REQUESTED — protect arrivals during retirement and ordinary pages behind a marked read.
Round 5: producer — CHANGES REQUESTED — accept ordinary arrivals during marked retirement.
Changes, round 5: preserve arrivals and deadlines through retirement, ignore lone marked job for ordinary page selection, test both orders. Answers architect 1–2 and producer 1.

Round 6: architect — APPROVE — retirement, identity-pool and acceptance cases covered.
Round 6: producer — APPROVE — both ordinary arrival orders covered.
Changes, round 6: preempt lookup before ordinary job 15 and reserve public workers for current registered projects. Answers Codex X1–X2.

Round 7: architect — APPROVE — reverse-order queue pressure and last worker slot resolved.
Round 7: producer — APPROVE — both contention cases and acceptance covered.
Changes, round 7: retire cold unready worker on cancellation, preserve page fallback through drain, add independent supervisor for blocked child cleanup. Answers Codex X1–X3.

Round 8: architect — APPROVE — worker and page safeguards, independent cleanup and installed verification accepted.
Round 8: producer — APPROVE — activation, cancellation, fallback, cleanup and installed verification accepted.
Changes, round 8: none. Final implementation hazards checked against existing conditional fallback and original-deadline requirements. Detailed dispositions below.

Disagreement: no unresolved owner choice. Existing pre-header shedding preserved because lookup classification cannot precede header parsing without changing the shared listener contract. No implementation approval received.

Codex: round 2

- **X1 · §§2, 7–8 · `codex/board-session.mjs:239`, `:267`, `:355` · medium · regression** — A greeting that completes with empty text leaves 0556 watching for the next qualifying turn. If Lead makes the planned lookup on the first owner reply, even an empty tool result adds journal records that stop discovery, preventing a later text-only turn from activating the board.
- **X2 · §§4–5, 7 · `bin/fkit-board.mjs:1877`, `:1884` · medium · concurrency** — The four Upgrade slots leave control capacity intact, but the lookup’s public GETs share the same 32-socket per-project limit as staged admission probes. With 31 routed sockets open, a lookup GET can take the last slot and cause a same-project admission probe to fail with 503. The proposed stalled-Upgrade test never exercises that limit.

**[codex] Coverage** — Read and reasoned through the full revised plan, brief, launcher, observer, MCP server, reader and relevant tests. No behavioral execution.

Coder check: R2 X1 — confirmed — record() rejects tool records before readiness. Added positive greeting condition, skip discovery and test later activation.
Coder check: R2 X2 — confirmed — routed and reserve share public and staged consumption. Added lower marked limits and 31-socket test.

Codex: round 4

- **X1 · §§5–7 · `bin/fkit-board.mjs:1036`, `bin/fkit-board.mjs:1057`, `bin/fkit-board.mjs:1095` · medium · concurrency.** A marked read that has started keeps running after the lookup times out if an ordinary read is queued behind it. If the marked read stays stalled until the reader deadline, its timer stops the shared worker and fails the ordinary read. The 12-job cap leaves this failure possible with just two jobs.
- **X2 · §§5,7 · `bin/fkit-board.mjs:943`, `bin/fkit-board.mjs:1075` · medium · regression.** When a reader is busy, the HTML check bypasses `Project.call` and can take the last slot in the shared page identity pool. An ordinary HTML read for another busy project then gets 503 even though the marked request passed every proposed limit. The 15-job test should assert refusal on the HTML request itself, since a later snapshot refusal can hide this path.
- **X3 · §§4–5,7 · `bin/fkit-board.mjs:1384`, `bin/fkit-board.mjs:1946` · low · concurrency.** Global socket accounting runs before the reader can classify a lookup Upgrade or marked GET. At the 152-socket threshold, either can evict an incomplete admission request before its own lower-priority limit is checked. The 44-control test leaves this shared-header pressure untested.

**[codex] Coverage:** Read and reasoned through the full Round 4 plan, launcher, observer, MCP, reader and test paths. No behavioral tests or installed checks executed.

Coder check: R4 X1 — confirmed — Project.call retains started work and stop rejects pending jobs. Added marked-only cancellation and ordinary queue preservation.
Coder check: R4 X2 — confirmed — Project.page uses currentIdentity while busy. Added refusal before busy page handling and direct HTML refusal test.
Coder check: R4 X3 — confirmed — connection accounting precedes HTTP classification. Retained 0556 policy, documented limitation and added pressure/recovery verification. No global listener redesign.

Codex: round 6

- **X1 · §§5, 7 · `bin/fkit-board.mjs:1052`, `bin/fkit-board.mjs:1229` · medium · regression** — Idle-only admission protects the arrival order where ordinary work comes first. If a marked read starts first and 15 ordinary reads queue behind it, the existing checks count 16 jobs and reject both the 16th ordinary read and a same-project join. The planned 15-job test exercises the reverse order.
- **X2 · §§5, 7 · `bin/fkit-board.mjs:999`, `bin/fkit-board.mjs:1028`, `bin/fkit-board.mjs:1095`, `bin/fkit-board.mjs:1250` · low · regression** — During project replacement, the retired worker can still hold its slot while the replacement is already published. A marked read can take the last free worker slot and retain it after verification, causing an ordinary read in another registered project without a worker to fail even though it would have had a slot without the lookup.

**Coverage [codex]** — Read and reasoned through the complete plan, brief, launcher, observer, MCP and reader. No behavioral tests or live checks.

Coder check: R6 X1 — confirmed — Project.call and prepare count the same pending jobs. Added synchronous preemption before ordinary job 15 and reverse-order test.
Coder check: R6 X2 — confirmed — workers retain slots through close while publication can replace a project immediately. Added current-project capacity check and replacement test.

Codex: round 7

- **X1 · §§5, 7 · medium · error-path.** A cold marked read can spawn a worker and expire before the worker reports ready. Removing the unstarted job also removes its only readiness timeout, so a stalled worker can retain a public pool slot until another read or project shutdown. `bin/fkit-board.mjs:999`, `bin/fkit-board.mjs:1036`, `bin/fkit-board.mjs:1052`
- **X2 · §§5, 7 · medium · regression.** An ordinary read queued behind a slow marked read still counts as busy work when an ordinary page arrives. If all identity slots are already occupied, the page returns 503 even when the earlier ordinary read would have finished by then without the marked read. The proposed test covers the page arriving while the marked job is alone. `bin/fkit-board.mjs:943`, `bin/fkit-board.mjs:1075`, `bin/fkit-board.mjs:1940`
- **X3 · §§5–8 · low · error-path.** If the MCP process dies abruptly while the lookup child is blocked in a synchronous pin check, the parent’s deadline and kill handler disappear and the child cannot service an IPC disconnect. The plan does not specify independent cleanup for that case, which the existing reader helpers handle with a watchdog. `codex/server.mjs:245`, `codex/board-session.mjs:45`, `bin/fkit-board.mjs:801`

[codex] Reviewed the full Round 7 plan, brief, and relevant launcher, MCP, and reader code. Read and reasoned only. No tests or live CLI checks executed.

Coder check: R7 X1 — confirmed — unstarted removal clears the job timer. Added cancellation through worker readiness and pool release test.
Coder check: R7 X2 — confirmed — pending.length redirects ordinary page checks. Added bounded fallback with ordinary work behind the lookup and identity saturation test.
Coder check: R7 X3 — confirmed — synchronous eligibility work can prevent IPC processing. Added independent bounded supervisor and parent-death check.

Codex: round 8

- **X1** · §§5,7 · `bin/fkit-board.mjs:943`, `bin/fkit-board.mjs:1075` · **medium** · **regression** · A queued page fallback can keep later ordinary HTML requests waiting after an identity slot frees up. `Project.page()` shares the outstanding `pageCheck`, so a fresh request can time out behind a stalled board read even though the existing independent identity path could serve it.
- **X2** · §§5,7 · `bin/fkit-board.mjs:1057`, `bin/fkit-board.mjs:1095`, `bin/fkit-board.mjs:1854` · **medium** · **error-path** · The plan retains ordinary deadlines but leaves expiry during marked retirement unspecified. The existing timer calls `stop()`, which returns immediately while retiring. If the worker closes after the job deadline but before the HTTP socket deadline, replacement can dispatch an expired request. The planned retirement test covers disconnect and successful replay, leaving this ordering untested.

[codex] Reviewed the complete revised plan against the 0554 brief and current launcher, MCP and reader code. Read and reasoned only. No behavioral tests or launches.

Coder check: R8 X1 — confirmed implementation hazard, existing requirement retained — Project.page shares pageCheck at lines 1077–1083. §5 conditions fallback on the identity pool being full and calls for the ordinary page's own worker check. Reusing that fallback promise for later arrivals after capacity returns would violate the condition. Keep the fallback independent of shared pageCheck. Exercise §7's identity-pressure fixture with a slot released while a fallback remains queued, requiring the next page to use available independent capacity. No new scope or draft change.

Coder check: R8 X2 — confirmed implementation hazard, existing requirement retained — the current job timer invokes stop at line 1057, which returns during retirement at line 1096. The HTTP deadline allows another five seconds. §5 already requires original deadlines and restart only for surviving requests. Expire and remove timed-out queued jobs independently during marked retirement and reject expired work before replacement dispatch. Exercise §7's safe-cancellation case by closing the old worker between job and HTTP expiry, requiring zero expired dispatches. No new scope or draft change.

Problems: No denied, failed, cancelled, truncated or malformed consultations. Required passes completed. Final adversarial pass identified the two implementation hazards above. No behavioral execution, owner approval or persisted plan-review record. Planning gate instructional.

===PLAN-REVIEW RECORD END===

Presented by Lead on 2026-12-17 at 15:58:58 UTC.
Owner approved draft 8 on 2026-12-17 via the live Lead session (AskUserQuestion selection, recorded 16:29:03 UTC).

> Утвердить план №8 и реализовать 0554 с проверками и ревью (рекомендую)
