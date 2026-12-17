# Review — 0549

Task: ai-agents/tasks/done/0549-serve-project-boards-from-one-local-fkit-server/brief.md
File(s) under review: bin/fkit-board.mjs, test/board-reader-host.test.js, README.md, docs/board.md, CHANGELOG.md (0549 only)
Status: in-review
Coverage: both reviewers measured — round 11, run 3cd66c72-ac05-411f-a1bc-236ecf17066e. Dispatcher selected primary gpt-6.2-astra and adversarial gpt-6.2-sol, returned gpt-6.2-sol. Codex CLI 0.177.4, exit 0. Both ran rounds 8 through 11 in Node with modeled filesystem timing and the Bash candidate emitter. Sol reported one low R20 regression (X1). Reviewer disposition below.

Historical round 10 header (in-review): both reviewers measured — round 10, run 8d7e206b-5677-4050-aba4-69e56dc0cb22. Dispatcher selected primary gpt-6.2-astra and adversarial gpt-6.2-sol, returned gpt-6.2-sol. Codex CLI 0.177.4, exit 0. Sol requested changes (X1 and X2). Both executed the three reader revisions with Node, modeled filesystem timing and the real Bash candidate emitter.

Historical round 9 header (in-review): both reviewers measured — round 9, run f3c794ff-64c1-4f79-9da0-e21aa3cfca11. Primary selected gpt-6.2-astra. Adversarial selected and returned gpt-6.2-sol, Codex CLI 0.177.4, exit 0. Sol returned X1 and X2, changes requested. Both ran the two reader revisions in Node with the Bash candidate emitter and modeled filesystem timing.

Historical round 8 header (in-review): both reviewers measured — round 8, run 26e745e4-ab83-48ad-b446-ebd54e154083. Dispatcher selected primary gpt-6.2-astra and adversarial gpt-6.2-sol, returned gpt-6.2-sol. Codex 0.177.4, exit 0. Sol returned X1. Both executed Node reader fixtures with the Bash candidate emitter and reproduced R19 when the colliding name appeared after the scan.

Historical round 7 header (in-review): both reviewers measured — round 7, run 984d8f48-01e6-4172-b26c-af13890d502a. Dispatcher identified primary selected gpt-6.2-astra and adversarial selected/returned gpt-6.2-sol, Codex 0.177.4, exit 0, changes requested. Both ran in-memory Node reader fixtures and reproduced the newline collision. Sol modeled the probe. Primary fed the dashboard’s Bash candidate emitter output to the reader.

Historical round 6 header (in-review): both reviewers measured — round 6, run f1214421-db90-4603-94d2-24b34ef50624. Primary selected gpt-6.2-astra. Adversarial selected and returned gpt-6.2-sol, Codex 0.177.4, exit 0, changes requested. Both independently measured the quoted-name success and the mixed sprint card in Node reader fixtures. Primary exercised real registration children and workers. Sol modeled IPC, HTTP and browser behavior.

Historical round 5 header (in-review): both reviewers measured — round 5, run ab54fc9c-b376-4505-88d1-a5190416db4f. Primary selected gpt-6.2-astra. Adversarial selected and returned gpt-6.2-sol, codex 0.177.4, exit 0. Both ran in-memory Node fixtures comparing HEAD and the candidate for R18. Primary also measured R14 on the page and registration paths.

Historical round 4 header (then closed-out): both reviewers measured — round 4, run f259759d-a2ac-485b-9c81-ea0130439f9b. Primary selected gpt-6.2-astra. Adversarial requested and returned gpt-6.2-sol, codex 0.177.4, exit 0. Both reproduced R17 in memory. Sol also executed the Markdown renderer check.

Historical round 2 header (then closed-out): Codex unavailable — round 2, codex 0.177.4, exit 0, adversarial model `gpt-6.3-astra`. Dispatcher could not verify model diversity. Both passes ran `node --input-type=module` in memory and reproduced the registration and probe failures below.

⚠️ [NOT model-diverse — INCOMPLETE] Round 1 has usable findings. Withhold agent closure.

⚠️ [NOT model-diverse — INCOMPLETE] Round 2 targeted R1–R6 only. Withhold agent closure. Preserve R2 when addressing R7. A failed stat alone cannot establish replacement.

## Reviewer findings
| # | Round | Sev | Location | Claim |
|---|-------|-----|----------|-------|
| R1 | 1 | medium | bin/fkit-board.mjs:742–754, 637 | After a rename with unchanged directory identities, `await p.call('validate')` checks the old path. Its retiring worker blocks the first new launch. With a symlink left behind, `pin.root !== root` rejects every retry. Revalidate the requested canonical path and respect worker retirement without requiring another launch. |
| R2 | 1 | medium | bin/fkit-board.mjs:621–625, 680 | In `checkIdentity`, `catch {}` treats a temporary stat failure such as EIO as a replacement. `this.expire()` permanently removes the link and picker entry even when the same directories recover. Refuse the read and retry without expiring the ID on an inconclusive check. |
| R3 | 1 | medium | bin/fkit-board.mjs:366, 378, 499 | `probeFailed` is set before the “no candidate record” error. A marker-bearing reply missing an open board is cached, so subsequent checks keep reporting unresolved status without trying the recovered dashboard. Include incomplete probes in the no-cache and one-probe-per-request rules. |
| R4 | 1 | low | bin/fkit-board.mjs:846–849, 813 | On port 80, `request` omits the default port in Host. The server requires `socket.localPort` in Host, so a second compatible launch fails. Send the exact Host explicitly. |
| R5 | 1 | low | bin/fkit-board.mjs:906–910, 882 | `picker.value = project` only runs when the options change. If Back restores A with B still selected, unchanged polls leave B labeled as selected on A’s board. Resync the selection to the page on restoration. |
| R6 | 1 | low | bin/fkit-board.mjs:923–940, 1009 | `task(t)` skips the rendered stale flag. A refresh with `stale: "false"` passes validation, replaces the last good cards and shows a false stale badge. Check the flag before accepting the snapshot. |
| R7 | 2 | medium | bin/fkit-board.mjs:621–627, 745–751 | After a move out of a now inaccessible parent, the old path returns EACCES. `if (!p.stale) throw err` rejects every join even though the new path validates with the same directory identities. Validate the distinct requested path before retiring the old registration. Keep same-path failures retryable. |
| R8 | 2 | low | bin/fkit-board.mjs:736–739, 745–758 | `projects.size + pending.size` counts an existing project again during repeat validation. At 31 projects this blocks project 32. At 32 it rejects a concurrent rename after removing the old entry. Count only additional worker reservations and keep retiring workers charged until exit. |
| R9 | 2 | low | bin/fkit-board.mjs:360, 377–378, 433, 499 | When a candidate has a file but lacks `rec.status`, the reader substitutes 'unresolved'. The check reports success and the cached fallback survives dashboard recovery. Treat a missing status as an incomplete probe while accepting an explicit `status="unresolved"` (ADR-047). |
| R10 | 3 | P2 | bin/fkit-board.mjs:365–380, 499–501, 558–565, 1016–1020, 1066–1076 · `snapshot` | Sol #1 · A failed dashboard probe can replace the last good browser board with fallback data. |
| R11 | 3 | P2 | bin/fkit-board.mjs:228–265 · `listTaskDirs` and `listBoardFiles` | Sol #2 · Temporary metadata failures can hide tasks or sprints in a successful refresh. |
| R12 | 3 | P2 | bin/fkit-board.mjs:251–270, 294–296, 457–475 · `cacheKey` | Sol #3 · The cache can miss a sprint move to done preserving mtime and changes to task label files. |
| R13 | 3 | P2 | bin/fkit-board.mjs:699–708, 733–757 · `publish` | Sol #4 · A busy worker can be mistaken for a stale registration via a different path to the same project. Distinct canonical aliases modeled only. |
| R14 | 3 | P2 | bin/fkit-board.mjs:608–620, 1055–1059 · `currentIdentity` | Sol #5 · Stalled metadata for one project can prevent opening a healthy project. |
| R15 | 3 | P3 | bin/fkit-board.mjs:733–775, 825–843 · `acceptJoins` | Sol #6 · A project can appear in the list after the join times out. |
| R16 | 3 | P3 | bin/fkit-board.mjs:1055–1059, 1174–1177 · `page` | Sol #7 · Reloading custom HTML misses edits until restart. Check prior semantics. |
| R17 | 4 | medium | bin/fkit-board.mjs:266,383,543 · listBoardFiles | A hidden Markdown file such as .draft.md passes the reader’s extension filter but is outside the dashboard’s open-board glob. Its missing candidate makes every board refresh return 503, hiding all tasks on first load. Align open-board discovery with the recognizer while retaining failure on a missing visible candidate. |
| R18 | 5 | medium | bin/fkit-board.mjs:381 · `byFile.get(f.name)` | A visible sprint filename containing a double quote is emitted with an apostrophe by the dashboard. The raw-name lookup misses the emitted candidate and the whole board returns 503. Both reviewers reproduced this independently. Match unambiguous emitted names while preserving refusal on missing or ambiguous candidates. |
| R19 | 6 | low | bin/fkit-board.mjs:373 `present`, :383 `byFile.get(key)`, :549 `snap.probeFailed` | Two listed open filenames format to the same dashboard key. If the probe returns a record for one and only the other survives the file read, the snapshot publishes the survivor with the wrong sprint ID and status. Count possible matches from the original open-file listing before assigning the record. |
| R20 | 9 | low | bin/fkit-board.mjs:398 `sprintDirectoryVersion(root) !== version`, :552 `snap.probeFailed` | A plain move to done/ after the probe rejects the whole poll when Backlog survives. The moved sprint detail also loses its 0483 retry. Both recover on the next settled request. |

Round 3 rows seeded by the coder on the reviewer's behalf from the owner-relayed static GPT-6.2-Sol
“Request changes”, turn `01a28019-b129-7232-b313-ab0bdf5f6a10`, pre-fix scoped diff SHA-256
`20b08bb712908450e7e230a6ee4f1389e9ba3564c37aaed941d58fbee5b18497`. No diversity claim.

### Round 4 disposition — changes requested

One new defect (R17, both reviewers). Two remaining failure paths against existing rows:

- R10 (low, primary) · The board refresh correctly fails. At `bin/fkit-board.mjs:523`, `sprintDetail` still returns fallback status for a matching file-derived ID. The in-memory reader returned “In progress” on the good snapshot, threw on refresh, then returned “unresolved” for the same sprint in its drawer. Preserve explicit unresolved status from a successful probe and the one-probe limit.
- R14 (medium, primary) · At `bin/fkit-board.mjs:707`, a healthy project with an outstanding poll still uses the listener’s shared filesystem pool for HTML. A stalled check on another project can exhaust that pool. The isolated `Project.page` path on a real healthy directory with one pending job and a deliberately occupied one-thread pool rejected after 3002 ms. The HTTP handler at line 1098 maps that failure to 503. The regression test at `test/board-reader-host.test.js:437` opens the healthy project while idle.

Sol X2 verified as a documented design tradeoff. The adapted page renders external Markdown links as text (`bin/fkit-board.mjs:1028`, worklog § Decision log, “Markdown link syntax stays inert”). No new residual recorded. R11–R13 and R15–R16 had no remaining defect identified. Scoped diff and reader hashes matched the supplied candidate. No listener or browser started by either reviewer. Process-suite execution belongs to Verify.

### Round 5 disposition — ⚠️ Changes requested — 2 defects (none blocking)

- R18 (medium, both, CORRECT defect). With one task, a Backlog and a visible quoted filename, both reviewers ran the dashboard’s `fact_value` formatter (`claude/skills/fkit-status/dashboard.sh:96`) in reader fixtures. HEAD returned one task and two sprint cards. The candidate threw `Dashboard probe failed`. R17’s hidden draft is correctly excluded.
- R14 (medium, primary, CORRECT defect). The busy page check at `bin/fkit-board.mjs:733` passed in 37 ms with a real child and an occupied one-thread pool. Concurrent reloads shared the check and a changed pin expired. CLI joins still call `currentIdentity(pin)` at `bin/fkit-board.mjs:762` before coalescing. With two repeat joins for one project, six simulated stalled metadata calls occupied a four-thread pool. A healthy repeat join timed out after 3001 ms and returned its original ID after release. The CLI failure path reports a port conflict. Isolate registration checks while retaining identity verification, capacity limits and caller expiry.

R10’s matching drawer refused fallback data, the missing ID returned null, and each failed request used one probe. Explicit unresolved recovered. Sol also exercised coalesced page checks and expired registration with modeled fixtures. R11–R13 and R15–R16 had no additional verified defect. Suppressed as settled: none this round. Recommend another round for R14 and R18. Both candidate hashes matched. Neither reviewer started a listener or browser. Process-suite execution belongs to Verify.

### Round 6 disposition — ⚠️ Changes requested — 1 defect (none blocking)

- R19 (Sol X1, independently reproduced by primary, CORRECT defect). Both in-memory fixtures produced a card titled “Sprint 9” with ID `S-008` and status “In progress”. The primary fixture’s next settled read returned `S-009`, “Sprint 9”, “Done”. The race requires two colliding names and an intervening file change. `vanished` prevents caching, but the current poll can still replace the last good board. The existing regression at `test/board-reader-host.test.js:327` covers collisions while both files remain readable.
- R18’s original failure is fixed. The actual Bash formatter and the candidate reader returned `S-008` for a unique quoted name that round 5 rejected. Missing, duplicate and reused records in a stable listing were refused.
- R14’s reported failure is fixed. At the registration entry point, two slow repeat joins shared one child. A healthy new join and repeat finished in 102 ms before either slow caller completed. Both slow callers recovered their original ID. The CLI regression at `test/board-reader-host.test.js:520` covers the wire path. Process-suite execution belongs to Verify.

Suppressed as settled: none. No further defect found in the seven approved issues. Recommend a targeted correction and regression for R19 that preserves the unique-filename behavior. Both candidate hashes matched. Neither reviewer started a listener or browser.

### Round 7 disposition — ⚠️ Changes requested — 1 defect (none blocking)

R19 remains open (Sol X1, independently verified by primary, low, CORRECT defect). The quoted-name race is fixed. At `bin/fkit-board.mjs:380`, `dashboardKey(f.name)` treats an embedded newline as a space. The dashboard splits the filename into records *before* formatting their fields (`claude/skills/fkit-status/dashboard.sh:600`, `for _r in $_recs`). For the single filename `prefix\nsprint-9.md` (literal newline), its Bash emitter produced a candidate named `sprint-9.md` with Sprint 8’s identity and status. When both names were listed, the probe saw the first and the reader could read only the second, the snapshot published `S-008 / Sprint 9 / In progress` and the check returned `ok: true`. The next stable read returned `S-009 / Sprint 9 / Done`. The dashboard’s documented delimiter limitation can stand. Refuse a refresh whose record may belong to a different listed file.

The regression at `test/board-reader-host.test.js:362` covers the quoted-name race. Both reviewers verified refusal and recovery for that case. R18’s unique quoted name still resolved. For R10, the primary ran the adapted page’s refresh code with a simulated 503. It retained the last good board, then rendered the recovered board on the next poll. Process-level tests belong to Verify.

Suppressed as settled: none. One remaining failure path on R19, no new finding row. Keep the ledger in review for the reader correction and regression. Both candidate hashes matched.

### Round 8 disposition — ⚠️ Changes requested — 1 defect (none blocking)

| # | Reviewer | Reviewer severity | Verified verdict | Defect / frontier | Finding |
|---|---|---|---|---|---|
| R19 (existing) | Sol X1, reproduced by primary | low | CORRECT | Defect | At `bin/fkit-board.mjs:376`, `boardFiles.some` checks the first listing. If a colliding filename appears after that scan, is the only one seen by the probe, and the listed file returns before `readIfPresent` at line 389, the reader assigns the other file’s record at line 398. |

Both reviewers ran the reader and the dashboard’s Bash candidate emitter with modeled filesystem timing. Newline and quote produced `S-008 / Sprint 9 / In progress`. Tab produced `S-009 / Sprint 9 / Sprint 8`. All three checks returned `ok: true`. With unchanged per-file metadata, the next settled poll reused the wrong card at `bin/fkit-board.mjs:477` (`return cached`). Changing the metadata restored `S-009 / Sprint 9 / Done` in the primary fixture. Cache persistence was measured with modeled metadata.

When **both names were listed**, all three races in `test/board-reader-host.test.js:362` (`checkVanishedSprint`) refused the refresh and recovered. Round 7 accepted both delimiter cases. R18’s unique quoted name resolved. Failed probes used one call per request, explicit unresolved status recovered, and the adapted page retained its last good board through a simulated 503. No further defect found in the seven approved fixes. Process tests belong to Verify.

Suppressed as settled: none. Keep R19 open for the after-scan case. No new finding row. Both candidate hashes matched, including the inline diff delivered to Sol.

### Round 9 disposition — ⚠️ Changes requested — 2 defects (none blocking)

Reviewed five-file diff SHA-256 `4cd18c2acefb6cd8eeb4d9a474a19b7bcd20d13f9c3e0361825e6353a70c8bec`, including the bytes supplied to Sol. Reader SHA-256 `6ad456139217cd32029da886e4cf47d37ce8c983af0b9f1c2f9056029ac830dc`.

| # | Reviewer | Reviewer severity | Verified verdict | Defect / frontier | Evidence |
|---|---|---|---|---|---|
| R19 (existing) | Both, Sol X2 | Low / low | CORRECT for the modeled directory switch | Defect | At `bin/fkit-board.mjs:261` (`sprintDirectoryVersion`), both samples see the original directory if a path component switches only during the probe. Quote and newline produced `S-008 / Sprint 9 / In progress`. Tab produced `S-009 / Sprint 9 / Sprint 8`. Check passed. The settled poll served the same wrong card with one probe total (`:486`, `return cached`). |
| R20 | Both, Sol X1 | Low / low | CORRECT | Defect | With Backlog and one sprint, archive the sprint after the probe returns, at its file read. Round 8 returned Backlog and could retry the moved detail. Round 9 rejects the board and Backlog detail, returns null for the moved detail and reports a failed check on replay. The HTTP handler maps those outcomes to 503 and 404 (`bin/fkit-board.mjs:1146`, `notFound()`, and `:1149`, `json(503`). The next poll returns Backlog and the archived sprint as Done. |

The three direct late collisions in `test/board-reader-host.test.js:408` (“collision after the scan”) are fixed when the directory stamp changes. Both reviewers ran the reader and the dashboard’s Bash candidate emitter in memory. Round 8 cached each wrong card. Round 9 refused the poll and check replay, then returned `S-009 / Sprint 9 / Done` on the third probe and served a clean cache hit afterward. Sol also checked a unique quoted name. The primary checked a plain task move and a sole-open sprint move. Both skipped the moved item and recovered on the next poll.

R19’s remaining case requires a different path to the directory during the probe, for example a switched and restored link. The primary used real directory stat values for two targets with path selection modeled in memory. Neither reviewer performed a live filesystem switch. Coarse timestamp resolution was not needed for this result and was not tested. HTTP statuses were traced from the handler. Process-level tests belong to Verify.

Suppressed as settled: none. The seven owner-approved fixes remain settled. Keep the review open for R19 and the 0483 regression introduced by its correction. No duplicate R19 row.

### Round 10 disposition — ⚠️ Changes requested — 2 defects (none blocking)

Reviewed five-file diff SHA-256 `a94aad94d850f348e4a54714117b885ebaec36573b49b40265a6263d65effa6f`, identical to the inline diff supplied to Sol. Reader SHA-256 `d76c554f94d0342319b482fc595681d0f652bbfae97d1b0258290328ffaa09b9`. Reinstating round 9’s directory-wide check after reading Markdown would break the verified Backlog and archive retry again.

| # | Reviewer | Reviewer severity | Verified verdict | Defect / frontier | Evidence |
|---|---|---|---|---|---|
| R19 (existing) | Sol X1, reproduced by primary | low | CORRECT | Defect | After the directory sample at `bin/fkit-board.mjs:392` (`const changed`), one atomic replacement under the same filename leaves `readIfPresent(f.path)` at line 405 reading new Markdown alongside the old candidate at line 414. Both reviewers observed `S-009 / Sprint 8 / Done` on the board and in its drawer. Check replay passed. Round 9 refused the refresh. With the replacement’s changed file metadata, the next settled poll returned `S-008 / Sprint 8 / In progress`. A single persistent directory-link retarget gave the same result. Both timings were modeled. |
| R20 (existing) | Both, Sol X2 | low | CORRECT | Defect | If the sole open sprint moves to done/ during the probe, `bin/fkit-board.mjs:393` (`if (changed) problems.push`) rejects the snapshot although no surviving open card consumes a candidate. At line 560, `snap.probeFailed` stops the moved detail’s retry. Round 9 returned the unaffected task and found the archived detail as Done in two probes. Round 10 rejected the board, failed check replay and returned null for the detail after one probe. The next request recovered. The HTTP handler maps the thrown error to 503 and null to 404 (lines 1154–1157). |

All seven requested regression scenarios passed in both reader models. Round 8 cached wrong cards for the three late direct swaps (quote, newline, tab). Round 10 refused each poll and check replay, recovered on probe three, then served the correct cache hit. Round 9 cached wrong cards for the three probe-only link swaps. Round 10 served `S-009 / Sprint 9 / Done` immediately and again from cache, one probe total. For a post-probe archive, round 10 kept Backlog and its detail, returned a healthy check and found the moved detail as Done on probe two. A task moved before its brief read was skipped for one poll and recovered as done.

The primary also ran the unmodified Bash selector for the no-open-sprint result (exit 3, valid marker, zero candidates). Both reviewers ran the reader on the checkout and saw 16 sprints and a healthy check. Directory changes in the review fixtures were modeled. The HTTP host and dashboard contract suites belong to Verify. Plan §4 covers ordinary trusted moves. The R19 reproduction needs one replacement and distinct metadata. Neither finding depends on indistinguishable timestamps or repeated path swaps.

Suppressed as settled: none. The seven original fixes remain settled. Keep R19 and R20 in review for these two remaining cases. No new finding rows.

### Round 11 disposition — ✅ Ready to merge

Reviewed five-file diff SHA-256 `b83fcf9f4a881a30bcc4a9e647f1af96da9fe50634cdb8bc84bfde200018a220`, byte-identical to the diff sent to Sol. Reader SHA-256 `79d5bedfed1011faff4b4deb8e7e2b337b1a3444c963dbebd173a6cfa7317831`. All nine requested regressions passed in both reader models. Sol also exercised the route handler in memory.

| # | Reviewer | Reviewer severity | Verified verdict | Defect / frontier | Evidence |
|---|---|---|---|---|---|
| R20 (existing), Sol X1 | Sol, reproduced by primary | Low | PARTIALLY CORRECT | Frontier-move | When a sprint is archived before the post-probe directory sample and Backlog survives, the board and Backlog detail return 503, check is false, and the moved detail returns 404 after one probe. Round 8 kept Backlog and found the detail on probe two. Round 11 recovers on the next request. Both timings reproduced, including an archive after Bash emitted the records but before the sample. |

- **R19.** For quote, newline and tab, round 8 cached a mixed card on a late direct collision. Round 9 cached it on a probe-only link swap. The candidate refused each direct collision and its check replay, returned `S-009 / Sprint 9 / Done` on probe three, then served the clean cache hit. Each link swap served the correct card on probe one. A same-name replacement after selection was refused on the board, check and warm drawer. The next read returned `S-008 / Sprint 8 / In progress`. Round 10 had returned Sprint 8 Markdown under S-009. See `bin/fkit-board.mjs:390` (`readBoardFile`) and `:579` (drawer read).
- **R20 and 0483.** Archiving after the directory sample preserved Backlog. Archiving the sole open sprint during the selector preserved task 0001 and a healthy check. Both moved details returned Done on probe two. A task moved before its brief read was skipped and reappeared as done. The unmodified Bash selector returned exit 3, a valid marker and zero candidates on an empty candidate set. Timing was modeled. HTTP process, dashboard-contract and full-suite results belong to Verify.
- **Suppressed as settled.** X1 reproduces the one-poll cost recorded in `worklog.md § Decision log · round 8`, “Any surviving open card could receive a transient record”. At `bin/fkit-board.mjs:407` (`const changed`) and `:422` (`present.some`), the reader cannot distinguish a benign move from a transient source for the surviving card using that probe. Trusting the card would reopen R19. At `:577` (`snap.probeFailed`) the failed probe also ends the detail retry. The cost applies through the directory sample, including the interval immediately after selector output. No new accepted residual recorded.

**Convergence.** R19 and both requested R20 cases verified. No new defect or finding row. Recommend ending the correction loop for this candidate. The seven original fixes stay settled.

## Coder response
| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|
| R1 | CORRECT | Defect | Medium · Expired obsolete paths, counted each reservation once and bounded the wait for exit before validating the moved root. | ✅ done |
| R2 | CORRECT | Defect | Medium · Returned a read error on inconclusive stats while keeping the ID and picker entry. | ✅ done |
| R3 | CORRECT | Defect | Medium · Counted missing candidates as failed probes for caching and detail retries. | ✅ done |
| R4 | CORRECT | Defect | Low · Sent the explicit port in the CLI Upgrade Host, including port 80. | ✅ done |
| R5 | CORRECT | Defect | Low · Synced the picker to the page ID on pageshow and unchanged list refreshes. | ✅ done |
| R6 | CORRECT | Defect | Low · Required a boolean stale flag before accepting task data. | ✅ done |
| R7 | CORRECT | Defect | Medium · Verified the new canonical path and both identities before retiring a moved link. Kept same-path stat failures retryable. | ✅ done |
| R8 | CORRECT | Defect | Low · Reserved only new slots, retired confirmed replacements before admission and waited for matching workers to exit within the deadline. | ✅ done |
| R9 | CORRECT | Defect | Low · Reported missing or empty candidate status and skipped caching the failed probe. Preserved explicit unresolved status. | ✅ done |
| R10 | CORRECT | Defect | Medium · Failed board snapshots now return 503. The last good cards remain visible and check diagnostics still work. | ✅ done |
| R11 | CORRECT | Defect | Medium · Propagated inconclusive metadata errors instead of returning 200 with missing cards. Kept missing-file and regular-file handling. | ✅ done |
| R12 | CORRECT | Defect | Medium · Keyed the cache by ordered paths, individual metadata and label membership. Verified moves and label additions and removals. | ✅ done |
| R13 | CORRECT | Defect | Low · Model only. Verified the old canonical pin before retiring a busy alias. Kept inaccessible-parent move recovery. | ✅ done |
| R14 | CORRECT | Defect | Medium · Isolated HTML checks in the project worker, sharing reload checks and keeping a separate picker check during a busy read. | ✅ done |
| R15 | CORRECT | Defect | Low · Required a live unexpired caller before publication. An overlapping valid join can still complete. | ✅ done |
| R16 | CORRECT | Defect | Low · Restored HEAD’s per-request override bytes on both HTML routes with regular-file and identity checks. | ✅ done |

### Round 4 follow-up

| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|
| R17 | CORRECT | Defect | Medium · Excluded hidden open drafts from discovery. Kept failure on missing visible candidates. | ✅ done |
| R10 | CORRECT | Defect | Low · Refused matching sprint detail on failed probes. Preserved explicit unresolved, missing-ID 404 and one probe per failed request. | ✅ done |
| R14 | CORRECT | Defect | Medium · Checked busy page pins in a bounded Node child shared by concurrent reloads. Both pickers loaded with both polls and the filesystem pool blocked. Replaced links still failed. | ✅ done |

### Round 5 follow-up

| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|
| R18 | CORRECT | Defect | Medium · Matched each open filename through dashboard.sh fact_value substitutions. Refused duplicate, reused and missing candidates. | ✅ done |
| R14 | CORRECT | Defect | Medium · Moved both registration pin checks out of the listener pool. Shared concurrent checks by full pin, bounded separately from page checks until exit. | ✅ done |

### Round 6 follow-up

| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|
| R19 | CORRECT | Defect | Low · Checked dashboard keys against all listed open files before reading them. Refused the ambiguous poll without caching it. Next poll returned S-009, Sprint 9, Done. | ✅ done |

### Round 7 follow-up

| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|
| R19 | CORRECT | Defect | Low · Detected newline and tab delimiters in the original open listing before the probe. Refused mixed records without caching. Quote collision and both delimiter races returned 503, then S-009, Sprint 9, Done on recovery. | ✅ done |

### Round 8 follow-up

| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|
| R19 | CORRECT | Defect | Low · Compared directory identity and nanosecond timestamps across enumeration, probe and reads. Refused uncertain open records without caching. Late quote, newline and tab collisions gave 503, failed check on replay, then S-009, Sprint 9, Done. One probe per request. | ✅ done |

### Round 9 follow-up

| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|
| R19 | CORRECT | Defect | Low · Resolved the sprint directory before scanning and passed that path to the dashboard. Real link swaps for quote, newline and tab returned S-009 / Sprint 9 / Done on the first and cached polls. | ✅ done |
| R20 | CORRECT | Defect | Low · Ended the R19 directory check immediately after the probe. A later archive kept Backlog visible, the check healthy and the moved detail available as Done on retry. | ✅ done |

### Round 10 follow-up

| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|
| R19 | CORRECT | Defect | Low · X1. Compared open file identity, size and nanosecond timestamps with the scan before and after snapshot and drawer reads. A replacement failed the poll, check and drawer. The next read returned S-008 / Sprint 8 / In progress. | ✅ done |
| R20 | CORRECT | Defect | Low · X2. Kept the post-probe directory sample and applied its refusal only with a surviving open board. Archiving the last sprint kept task 0001 and a healthy check. The moved detail returned Done on probe two. | ✅ done |

## Accepted residuals (shared, do-not-re-litigate)
