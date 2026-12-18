# Review — 0552

Task: ai-agents/tasks/backlog/0552-run-comment-reduction-across-fkit/brief.md  
File(s) under review: .gitignore, install.sh, codex/fkit.mjs, test/{codex-runtime,dashboard-contract,skill-ownership-hook,structure-notice}.test.js, Sprint 16 and 0552 coordination records  
Status: in-review  
Coverage: both reviewers measured — Codex CLI 0.179.0. Primary ran three hook tests (3/3), Git ignore and CLI help. Independent leaf exited 0 and compared runtime-first, role-first and invalid-runtime CLI probes on both images (exit 0, 0, 1 on each).

## Reviewer findings

| # | Round | Sev | Location | Claim |
|---|---|---|---|---|
| R1 | 1 | medium | worklog.md § Checks; brief.md § Verification steps | “Second selection found no further matching removals” establishes only that the originally selected comments disappeared. In the retained evidence, `candidate.py:13` branches on changed bytes and returns them after checking the old selections. `scan2.py:8` prescribes the original line list. Further candidates cannot be selected on that branch. The brief’s “repeat pass leaves cleaned files stable” is unverified. Both reviewers raised this. CORRECT, verification defect. Repeat selection from current comments in the seven cleaned files under the same constraints, recording further candidates or reasons to keep them. |

Round 1 evidence. The isolated checkout reproduced HEAD `1b2a747bf4eae19fca371f3da15be0b914e87247` and tracked diff SHA-256 `0be1cabe97fa32ba78edbfe69ee5c4eb81983677f804d074b80c81508335675d`. The extra two tracked edits mark 0552 in progress in its brief and Sprint 16. Plan blob `2e25f8903d841edb1b620bd8747fbf25656f98e6`, plan-review § Attempt 2 and worklog SHA-256 `d64feac9248729359911672598a6cc856fbb7f47c8b594976b93f84d7e9b4403` reviewed separately. The index diff was empty.

Using `/private/tmp/fk552-1b2a747-r7` as read-only evidence, the primary compared all 81 current files to candidate bytes and rebuilt the unified diff from the frozen files. SHA-256 `373a3b6ff223c5e785ef2d7833294dd8604b29c066cec50312cc1d029307936d` matched. All seven changed paths contain only complete comment or blank-line changes. The 81 per-file worklog values agree with the saved line inventories. Totals 6,348 → 6,233, down 115 (1.81%). No change in bin, board or Claude totals. The two board HTML copies matched. The approved exclusions cover 54 metadata-fenced paths, two board listener inputs and strict JSON. The remaining 24 paths include seven changed files.

**Legacy removal checks.** Frozen lines below identify the comments actually inspected. All six brief files and the Backlog board matched their frozen bytes.

| Unit | Changed files | Net removed | Independent primary check |
|---|---:|---:|---|
| 0509 | 0/1 | 0 | All available (zero), five short. Dashboard bytes, both numeric hazards, Bash header and its historical installer citation preserved. Listener continuity defers the entire unit. |
| 0511 | 0/4 | 0 | All available (zero), five short. Reader fenced for listener identity, three other modules for metadata. Both recorded generator outputs match the manifest (V7). |
| 0512 | 0/4 | 0 | All available (zero), five short. Reviewed first test group in scope order. Four guards/helpers fenced. Revised brief drops the fourth-category work and V7. |
| 0513 | 1/2 | 27 | Dashboard test lines 115, 126, 138, 1610 and 1613. Row construction, delimiter filtering, sum and both Owner checks remain in the helpers/assertions. Throughput deferred. |
| 0514 | 1/14 | 54 | Hook test blocks starting at 1, 26, 46, 63 and 155. Missing event name, copy-relative import and exit-zero ambiguity survive in nearby text and assertions. Non-FKit case remains explicit. Other 13 paths deferred. |
| 0515 | 1/6 | 29 | Notice test lines 53, 129, 135–136, 163 and 238. Setup-only, fixture restore, full snapshot, two exemptions and symlink refusal remain expressed at the call sites. Other five paths deferred. |

0513–0515 still depend on 0512. V5 searchable hits and broad dispositions are supplied. The long-block/width register records outstanding V6 work. No legacy task closure follows from these checks. No broken live citation identified. The previously stale dashboard citations and R8 label were retained.

**Checks and side effects.** Primary exercised three hook allow/deny cases with Node's test-name filter (3 passed, 0 failed, module-format warning), Git ignore matching for both touched rules, and `node codex/fkit.mjs --help` (output matched both saved controls). `git diff --check HEAD` passed. In saved Build evidence, nine paired commands exited zero on both sides and all 18 input/after checkout manifests matched. Default suite 1,053 passed, one benchmark skipped per side. Release 30 passed per side. Prove-red controls 0b/0c passed and mutations 1/2/30/31 failed their named assertions as intended. Manifest, dashboard, narrow board, both help commands and local installation were exercised in Build. Neither an idle-Mac result nor CI was established. No heavy/live suite rerun during this review. The 24 recorded metadata rehearsals succeeded. The writer journal shows seven replacements, 14 scratch states and successful supervised dry, apply and report exits. Original checkout metadata, processes and exclusivity were outside this isolated review.

**Runtime identity.** Actual Codex session metadata (CLI version, matching checkout and turn-context model) identifies the primary as `gpt-6.2-astra` and leaf as `gpt-6.2-sol`. Primary thread `01a289a2-d546-7ad2-af50-b657237ab4bc`, leaf thread `01a289a3-4770-7cc2-b7de-998f6034346d`. Independent run `04f20e24-d550-44e7-bdd4-a526413a53ef` returned a usable verdict, uncancelled and untruncated. The leaf could not see its model in its own prose response. Its runtime envelope and turn metadata agree. Coder identity `gpt-6.3-astra` is caller-reported. The leaf independently checked all removals, reported equal Acorn results for 62 JavaScript files and equal before/after CLI behavior. Its low-severity missing-test label for R1 was raised to medium because this verification is expressly required by the brief. No product behavior regression found.

**Disposition.** No settled findings suppressed. Keep R1 open. The worklog explicitly leaves substantial repository-wide reduction outstanding. Plan 7 authorized exclusions and reporting this shortfall. Acceptance of the measured result as the final scope remains an owner decision. No residual accepted this round.

## Coder response

| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|

## Accepted residuals (shared, do-not-re-litigate)

## Coder response — round 1 continuation

| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|
| R1 | CORRECT · medium | Defect in verification | Repeated selection from all current comments. Stability failed. Refer further cleanup or explicit acceptance to the owner. | blocked |

**2026-12-18 · 0552 · Process-review.** The reviewer’s entire original file remains the prefix, including its empty response table and empty residuals section. This continuation supplies the only response row. No suppression, accepted residual, prior response, regression or oscillation. No code change or autonomous fix. Status stays in-review.

**Why medium.** The actual decision rule cannot detect a missed cut in any changed file. In the retained Build evidence, `scan2.py:8` defines `spec`, `candidate.py:13–15` takes “if b!=raw(before/p)” and checks only former selections before “return b”. Even that check skips short text and equals bars. `writer.py:36` checks reconstruction via “select(p,raw(before/p))”. Rebuilding the first image and proving old text absent cannot establish a fixed point. This defeats an explicit acceptance check across all seven changed files. No runtime fault follows from it. This is a failed check, beyond a missing-test suggestion. ADR-034 § Decision leaves the swept result subject to review. ADR-017 and ADR-057 do not waive this check.

**Timing and authority.** This post-handoff dry pass supersedes “Second selection found no further matching removals” in worklog.md § Checks for purposes of brief.md § Verification steps, “Confirm a repeat pass leaves cleaned files stable.” It cannot recreate the pre-application gate. The Build window ended. No change applied, no retrospective validation claimed. No heavy suites, idle-Mac check or CI run here. No other project file authorized. ADR-055 § Decision 5 worklog audit pending with Lead because this handoff prohibits worklog edits. Unattended fixes and obvious-winner calls this round — none.

### Independent repeat selection

Used the canonical `claude/skills/fkit-reduce-comments/SKILL.md` §3 and §5, plan 7 §4, code-comments, 0507 M1–M4, 0510 M4k and 0508 M4l. Rebuilt the population directly from current bytes. Neither the old selections nor a changed-input shortcut determined any disposition. Release, metadata and listener fences remain in force. This diagnostic covers the seven cleaned files only.

| File | Before repeat | Live after | Removed (net) | Evidence | Dry after | Potential |
|---|---:|---:|---:|---|---:|---:|
| .gitignore | 5 | 5 | 0 | 5 blocks | 5 | 0 |
| install.sh | 30 | 30 | 0 | 8 blocks | 30 | 0 |
| codex/fkit.mjs | 12 | 12 | 0 | 12 blocks | 12 | 0 |
| test/dashboard-contract.test.js | 1121 | 1121 | 0 | 302 blocks | 1085 | 36 |
| test/skill-ownership-hook.test.js | 73 | 73 | 0 | 18 blocks | 65 | 8 |
| test/structure-notice.test.js | 39 | 39 | 0 | 22 blocks | 34 | 5 |
| test/codex-runtime.test.js | 10 | 10 | 0 | 10 blocks | 10 | 0 |
| **Total** | **1290** | **1290** | **0** | **377 blocks** | **1241** | **49** |

**Not stable.** 49 further lines (3.80% of this population), including 30 pure divider lines and 19 other lines. Repository result remains 6348 → 6233 (115 removed, 1.81%). The hypothetical total of 6184 would still leave substantial reduction unresolved. The candidates are a conservative selection, without prose rewrites, reason migrations or new pointers.

**Recount and replay.** Use the seven live files at the tracked diff SHA-256 in the reviewer findings, in table order. Node v24.13.0 `--expose-internals`, Acorn 8.15.0 from `internal/deps/acorn/acorn/dist/acorn`, parse latest module with allowHashBang, locations, onComment and onToken. Count distinct nonblank physical lines spanned by comments including delimiters, shebangs and inline comments. Keep template data out, including comment-shaped lines in codex-runtime. Inspect .gitignore hash lines and shell syntax manually. In install.sh omit wrapper heredoc data following “cat >” through EOF and quoted dispatch literals, include inline “fresh throttle”. Both `/bin/sh -n install.sh` and `/bin/bash -n install.sh` passed. Group adjacent full lines, each inline separately. Reconciled fresh inventories to all seven saved live lists after counting. Checked that the retained and proposed ranges partition the parsed lines once each.

Use the ranges below on current bytes, one-based and inclusive. For a proposed whole line, replace the entire body with empty text and keep its LF. No other bytes change. Reparse the result. The three dry SHA-256 values in table order are
`6acd62b6d37c9054e6d84b85f0123c57ec3800e53026a5ced0e83ebe2bf52d5e`,
`798b327e85c7dfbfb27341db370009608ae3601dfa4e409bddd6d7819fca5ed3`,
`2627fbca311c409d460f8270450ea044ee06739249551ee5fff810075e7743bf`.
For all five JS files both inputs passed `node --input-type=module --check` via stdin. Equal raw token slices, token types, line-break presence and AST excluding start/end/loc. Only proposed comment locations disappeared. `git --no-optional-locks diff --check HEAD` passed on live inputs. These checks establish static equivalence only. A new application needs a fresh plan, window, repeat pass, paired validation and review.

**Reference checks.** Searched frozen project text plus the worklog and reviewer prefix (2156 UTF-8 files, 11 OS metadata files and one GIF excluded). Checked file names, aliases, line ranges, headings, short labels, raw and whitespace-folded overlapping 30-character proposal fragments and remaining matches on dry images. Shared bars are decoration. The snapshot wording recurs in structure-check and structure-repair as parallel descriptions. No live dependency found on the proposed text. Direct range overlaps found only in closed task records. Preserved all line coordinates. Specifically retained hook 307–311 for the stale Backlog “MOVERS” range 307–315, dashboard’s historical R8 label and the header read across the structure-check and throughput suites. Left the 0156 dashboard coordinates untouched. No reference repair. Checked named and indirect readers including test helpers, function source, grep and sed. Prove-red runs the hook suite against a copied implementation and checks the named reviewer matrix failure. It does not mutate the selected comments. OWNED, UNIVERSE, MOVERS, the 0304 heal comment, test names, dashboard script and skill prose consumers stay intact. The notice snapshot hashes fixture files. No fixture, heredoc, inline spacing, directive or executable line selected.

### Proposed only — 49 lines

- `test/dashboard-contract.test.js` — 489, 494, 772, 1191, 1198, 1470, 1481, 1630, 1643, 1751, 1759, 1951, 1959, 2078, 2086, 2320, 2409, 2415, 2443, 2455, 2572, 3088, 3639, 3847 are bare separator bars. All numbered labels survive.
- Dashboard 259–260 repeats the foreign sprint skip in 6b and its assertion. 1249 restates the R18 fixture. 1504 repeats HAZARDS and the preceding grammar matrix history. 1902 repeats the R31 prose test. 2088 repeats the Backlog header and helper. 2282 repeats the three-task check. 2307 duplicates the numbered sprint mirror test name. 3364 narrates the Done archive assertion. 3702–3703 repeats the explicit select-active control and failure message. 4081 repeats the Alpha disagreement fixture and positive control.
- `test/skill-ownership-hook.test.js` — 61, 65, 162, 168, 234, 243 are bare separator bars. 120–121 repeats the architect ownership test title and retired exception history preserved in ADR-018 § Context.
- `test/structure-notice.test.js` — 40–42 repeats snapshot implementation and the whole-project reason at “Snapshot the whole project”. 90 repeats the exact stderr equality on the healthy fixture. 290 is an unnumbered “notice arithmetic” heading repeated in the adjacent test title.

### Keep — 1241 lines

Grouped by reason under each source heading. Long or mixed blocks retain non-obvious safeguards, named anchors or ambiguous evidence together where a further cut would require rewriting or relocating reasons. Existing length, stale wording and pointer exceptions remain open. No blanket compliance or maximum reduction claim.

#### `.gitignore`

- 7 — Managed state recreated by init.
- 10 — Machine-specific lifetime.
- 13, 16 — Refresh authority for ignored copies.
- 19 — Identifies managed Codex ownership outside .claude.

#### `install.sh`

- 1–15 — Interpreter, public install and update instructions, overrides and local-source contract.
- 73, 102–105, 168 — Numbered resource, version provenance and PATH anchors.
- 89–90, 92–93 — Retired runtime and stale board cleanup across refs.
- 128 — Invalidate throttle and stale version together.
- 131–134 — Legacy exec, pipe environment and path quoting hazards.

#### `codex/fkit.mjs`

- 1 — Interpreter.
- 159, 263, 296, 304 — Privacy before setup, MCP trust boundary, mover permissions and stable hook trust.
- 322 — Argument size limit.
- 341, 367 — Startup budget and optional stat.
- 385, 398, 407, 515 — Delayed IPC, first sample grace, kill race and event-loop availability.

#### `test/dashboard-contract.test.js`

- 3–18 — ADR-017 suite boundary and Bash invocation cross-cited by sibling suites.
- 32–41, 61–64, 80–81, 100–112 — ID, Owner, filename and hidden default banner fixture dependencies.
- 148, 171, 188, 202–203, 217–218, 237, 251–255, 272–273, 287, 299–300, 321–322, 343–345, 362, 381–382, 401–405, 452–453 — Numbered render, status, missing brief and dependency cases including marker and override distinctions.
- 163–164, 227–232, 292–293, 376–377, 436–438, 445–448, 456–458, 470–471 — Hidden rows, moved-only coverage, synthetic ID and roll-up invariants.
- 417–418, 431–432 — Clause versus length and period in links.
- 490–493, 496–498, 504–507, 523–525, 527–529, 1192–1197 — Review series labels, exact stdout, whitespace and fixture coverage.
- 544–546, 566, 576–577, 600–602, 618–619, 631–632, 644, 654–655, 668–669 — Named regressions for grammar, row admission, missing sources, field shifts and identity.
- 701–732, 750–753, 755–759 — R8/T1 historical known-red label and stale cites fenced, diagnostic and broken-link controls.
- 773–783, 785–788, 801–808, 812, 825–826, 840–843, 852, 858, 863, 867, 883–886, 889, 891–892, 910–920, 924–926, 939, 954–966, 979–981, 989–998, 1014–1018, 1039–1044, 1069–1077, 1079, 1081, 1099, 1113–1119, 1135–1151, 1158 — ADR-040 grammar and case/subcase anchors, refusal versus silent wrong identity, three consumers and fixture controls.
- 1178–1179, 1200, 1215–1217, 1237–1239, 1245–1246, 1262–1263, 1275–1277, 1296–1302, 1313–1315, 1335, 1355–1356, 1364–1365, 1369–1370, 1389, 1400–1401, 1412–1419, 1457 — Named parser regressions including BSD counts, filtering, nonconformance, truncation and control-byte hazards.
- 1471–1480, 1488, 1506, 1537–1540, 1558–1560, 1567–1569, 1578, 1594–1595, 1597–1599 — Grammar matrix, live forms, greedy joins, escaped pipes, empty Owner and forced render.
- 1631–1642, 1645, 1665–1667, 1683, 1696–1698, 1752–1758, 1761–1762, 1773, 1784, 1804–1805 — False positives versus unreadable declarations, precedence, sub-bullets and masking.
- 1710, 1721, 1744, 1815–1817, 1834–1843, 1853, 1864–1866, 1891, 1913–1914, 1929, 1939–1940 — Table boundaries, headings, tabs, BSD portability, embedded prose, quotes and named regressions.
- 1952–1958, 1987–1989, 1998–2000, 2003–2009, 2024–2027, 2040–2043, 2063–2065 — Owner filter reversal and property anchors, visible drift and valid empty boards.
- 2079–2085, 2113, 2121–2128, 2142–2144, 2166–2170, 2201–2202, 2212–2214, 2219–2221, 2233–2234, 2249–2256, 2262–2263, 2272–2273, 2287–2294 — Backlog exception, real versus synthetic scope, unranked identity, collision and sanitization controls.
- 2321–2324, 2326–2330, 2347–2348, 2356–2357, 2365–2366, 2374, 2380–2381, 2389–2391, 2401, 2410–2414, 2419, 2425, 2431–2433 — Folder authority, malformed controls, companion exception and two-way rank discrimination.
- 2444–2454, 2457, 2469, 2483, 2496–2501, 2524–2525, 2537–2538, 2540–2544, 2556–2561 — Reverse move cases A–G, BSD sed, archive banner and malformed marker protection.
- 2573–2586, 2593–2596, 2610–2612, 2620–2623, 2631–2635, 2637–2640 — Selection mode, shared IDs, filename fallback and plural or malformed output traps.
- 2649–2656, 2674–2675, 2682–2686, 2695, 2706–2708, 2718–2719, 2723, 2736–2743, 2758, 2769, 2771–2773, 2785, 2797–2798, 2800, 2803 — S-series numeric, suffix, Backlog and tie cases including ban on false drift.
- 2811–2815, 2817–2826, 2838–2847 — Locale fallback and case-insensitive fixture collision.
- 2854–2855, 2857–2859, 2881–2882, 2888, 2899, 2907–2908, 2918–2919, 2927–2937, 2951–2955, 2961 — Unresolved fields, normalization, subcommand compatibility, sibling read and permission cleanup.
- 2965–2977, 2979–2995, 3012–3050, 3072–3075 — Field-tolerant owner ruling, literal glob, depth and positive controls, command-name collision.
- 3089–3094, 3096, 3104–3105, 3110, 3124–3126, 3133, 3150–3152, 3162, 3166, 3174–3177, 3189–3190, 3207, 3224–3227, 3238, 3241, 3247, 3268–3270, 3301–3303, 3318–3319 — ADR-047 P1–P11 and numbered routes, dual unresolved fields, banner defaults, cardinality and marker overrides.
- 3335–3337, 3348, 3352–3353, 3358–3359, 3369–3370, 3398, 3407–3420, 3438–3439, 3452, 3456, 3465–3469, 3479–3480, 3498, 3503–3511, 3526–3530 — P12–P17 order before ties, emitter separation, malformed status, archive skip safety and exact envelopes.
- 3575–3592, 3594, 3604, 3611, 3615, 3620 — P18 owner-accepted undercount, tie winner versus loser and mitigation.
- 3640–3653, 3655, 3671, 3677, 3688, 3710, 3715, 3726–3727, 3743–3745, 3762, 3775, 3781, 3791, 3808–3814, 3825, 3835–3836 — Successor cases, strict bounds, banner eligibility, multiline refusal versus no successor, dispatch and usage tail.
- 3848–3875, 3889, 3901, 3909–3910, 3921, 3938–3940, 3957–3959, 3970–3971, 3988–3991 — Emitter map, paired (i)/(ii) failure labels, tie fixture and E-series prose versus behavior controls.
- 4018–4032, 4034–4035, 4040, 4044, 4057–4059, 4071–4074, 4110–4111, 4127–4131, 4154–4157, 4169–4174, 4177, 4178, 4179, 4195–4197, 4207–4208 — 0409 title cases, escaped pipes, hidden drift and emphasis fallback examples.
- 4221–4233, 4332, 4361–4364, 4403–4405, 4423–4426, 4447–4448, 4501–4502, 4529–4530 — 0492 dependency direction, insertion ID, soft grammar, missing blockers, cycle and mirror hazards.

#### `test/skill-ownership-hook.test.js`

- 1–4, 12–14, 40 — Fail-open denial, Bash install constraint, copy-relative path, inherited override and stdout distinction.
- 62–64, 109–110 — Depth not observable, universal ownership without bypass.
- 163–167, 170–172, 179–182 — Closing identity, temporal dead zone and explicit reversal cases.
- 235–242, 257–269, 273–275, 277–278, 280, 284–286, 288 — Independent oracle and producer-only ownership mirror, routing, owner rulings and known gaps.
- 307–311, 325–328 — Ambiguous Backlog coordinates and explicit field-specific fail-open regression rationale.

#### `test/structure-notice.test.js`

- 1–2, 16–17, 61–63 — Setup-only, unreadable exemption, full-tree protection, flexible notice wording and owner-edited drift ruling.
- 69, 80, 99, 115, 152 — Numbered notice cases.
- 128, 160–163, 173–174, 180 — Parser edge mix, symlink traversal, isolated destructive fixture and positive drift control.
- 199, 201–202, 235 — Cleanup permissions and row-based versus exit-based notice.
- 246–249, 269–271, 281–282 — Latin-1 awk failure, CR normalization and two relative roots.
- 307 — Inline assertion echo would leave trailing spaces or require removing noncomment whitespace.

#### `test/codex-runtime.test.js`

- 53, 139, 403 — Poll concurrency, transport boundary and spawn callback ordering.
- 1131, 1146, 1457 — TTY preflight, sibling timeout and batch cancellation timing.
- 1878, 1981, 2072, 2138 — Synthetic isolation, lookup race, cross-connection ordering and pending abort timing.
