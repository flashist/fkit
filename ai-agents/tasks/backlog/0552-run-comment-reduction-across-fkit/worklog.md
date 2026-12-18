# 0552 worklog · 2026-12-18 · Sprint 16

- 6348 → 6233 comment lines in 81 files. Removed 115 net (1.81%) across seven files. **Substantial repository-wide reduction remains outstanding.** 54 metadata exclusions, two board source fences and strict JSON left 24 eligible paths. The rest of the eligible comments include required text, hazards, mirrors and uncertain references.
- Build under `fkit-sprint-ship-loop`, hop 1, `fkit-lead` → `fkit-coder`. Explicit `$fkit-reduce-comments .` steps 2–5 via the canonical Claude skill. Generated copy missing. No refresh. Only 0552 covered here. No stage, commit, push, mover, review, settings change or wiki write.
- Plan 7, Git blob `2e25f8903d841edb1b620bd8747fbf25656f98e6`. Lead relayed live AskUserQuestion (request_user_input_async) on 2026-12-18, “Утверждаю план №7. Запись только для Coder, можно начинать (рекомендую)”. Trusted relay. Cooperative sole-writer window confirmed from the relay at entry and before paired validation. Owner and Lead paused other writes through final checks and recovery. Independent review and owner verification outstanding.

## Decision log

- Followed AGENTS.md, CLAUDE.md, CONTRIBUTING, code-comments, durable-citation-anchors, ADR-017/057, 0507 M1–M4, 0510 M4k and 0508 M4l. Root rules apply. Scaffold supplies templates. Wiki [[tasks/sprint-16-reducing-code-comments]] and [[tasks/clean-up-existing-code-comments-pilot-launcher-init-heal-0507-0508-0510]] informed scope. Two commits touched ai-agents since watermark 5e3c17d. Used current briefs, code and board for status.
- Kept plan exclusions. No prompts, Markdown, planning or archived evidence, archived scripts, fixtures, licences, version marker, media, placeholders, OS debris, dependencies, vendor, managed copies, scaffolds or generated manifest in edit scope. Board web HTML duplicates upstream. No mirrored edits to .claude. Scratch and consult telemetry are runtime products. Tests that need them construct their own. No competing writer observed. No new tests or mutants.
- Kept draft 6 evidence separate. Its 6,346 count missed the two inline YAML comments in prove-red.yml. Recomputed all counts. The rough 6,279 estimate includes literal data and misses inline comments. No previous result counted as a pass. Adapted private helpers and ran checks afresh.
- Retained numbered cases, version markers and ambiguity, including the R8 historical known-red label pending separate review. Mapped existing cases as historical anchors, without changing their wording. No migrations. Removed name echoes, duplicate assertion narration and ownership history. Condensed deny, allow, relative hook lookup, producer authority and notice safety explanations. No autonomous review fixes.
- Native copyfile ALL + EXCL + NOFOLLOW, fill, rename, reverse and exact identity comparison on 24 expendable paths succeeded. Restricted 54 other paths from the approved baseline for provenance changes (52 differing values, two additions). Never forced metadata. Kept dashboard and board reader bytes because existing listener continuity depends on the bundle hash.

## Comment inventory

Before and observed live, counted by physical line with a comment delimiter or text including inline, protected, shebang and multiline. Blank interiors and literals excluded. Private evidence root `/private/tmp/fk552-1b2a747-r7` (E below). Every row keyed by exact path in E/lines-base7.json, E/lines-live.json and E/lines-candidate.json. Candidate separately totaled 6233. All candidate line lists equal the observed live lists. Evidence codes below pair these lists with a disposition. M = metadata fence, J = strict JSON, L = listener identity, K = no safe cut selected, D = diff reviewed.

| File | Before | Live after | Removed (net) | Evidence |
|---|---:|---:|---:|---|
| `.gitignore` | 7 | 5 | 2 | D · 28.57% |
| `install.sh` | 31 | 30 | 1 | D · 3.23% |
| `package.json` | 0 | 0 | 0 | J · undefined |
| `.github/workflows/prove-red.yml` | 8 | 8 | 0 | M · 0.00% |
| `.github/workflows/test.yml` | 30 | 30 | 0 | M · 0.00% |
| `bin/fkit` | 3 | 3 | 0 | K · 0.00% |
| `bin/board-narrow.mjs` | 175 | 175 | 0 | M · 0.00% |
| `bin/fkit-board.mjs` | 152 | 152 | 0 | L · 0.00% |
| `bin/generate-structure-manifest.mjs` | 132 | 132 | 0 | M · 0.00% |
| `bin/release.mjs` | 216 | 216 | 0 | M · 0.00% |
| `board/cli/argparse.mjs` | 15 | 15 | 0 | M · 0.00% |
| `board/cli/cli.mjs` | 23 | 23 | 0 | M · 0.00% |
| `board/cli/main.mjs` | 3 | 3 | 0 | M · 0.00% |
| `board/core/instructions.mjs` | 5 | 5 | 0 | M · 0.00% |
| `board/core/lock.mjs` | 9 | 9 | 0 | M · 0.00% |
| `board/core/model.mjs` | 26 | 26 | 0 | M · 0.00% |
| `board/core/python-compat.mjs` | 43 | 43 | 0 | M · 0.00% |
| `board/core/store.mjs` | 80 | 80 | 0 | M · 0.00% |
| `board/server/server.mjs` | 29 | 29 | 0 | M · 0.00% |
| `claude/askuserquestion-marker-hook.sh` | 9 | 9 | 0 | M · 0.00% |
| `claude/carry-check-hook.mjs` | 39 | 39 | 0 | M · 0.00% |
| `claude/carry-check-hook.sh` | 6 | 6 | 0 | M · 0.00% |
| `claude/fkit-claude-init.sh` | 127 | 127 | 0 | M · 0.00% |
| `claude/fkit-claude.sh` | 130 | 130 | 0 | K · 0.00% |
| `claude/orphan-targets` | 24 | 24 | 0 | M · 0.00% |
| `claude/shiploop-marker-hook.sh` | 10 | 10 | 0 | M · 0.00% |
| `claude/skill-ownership-hook.sh` | 16 | 16 | 0 | M · 0.00% |
| `claude/skills-for-role.sh` | 22 | 22 | 0 | K · 0.00% |
| `claude/turn-completion-hook.sh` | 22 | 22 | 0 | M · 0.00% |
| `claude/skills/fkit-heal/check.sh` | 57 | 57 | 0 | M · 0.00% |
| `claude/skills/fkit-heal/repair.sh` | 55 | 55 | 0 | M · 0.00% |
| `claude/skills/fkit-status/dashboard.sh` | 919 | 919 | 0 | L · 0.00% |
| `claude/skills/fkit-status/throughput.mjs` | 50 | 50 | 0 | M · 0.00% |
| `codex/board-session.mjs` | 9 | 9 | 0 | K · 0.00% |
| `codex/claude.mjs` | 1 | 1 | 0 | K · 0.00% |
| `codex/consult-runner.mjs` | 0 | 0 | 0 | K · undefined |
| `codex/consult-timeline.mjs` | 3 | 3 | 0 | K · 0.00% |
| `codex/consult.mjs` | 2 | 2 | 0 | K · 0.00% |
| `codex/diagnostics.mjs` | 1 | 1 | 0 | K · 0.00% |
| `codex/fkit.mjs` | 13 | 12 | 1 | D · 7.69% |
| `codex/hook.mjs` | 17 | 17 | 0 | K · 0.00% |
| `codex/materialize.mjs` | 3 | 3 | 0 | K · 0.00% |
| `codex/models.mjs` | 2 | 2 | 0 | K · 0.00% |
| `codex/owner-language.mjs` | 2 | 2 | 0 | K · 0.00% |
| `codex/owner-question.mjs` | 2 | 2 | 0 | K · 0.00% |
| `codex/server.mjs` | 8 | 8 | 0 | K · 0.00% |
| `codex/settings.mjs` | 2 | 2 | 0 | K · 0.00% |
| `test/task-id-uniqueness.test.js` | 282 | 282 | 0 | M · 0.00% |
| `test/dual-home-parity.test.js` | 266 | 266 | 0 | M · 0.00% |
| `test/dual-home-parity-exceptions.mjs` | 102 | 102 | 0 | M · 0.00% |
| `test/rules-block-budget.test.js` | 71 | 71 | 0 | M · 0.00% |
| `test/dashboard-contract.test.js` | 1148 | 1121 | 27 | D · 2.35% |
| `test/throughput-counter.test.js` | 72 | 72 | 0 | M · 0.00% |
| `test/prove-red.sh` | 127 | 127 | 0 | M · 0.00% |
| `test/harness.mjs` | 96 | 96 | 0 | M · 0.00% |
| `test/launcher-contract.test.js` | 154 | 154 | 0 | M · 0.00% |
| `test/skill-ownership-hook.test.js` | 127 | 73 | 54 | D · 42.52% |
| `test/carry-check-hook.test.js` | 98 | 98 | 0 | M · 0.00% |
| `test/turn-completion-hook.test.js` | 61 | 61 | 0 | M · 0.00% |
| `test/askuserquestion-marker-hook.test.js` | 11 | 11 | 0 | M · 0.00% |
| `test/shiploop-marker-hook.test.js` | 8 | 8 | 0 | M · 0.00% |
| `test/init-claude-refresh-guard.test.js` | 79 | 79 | 0 | M · 0.00% |
| `test/init-intake-guard.test.js` | 46 | 46 | 0 | M · 0.00% |
| `test/update-banner.test.js` | 139 | 139 | 0 | M · 0.00% |
| `test/update-reinstall.test.js` | 91 | 91 | 0 | M · 0.00% |
| `test/converge-contract.test.js` | 74 | 74 | 0 | M · 0.00% |
| `test/launcher-agents-guard.test.js` | 13 | 13 | 0 | M · 0.00% |
| `test/structure-manifest.test.js` | 95 | 95 | 0 | M · 0.00% |
| `test/structure-check.test.js` | 85 | 85 | 0 | M · 0.00% |
| `test/structure-notice.test.js` | 68 | 39 | 29 | D · 42.65% |
| `test/structure-repair.test.js` | 57 | 57 | 0 | M · 0.00% |
| `test/orphan-cleanup.test.js` | 155 | 155 | 0 | M · 0.00% |
| `test/release/release-summary.test.js` | 199 | 199 | 0 | M · 0.00% |
| `test/board-reader-host.test.js` | 11 | 11 | 0 | K · 0.00% |
| `test/codex-runtime.test.js` | 11 | 10 | 1 | D · 9.09% |
| `test/board/cli.test.js` | 12 | 12 | 0 | M · 0.00% |
| `test/board/model.test.js` | 6 | 6 | 0 | M · 0.00% |
| `test/board/server.test.js` | 15 | 15 | 0 | M · 0.00% |
| `test/board/snapshot-index.test.js` | 8 | 8 | 0 | M · 0.00% |
| `test/board/sprints.test.js` | 4 | 4 | 0 | M · 0.00% |
| `test/board/store.test.js` | 19 | 19 | 0 | M · 0.00% |
| **Total** | 6348 | 6233 | 115 | 81/81 · 1.81% |

| Area | Before | Live after | Removed (net) | Reduction |
|---|---:|---:|---:|---:|
| Config + install | 76 | 73 | 3 | 3.95% |
| bin | 678 | 678 | 0 | 0.00% |
| board | 233 | 233 | 0 | 0.00% |
| claude | 1486 | 1486 | 0 | 0.00% |
| codex | 65 | 64 | 1 | 1.54% |
| test | 3810 | 3699 | 111 | 2.91% |

## Overlaps and outstanding work

Read the latest scope amendments. The 0512 guards came first within tests. No fourth-category work or V7, no resurrection of deleted suites. All six briefs and their Backlog rows remain as frozen, including the dependency on 0512 for 0513–0515. No separate disposition. Backlog placements, six brief contents and other pre-existing edits checked byte for byte. V1 is cleanup-only proof, V2 checks, V3 line counts, V4 preserved reasons, V5 references and V6 remaining exceptions. A passing comparison on unchanged bytes provides no cleanup credit.

- **0509** · V1 0/1 files changed, whole comments only. V2 paired checks below. V3 919 → 919, 0 removed (0.00%). V4 Dashboard fully deferred for listener continuity. Preserve ADR-017 Bash and stdout contracts, both identity_gt numeric hazards and quoted awk. V5 retained text dependencies and coordinates detailed below. V6 unresolved long blocks and widths in exception register. Independent reviewer to spot-check at least five removals or all if fewer (zero available).
- **0511** · V1 0/4 files changed, whole comments only. V2 paired checks below. V3 675 → 675, 0 removed (0.00%). V4 Reader deferred for listener continuity. Other tools metadata-fenced. Preserve history union, CRLF and lone CR handling, marker elision and refusal, reader trust and release safeguards. V5 retained text dependencies and coordinates detailed below. V6 unresolved long blocks and widths in exception register. Independent reviewer to spot-check at least five removals or all if fewer (zero available).
- **0512** · V1 0/4 files changed, whole comments only. V2 paired checks below. V3 721 → 721, 0 removed (0.00%). V4 Metadata-fenced. Parity, D7 exceptions and rules budget retained. No V7. V5 retained text dependencies and coordinates detailed below. V6 unresolved long blocks and widths in exception register. Independent reviewer to spot-check at least five removals or all if fewer (zero available).
- **0513** · V1 1/2 files changed, whole comments only. V2 paired checks below. V3 1220 → 1193, 27 removed (2.21%). V4 Dashboard assertions and helper echoes trimmed. Throughput metadata-fenced. Numbered and version cases, fixtures, cross-cites and long grammar reasons remain. V5 retained text dependencies and coordinates detailed below. V6 unresolved long blocks and widths in exception register. Independent reviewer to spot-check at least five removals or all if fewer.
- **0514** · V1 1/14 files changed, whole comments only. V2 paired checks below. V3 1124 → 1070, 54 removed (4.80%). V4 Hook test shortened. Thirteen other files metadata-fenced. Preserve matrix, full-copy controls, checkout markers, curl stubs and mutant substitutions. V5 retained text dependencies and coordinates detailed below. V6 unresolved long blocks and widths in exception register. Independent reviewer to spot-check at least five removals or all if fewer.
- **0515** · V1 1/6 files changed, whole comments only. V2 paired checks below. V3 659 → 630, 29 removed (4.40%). V4 Notice test shortened. Five other paths metadata-fenced. Preserve D7 manifest, orphan deletion checks and FKIT_RELEASE_MJS. V5 retained text dependencies and coordinates detailed below. V6 unresolved long blocks and widths in exception register. Independent reviewer to spot-check at least five removals or all if fewer.

## Reasons and text readers

| File and context | What remains, or where to verify it |
|---|---|
| .gitignore | OS and settings labels repeated the following literal patterns. Patterns and their coordinates match exactly. |
| install.sh · fetch guard | Duplicate gate label removed. Launcher checks and diagnostics still express the requirement. Numbered steps and wrapper heredoc unchanged. |
| codex/fkit.mjs · parse | First-argument runtime handling is explicit in the splice. No changes to CLI forms. |
| dashboard-contract · fixture fold, boardRows, rollupSum, Owner | Removed second fold summary and literal setup or assertion descriptions. Retained ID mapping, board-token reason, missing-owner force-render guard and ADR-017 Bash explanation. |
| skill-ownership-hook · assertDeny / assertAllow | Silent fail-open when hookEventName is absent and exit-zero ambiguity still explicit. ADR-018, Decision. |
| skill-ownership-hook · FKIT_SKILL_OWNERSHIP_HOOK and mover matrix | Retained relative mutant lookup, stale override warning, fail-closed caller and marker limits. ADR-033, The limit. Literal role tables unchanged. |
| structure-notice · setup and snapshot | Setup-only reaches the notice, exemptions fail visibly and snapshots guard read-only launch. ADR-039, Decision. Kept Latin-1 and CR hazards. |
| codex-runtime · suite | File summary duplicated the public CLI and transport coverage. Timing and cancellation hazards stay. |

Each cited ADR resolves to one file in ai-agents/knowledge-base/decisions. No reason moved. No inline edit. All removed lines were complete comments. Blank line endings retained to protect coordinates, including dashboard assertions, .gitignore, install and Codex runtime test.

**Hit dispositions.** E/scan2.py searched frozen text for paths, aliases and stems, coordinates, literal quotes and 30-character overlaps, raw and whitespace folded. E/pre2.references and E/post.references give source paths and lines, E/pre2.hits and E/post.hits give shared fragments by original line, E/pre2.readers and E/post.readers identify possible text consumers. They include broad false positives such as the stem fkit. Classify by the rules below. Do not publish raw private matches.

- Old ADRs, past boards, archived reports and ledgers describe earlier bytes. Leave historical coordinates as written, including the closed 0341 mover range. The old install.sh chmod reference in dashboard.sh and dashboard R8 coordinates are already stale. No renumbering. Active or uncertain coordinates preserved. Open briefs retained intact. No relied-on wording identified in deleted lines. Paths, JSON fields, standard separators, shared test vocabulary and copied scope prose occur independently.
- Dashboard reads the status script and skill text. Kept these sources, version/case labels and assertions. No fixture text edits. Prove-red consumes the relative hook, launcher and skills library and relies on exact substitutions. Those bytes remain identical. The same named controls and assertions cover the intended substitutions. Source dispatch marker, ownership lists, board bundle and all manifest inputs stayed fixed. Acorn token comparison includes regex and template text. No edited function body serialized as source was identified.
- E/targets.jsonl and E/meta.jsonl bind the 81 working sources. E/tree.jsonl binds checkout inputs, E/image.jsonl compares private images. See E/native.jsonl, E/journal and E/runs.jsonl for copy proofs, identities and observed exits. The checkout, history, index, flags, administrative updates, tool inputs, other edits and explicit scratch states were checked before each source mutation. Fresh read-only reconciliation is required on interruption. No replay or cleanup on uncertainty.

## Checks

- E/audit.py, E/acorn.cjs and E/recount7.py. Per JavaScript file `node --check`, Acorn latest module via `node --expose-internals`, raw tokens, intervening line breaks and AST apart from locations. Per shell file `/bin/bash -n`, also `/bin/sh -n` where applicable, isolated nonempty Bash `declare -f` comparison. Embedded awk, sed, heredocs and literal data excluded from counts. Ruby Psych tree and scalar checks for YAML. Git patterns and orphan entries identical. Strict package JSON unchanged. Second selection found no further matching removals. Independent line inventories matched.
- Scratch helpers only. A marker placed after a quoted case pattern broke an instrumented probe. Corrected placement inside the marker without touching inputs. A manual range missed one quoted awk line, corrected against source. A generic byte filter included retained blank lines in the Git ignore comparison. Compared exact indexed patterns and reviewed blank deltas instead. Matched Node warning PIDs as variable. The system directory scan encountered unreadable sudo. Neither sudo nor visudo is used, both remain in the membership digest. Sandbox denied ps for a rehearsal. Scoped permission enabled read-only rehearsal and writer identity checks. No repaired project run.
- Separate clones with private HEAD index, working overlay, clean homes and caches, offline npm, file-only Git and private TMPDIR. System PATH bound per plan. sha256sum and shasum agreed with hashlib on all five inputs under both shells. mktemp private even through a sealed symlink. Quoted and expanded shell heredocs reached distinct unlinked owner-only descriptors. Nested npm retained lane PATH and offline settings. No retained shell heredoc names. See E/paired7.py for exact invocation environment and E/a0 through E/b8 for outputs, a = before and b = candidate. No dispatch, release, project repair or owner verification. No extra docs or unit alias, lint or build, or benchmark.

| Command | Before seconds | Candidate seconds | Result |
|---|---:|---:|---|
| `npm test` | 106.755 | 105.062 | 1,053 passed, 1 benchmark skipped each |
| `npm run test:release` | 18.366 | 18.972 | 30 passed each |
| `npm run test:prove-red` | 204.367 | 204.074 | 0b/0c green, 1/2/30/31 red as intended |
| `node bin/generate-structure-manifest.mjs --stdout` | 0.566 | 0.325 | exact frozen manifest |
| `bash claude/skills/fkit-status/dashboard.sh ai-agents/sprints/sprint-16.md` | 0.177 | 0.196 | identical output |
| `node bin/board-narrow.mjs --from ai-agents/sprints/sprint-16.md --width 100` | 0.803 | 0.462 | identical output |
| `node codex/fkit.mjs --help` | 0.304 | 0.363 | identical output |
| `node board/cli/main.mjs --help` | 0.288 | 0.398 | identical output |
| `sh install.sh --local` | 0.113 | 0.115 | roster, payload, wrapper and version checked |

Default suite under 120 seconds on both runs. Load recorded, idle status unproven. No idle-Mac or CI verdict. R6 broken-tool refusals passed, including no write on apply. Exit codes, assertions, skips and checkout effects matched. Compared with private paths, elapsed times and process IDs normalized. Three private fixture trees per default run matched after accounting for paths and the UTC launch minute from coder_session_line. Node caches stayed lane-local. No staged files. Scoped `git diff --check` passed.

## Application

Seven replacements using a synchronous writer. 122 removed comment lines, seven new reason lines and 31 preserved blank line endings. Full frozen comparison before each mutation and after each replacement. Installed working bytes matched the candidate. Journal records new inode and write times. No intervening edits, remaining scratch, failed installation or reverse operation. No hardlink or ACL exceptions. The private journal records the source writer exit. Build adds only this report after source validation.

## Cleanup-only comparison and handoff

Independent 0552 stateful review requested through Lead for the working tree **and** E/frozen-to-live.diff, SHA-256 `373a3b6ff223c5e785ef2d7833294dd8604b29c066cec50312cc1d029307936d`. Compare against frozen working bytes. Normal relay, dispositions and fix gates remain. Retain private evidence through resolution and verified handoff. Current scoped replay from repository root follows. diff exit 1 denotes changes.

```sh
E=/private/tmp/fk552-1b2a747-r7
while IFS= read -r f; do diff -u "$E/before/$f" "$f" || test $? -eq 1 || exit 2; done < "$E/scope"
```

## Search evidence

E/pre2.references and E/post.references record [target, referencing file, line, matching name, possible coordinate]. Disposition for each unedited target is keep. For edited targets preserve line positions for live or ambiguous coordinates. Leave historical references frozen. E/pre2.hits and E/post.hits record [target, original line, other file, overlap length]. Treat ID, literal and separator coincidences as shared wording, retain required anchors and leave historical records in place. E/pre2.readers and E/post.readers identify the path and line plus a source hash for tests, substitutions, file reads and other possible consumers. The files include incidental matches. This is a search aid, with no claim of exhaustive resolution of dynamic readers.

| Changed file | Path and alias hits before / after | Fragment hits before / after | Selected original lines |
|---|---:|---:|---|
| `.gitignore` | 169 / 169 | 0 / 0 | 1 4 |
| `install.sh` | 3358 / 3358 | 3 / 3 | 54 |
| `codex/fkit.mjs` | 29852 / 29849 | 0 / 0 | 48 |
| `test/dashboard-contract.test.js` | 468 / 468 | 6651 / 6650 | 1-2 44-46 115 126 138 192 222 289 672 691 1590-1592 1610 1613 1616 1620 1961 2031 2052 2132 2152 2241 3841 |
| `test/skill-ownership-hook.test.js` | 445 / 445 | 2871 / 2870 | 1-15 26-32 46-48 63-68 155-156 162-165 200-221 |
| `test/structure-notice.test.js` | 94 / 94 | 37 / 37 | 1-23 53 129 135-136 163 238 248 288 |
| `test/codex-runtime.test.js` | 78 / 78 | 0 / 0 | 1 |

## V6 exception register

Observed live coordinates. Each listed run over two lines or comment-bearing line over 110 characters is residual work, including protected text. M and L are hard exclusions above. K and D retain uncertain, safety, or anchor text for specific review. This register flags width of the whole line including code for inline cases.

| File | Runs over two lines | Over 110 columns | Disposition |
|---|---|---|---|
| `install.sh` | 1–15, 102–105, 131–134 | 128 | D |
| `.github/workflows/prove-red.yml` | 1–5 | — | M |
| `.github/workflows/test.yml` | 1–11, 28–35, 41–44, 53–56 | — | M |
| `bin/board-narrow.mjs` | 1–25, 31–33, 36–39, 44–46, 52–65, 67–74, 76–92, 94–107, 114–119, 127–130, 152–154, 168–176, 216–220, 222–225, 240–243, 263–271, 338–353, 445–447 | 42 | M |
| `bin/fkit-board.mjs` | 1–17, 31–34, 41–48, 51–53, 71–73, 85–90, 92–95, 125–131, 182–184, 193–197, 204–206, 404–406, 534–536, 539–547, 565–568, 645–647, 650–654, 684–691, 2211–2214 | — | L |
| `bin/generate-structure-manifest.mjs` | 1–50, 86–96, 111–117, 132–137, 154–160, 187–201, 207–209, 226–231, 251–258 | 62, 325 | M |
| `bin/release.mjs` | 1–43, 130–150, 153–156, 186–188, 222–238, 319–337, 369–380, 396–398, 421–423, 481–508, 514–526, 547–553, 562–567, 574–582, 585–587 | 516 | M |
| `board/cli/argparse.mjs` | 1–3 | — | M |
| `board/cli/cli.mjs` | 649–653 | 608 | M |
| `board/cli/main.mjs` | 1–3 | — | M |
| `board/core/model.mjs` | 136–138, 248–250 | — | M |
| `board/core/python-compat.mjs` | 334–338, 535–538, 659–662 | 288 | M |
| `board/core/store.mjs` | 1–8, 227–231, 291–294, 359–362, 536–540, 608–612, 718–721, 926–929, 964–968 | — | M |
| `board/server/server.mjs` | 1–4, 139–141 | — | M |
| `claude/askuserquestion-marker-hook.sh` | 1–3 | — | M |
| `claude/carry-check-hook.sh` | 1–3 | — | M |
| `claude/fkit-claude-init.sh` | 1–3, 22–24, 163–165, 247–249, 269–271, 491–493, 498–500 | — | M |
| `claude/fkit-claude.sh` | 1–3, 33–37, 299–318, 321–325, 393–395 | 39, 41, 49, 92, 313, 316, 395 | K |
| `claude/orphan-targets` | 1–24 | — | M |
| `claude/shiploop-marker-hook.sh` | 1–3 | — | M |
| `claude/skill-ownership-hook.sh` | 1–3 | — | M |
| `claude/skills-for-role.sh` | 4–19 | 18 | K |
| `claude/turn-completion-hook.sh` | 1–3 | — | M |
| `claude/skills/fkit-heal/check.sh` | 83–85 | — | M |
| `claude/skills/fkit-heal/repair.sh` | 113–115, 171–174 | — | M |
| `claude/skills/fkit-status/dashboard.sh` | 1–63, 67–72, 78–88, 93–95, 100–105, 107–120, 145–153, 157–174, 180–183, 185–198, 204–218, 221–232, 257–264, 276–284, 290–298, 301–303, 306–313, 330–334, 337–342, 351–359, 369–394, 397–405, 430–435, 452–454, 516–526, 542–567, 599–604, 623–625, 649–651, 658–664, 677–682, 685–688, 699–704, 719–723, 739–750, 761–763, 800–812, 816–830, 838–859, 925–932, 956–958, 968–1026, 1178–1188, 1198–1246, 1255–1257, 1265–1267, 1272–1284, 1292–1301, 1303–1330, 1373–1379, 1405–1410, 1435–1447, 1480–1489, 1492–1494, 1504–1507, 1521–1525, 1530–1550, 1558–1560, 1570–1573, 1577–1580, 1622–1627, 1649–1666, 1678–1688, 1703–1706, 1722–1735, 1750–1768, 1795–1798, 1807–1811, 1832–1834, 1848–1867, 1872–1877, 1886–1889, 1910–1918, 1930–1943, 1948–1950, 1994–1998, 2009–2017, 2051–2056, 2084–2086, 2100–2104 | — | L |
| `claude/skills/fkit-status/throughput.mjs` | 1–3, 60–63 | — | M |
| `test/task-id-uniqueness.test.js` | 1–31, 47–81, 103–107, 120–137, 150–159, 170–178, 222–236, 256–292, 296–298, 318–320, 502–506, 537–540, 547–550, 553–556, 569–572, 579–581, 605–608, 671–675, 699–704, 713–716, 728–730, 758–760, 780–782, 824–827, 838–840 | — | M |
| `test/dual-home-parity.test.js` | 1–107, 125–127, 134–142, 147–155, 181–187, 207–226, 230–232, 240–245, 260–263, 282–287, 292–294, 308–312, 340–343, 356–360, 396–403, 422–426, 432–434, 449–451, 484–487, 503–505, 592–594, 613–615, 620–622, 636–639, 659–665 | 24, 312 | M |
| `test/dual-home-parity-exceptions.mjs` | 1–36, 114–116, 198–222, 323–329, 344–367 | — | M |
| `test/rules-block-budget.test.js` | 1–38, 58–82 | — | M |
| `test/dashboard-contract.test.js` | 3–18, 32–41, 61–64, 100–112, 227–232, 251–255, 343–345, 401–405, 436–438, 445–448, 456–458, 489–494, 496–498, 504–507, 523–525, 527–529, 544–546, 600–602, 701–732, 750–753, 755–759, 772–783, 785–788, 801–808, 840–843, 883–886, 910–920, 924–926, 954–966, 979–981, 989–998, 1014–1018, 1039–1044, 1069–1077, 1113–1119, 1135–1151, 1191–1198, 1215–1217, 1237–1239, 1275–1277, 1296–1302, 1313–1315, 1412–1419, 1470–1481, 1537–1540, 1558–1560, 1567–1569, 1597–1599, 1630–1643, 1665–1667, 1696–1698, 1751–1759, 1815–1817, 1834–1843, 1864–1866, 1951–1959, 1987–1989, 1998–2000, 2003–2009, 2024–2027, 2040–2043, 2063–2065, 2078–2086, 2121–2128, 2142–2144, 2166–2170, 2212–2214, 2219–2221, 2249–2256, 2287–2294, 2320–2324, 2326–2330, 2389–2391, 2409–2415, 2431–2433, 2443–2455, 2496–2501, 2540–2544, 2556–2561, 2572–2586, 2593–2596, 2610–2612, 2620–2623, 2631–2635, 2637–2640, 2649–2656, 2682–2686, 2706–2708, 2736–2743, 2771–2773, 2811–2815, 2817–2826, 2838–2847, 2857–2859, 2927–2937, 2951–2955, 2965–2977, 2979–2995, 3012–3050, 3072–3075, 3088–3094, 3124–3126, 3150–3152, 3174–3177, 3224–3227, 3268–3270, 3301–3303, 3335–3337, 3407–3420, 3465–3469, 3503–3511, 3526–3530, 3575–3592, 3639–3653, 3743–3745, 3808–3814, 3847–3875, 3938–3940, 3957–3959, 3988–3991, 4018–4032, 4057–4059, 4071–4074, 4127–4131, 4154–4157, 4169–4174, 4177–4179, 4195–4197, 4221–4233, 4361–4364, 4403–4405, 4423–4426 | 775, 3852 | D |
| `test/throughput-counter.test.js` | 1–14, 39–41, 290–295, 356–358, 391–393, 406–410, 457–459, 471–473 | — | M |
| `test/prove-red.sh` | 1–40, 45–50, 54–56, 66–69, 84–86, 100–104, 113–116, 125–132, 158–171, 176–178, 207–213, 217–220, 245–248, 250–261, 265–267 | 151 | M |
| `test/harness.mjs` | 1–9, 19–23, 30–55, 84–88, 111–121, 155–161, 194–198, 216–224, 247–249 | — | M |
| `test/launcher-contract.test.js` | 1–21, 36–44, 48–50, 54–56, 65–68, 77–80, 127–135, 152–157, 165–170, 172–179, 205–209, 225–227, 242–244, 254–256, 266–269, 271–274, 308–310, 313–318, 341–345, 354–360, 381–384, 393–396, 403–407, 425–429 | — | M |
| `test/skill-ownership-hook.test.js` | 1–4, 12–14, 61–65, 162–168, 170–172, 179–182, 234–243, 257–269, 273–275, 284–286, 307–311, 325–328 | — | D |
| `test/carry-check-hook.test.js` | 1–14, 34–36, 241–243, 263–265, 273–275, 294–296, 357–360, 376–379, 397–401, 440–443, 470–475 | 292, 435, 450 | M |
| `test/turn-completion-hook.test.js` | 1–17, 101–103, 115–118, 132–135, 160–162, 194–196, 205–207, 219–221, 228–230, 253–255 | 244 | M |
| `test/askuserquestion-marker-hook.test.js` | 1–8 | — | M |
| `test/shiploop-marker-hook.test.js` | 1–7 | — | M |
| `test/init-claude-refresh-guard.test.js` | 1–31, 173–175, 191–193, 207–212, 242–246, 269–271, 332–339 | — | M |
| `test/init-intake-guard.test.js` | 1–22, 48–50, 73–75, 87–89, 122–124, 138–140 | — | M |
| `test/update-banner.test.js` | 1–55, 81–83, 135–137, 288–290, 337–344, 408–410, 418–420, 437–439, 529–534 | 88, 439, 517 | M |
| `test/update-reinstall.test.js` | 1–26, 113–115, 139–141, 453–456, 519–521 | 62 | M |
| `test/converge-contract.test.js` | 1–14, 35–37, 47–49, 81–83, 109–111, 148–150, 167–170, 180–182, 221–223, 248–250, 259–261, 287–289, 309–311, 336–338, 365–367 | — | M |
| `test/launcher-agents-guard.test.js` | 1–11 | — | M |
| `test/structure-manifest.test.js` | 1–38, 50–55, 72–75, 78–83, 115–119, 194–196, 210–212, 244–246 | 26 | M |
| `test/structure-check.test.js` | 1–32, 51–54, 90–92, 117–119, 214–217, 228–232, 319–321, 323–325, 339–342, 345–347, 437–439 | — | M |
| `test/structure-notice.test.js` | 40–42, 61–63, 160–163, 246–249, 269–271 | — | D |
| `test/structure-repair.test.js` | 1–15, 204–206, 434–436, 458–461, 510–512, 546–548 | — | M |
| `test/orphan-cleanup.test.js` | 1–11, 31–33, 47–49, 86–93, 184–186, 218–220, 264–310, 322–333, 340–343, 388–391, 407–411, 441–443, 456–470 | — | M |
| `test/release/release-summary.test.js` | 1–52, 62–65, 93–104, 114–119, 146–152, 160–166, 196–199, 292–294, 366–373, 428–430, 466–471, 485–488, 503–510, 539–543, 564–571, 796–799 | 73, 388, 881 | M |
| `test/board-reader-host.test.js` | 1–3 | — | K |
| `test/codex-runtime.test.js` | — | 403, 1981 | D |
| `test/board/cli.test.js` | 1–4 | — | M |
| `test/board/server.test.js` | 1–5 | — | M |
| `test/board/snapshot-index.test.js` | 1–4 | — | M |
