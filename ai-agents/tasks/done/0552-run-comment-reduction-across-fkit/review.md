# Review — 0552

Task: ai-agents/tasks/done/0552-run-comment-reduction-across-fkit/brief.md  
File(s) under review: .gitignore, install.sh, codex/fkit.mjs, test/{codex-runtime,dashboard-contract,skill-ownership-hook,structure-notice}.test.js, Sprint 16 and 0552 coordination records. Round 3 covers the Plan 21 five-file increment, paired evidence and relevant working-tree context.  
Status: closed-out  
Coverage: both reviewers measured — Codex CLI 0.179.0, primary gpt-6.2-sol and independent gpt-6.3-astra (actual turn metadata). Primary reconstructed all 603 edits and matched 67,766 Acorn tokens and ASTs. Leaf exited 0, independently reversed the diff, matched the same tokens and ASTs and checked ten paired receipts.

## Reviewer findings

| # | Round | Sev | Location | Claim |
|---|---|---|---|---|
| R1 | 1 | medium | worklog.md § Checks; brief.md § Verification steps | “Second selection found no further matching removals” establishes only that the originally selected comments disappeared. In the retained evidence, `candidate.py:13` branches on changed bytes and returns them after checking the old selections. `scan2.py:8` prescribes the original line list. Further candidates cannot be selected on that branch. The brief’s “repeat pass leaves cleaned files stable” is unverified. Both reviewers raised this. CORRECT, verification defect. Repeat selection from current comments in the seven cleaned files under the same constraints, recording further candidates or reasons to keep them. |

| R2 | 2 | medium | `test/dashboard-contract.test.js:3611` (“THE UNDER-COUNT ITSELF”); worklog.md § Verification | CORRECT — verification defect. The standalone body repeats the explicit P18 under-count and regression rationale at 3579–3588 and the named residual assertion at 3612–3614. It is neither a numbered heading nor independently referenced. Fresh in-memory removal preserved all tokens, locations, AST and remaining comments. This is another clear candidate under the same rule, contradicting “zero additional clear cuts found in fresh candidate repeat”; `selection_evidence.py:45` supplies rationale for the behavior, not protection for this body. R1 remains open. New approval required before any further source change. |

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

**Round 2 verdict. ⚠️ Changes requested — 1 defect (none blocking).** Build 17 increment only. R2 materially advances R1: the independent selection now has a concrete missed cut, rather than the earlier changed-byte/list-replay problem. No runtime regression found. No closeout or acceptance.

**Scope and integrity.** Isolated HEAD `dc9b9e32ec0f0e5079981759d8835ac8e7fa8c79`; ordinary working diff (`git diff HEAD --no-ext-diff --no-textconv --full-index --binary`) SHA-256 `94b924a042dfe85fa7e63c9ce374046f8c1279fb05bf4b5882e4ccfd8de07406` before this ledger edit, 19 paths. Ten staged additions belong to preexisting 0558/0559 done records; zero nonignored untracked files. CHANGELOG, Sprint 16, canonical reduction skill and prior coordination bytes predate Build 17. All 1,976 tracked bytes match `coder/live-manifest.jsonl`. The 1,987-member Lead before/after and coder candidate/live manifests differ exactly in the two approved plan/admin files, three test files, then the appended worklog respectively. Both saved image inventories matched. Plan blob `773827b3c94a42d8ef1dbdc4be4564e78b09ffbb`, exact Lead review append and exact coder worklog append matched. The two test lanes match their full saved input bytes, staged entries, HEAD and saved status. All 24 indexed hashes matched. Independent frozen-to-checkout unified diff SHA-256 `1cf564cbfbad424576ccac3ff02be56a7129130182fc2ba2ab695c8cefa27815` matches `coder/candidate.diff`. Scoped `git diff --check HEAD` passed. Ordinary diff check reported 32 whitespace warnings within plan-review.md (coordination records); not a source increment defect. No live-root inspection or writer-exclusivity claim.

**R1 and comment protections.** Independently parsed the 62 JS files with Node 24.13.0/Acorn 8.15.0: 4,633 → 4,562 comment lines. Remaining 19 non-JS files byte-identical, reported inventory reconciled to total 81 files / 6,233 → 6,162 (71, 1.14%; cumulative 6,348 → 6,162, 186, 2.93%). The seven cleaned paths have 1,290 → 1,219 lines and 357 remaining runs (344 independently parsed JS runs plus 13 shell/ignore runs inspected). Rebuilt run population from current source and compared every run with the recorded decisions. Reviewed standalone and mixed runs against actual context, numbered anchors, inline/literal fences and existing reasons. No dashboard standalone bare separator remains. Leaf found additional clear cut at 3611. Primary independently verified in memory that blanking that exact line preserves line coordinates, raw tokens/types, AST and retained comment spans; frozen project search found the exact phrase/line citation only in the source. P18 and its accepted residual are preserved, including the behavioral reason and the failure message. The existing plan-review § Round 9b paragraph on 3615 applies the same repetition rule; no owner ruling protects 3611. This is a concrete repeat-stability failure, not a request to reverse ADR-047 or expand to general reason rewrites. Projected 6,161 after that one further body is hypothetical. Current decision table covers the population but a retention rationale for the tested behavior does not independently protect a duplicate comment. No other independently confirmed additional clear cut under the narrow constraints.

All actual changes blank exactly 58/8/5 standalone comment bodies, preserving LF, raw executable tokens/line-column positions and retained comments, including the four executable Owner occurrences, ADR-017 Bash invocations, named test and red-proof anchors, hook fail-open shape, OWNED/UNIVERSE/MOVERS, snapshot data and literal fixtures. Six paired stdin syntax checks and both install shell syntax checks passed. Legacy V4 spot checks: dashboard 259–260, 1594–1595, 2143–2144, 3652–3653, 3835–3836; hook 61, 120–121, 162, 234, 243; notice 40–42, 90, 290 (all available five physical bodies, three groups). Checked successor caller/S1 contract and S10 assertion message, plus hook named test and notice snapshot/equality. Source readers/prove-red references unchanged; no live citation to cut text established. Long/mixed/comment-history and width work, protections, 0512 and five other legacy units, remaining repository scope and V7 for 0511 stay outstanding. ADR-017, ADR-018, ADR-034, ADR-047, ADR-055 and ADR-057 considered; no accepted residual in this ledger re-raised. No suppression.

**Paired evidence and temporary checker corrections.** `/private/tmp/fk552-dc9b9e3-r17/evidence-index.md` and `coder/{before,candidate,candidate.diff,before-removals.jsonl,candidate-decisions.jsonl,candidateRuns.jsonl,live-candidateRuns.jsonl,live-manifest.jsonl}`. Read the actual `coder/lane-{before,candidate}/{npm-test.log,prove-red.log}` and `suite-journal.jsonl`: 1,053 pass, one identical optional FKIT_BOARD_BENCH skip, zero failures each; 1,097 normalized named records equal. Prove-red logs byte-identical, 0b/0c green and 1/2/30/31 red on named assertions, outer exits zero. Timings 110.67s/106.01s default, 204.78s/202.75s prove-red, under recorded load; no idle-Mac or CI proof. No heavy-suite rerun. test:release and fresh manifest generation omitted under approved increment. Both saved lanes still match input manifests. `application.jsonl` records 23 guards, three replaces and worklog append, writer/helper exits and exact covered images. Live metadata and exclusivity remain Lead's responsibility.

Leaf X2 (medium) **INCORRECT (disproven as a missing correction gate)**. The E summaries are incomplete on their own. Actual retained coder CLI journal `~/.codex/sessions/2026/12/19/rollout-2026-12-19T19-03-08-01a28f0a-e666-7222-856b-6746c8434cc6.jsonl` has original inline metadata checker at JSONL entry 37, exit 1/traceback 40; corrected extraction entry 44/result 47 and native COPYFILE_ALL control 390/393. Darwin Python independently lacks listxattr. Actual forward/reverse samples matched original bytes; metadata/guard diagnostics recorded. Comparator original code `coder/finish.pre-skip-normalization.py`, actual original invocation/exit 0 with one false mismatch at entries 477/480, correction with equal-skip and differing-name/verdict controls 484/487. Both fresh real log comparisons independently matched; wrong timing-only compare reproduced from raw values. Both corrections occurred before writer application. Preserve these journal entries with E through handoff. The leaf's evidence gap was in the summaries it inspected, not evidence that the original command or output was lost.

**Runtime identities.** CLI 0.179.0; actual `session_meta` and `turn_context` match invocation: coder `gpt-6.2-sol` thread `01a28f0a-e666-7222-856b-6746c8434cc6`, primary `gpt-6.2-sol` thread `01a28f1d-3b08-7e22-9c65-d3d66a0c9f1e`, independent `gpt-6.3-astra` thread `01a28f1e-1566-7cd0-a2e4-bd54f4c3b05b`. All three turn models verified from current session metadata; both reviewer threads have the isolated checkout cwd and respective task prompt. Independent run `7c838296-7b9c-47bb-baea-1d6eb33d6940`, exit 0, not cancelled/truncated, usable findings. Leaf self-reported “⚠️ **[NOT model-diverse — INCOMPLETE]** Codex 0.179.0 confirmed. Exact model variant and diversity unverified.” Its self-assessment is preserved; the actual run envelope and two independent turn-context records verify distinct models. Direct `fkit_skill` loader returned ENOENT for missing `.agents/skills`; used canonical `claude/skills/fkit-stateful-review/SKILL.md` and `claude/skills/fkit-review/SKILL.md`, current `fkit_adversarial` runtime binding. Leaf coverage: targeted hook 3/3, read-only dashboard successor `sprint-16.md` exit 0 on all three images, parser and hashes. Primary ran filtered hook tests on all three images through normal `node --test --test-name-pattern` (7 each, exit 0) with clean env. No code writes by reviewer; only this ledger changed.

**Disposition/convergence.** R2 is actionable evidence that R1 is unresolved; no re-litigation of the accepted P18 behavior. The approved plan requires stable repeat and a decision before widening. Act on the verification finding through Lead/coder/owner disposition, with fresh approval/window for any change. Substantial root reduction remains outstanding; no completion or residual acceptance. Status stays in-review.

**Round 3 verdict. ⚠️ Changes requested — 1 defect (none blocking).** Existing R1 remains open at root scope. Both reviewers found zero new defects in the approved Build 21 increment. R2's specific duplicate is gone. No new finding rows, dispositions or accepted residuals. Status remains in-review.

**Scope and integrity.** Private checkout HEAD `dc9b9e32ec0f0e5079981759d8835ac8e7fa8c79`. Under `GIT_OPTIONAL_LOCKS=0`, `git diff --no-ext-diff --no-textconv --full-index --binary` matched working-final.diff SHA-256 `a7b9d5e8296239f403866e218a22152a23762bf1d60dea2b33a98918d0f89972` (20 paths). The separate cached diff matched `448494284e8ee753296962042275e2a3f3a9640b67e4d6b07b9ae0ab69d3248b` (20 earlier additions). Four paths overlap. HEAD-to-checkout diff spans 36 paths, SHA-256 `85a5a0421a7077f95d3b5f11e533078de2a787795940969cb99c9949f764f10f`. The untracked 0562 brief matched B. Earlier reader, skill, coordination and other task records were checked as inputs only. Scoped whitespace check passed. The wider check flagged 38 trailing-whitespace lines in plan-review.md § Attempt 16 and earlier records, including “Role: fkit-architect”. No cleanup source whitespace failure.

**Primary checks.** Rehashed all 7,330 members per saved A/B manifest under `/private/tmp/fk552-dc9b9e3-r21` (2,061 working files and 5,269 Git files each). Exactly five files differ. A and B raw indexes match each other. The private review copy differs in cached stat fields and checksum, with identical stages, flags, entries and extensions. Both lane diffs reproduced. All B working bytes match checkout after the exact worklog.md § Build 21 append (“applied, independent review pending”). Plan 21 SHA-256 `ed1133cdf84795e24823fa74ce071f2d56a2309c57e76d1ac527b334500be03e` and incorporated Plan 20 SHA-256 `3bddc00ce9c2307c630936cb7013c696108847b3446e5075982c329c0b754411` matched. Reader and board pins matched both lanes.

Independent Python reconstruction checked the approved map and range hashes, 603 unique LF coordinates, original offsets and slice hashes, replacement bytes and all 81 final files. The five changed paths match the candidate exactly. Rebuilt frozen-to-live.diff SHA-256 `cb2242ff527f0a5f4f771fedb3858f72a6f2fc2679d963d8c558911bde63a648`. The 71 earlier blanks (58 dashboard, 8 hook, 5 notice) were already in A, disjoint from the 326 new blanks and 277 rewrites. All eight holds match A byte for byte. IDs 24, 81, 119, 131, 232, 236, 351 and 353 remain owner-held. The seven assessed paths have HEAD equal to index.

Node 24.13.0 with `--expose-internals` and Acorn 8.15.0 gave equal ASTs and 67,766 raw executable tokens with types and line/column ranges across the five assessed JS files. All edited JS lines were comment spans. Independently counted all 62 JS files (4,562 → 4,238 comment lines). The other 19 reconcile to the saved inventory. Total 6,162 → 5,836, down 326 (5.29%). Net by changed path is 0 ignore, 2 installer, 302 dashboard, 18 hook and 4 notice. Both installer images passed `sh -n`. Only standalone comments changed in the installer and ignore file. The shebang, inline cache rationale and wrapper heredoc are byte-identical.

**R2 and regression check.** Both reviewers verified the blank at `test/dashboard-contract.test.js:3611` (formerly “THE UNDER-COUNT ITSELF”). The removed tie explanation at 3604 survives in the P18 header at 3575–3577 (“first eligible file in byte order”). The under-count rationale and re-raise warning at 3579–3588, named assertion at 3612–3614, collision report and losing-marker control at 3616–3637 remain. P18 passed in A and B. No change to AC6 or D7. The P3 dual-route guard at 3153–3171 and P4 identity distinction at 3174–3177 still protect the banner exception. The hook's independent oracle at 239–242 and the notice's row-based check at 201–202 survive. No settled issue re-raised.

**Paired evidence.** Rehashed all four request and claim bindings, listed inputs and result files. Used handoff-3/results/A-{preflight,smoke,test,prove-red} and handoff-4/results/{A-installer,B-*}. All ten final commands exited 0 with verified logs and retirement. Both Linux arm64 suites recorded 1,053 passes, zero failures or cancellations, one FKIT_BOARD_BENCH opt-in skip and equal multisets of 1,097 named records including reader and shutdown. Suite times 60.745 and 61.517 seconds. Prove-red took 132.415 and 140.532 seconds end to end. Decoded both complete captures, checked length, hash, originals and four single-line mutations per side. Controls 0b/0c passed. M1 failed reviewer ownership and matrix, M2 failed assertions 2 and 3, M30 failed 12 and 12b, M31 failed 12b. Both outer gates passed. Recomputed both installer wrapper hashes per lane, including the raw SHARE header. Each ordinary and special installation reported 111 files, dispatch 17, fallback 23 and missing launcher 1.

**Preserved failures.** Earlier Mac sandbox startup failure and 28 baseline failures, plus the pre-0561 Linux reader failure, remain historical. Build 21 handoff preflight exited 125 on the temporary-name control. Handoff-2 A-prove-red exited 125 on the old failure-count assertion and its capture was truncated (65,485 of 496,528 encoded bytes). Handoff-3 A-installer exited 1 on the old wrapper expectation. The corrected evidence uses GNU mktemp, exact failing leaves, synchronous capture and the raw header expansion. No retrospective pass assigned to failed attempts. No Docker, full-suite rerun, CI, release, fresh selection or live writer verification in this review.

**Runtime identities.** Actual session and turn metadata for this checkout identify primary `gpt-6.2-sol` thread `01a2a85c-5a2b-79d3-9408-3eecd00d3d7a` and leaf `gpt-6.3-astra` thread `01a2a85d-36f9-7810-90b4-4ca790f8b979`. Run `d637a7ec-91f5-4520-ae49-bf864a9231fb` returned exit 0, uncancelled and untruncated. The leaf's own “diversity unverified” caveat is resolved for this review by actual metadata and command results. Earlier source assessments used one model. Neither reviewer independently replayed their blind packets or certified continuous writer isolation.

**Convergence.** R1 remains a medium verification defect under brief.md § Verification steps (“Confirm a repeat pass leaves cleaned files stable”). The earlier B/C assessments and controls do not establish that conclusion here. No novel defect or settled re-litigation. Keep 0552 open for repeat verification and outstanding legacy coverage, V4 checks and V6 rationale, with 0512 first in overlap order. The eight holds stand. No further selection, source work or closure authorized by this review.

## Coder response

| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|

## Accepted residuals (shared, do-not-re-litigate)

- R1 · five Plan 21 repeat fragments — What: Retain only `install.sh:104` (“Remote SHA lookup prefers git and uses the GitHub API via curl if git is absent.”), `test/dashboard-contract.test.js:1419` (“Both directions are pinned here.”), `test/dashboard-contract.test.js:1957` (“and there is a test below for each”), `test/dashboard-contract.test.js:2084` (“0080 measured unchanged Sprint 2 output;”), `test/dashboard-contract.test.js:2622` (“It throws instead: a wrong test can no longer pass quietly.”). · Why (structural): The installer already shows both lookup branches. R27 tests both marker forms, PROPERTY 1–3 cover the three conditions, the 0080 phrase reports an earlier measurement and activeLine throws on plural output. After 326 lines were removed, the owner chose to keep these repetitions over another approval, edit and verification cycle for five phrases. · Re-raise only if: a retained phrase becomes inaccurate or misleading, its surrounding code or evidence changes the tradeoff, or the owner reopens it.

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


## Coder response — round 2

| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|
| R2 | CORRECT · medium | Verification defect | Refer a fresh repeat-selection plan including dashboard P18 line 3611 to Lead/owner. R1 remains blocked. | pending approval |
| X2 | INCORRECT | — | none | disproven |

**2026-12-19 · 0552 · Process-review, Build 17.** ADR-055 relayed owner approval at 16:01:02 UTC, live Codex plan form, exact plan blob `773827b3c94a42d8ef1dbdc4be4564e78b09ffbb`. Build source window ended. This worker has documentation authority only. Received the actual reviewer-authored ledger byte for byte (SHA-256 `6bed20dc4ea3c38b2c8a755358f76e646b6b7823b7d1dbfc8ebe9900ed90b623`) after checking the old ledger/worklog hashes, unchanged prior coder/residual sections and reviewer-only receipt changes. The 1,987 live file rows, 670 directory rows, HEAD, exact index, saved status and all 24 indexed evidence hashes matched before receipt. The six legacy briefs and Backlog/Sprint 16 boards matched the frozen baseline. Trust the declared relay. No source write, autonomous fix, obvious-winner call or new accepted residual.

**Loop check.** No findings suppressed. ADR-047 and 0338 review.md § Accepted residuals, `marker-under-count-on-shared-identity` (AC6), protect the per-identity behavior and P18 discriminator. None of the re-raise conditions is triggered by R2. No regression or reversal of a settled product decision. ADR-017, ADR-018, ADR-057 and the numbered-anchor/text-fence rules preserve their respective contracts. Under ADR-034 § Decision this is a required verification of the cleanup work product, evidenced by brief.md § Verification steps, “Confirm a repeat pass leaves cleaned files stable.” It is more than bookkeeping or an optional test suggestion.

**R2 / R1.** In `test/dashboard-contract.test.js:3575–3593` (“DIRECTION A PINS A KNOWN UNDER-COUNT”), P18's non-obvious rationale, accepted residual and re-raise warning survive. At 3612–3614 the named residual assertion positively pins the under-count, and 3616–3618 still reports both files. The unnumbered lead-in at 3611 (“THE UNDER-COUNT ITSELF”) adds no distinct reason. Plan-review.md § Round 9c (“Removing dashboard 3615 preserves AC6's rationale”) references the assertion region, not the wording of this lead-in. The frozen/live text search found no independent live citation to the body. Keeping the header, 3604's tie-winner reason and assertions preserves AC6. An independent Node 24.13.0/Acorn 8.15.0 in-memory blanking of 3611 preserves the raw token slices/types/line-column positions, inter-token line breaks, AST and all other comments and physical lines. Hypothetical digest `933e41ab34b2ae45072cc8893aa53df2648ee662b3b2641fe60829e67a83035e`. Live digest remains the approved Build 17 digest. The comment is outside all 71 authorized bodies. Do not apply it.

The Build 17 candidate-decisions entry for 3611 and selection_evidence.py `mark('3604 3611', ...)` describe the protected behavior without establishing a reason to retain the duplicate lead-in. The fresh population and restored-divider control at 489 are real improvements over Round 1's previous list replay. That control detects a divider, while the retained 3611 is a concrete semantic-selection miss. Worklog.md § Verification (“zero additional clear cuts found in fresh candidate repeat”) therefore cannot support stability. The pre-application repeat gate was not established. Medium because a required verification and plan gate failed across the reviewed cleanup, with no demonstrated executable behavior failure. R1's Round 1 blocked disposition stands; no retrospective gate pass or claim of a complete new seven-file semantic pass here. A further build would require a newly approved plan and single-writer window, fresh independent selection and applicable verification. No narrowing of the repeat to formerly selected coordinates.

**X2.** Disprove the alleged loss of the original temporary checker versions/exits/outputs. Read the actual coder session journal `rollout-2026-12-19T19-03-08-01a28f0a-e666-7222-856b-6746c8434cc6.jsonl`, entries 37/40 (metadata API command and exit 1), 44/47 (xattr/ACL correction and successful forward/reverse), 390/393 (native copyfile control, exit 0), 477/480 (original comparison and false mismatch, exit 0), 484/487 (corrected comparison and controls, exit 0). Independently confirmed Darwin Python lacks listxattr; the corrected metadata extraction and actual native forward/reverse control have recorded byte/metadata equality. Guard controls report rejection of changed bytes, membership, index and mode; application journal records actual before-write guards. The original comparator source survives as `finish.pre-skip-normalization.py`. Independently reproduced the original mismatch using both saved real logs (one optional skipped benchmark with differing durations), then the corrected result (1,097 equal named records). Identical skip with differing durations passes; changed title and verdict fail. The logs and journal identify the correction before application. The E summaries alone were insufficient to locate the originals; the retained journal supplies the actual evidence. Keep journal plus E through handoff. No evidence that the product/check inputs were changed to obtain these results.

**Verified increment and remaining scope.** Compared live bytes to all 81 saved candidates, with 78 unchanged from frozen before and 58/8/5 exact standalone-body removals in the three tests. Reparsed each actual before/live pair: equal raw tokens, AST, retained comments, line coordinates and all nonselected physical lines. Saved inventories reconcile 6,233 → 6,162 (71, 1.14%); cumulative 6,348 → 6,162 (186, 2.93%). R2's further one-line reduction is hypothetical. Both saved npm runs show 1,053 pass, 0 fail, one identical optional skip; all 1,097 normalized named records equal. Both prove-red logs byte-equal and 0b/0c green, 1/2/30/31 red on named assertions, outer exits 0. No heavy suite, idle-Mac, CI, release or new generator run here. Scoped whitespace check passed in review; 32 ordinary coordination-document whitespace warnings remain as reviewer reported. Coverage remains both reviewers measured: independently checked actual journal models/cwds and CLI 0.179.0; primary gpt-6.2-sol, leaf gpt-6.3-astra, Build coder gpt-6.2-sol. The leaf's self-reported incomplete/diversity warning remains verbatim in the reviewer evidence, with actual metadata establishing differing models. No additional review spawn.

The larger root request remains substantially incomplete. 0509 and 0511 untouched in this increment (listener/metadata/anchor work and V1–V6, plus 0511 V7); 0512 untouched and first in overlap order (V1–V6, V7 dropped under ADR-057). 0513/0514/0515 receive the verified 58/8/5 cuts and Round 2 spot checks only; remainder, reason/width and applicable unit checks stay open. All six records remain Backlog; 0513–0515 still wait on 0512. No unit closure, supersession, placement or dependency change. Wiki context may lag by three ai-agents commits from the watermark; current canonical rules and briefs govern.

**Convergence — act via owner decision.** R2 materially confirms the still-open R1 rather than relitigating P18. A single clearly redundant body is now identified, but further source edits and the extent of any substantial root cleanup require a fresh approved scope. Status stays `in-review`. Recommend Lead prepare a bounded new plan for R2 and genuine repeat selection, then obtain approval of the complete plan/window; broader root and legacy obligations still need separate disposition. Alternatively pause 0552 incomplete pending owner's scope decision. No source change or closeout authorized here.

## Coder response — round 3

| # | Verdict | Defect / Frontier | Action | Status |
|---|---|---|---|---|
| R1 | CORRECT · medium | Verification defect | Fresh selection across seven files found five further candidates. The owner accepted only those five for retention on 2026-12-24. See Accepted residuals, “R1 · five Plan 21 repeat fragments”. The repeat was not clean. | won't fix (frontier) |
| R2 | CORRECT · medium | Verification defect | Verified Build 21 removed the duplicate at `test/dashboard-contract.test.js:3611` (“THE UNDER-COUNT ITSELF”). | ✅ done |

**2026-12-24 · Build 21.** No novel rows or suppression. R1 affects the required repeat check across the cleanup (brief.md § Verification steps, “Confirm a repeat pass leaves cleaned files stable”). Round 1 replay missed new candidates. Round 2 found a concrete omission. The earlier assessments and four controls inform the approved edits. Reconstructing those edits verifies their application only. The final repeat remains unverified. ADR-034 treats this as product verification. Medium for both findings given the failed verification and absence of an executable regression.

R2's original omission is resolved. P18 retains the tie rule and rationale at 3575–3588, the named assertion and collision report at 3612–3618 and the losing-marker check at 3629–3637. P18 passed in both saved runs. No ADR-047 or 0338 AC6 trigger, reversal or oscillation. No further fix or residual acceptance. Keep 0552 in review with all eight holds.
