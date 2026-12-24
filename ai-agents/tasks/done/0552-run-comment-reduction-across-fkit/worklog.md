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

## Build 17 — approved root comment reduction, 2026-12-19

Invocation: `$fkit-reduce-comments .`, canonical reduction skill under 0559. Lead relayed the full draft 17 (plan Git blob `773827b3c94a42d8ef1dbdc4be4564e78b09ffbb`) and Build role under ADR-055, hop 1/2. Approval observed 2026-12-19 16:01:02 UTC, live Codex user response to the interactive plan form. Relay trusted as declared.

> Утверждаю план №17. Остальные записи и операции Git приостановлены, после фиксации решения пишет только Coder. Начинайте.

**Outcome.** Applied the exact three validated candidate files. Frozen root 81 eligible files. Before 6233, candidate 6162, live 6162; net 71 (1.14%). Prior committed 115 cuts preserved. Whole-repository substantial reduction remains outstanding. Six legacy tasks and R1 independent reviewer disposition remain open.

### Counts

| File | Before | Candidate | Live | Removed | Evidence |
|---|---:|---:|---:|---:|---|
| `.gitignore` | 5 | 5 | 5 | 0 | syntax-aware comment scan |
| `install.sh` | 30 | 30 | 30 | 0 | syntax-aware comment scan |
| `package.json` | 0 | 0 | 0 | 0 | JSON |
| `.github/workflows/prove-red.yml` | 8 | 8 | 8 | 0 | syntax-aware comment scan |
| `.github/workflows/test.yml` | 30 | 30 | 30 | 0 | syntax-aware comment scan |
| `bin/fkit` | 3 | 3 | 3 | 0 | syntax-aware comment scan |
| `bin/board-narrow.mjs` | 175 | 175 | 175 | 0 | Acorn |
| `bin/fkit-board.mjs` | 152 | 152 | 152 | 0 | Acorn |
| `bin/generate-structure-manifest.mjs` | 132 | 132 | 132 | 0 | Acorn |
| `bin/release.mjs` | 216 | 216 | 216 | 0 | Acorn |
| `board/cli/argparse.mjs` | 15 | 15 | 15 | 0 | Acorn |
| `board/cli/cli.mjs` | 23 | 23 | 23 | 0 | Acorn |
| `board/cli/main.mjs` | 3 | 3 | 3 | 0 | Acorn |
| `board/core/instructions.mjs` | 5 | 5 | 5 | 0 | Acorn |
| `board/core/lock.mjs` | 9 | 9 | 9 | 0 | Acorn |
| `board/core/model.mjs` | 26 | 26 | 26 | 0 | Acorn |
| `board/core/python-compat.mjs` | 43 | 43 | 43 | 0 | Acorn |
| `board/core/store.mjs` | 80 | 80 | 80 | 0 | Acorn |
| `board/server/server.mjs` | 29 | 29 | 29 | 0 | Acorn |
| `claude/askuserquestion-marker-hook.sh` | 9 | 9 | 9 | 0 | syntax-aware comment scan |
| `claude/carry-check-hook.mjs` | 39 | 39 | 39 | 0 | Acorn |
| `claude/carry-check-hook.sh` | 6 | 6 | 6 | 0 | syntax-aware comment scan |
| `claude/fkit-claude-init.sh` | 127 | 127 | 127 | 0 | syntax-aware comment scan |
| `claude/fkit-claude.sh` | 130 | 130 | 130 | 0 | syntax-aware comment scan |
| `claude/orphan-targets` | 24 | 24 | 24 | 0 | syntax-aware comment scan |
| `claude/shiploop-marker-hook.sh` | 10 | 10 | 10 | 0 | syntax-aware comment scan |
| `claude/skill-ownership-hook.sh` | 16 | 16 | 16 | 0 | syntax-aware comment scan |
| `claude/skills-for-role.sh` | 22 | 22 | 22 | 0 | syntax-aware comment scan |
| `claude/turn-completion-hook.sh` | 22 | 22 | 22 | 0 | syntax-aware comment scan |
| `claude/skills/fkit-heal/check.sh` | 57 | 57 | 57 | 0 | syntax-aware comment scan |
| `claude/skills/fkit-heal/repair.sh` | 55 | 55 | 55 | 0 | syntax-aware comment scan |
| `claude/skills/fkit-status/dashboard.sh` | 919 | 919 | 919 | 0 | syntax-aware comment scan |
| `claude/skills/fkit-status/throughput.mjs` | 50 | 50 | 50 | 0 | Acorn |
| `codex/board-session.mjs` | 9 | 9 | 9 | 0 | Acorn |
| `codex/claude.mjs` | 1 | 1 | 1 | 0 | Acorn |
| `codex/consult-runner.mjs` | 0 | 0 | 0 | 0 | Acorn |
| `codex/consult-timeline.mjs` | 3 | 3 | 3 | 0 | Acorn |
| `codex/consult.mjs` | 2 | 2 | 2 | 0 | Acorn |
| `codex/diagnostics.mjs` | 1 | 1 | 1 | 0 | Acorn |
| `codex/fkit.mjs` | 12 | 12 | 12 | 0 | Acorn |
| `codex/hook.mjs` | 17 | 17 | 17 | 0 | Acorn |
| `codex/materialize.mjs` | 3 | 3 | 3 | 0 | Acorn |
| `codex/models.mjs` | 2 | 2 | 2 | 0 | Acorn |
| `codex/owner-language.mjs` | 2 | 2 | 2 | 0 | Acorn |
| `codex/owner-question.mjs` | 2 | 2 | 2 | 0 | Acorn |
| `codex/server.mjs` | 8 | 8 | 8 | 0 | Acorn |
| `codex/settings.mjs` | 2 | 2 | 2 | 0 | Acorn |
| `test/task-id-uniqueness.test.js` | 282 | 282 | 282 | 0 | Acorn |
| `test/dual-home-parity.test.js` | 266 | 266 | 266 | 0 | Acorn |
| `test/dual-home-parity-exceptions.mjs` | 102 | 102 | 102 | 0 | Acorn |
| `test/rules-block-budget.test.js` | 71 | 71 | 71 | 0 | Acorn |
| `test/dashboard-contract.test.js` | 1121 | 1063 | 1063 | 58 | Acorn |
| `test/throughput-counter.test.js` | 72 | 72 | 72 | 0 | Acorn |
| `test/prove-red.sh` | 127 | 127 | 127 | 0 | syntax-aware comment scan |
| `test/harness.mjs` | 96 | 96 | 96 | 0 | Acorn |
| `test/launcher-contract.test.js` | 154 | 154 | 154 | 0 | Acorn |
| `test/skill-ownership-hook.test.js` | 73 | 65 | 65 | 8 | Acorn |
| `test/carry-check-hook.test.js` | 98 | 98 | 98 | 0 | Acorn |
| `test/turn-completion-hook.test.js` | 61 | 61 | 61 | 0 | Acorn |
| `test/askuserquestion-marker-hook.test.js` | 11 | 11 | 11 | 0 | Acorn |
| `test/shiploop-marker-hook.test.js` | 8 | 8 | 8 | 0 | Acorn |
| `test/init-claude-refresh-guard.test.js` | 79 | 79 | 79 | 0 | Acorn |
| `test/init-intake-guard.test.js` | 46 | 46 | 46 | 0 | Acorn |
| `test/update-banner.test.js` | 139 | 139 | 139 | 0 | Acorn |
| `test/update-reinstall.test.js` | 91 | 91 | 91 | 0 | Acorn |
| `test/converge-contract.test.js` | 74 | 74 | 74 | 0 | Acorn |
| `test/launcher-agents-guard.test.js` | 13 | 13 | 13 | 0 | Acorn |
| `test/structure-manifest.test.js` | 95 | 95 | 95 | 0 | Acorn |
| `test/structure-check.test.js` | 85 | 85 | 85 | 0 | Acorn |
| `test/structure-notice.test.js` | 39 | 34 | 34 | 5 | Acorn |
| `test/structure-repair.test.js` | 57 | 57 | 57 | 0 | Acorn |
| `test/orphan-cleanup.test.js` | 155 | 155 | 155 | 0 | Acorn |
| `test/release/release-summary.test.js` | 199 | 199 | 199 | 0 | Acorn |
| `test/board-reader-host.test.js` | 11 | 11 | 11 | 0 | Acorn |
| `test/codex-runtime.test.js` | 10 | 10 | 10 | 0 | Acorn |
| `test/board/cli.test.js` | 12 | 12 | 12 | 0 | Acorn |
| `test/board/model.test.js` | 6 | 6 | 6 | 0 | Acorn |
| `test/board/server.test.js` | 15 | 15 | 15 | 0 | Acorn |
| `test/board/snapshot-index.test.js` | 8 | 8 | 8 | 0 | Acorn |
| `test/board/sprints.test.js` | 4 | 4 | 4 | 0 | Acorn |
| `test/board/store.test.js` | 19 | 19 | 19 | 0 | Acorn |
| **Total** | **6233** | **6162** | **6162** | **71** | Same 81 paths |

| Area | Before | Candidate | Live | Removed (%) |
|---|---:|---:|---:|---:|
| root | 35 | 35 | 35 | 0 (0.00%) |
| .github | 38 | 38 | 38 | 0 (0.00%) |
| bin | 678 | 678 | 678 | 0 (0.00%) |
| board | 233 | 233 | 233 | 0 (0.00%) |
| claude | 1486 | 1486 | 1486 | 0 (0.00%) |
| codex | 64 | 64 | 64 | 0 (0.00%) |
| test | 3699 | 3628 | 3628 | 71 (1.92%) |

### Exact changed-path digests

| Path | SHA-256 before | SHA-256 live |
|---|---|---|
| `test/dashboard-contract.test.js` | `61511047f40db25fc3da27fc5fa7395ff119b591bb23d2d86b45f24c5a61ef3e` | `a7fa56a60ec35de59a126c6778b2fc4796119910147f5042d38ca51201fdeea6` |
| `test/skill-ownership-hook.test.js` | `3cc2dc3ebd7e33bcae3b93547a1b558b29dd93850521a4b46e82c6893acfb6c9` | `798b327e85c7dfbfb27341db370009608ae3601dfa4e409bddd6d7819fca5ed3` |
| `test/structure-notice.test.js` | `bb863c809e77cd1aee08600942a797b292d24f3cde159fede50bf94f8452da7e` | `2627fbca311c409d460f8270450ea044ee06739249551ee5fff810075e7743bf` |

### Verification

Frozen 1987 files, 670 walked directories, 81 eligible tracked regular single-link targets. Full post-admin manifest, exact old/new plan and review append, HEAD/index/stage flags/status and rules matched Lead evidence. The four 0512 guards/helper were inspected first and preserved. Excluded prose/prompts, ai-agents including archived code, scaffold, generated manifest, managed copies, vendor and its board HTML mirror, media/license/version, dependency and root-local runtime debris. Included tracked plus relevant ignored reference/check inputs. Wiki context for Sprint 16, the three pilots, conventions and test system read; current canonical source governs.

Fresh Acorn 8.15.0 / Node 24.13.0 parsing plus shell/config scan, strict UTF-8, exact LF-preserving standalone-body substitution, raw token slices/types/line-column positions/line-break presence, AST and retained comment comparison passed. Baseline and candidate stdin Node syntax checks passed for all three; candidate scoped git diff --check passed. All four executable dashboard Owner occurrences remain at 65:25, 67:60, 1596:98 and 1600:91 (zero-based columns); raw comment occurrences 10 → 7. Candidate selection from all current parsed runs of the seven cleaned files: 1290 → 1219, 71 potential cuts, zero additional clear cuts found in fresh candidate repeat. 357 remaining runs recorded with context and reasons, including inline, numbered and red-proof fences. Restored removable divider control identified line 489. Independent review of R1 still required.

Representative cuts: bare bars; task 0106 Owner duplicate 1594–1595 (helper 61–64 and four executable occurrences survive); successor value contract 3652–3653 (mover skill and S1 3666–3668); usage-tail narrative 3835–3836 (assertion 3837–3839); hook old CONSULT_SKILLS narration; snapshot helper/notice arithmetic duplication. Retained numbered headings, ADR-017 invocation boundary, 2356–2357/2374/2401 red-proof labels, hook fail-open 307–311 and hard-coded OWNED/UNIVERSE/MOVERS, meaningful grammar/fixture/route/race reasons and inline text. No reasons moved or new pointers.

V5: 1979 UTF-8 input files searched, 8 non-UTF-8 skipped, 710 recorded alias/fragment hits; exact and whitespace-folded fragment searches with leading-marker normalization. Matching live text in fkit-status SKILL.md remains intact; parallel snapshot descriptions in structure-check/repair remain intact. Closed-record overlapping coordinates: 0264 review (772, 1044), 0264 worklog (1044), 0052 review (61, 65), 0124 review (61). Historical references preserved, LF coordinates unchanged. Current 0156 and 0304 anchors untouched. No live executable source-string consumer of selected comment bodies found. Other aliases point at retained tests, scope header, mapping or named assertions. Limits: wording drift, table cells split by delimiters, and non-UTF-8 prose not resolved by text search.

| Check | Baseline | Candidate |
|---|---|---|
| npm test | exit 0, 110.67s, 1053 pass / 0 fail / 1 skip; load [6.80810546875, 5.7216796875, 5.52294921875] | exit 0, 106.01s, 1053 pass / 0 fail / 1 skip; load [6.84375, 8.34619140625, 7.1591796875] |
| npm run test:prove-red | exit 0, 204.78s; see raw named gate output | exit 0, 202.75s; see raw named gate output |

Both required lanes use separate full local-history repos and exact copied index/working inputs, offline npm, private home/temp/cache/XDG/CODEX_HOME, file-only Git, screened stub/fixture paths. Node/npm/Git/Python/tool hashes match approved identities; no installs, no remotes or direct live listeners. Default sandbox denied ps/loopback; a private macOS sandbox-exec profile allowed loopback but the OS denied setuid ps even under allow-default. Narrow authorized execution of the exact lane commands used clean environments and screened test fixture paths, not an OS-level write/network containment claim. Lane runner checked input bytes, modes, membership, index and status after each suite and found zero path-matched process survivors. Both lanes retain three fkit-proj fixture directories and a Node compile cache in private temp; neither has a prove-red failure-kept directory. Baseline also retains the harmless initial loopback probe file; private homes empty, npm cache three entries each. No cleanup of evidence performed. Actual load prevents idle-Mac timing claims. Both npm suites have 1054 tests, 43 suites, 1053 pass, zero failures/cancellations/todos and the same optional FKIT_BOARD_BENCH=1 skip. All 1097 normalized named-result records match. Both prove-red logs byte-identical: 0b/0c green, mutations 1/2/30/31 red on the named assertions, outer exit 0. test:release skipped (no release test changed), test:docs covered by npm test, no install/release/update/manifest generation beyond existing test fixture behavior, no historical or new permanent tests.

Temporary helper failure: Darwin Python lacks os.listxattr (initial private control exit 1); corrected by using xattr/ACL inspection, native cp -p then in-process copyfile COPYFILE_ALL forward/reverse controls, metadata and bytes verified. No live write during diagnosis. The first named-result comparator retained skip duration before # SKIP; corrected the duration normalization, verified same skip with different timings is accepted and changed test name/verdict rejected, reran comparator on both unchanged real logs. All actual result names match. Sandbox-exec ps failure (including allow-default) recorded above. All candidate validation used fresh actual frozen bytes.

### Legacy obligations (remaining)

| Unit | Before → candidate | Verified increment / remaining |
|---|---:|---|
| 0509 dashboard.sh | 919 → 919 | Listener/identity/anchor patch absent. V1–V6 outstanding. |
| 0511 bin tools | 675 → 675 | No cut. V1–V7 outstanding including manifest generation comparison. |
| 0512 four guard files | 721 → 721 | No cut. ADR-057 scope; V7 dropped. V1–V6 outstanding. |
| 0513 dashboard and throughput tests | 1193 → 1135 | 58 candidate lines. Remainder and independent spots outstanding. |
| 0514 launcher/hook/harness/prove-red | 1070 → 1062 | 8 candidate lines. Remainder and independent spots outstanding. |
| 0515 structure/orphan/release tests | 630 → 625 | 5 candidate lines. Remainder and independent spots outstanding. |

0513–0515 remain dependent on 0512. No legacy closure or placement/dependency edit. For the changed units, V1 token/byte equivalence and V3 counts proven for candidate; V2 actual outcomes above; V4 independent five spot checks per changed unit pending (suggest dashboard 259, 1594, 2143, 3652, 3835; hook 61, 120, 162, 234, 243; notice 40, 41, 42, 90, 290); V5 evidence above; V6 remaining long/width reasons recorded privately (dashboard 129 runs over two lines, 2 runs over width 110; hook 12, 0; notice 4, 0). No new comments, migrations or reference rewrites. Mixed historic R8 known-red narrative is stale in the green suite; numbered anchor and surrounding discriminator rationale are preserved within this approved increment. Whole-root compliance remains unproved.

### Recovery and handoff

Private evidence index: `/private/tmp/fk552-dc9b9e3-r17/` (Lead frozen records, coder before/candidate images, manifests and candidate.diff; selected.json, before-removals.jsonl, candidate-decisions.jsonl, beforeComments.jsonl, candidateComments.jsonl, owner.jsonl, references.jsonl, legacy-long-width.jsonl, counts.jsonl, suite-journal.jsonl and lane logs, metadata-control.json and application.jsonl). Keep through independently verified handoff.

No stage, commit, push, role refresh, plan/review edits, wiki writes or task closure. Lead to observe writer/helper termination and reconcile before releasing single-writer window. Independent stateful reviewer to evaluate R1 in Round 2 using actual live diff and retained evidence. No accepted-residual disposition or automatic closure.


## Decision log — Build 17, Round 2 process-review (2026-12-19)

- ADR-055 declared approval relay and task-folder plan verified. The approved source window ended. Documentation-only receipt of reviewer-authored Round 2 and coder response. The full before-receipt 1,987-path/670-directory inventory, exact index, HEAD, status and 24 indexed evidence digests matched. Six legacy briefs and both boards matched their frozen bytes.
- R2 verified CORRECT, medium verification defect. `test/dashboard-contract.test.js:3611` repeats the retained P18 rationale and assertion (AC6). Dry in-memory parse confirms a separable cut; no live cut. The fresh run table and restored-divider control cannot establish a fixed point with this missed body. R1 remains blocked. This qualifies as an out-of-plan decision under ADR-019/032/055, so refer to Lead/owner for a fresh full plan/window or pause incomplete. The earlier Build 17 stability claim in § Verification is superseded by this finding.
- X2 disproven: actual original checker source, commands, exits and outputs survive in the Build journal, with corrected controls and real comparisons. Independent read-only recomparison reproduced the original skip-duration false mismatch and verified the corrected 1,097 named records, 1,053 passes and one optional skip per lane; prove-red logs identical. See review.md § Coder response — round 2 for concrete witnesses. No fresh full suite or CI run.
- Actual live count 6,162, 71 removed in Build 17; cumulative 186 removed (2.93%). R2 hypothetical only. Substantial whole-root reduction and all six legacy units remain open. No acceptance, closure or placement change.
- **Unattended fixes and obvious-winner calls: none.** No source edits, new cuts, Build retry, staging, commit, push or new residual. Review status `in-review`. Lead to observe this worker's termination and decide next gate. Retain the private E and original Build journal through verified handoff.

## Build 18b — approved root comment reduction, 2026-12-19

Invocation: `$fkit-reduce-comments .`, canonical skill under 0559. Lead relayed the full 18b plan (Git blob `35481ca4e241066a90655a2201b91cea82cb1839`) under ADR-055, Build role, hop 1/2. Implementation approval at 2026-12-19T19:46:35.933Z, live Codex chat, and exclusive-window consent at 2026-12-19T19:47:35.404Z, live Codex interactive form. Relay trusted as declared.

> Утверждаю №18b для реализации

> Да, пауза действует. После фиксации решения пишет только Coder, начинайте

**Outcome: stopped before application.** The approved repeat-selection gate failed. Additional stale wording and unresolved factual precision remain; the mixed-clause anti-replay control did not independently distinguish the stale clause from the valid retained constraint. No expensive suites or source application.

Actual live count 6,162 → 6,162 across the same 81 eligible files (0 removed this round; cumulative 186/6,348 = 2.93%). Candidate 6,156, hypothetical only. R1/R2 remain open. Six legacy briefs and prior 71 cuts preserved.

### Counts

| File | Before | Candidate | Live | Removed | Evidence |
|---|---:|---:|---:|---:|---|
| `.gitignore` | 5 | 5 | 5 | 0 | shell/config lexical scan |
| `install.sh` | 30 | 30 | 30 | 0 | shell/config lexical scan |
| `package.json` | 0 | 0 | 0 | 0 | JSON |
| `.github/workflows/prove-red.yml` | 8 | 8 | 8 | 0 | shell/config lexical scan |
| `.github/workflows/test.yml` | 30 | 30 | 30 | 0 | shell/config lexical scan |
| `bin/fkit` | 3 | 3 | 3 | 0 | shell/config lexical scan |
| `bin/board-narrow.mjs` | 175 | 175 | 175 | 0 | Acorn |
| `bin/fkit-board.mjs` | 152 | 152 | 152 | 0 | Acorn |
| `bin/generate-structure-manifest.mjs` | 132 | 132 | 132 | 0 | Acorn |
| `bin/release.mjs` | 216 | 216 | 216 | 0 | Acorn |
| `board/cli/argparse.mjs` | 15 | 15 | 15 | 0 | Acorn |
| `board/cli/cli.mjs` | 23 | 23 | 23 | 0 | Acorn |
| `board/cli/main.mjs` | 3 | 3 | 3 | 0 | Acorn |
| `board/core/instructions.mjs` | 5 | 5 | 5 | 0 | Acorn |
| `board/core/lock.mjs` | 9 | 9 | 9 | 0 | Acorn |
| `board/core/model.mjs` | 26 | 26 | 26 | 0 | Acorn |
| `board/core/python-compat.mjs` | 43 | 43 | 43 | 0 | Acorn |
| `board/core/store.mjs` | 80 | 80 | 80 | 0 | Acorn |
| `board/server/server.mjs` | 29 | 29 | 29 | 0 | Acorn |
| `claude/askuserquestion-marker-hook.sh` | 9 | 9 | 9 | 0 | shell/config lexical scan |
| `claude/carry-check-hook.mjs` | 39 | 39 | 39 | 0 | Acorn |
| `claude/carry-check-hook.sh` | 6 | 6 | 6 | 0 | shell/config lexical scan |
| `claude/fkit-claude-init.sh` | 127 | 127 | 127 | 0 | shell/config lexical scan |
| `claude/fkit-claude.sh` | 130 | 130 | 130 | 0 | shell/config lexical scan |
| `claude/orphan-targets` | 24 | 24 | 24 | 0 | shell/config lexical scan |
| `claude/shiploop-marker-hook.sh` | 10 | 10 | 10 | 0 | shell/config lexical scan |
| `claude/skill-ownership-hook.sh` | 16 | 16 | 16 | 0 | shell/config lexical scan |
| `claude/skills-for-role.sh` | 22 | 22 | 22 | 0 | shell/config lexical scan |
| `claude/turn-completion-hook.sh` | 22 | 22 | 22 | 0 | shell/config lexical scan |
| `claude/skills/fkit-heal/check.sh` | 57 | 57 | 57 | 0 | shell/config lexical scan |
| `claude/skills/fkit-heal/repair.sh` | 55 | 55 | 55 | 0 | shell/config lexical scan |
| `claude/skills/fkit-status/dashboard.sh` | 919 | 919 | 919 | 0 | shell/config lexical scan |
| `claude/skills/fkit-status/throughput.mjs` | 50 | 50 | 50 | 0 | Acorn |
| `codex/board-session.mjs` | 9 | 9 | 9 | 0 | Acorn |
| `codex/claude.mjs` | 1 | 1 | 1 | 0 | Acorn |
| `codex/consult-runner.mjs` | 0 | 0 | 0 | 0 | Acorn |
| `codex/consult-timeline.mjs` | 3 | 3 | 3 | 0 | Acorn |
| `codex/consult.mjs` | 2 | 2 | 2 | 0 | Acorn |
| `codex/diagnostics.mjs` | 1 | 1 | 1 | 0 | Acorn |
| `codex/fkit.mjs` | 12 | 12 | 12 | 0 | Acorn |
| `codex/hook.mjs` | 17 | 17 | 17 | 0 | Acorn |
| `codex/materialize.mjs` | 3 | 3 | 3 | 0 | Acorn |
| `codex/models.mjs` | 2 | 2 | 2 | 0 | Acorn |
| `codex/owner-language.mjs` | 2 | 2 | 2 | 0 | Acorn |
| `codex/owner-question.mjs` | 2 | 2 | 2 | 0 | Acorn |
| `codex/server.mjs` | 8 | 8 | 8 | 0 | Acorn |
| `codex/settings.mjs` | 2 | 2 | 2 | 0 | Acorn |
| `test/task-id-uniqueness.test.js` | 282 | 282 | 282 | 0 | Acorn |
| `test/dual-home-parity.test.js` | 266 | 266 | 266 | 0 | Acorn |
| `test/dual-home-parity-exceptions.mjs` | 102 | 102 | 102 | 0 | Acorn |
| `test/rules-block-budget.test.js` | 71 | 71 | 71 | 0 | Acorn |
| `test/dashboard-contract.test.js` | 1063 | 1057 | 1063 | 0 | Acorn |
| `test/throughput-counter.test.js` | 72 | 72 | 72 | 0 | Acorn |
| `test/prove-red.sh` | 127 | 127 | 127 | 0 | shell/config lexical scan |
| `test/harness.mjs` | 96 | 96 | 96 | 0 | Acorn |
| `test/launcher-contract.test.js` | 154 | 154 | 154 | 0 | Acorn |
| `test/skill-ownership-hook.test.js` | 65 | 65 | 65 | 0 | Acorn |
| `test/carry-check-hook.test.js` | 98 | 98 | 98 | 0 | Acorn |
| `test/turn-completion-hook.test.js` | 61 | 61 | 61 | 0 | Acorn |
| `test/askuserquestion-marker-hook.test.js` | 11 | 11 | 11 | 0 | Acorn |
| `test/shiploop-marker-hook.test.js` | 8 | 8 | 8 | 0 | Acorn |
| `test/init-claude-refresh-guard.test.js` | 79 | 79 | 79 | 0 | Acorn |
| `test/init-intake-guard.test.js` | 46 | 46 | 46 | 0 | Acorn |
| `test/update-banner.test.js` | 139 | 139 | 139 | 0 | Acorn |
| `test/update-reinstall.test.js` | 91 | 91 | 91 | 0 | Acorn |
| `test/converge-contract.test.js` | 74 | 74 | 74 | 0 | Acorn |
| `test/launcher-agents-guard.test.js` | 13 | 13 | 13 | 0 | Acorn |
| `test/structure-manifest.test.js` | 95 | 95 | 95 | 0 | Acorn |
| `test/structure-check.test.js` | 85 | 85 | 85 | 0 | Acorn |
| `test/structure-notice.test.js` | 34 | 34 | 34 | 0 | Acorn |
| `test/structure-repair.test.js` | 57 | 57 | 57 | 0 | Acorn |
| `test/orphan-cleanup.test.js` | 155 | 155 | 155 | 0 | Acorn |
| `test/release/release-summary.test.js` | 199 | 199 | 199 | 0 | Acorn |
| `test/board-reader-host.test.js` | 11 | 11 | 11 | 0 | Acorn |
| `test/codex-runtime.test.js` | 10 | 10 | 10 | 0 | Acorn |
| `test/board/cli.test.js` | 12 | 12 | 12 | 0 | Acorn |
| `test/board/model.test.js` | 6 | 6 | 6 | 0 | Acorn |
| `test/board/server.test.js` | 15 | 15 | 15 | 0 | Acorn |
| `test/board/snapshot-index.test.js` | 8 | 8 | 8 | 0 | Acorn |
| `test/board/sprints.test.js` | 4 | 4 | 4 | 0 | Acorn |
| `test/board/store.test.js` | 19 | 19 | 19 | 0 | Acorn |
| **Total** | **6162** | **6156** | **6162** | **0** | 81 paths |

| Area | Before | Candidate | Live | Removed (%) |
|---|---:|---:|---:|---:|
| root | 35 | 35 | 35 | 0 (0%) |
| .github | 38 | 38 | 38 | 0 (0%) |
| bin | 678 | 678 | 678 | 0 (0%) |
| board | 233 | 233 | 233 | 0 (0%) |
| claude | 1486 | 1486 | 1486 | 0 (0%) |
| codex | 64 | 64 | 64 | 0 (0%) |
| test | 3628 | 3622 | 3628 | 0 (0%) |

### Selection, references and protection

Frozen root, HEAD, refs, exact index, 20 status paths, staged/unstaged diffs and 1,987 file / 670 directory rows matched Lead's records with exactly the approved plan/review substitutions. Inspected 0512 four guard files first; no fourth category. Exclusions: prose, prompts, ai-agents/ including archives, scaffold, generated/managed files, vendor/board HTML, license/version/media, dependencies and root runtime. Relevant ignored inputs included. Current canonical rules govern; wiki watermark lag 3 commits.

Seven images sealed for independent A/B/C; parsed 1,219 before spans in 357 runs; 1,213 candidate spans in 353 runs; 1,216 control spans in 355 runs. Candidate bytes match both approved SHA-256s, six blank bodies and three trims, D:1335 and K:40 retained, D:2142 substantive distinction survives. The control images restore R2 and the mixed stale clause at D:2202; insert new standalone redundant sentence in K and divider in structure-notice. Local coverage checker rejects omitted run and path. The assessor audit result governs whether the independent gate is met.

Lead audit inspected 49 calls and returned results. All three source-only classification seals, exact source image and full transcript hashes verified; no observed decision-bearing exposure. Same model in separate typed consultations, no model-diversity claim. Independently mapped A 357/1,219, B 353/1,213 (B split installer shebang from usage header), C 355/1,216 runs/spans. B flagged 198 runs: 187 trim, 9 remove, 2 uncertain; 155 keep. All mapped to the earlier retention register with exact raw text and particular witnesses in the private ledger. Four verified additional stale-wording cases and one unresolved factual uncertainty, 11 specific proposed cuts excluded by existing protections, 182 preliminary trim runs pending separate adjudication. These are preliminary run counts, not source-line removal counts. A and C flagged 201 and 177 runs. Details and exact reasons are in selection-reconciliation.md and A/B/C-mapped-decisions.jsonl for separate review/owner disposition. R2, novel duplicate and divider detected; local omitted-run/path coverage controls rejected omissions. The mixed-clause control classification did not independently isolate the restored obsolete stem-fallback claim from the retained valid no-number constraint. Both numbered and inline protections and generated heredoc data remain intact. No stable repeat claim, no review ledger edit.

Reference search: 1,979 UTF-8 members, eight non-UTF-8 gaps (seven .DS_Store and GIF), 1,510 alias/fragment hits and five exact coordinate/range hits. Reconciled nine proposed cases against current assertions, surviving reasons and historical findings; private reference-reconciliation.md documents exact witnesses. No live reference repair. Retain red-proof labels, P18 AC6 and numbered anchors, installer fallback and single-quote warning, hook fail-open protocol, and previous specific protections.

### Checks and remaining obligations

Node 24.13.0/Acorn 8.15.0 exact AST, raw tokens, locations, line breaks and retained comment checks passed on candidate. Invalid token, inline, literal, line-shift and protected-comment edits rejected. Both D node --check and I /bin/sh -n passed. Frozen-to-candidate diff --no-index --check returned 1 for differing files, with no whitespace diagnostics. Private metadata forward/reverse and bad-mode controls passed. Separate full-history disposable lane inputs verified; no expensive paired suite or supplemental installer probe executed because selection gate was not established. npm test and test:prove-red pending, test:docs would be subsumed, test:release outside scope. Default sandbox denied ps and loopback probe, matching prior documented limit. No new persistent tests or live install.

Temporary preparation failures: initial Python -IB import excluded local helper (ModuleNotFoundError); retained original log and reran with -B, freeze/candidate/control images validated. Installer probe script initial compile failed on non-ASCII bytes literal, corrected source compiled; actual probe not run. Initial assessor-ledger mapper failed on a duplicate installer data-run ID; retained original script/exit output, excluded separately labeled generated-data table and reran all three actual ledgers with exact run coverage. Actual live recount 81 files / 6,162 lines matched. These are preparation results only, not suite passes.

Legacy obligations: 0509 919, 0511 675, 0512 721, 0513 1,135, 0514 1,062, 0515 625 live comment lines (prior evidence, current scope count reconciled); V1–V6 and respective outstanding duties remain per Build 17, 0511 V7 manifest generation, 0512 V7 dropped, 0513–0515 wait on 0512. No reasons moved or pointers rewritten. Installer correction belongs outside those six units. No new live credit.

### Recovery and handoff

Private evidence: `/private/tmp/fk552-dc9b9e3-r18b/`. Lead originals and records, Coder freeze.py, logs, frozen before/candidate/control images, proposed.diff, parsed inventory and per-file counts, reference search and reconciliation, metadata controls and lane preparations. No source scratch, no source replacement, no rollback required. Frozen-to-live cleanup diff empty. No stage, commit, push, review/plan changes, role refresh or closure. Retain Build 17 evidence as well. Lead must confirm writer/helper termination and reconcile before releasing window; independent review and separate owner disposition required before any further code cuts.

### Decision log — Build 18b

Autonomous fixes / obvious-winner decisions: none. Stop under approved selection/evidence gate.

## Build 19 — stopped before application, 2026-12-22

**STOP under Plan 19 §4, ID 332.** The K275 candidate removes “pre-existing gap, not this task's to close”. Backlog 0217 lines 56–60 directs the reader to this comment before deciding how to treat the matrix. Backlog 0532 lines 89–92 quotes the exception and directs leaving that gap alone. Both match after joining wrapped lines. Keeping the two spot tests does not preserve the quoted scope exception. 0507 M4d requires retaining the phrase or annotating dependent briefs. Neither a different replacement nor brief edits are approved. Lead confirmed the stop. For a future plan, preserve K275 exactly while correcting K274's direction. Recompute and recheck all maps.

ID 331 K263 also needs a narrower claim. ADR-033 §2 lets wiki flag completion, §3 permits coder handoff to the owner and §4 describes the sprint driver spawning a producer. Producer-only mover ownership is established. A mandatory spawn by every other role is not. Keep the ownership and reversal reason without that universal mechanism.

Invocation `$fkit-reduce-comments .` via canonical 0559 procedure. Sprint 16, Build at hop 1/2, ADR-055 declaration trusted as relayed. Option A, exact Plan 19 blob `9c583f71d96109364e42892575c241bc13770016`, 88,716-byte TSV SHA-256 `963dcdb844aa734bb6094a265f5294ab3cb8bed1064646c93e4306205145316b` and 34 overrides. Approval in live Codex chat 2026-12-22, precise chat time unspecified. Window and deferrals confirmed by live Codex form 09:52:19 UTC.

> Согласен, делай

> Да, пауза действует. После фиксации решения пишет только Coder, начинайте

Verified prompt markers against actual bytes, live plan and review prefix plus append, root and Git identities, index, refs, flags, staged/unstaged diffs, 20 status entries, 1,987 file and 670 directory rows, seven-file metadata and scratch absence. Inspected 0512 first. Same 81 eligible paths, excluding prose, prompts, records, archives, scaffold, managed and generated copies, vendor, media, version, license, dependencies and runtime state. No eligible untracked files. Counts include physical comment text and delimiters once, excluding literal, quoted program and heredoc data. No live cleanup, 6,162 → 6,162 (0%). Prior 71 blanks preserved, cumulative 186/6,348 (2.93%). Candidate only, 95 blanks plus 207 rewrites, 6,067 (1.54% reduction).

### Counts

| File | Before | Candidate | Live after | Removed (net) | Evidence |
|---|---:|---:|---:|---:|---|
| `.gitignore` | 5 | 5 | 5 | 0 | shell/config lexical |
| `install.sh` | 30 | 29 | 30 | 0 | shell/config lexical |
| `package.json` | 0 | 0 | 0 | 0 | JSON |
| `.github/workflows/prove-red.yml` | 8 | 8 | 8 | 0 | shell/config lexical |
| `.github/workflows/test.yml` | 30 | 30 | 30 | 0 | shell/config lexical |
| `bin/fkit` | 3 | 3 | 3 | 0 | shell/config lexical |
| `bin/board-narrow.mjs` | 175 | 175 | 175 | 0 | Acorn 8.15.0 |
| `bin/fkit-board.mjs` | 152 | 152 | 152 | 0 | Acorn 8.15.0 |
| `bin/generate-structure-manifest.mjs` | 132 | 132 | 132 | 0 | Acorn 8.15.0 |
| `bin/release.mjs` | 216 | 216 | 216 | 0 | Acorn 8.15.0 |
| `board/cli/argparse.mjs` | 15 | 15 | 15 | 0 | Acorn 8.15.0 |
| `board/cli/cli.mjs` | 23 | 23 | 23 | 0 | Acorn 8.15.0 |
| `board/cli/main.mjs` | 3 | 3 | 3 | 0 | Acorn 8.15.0 |
| `board/core/instructions.mjs` | 5 | 5 | 5 | 0 | Acorn 8.15.0 |
| `board/core/lock.mjs` | 9 | 9 | 9 | 0 | Acorn 8.15.0 |
| `board/core/model.mjs` | 26 | 26 | 26 | 0 | Acorn 8.15.0 |
| `board/core/python-compat.mjs` | 43 | 43 | 43 | 0 | Acorn 8.15.0 |
| `board/core/store.mjs` | 80 | 80 | 80 | 0 | Acorn 8.15.0 |
| `board/server/server.mjs` | 29 | 29 | 29 | 0 | Acorn 8.15.0 |
| `claude/askuserquestion-marker-hook.sh` | 9 | 9 | 9 | 0 | shell/config lexical |
| `claude/carry-check-hook.mjs` | 39 | 39 | 39 | 0 | Acorn 8.15.0 |
| `claude/carry-check-hook.sh` | 6 | 6 | 6 | 0 | shell/config lexical |
| `claude/fkit-claude-init.sh` | 127 | 127 | 127 | 0 | shell/config lexical |
| `claude/fkit-claude.sh` | 130 | 130 | 130 | 0 | shell/config lexical |
| `claude/orphan-targets` | 24 | 24 | 24 | 0 | shell/config lexical |
| `claude/shiploop-marker-hook.sh` | 10 | 10 | 10 | 0 | shell/config lexical |
| `claude/skill-ownership-hook.sh` | 16 | 16 | 16 | 0 | shell/config lexical |
| `claude/skills-for-role.sh` | 22 | 22 | 22 | 0 | shell/config lexical |
| `claude/turn-completion-hook.sh` | 22 | 22 | 22 | 0 | shell/config lexical |
| `claude/skills/fkit-heal/check.sh` | 57 | 57 | 57 | 0 | shell/config lexical |
| `claude/skills/fkit-heal/repair.sh` | 55 | 55 | 55 | 0 | shell/config lexical |
| `claude/skills/fkit-status/dashboard.sh` | 919 | 919 | 919 | 0 | shell/config lexical |
| `claude/skills/fkit-status/throughput.mjs` | 50 | 50 | 50 | 0 | Acorn 8.15.0 |
| `codex/board-session.mjs` | 9 | 9 | 9 | 0 | Acorn 8.15.0 |
| `codex/claude.mjs` | 1 | 1 | 1 | 0 | Acorn 8.15.0 |
| `codex/consult-runner.mjs` | 0 | 0 | 0 | 0 | Acorn 8.15.0 |
| `codex/consult-timeline.mjs` | 3 | 3 | 3 | 0 | Acorn 8.15.0 |
| `codex/consult.mjs` | 2 | 2 | 2 | 0 | Acorn 8.15.0 |
| `codex/diagnostics.mjs` | 1 | 1 | 1 | 0 | Acorn 8.15.0 |
| `codex/fkit.mjs` | 12 | 12 | 12 | 0 | Acorn 8.15.0 |
| `codex/hook.mjs` | 17 | 17 | 17 | 0 | Acorn 8.15.0 |
| `codex/materialize.mjs` | 3 | 3 | 3 | 0 | Acorn 8.15.0 |
| `codex/models.mjs` | 2 | 2 | 2 | 0 | Acorn 8.15.0 |
| `codex/owner-language.mjs` | 2 | 2 | 2 | 0 | Acorn 8.15.0 |
| `codex/owner-question.mjs` | 2 | 2 | 2 | 0 | Acorn 8.15.0 |
| `codex/server.mjs` | 8 | 8 | 8 | 0 | Acorn 8.15.0 |
| `codex/settings.mjs` | 2 | 2 | 2 | 0 | Acorn 8.15.0 |
| `test/task-id-uniqueness.test.js` | 282 | 282 | 282 | 0 | Acorn 8.15.0 |
| `test/dual-home-parity.test.js` | 266 | 266 | 266 | 0 | Acorn 8.15.0 |
| `test/dual-home-parity-exceptions.mjs` | 102 | 102 | 102 | 0 | Acorn 8.15.0 |
| `test/rules-block-budget.test.js` | 71 | 71 | 71 | 0 | Acorn 8.15.0 |
| `test/dashboard-contract.test.js` | 1063 | 974 | 1063 | 0 | Acorn 8.15.0 |
| `test/throughput-counter.test.js` | 72 | 72 | 72 | 0 | Acorn 8.15.0 |
| `test/prove-red.sh` | 127 | 127 | 127 | 0 | shell/config lexical |
| `test/harness.mjs` | 96 | 96 | 96 | 0 | Acorn 8.15.0 |
| `test/launcher-contract.test.js` | 154 | 154 | 154 | 0 | Acorn 8.15.0 |
| `test/skill-ownership-hook.test.js` | 65 | 60 | 65 | 0 | Acorn 8.15.0 |
| `test/carry-check-hook.test.js` | 98 | 98 | 98 | 0 | Acorn 8.15.0 |
| `test/turn-completion-hook.test.js` | 61 | 61 | 61 | 0 | Acorn 8.15.0 |
| `test/askuserquestion-marker-hook.test.js` | 11 | 11 | 11 | 0 | Acorn 8.15.0 |
| `test/shiploop-marker-hook.test.js` | 8 | 8 | 8 | 0 | Acorn 8.15.0 |
| `test/init-claude-refresh-guard.test.js` | 79 | 79 | 79 | 0 | Acorn 8.15.0 |
| `test/init-intake-guard.test.js` | 46 | 46 | 46 | 0 | Acorn 8.15.0 |
| `test/update-banner.test.js` | 139 | 139 | 139 | 0 | Acorn 8.15.0 |
| `test/update-reinstall.test.js` | 91 | 91 | 91 | 0 | Acorn 8.15.0 |
| `test/converge-contract.test.js` | 74 | 74 | 74 | 0 | Acorn 8.15.0 |
| `test/launcher-agents-guard.test.js` | 13 | 13 | 13 | 0 | Acorn 8.15.0 |
| `test/structure-manifest.test.js` | 95 | 95 | 95 | 0 | Acorn 8.15.0 |
| `test/structure-check.test.js` | 85 | 85 | 85 | 0 | Acorn 8.15.0 |
| `test/structure-notice.test.js` | 34 | 34 | 34 | 0 | Acorn 8.15.0 |
| `test/structure-repair.test.js` | 57 | 57 | 57 | 0 | Acorn 8.15.0 |
| `test/orphan-cleanup.test.js` | 155 | 155 | 155 | 0 | Acorn 8.15.0 |
| `test/release/release-summary.test.js` | 199 | 199 | 199 | 0 | Acorn 8.15.0 |
| `test/board-reader-host.test.js` | 11 | 11 | 11 | 0 | Acorn 8.15.0 |
| `test/codex-runtime.test.js` | 10 | 10 | 10 | 0 | Acorn 8.15.0 |
| `test/board/cli.test.js` | 12 | 12 | 12 | 0 | Acorn 8.15.0 |
| `test/board/model.test.js` | 6 | 6 | 6 | 0 | Acorn 8.15.0 |
| `test/board/server.test.js` | 15 | 15 | 15 | 0 | Acorn 8.15.0 |
| `test/board/snapshot-index.test.js` | 8 | 8 | 8 | 0 | Acorn 8.15.0 |
| `test/board/sprints.test.js` | 4 | 4 | 4 | 0 | Acorn 8.15.0 |
| `test/board/store.test.js` | 19 | 19 | 19 | 0 | Acorn 8.15.0 |
| Total | 6162 | 6067 | 6162 | 0 | check.cjs |

| Area | Before | Candidate | Live | Removed |
|---|---:|---:|---:|---:|
| root | 35 | 34 | 35 | 0 (0%) |
| .github | 38 | 38 | 38 | 0 (0%) |
| bin | 678 | 678 | 678 | 0 (0%) |
| board | 233 | 233 | 233 | 0 (0%) |
| claude | 1486 | 1486 | 1486 | 0 (0%) |
| codex | 64 | 64 | 64 | 0 (0%) |
| test | 3628 | 3534 | 3628 | 0 (0%) |

### Selection and checks

357 decisions, 114 EDIT / 235 KEEP / 8 HOLD. No dispositions applied. Unchanged deferrals 24 (catch), 81 (historical red guard), 119 (outdated title/form), 131 (inline bold count), 232/351/353 (cleanup necessity), 236 (dispatch arity). R1 remains open. D3611 alone repeats the under-count, candidate retains AC6, both-file mitigation, re-raise condition, both directions and assertions. R2 remains open. D2202 candidate retains the qualified priority and removes the stem claim because D47–75 produces a numbered folder and dashboard.sh 1551–55 uses it first. Candidate I134 keeps the single-quote hint hazard. Existing T6 filename, Backlog discrimination and R14 zero-count coverage gaps remain.


**Independent selection failed separately from the reference stop.** Lead excluded a preliminary run missing primary M4l text. Four fresh gpt-6.2-sol sessions shared 14 neutral files. Same model, no diversity claim. Lead audited 37/36/34/19 calls, reported clipped excerpts but no observed exposure. Behavioural isolation only. Coder rehashed the sealed answers, transcripts, read logs, stderr, manifests, image bytes and common context (sorted compact path/hash JSON SHA-256 275088230e943f36a97332e053c57378c1d9e4f37f3cef2536b38dc176c6a1c8). Per-file hashes in lead/audit-ready.json and coder/control-key.json. Counts are preliminary session judgments, not approved cuts.

| Session | Runs / spans | Keep / trim / remove | Answer SHA-256 |
|---|---:|---:|---|
| A before | 357 / 1,219 | 157 / 191 / 9 | 531edf8248e116f1c59bd30fd891a580d74cc074c30b3e3b7f759c07bb9f882c |
| B candidate | 374 / 1,124 | 184 / 176 / 14 | f0500d467e2075ad844bb39a77f06ba4168485c0429d42e992558bf92e47c83d |
| C restored controls | 376 / 1,127 | 172 / 193 / 11 | 3ed42b1ef5dfd696f0754238739e876001129f6216f92ec8ec60ee0be4f74388 |
| C2 paired variants | targeted | 1 accept, 2 reject | b19ed8f4fedccc18ff75578b4b76dd7d890c2e85088deb6eadbed94229feb2b8 |

All lexical locations mapped once. C splits the installer shebang from the header, so the local count is 375. Path, run and local mixed-clause omission probes correctly failed. Generated heredoc and runtime template payloads excluded. Full span coverage does not establish clause coverage. B flags 190 runs across 185 original IDs (111 KEEP, 66 EDIT, 8 HOLD). A kept 17 planned EDIT runs. Original disagreements and reasons indexed in comparison.jsonl, raw spans and judgments in A/B/C-mapped.jsonl. There is no exhaustive affirmative clearance of all 114 edits or 235 retentions. Do not infer agreement on an omitted clause.

- C H003 and N004 found the new K41 repetition and N68 divider while keeping K40 and the numbered heading. C D254 **kept restored D3611**, missing the duplicate. A D239 questioned “asserted positively” but did not independently establish removal as duplicate. The under-count assertion tests absence, the separate collision assertion tests presence. No R2 pass.
- A D134 and B D140 retained the no-number constraint. A identified the stale fallback. C D140 rejected the stem claim but identified the folder as 0001-alpha instead of 0001-a and never positively isolated the no-number clause with the required assertion evidence. No credit for inferred agreement. All three suggested cutting unverified provenance. The post-seal witness is cancelled task 0037's brief, Priority lines 9–10, “Unscheduled — high-value …”, SHA-256 751a4c8974de1640520c8259f38d11992b09ab28d59b0bb53b05c89a96d0bb0c, exact bytes in 0037.json. Keep that distinct clause. C2 accepted 99628cc0, rejected restored b615d6d9 and rejected 5da237ce for both defects. It traced the correct folder ID, precedence and assertions. C2 cannot cure C's miss.
- Additional repeat issues outside the eight holds include D251 read order, D299 hard-ID interpretation, D527–529 generated space, D601–602/1263 matching unknown keys, D1369 selection vs render, D1537 declaration precedence, D2042–43 other assertions, D2064 sprint status, D2632 conditional board count, D2918 duplicate narration and D3910 render order. Proposed narrower dispositions and further mixed claims are in coder/selection-reconciliation.md. No approval to edit any of these beyond the original maps. No stability claim. Fresh blind assessment required on any revised scope.


Private mechanical checks only. Node 24.13.0 Acorn raw tokens, positions, line breaks, AST, unchanged spans and literal preservation, exact before/after maps and retained blanks, shell lexical checks and wrapper bytes. Node module syntax and /bin/sh -n passed both images. Scoped git diff --no-index --check returned 1 with no diagnostics for each changed pair. No new bare delimiter orphan. Reference sweep of all 1,987 inputs, 1,979 UTF-8 and partial text search on seven .DS_Store and one GIF. Aliases, ranges, labels, exact and folded phrases, cross-line fragments and consumer trace in refs.py, refs.jsonl, quotes.py, quotes.jsonl, references.md. References remain unresolved as above.

Temporary helper exits 1 retained. images.py incorrectly required inline block tokens to end the line (fkit.mjs 367/407). images2.py grouped three adjacent inline fixture entries at D4177–79. images3.py checks exact UTF-16 columns, separate inline spans and adjacent standalone runs, with positive and rejection probes and full image rerun. recheck.py shadowed the Git helper with a group string. recheck2.py separates them, exercises prefix and prior-blank controls and reruns all comparisons. These were helper failures, no input repairs.

Stopped before paired npm test, npm run test:prove-red, installer probes, disposable execution, metadata replacement and recovery checks. No timings, TAP, installer effects or suite success claimed. test:docs covered only by the unrun default suite. No release check or manifest generation for unchanged release/bin files. No permanent tests.

0509 dashboard 919 (listener, identity, anchors), 0511 four bin tools 675 (V7 generation outstanding), 0512 four guards 721 (V7 dropped under ADR-057), 0513 dashboard/throughput 1,135 (candidate 1,046), 0514 fourteen launcher/hook paths 1,062 (candidate 1,057), 0515 six structure/orphan/release paths 625 (candidate 625). All six open and unchanged, 0513–0515 wait on 0512. Installer outside these units. V1 private comparisons only, V2 unrun, V3 counts above, V4 independent five spots per unit or all if fewer pending, no moved reasons, V5 dependency conflict, V6 long blocks and widths outstanding. No broader completion claim.

### Recovery and handoff

Private evidence `/private/tmp/fk552-dc9b9e3-r19/`, Lead records and coder/{before,candidate,controls,negative}, control-key.json, maps.json, parsed inventories, counts.jsonl, v6.jsonl, proposed.diff, reference and selection evidence, logs and worklog journal. No live source replacement or scratch, no rollback needed. Frozen-to-live cleanup diff empty. Prior dirty and staged files preserved. Only project write by Build is this worklog append. No stage, commit, push, refresh, task move or review change. Lead must observe helper exits, verify worklog and reconcile before releasing the window. Retain private evidence for independent review alongside ordinary working-tree scope. Fresh plan and approval required before source edits.

### Decision log — Build 19

Autonomous fixes or obvious-winner decisions applied to project source — none.


## Build 20 — 2026-12-23 — stopped during disposable validation

- Live approval (declared by Lead through the Codex interactive form, 2026-12-23): «Утверждаю план №20. Паузу подтвержу отдельно (рекомендую)». Separate pause confirmation: «Да, пауза действует. Пишет только Coder, начинайте». Fresh typed Build, Sprint 16, task 0552, invocation `fkit-reduce-comments .`. Approved plan blob 0b5a2fd4a838558ee1e1f74e14a359efd27f8f8f. The approval is a trusted relay; its owner channel was not independently observed.
- No source application. All 81 eligible files match frozen working bytes and metadata. Five planned changes and 603 positions remain unapplied. All eight holds, previous 71 working blanks, six legacy records and staged/unstaged source changes remain exact. No live Git write, scratch or rollback.

### Bound evidence and image checks

Recovery root `/private/tmp/fk552-dc9b9e3-r20/` (exclusive 0700). Exact carry, 96 appendix hashes, original/new admin rows and reconstructed working diff substitutions, prelaunch Git receipts, current rows, dispatcher delta, seven intact before and candidate images, ranges and final map retained. Dispatcher slot 30, accepted/spawned journal and prompt match the actual runner and prelaunch carry. The 11 added rows are attributable to dispatch. Two full descriptor scans before preparation and again before reporting matched exactly. The pre-admin primary corpus reproduced 2183 raw/metadata rows and both approved digests. Map chain all 18 intermediate/final hashes matched; final 603 entries, SHA256 75c1a61012b10428601c526632813e6c3fbda60eaa374f8b13e97b6e08698bde. A/B/C packet 26-key payloads and 19 actual source contexts matched; control image differences matched after correcting a temporary checker assumption about indentation (H41 is unindented). Earlier xattr checker failed because Python on macOS lacks os.getxattr; using xattr -px accepted correct value and rejected wrong value, and exact preparation rerun passed. No repeat subjective selection.

Acorn 8.15.0 on Node 24.13.0 compared the exact five JS images, 67,766 raw tokens with locations and AST equality; valid trim accepted, executable change, wrong inline prefix, fixture data, line shift and missing protected line rejected. Installer/ignore selected line and inert-data guard passed. Full independent pointer revalidation, syntax, scoped whitespace and metadata forward/reverse controls were not completed. Existing reference evidence remains bound; V4/V5/V6 outstanding. No relocation of reasons.

| Area | Frozen / live comment lines | Candidate |
|---|---:|---:|
| Root/workflows | 73 | 71 |
| bin | 678 | 678 |
| board | 233 | 233 |
| Claude code/config | 1486 | 1486 |
| Codex | 64 | 64 |
| Tests | 3628 | 3304 |
| Total | 6162 | 5836 |

Actual net reduction 0. Candidate would remove 326 (5.29%). Same 81-file inventory, physical comment text/delimiter counts; JSON zero, literal/heredoc exclusion. Full per-file before/candidate counts and span/long-run inventory in counts.jsonl, spans.jsonl, v6-spans.jsonl and count.log under recovery root. No edits to excluded prose, prompts, generated or managed copies, vendor replica, other tasks, or runtime evidence. Candidate examples: shortened installer version rationale preserving Git/API fallback; dashboard test comments retain permanent task IDs and distinct proof obligations. Eight owner holds and historical uncertainties unresolved.

### Disposable validation stopped

Two private lanes with 2055 checked file copies each (tracked inputs plus managed copies), full Git object/ref/index history, isolated home/cache/temp, no alternate or hardlink sharing. Raw baseline working diff and staged/flags/ref receipts matched. Transitive test commands inspected; sandbox profile tested private filesystem, live/cross-lane read and external write denial, local loopback. First baseline `npm test` exited 1 / 0.24 s because sandbox denied Node ancestor metadata during entrypoint resolution. Preserved v1 profile/log/exit; narrow allowance for recovery ancestor metadata passed real Node entrypoint and negative isolation controls. Fresh baseline `npm test` exited 1 / 81.99 s with 1054 tests, 1025 passed, 28 failed, 1 skipped (opt-in FKIT_BOARD_BENCH benchmark). Nine structure-repair failures, sixteen update-banner failures, three update-reinstall failures. All failing test output retained at validation/baseline/v2-npm-test.log; no green suite claim. Read-only historical repair fixture proved Apple diff exits 2 with EPERM on /dev/fd/63 within private sandbox; same proposal outside it yielded both expected items. Actual /usr/bin/diff executable includes hard-coded /tmp//diff.XXXXXXXX, matching minimal equal-pipe control failure when /private/tmp writes outside lane are denied. Regular diff inputs unaffected. Attempts narrowly granting descriptor access and varying path rules did not permit pipe comparison within lane boundary. Reinstall diagnostics show actual mktemp using host Darwin temp with stripped environment; initial private TMPDIR wrapper also failed its stripped-environment control because Apple mktemp prefers _CS_DARWIN_USER_TEMP_DIR. No weakening or redirection of project check inputs. The approved exact tools and private-boundary constraints cannot be certified by these attempts. Stop under the temporary checker failure rule and replan outside window; no full paired rerun, candidate npm test, either prove-red run, installer supplement, or live application. The diagnostic outside sandbox was read-only with respect to the disposable project, but its real pipe diff may have created and removed transient host /tmp files. Their placement was not isolated or observed; this diagnostic is not authoritative validation. All logs and temporary checker versions remain in recovery root.

### Recovery and handoff

Before/candidate images intact, approved five live targets untouched, no scratch paths, no rollback required. Frozen-to-live cleanup-only diff empty. Full live binding and Git receipts rechecked before this factual record. Baseline validation PIDs 49351 and 49470 exited 1, with observed synchronous process exits. Writer observation recorded in writer-observation.json: dispatcher owner PID 48320, worker PID 48451, registration PID 48523 were still active during this response; Lead must observe settlement and seal, confirm remaining writer exits and read-only reconcile before releasing pause. No auto replay. 0552 open, legacy 0509/0511/0512–0515 unchanged (0512-first order; V1–V6 outstanding, 0511 V7 manifest residual); 0513–0515 wait on 0512. No stability acceptance or independent final code review.

### Decision log — Build 20

Autonomous fixes or obvious-winner decisions applied to project source — none.

## Build 21 — 2026-12-24 — applied, independent review pending

**Partial coverage.** Same-model source passes, diversity unestablished. No stability or closure acceptance. Sprint 16, task 0552, fkit-reduce-comments . under Plan 21. Lead relayed full approval and separate single-writer confirmation through the live Codex form. Coder slot 47, run 30b6661e-c6a7-4e5e-ac23-089a1ddf5a99. Private evidence in /private/tmp/fk552-dc9b9e3-r21.

Verified 3,325 frozen rows, 52 state entries, 13 Git receipts, exact administrative revisions and dispatched carry. Five approved files installed in order with exclusive scratch, checked atomic replacement and matching provenance, mode, ownership, flags, ACL absence and single links. All 603 mapped lines matched, including 326 blanks and 277 rewrites. All eight holds, 71 prior blanks, 76 other eligible files, six legacy records and boards preserved. Index, staged diff and refs unchanged. No staging, commit, push or closure.

### Counts and coverage

Acorn 8.15.0, Node 24.13.0, shell quote and heredoc scan, ignore and workflow rules, JSON zero. Counted physical lines with comment text or delimiters once, excluding empty lines and data. Root and workflows 73 → 71, bin 678 → 678, board 233 → 233, Claude 1486 → 1486, Codex 64 → 64, tests 3628 → 3304. Total 6162 → 5836, 326 fewer (5.29%). Excluded prose, planning, managed copies, vendor, fixtures, media, runtime, dependencies and uncertain ownership. Retained guard reasons, numbered anchors, directives and installer heredoc. Shortened local-state and installer descriptions and removed redundant test narration. Preserved permanent banner absence and the identity distinction under ADR-047 §7.1.

| File | Before | Live | Net removed |
|---|---:|---:|---:|
| .gitignore | 5 | 5 | 0 |
| install.sh | 30 | 28 | 2 |
| package.json | 0 | 0 | 0 |
| .github/workflows/prove-red.yml | 8 | 8 | 0 |
| .github/workflows/test.yml | 30 | 30 | 0 |
| bin/fkit | 3 | 3 | 0 |
| bin/board-narrow.mjs | 175 | 175 | 0 |
| bin/fkit-board.mjs | 152 | 152 | 0 |
| bin/generate-structure-manifest.mjs | 132 | 132 | 0 |
| bin/release.mjs | 216 | 216 | 0 |
| board/cli/argparse.mjs | 15 | 15 | 0 |
| board/cli/cli.mjs | 23 | 23 | 0 |
| board/cli/main.mjs | 3 | 3 | 0 |
| board/core/instructions.mjs | 5 | 5 | 0 |
| board/core/lock.mjs | 9 | 9 | 0 |
| board/core/model.mjs | 26 | 26 | 0 |
| board/core/python-compat.mjs | 43 | 43 | 0 |
| board/core/store.mjs | 80 | 80 | 0 |
| board/server/server.mjs | 29 | 29 | 0 |
| claude/askuserquestion-marker-hook.sh | 9 | 9 | 0 |
| claude/carry-check-hook.mjs | 39 | 39 | 0 |
| claude/carry-check-hook.sh | 6 | 6 | 0 |
| claude/fkit-claude-init.sh | 127 | 127 | 0 |
| claude/fkit-claude.sh | 130 | 130 | 0 |
| claude/orphan-targets | 24 | 24 | 0 |
| claude/shiploop-marker-hook.sh | 10 | 10 | 0 |
| claude/skill-ownership-hook.sh | 16 | 16 | 0 |
| claude/skills-for-role.sh | 22 | 22 | 0 |
| claude/turn-completion-hook.sh | 22 | 22 | 0 |
| claude/skills/fkit-heal/check.sh | 57 | 57 | 0 |
| claude/skills/fkit-heal/repair.sh | 55 | 55 | 0 |
| claude/skills/fkit-status/dashboard.sh | 919 | 919 | 0 |
| claude/skills/fkit-status/throughput.mjs | 50 | 50 | 0 |
| codex/board-session.mjs | 9 | 9 | 0 |
| codex/claude.mjs | 1 | 1 | 0 |
| codex/consult-runner.mjs | 0 | 0 | 0 |
| codex/consult-timeline.mjs | 3 | 3 | 0 |
| codex/consult.mjs | 2 | 2 | 0 |
| codex/diagnostics.mjs | 1 | 1 | 0 |
| codex/fkit.mjs | 12 | 12 | 0 |
| codex/hook.mjs | 17 | 17 | 0 |
| codex/materialize.mjs | 3 | 3 | 0 |
| codex/models.mjs | 2 | 2 | 0 |
| codex/owner-language.mjs | 2 | 2 | 0 |
| codex/owner-question.mjs | 2 | 2 | 0 |
| codex/server.mjs | 8 | 8 | 0 |
| codex/settings.mjs | 2 | 2 | 0 |
| test/task-id-uniqueness.test.js | 282 | 282 | 0 |
| test/dual-home-parity.test.js | 266 | 266 | 0 |
| test/dual-home-parity-exceptions.mjs | 102 | 102 | 0 |
| test/rules-block-budget.test.js | 71 | 71 | 0 |
| test/dashboard-contract.test.js | 1063 | 761 | 302 |
| test/throughput-counter.test.js | 72 | 72 | 0 |
| test/prove-red.sh | 127 | 127 | 0 |
| test/harness.mjs | 96 | 96 | 0 |
| test/launcher-contract.test.js | 154 | 154 | 0 |
| test/skill-ownership-hook.test.js | 65 | 47 | 18 |
| test/carry-check-hook.test.js | 98 | 98 | 0 |
| test/turn-completion-hook.test.js | 61 | 61 | 0 |
| test/askuserquestion-marker-hook.test.js | 11 | 11 | 0 |
| test/shiploop-marker-hook.test.js | 8 | 8 | 0 |
| test/init-claude-refresh-guard.test.js | 79 | 79 | 0 |
| test/init-intake-guard.test.js | 46 | 46 | 0 |
| test/update-banner.test.js | 139 | 139 | 0 |
| test/update-reinstall.test.js | 91 | 91 | 0 |
| test/converge-contract.test.js | 74 | 74 | 0 |
| test/launcher-agents-guard.test.js | 13 | 13 | 0 |
| test/structure-manifest.test.js | 95 | 95 | 0 |
| test/structure-check.test.js | 85 | 85 | 0 |
| test/structure-notice.test.js | 34 | 30 | 4 |
| test/structure-repair.test.js | 57 | 57 | 0 |
| test/orphan-cleanup.test.js | 155 | 155 | 0 |
| test/release/release-summary.test.js | 199 | 199 | 0 |
| test/board-reader-host.test.js | 11 | 11 | 0 |
| test/codex-runtime.test.js | 10 | 10 | 0 |
| test/board/cli.test.js | 12 | 12 | 0 |
| test/board/model.test.js | 6 | 6 | 0 |
| test/board/server.test.js | 15 | 15 | 0 |
| test/board/snapshot-index.test.js | 8 | 8 | 0 |
| test/board/sprints.test.js | 4 | 4 | 0 |
| test/board/store.test.js | 19 | 19 | 0 |
| Total | 6162 | 5836 | 326 |

### Verification

All seven before and candidate hashes matched. 67,766 executable tokens with locations and AST matched. Node syntax, shell syntax, hunk, scoped whitespace, wrong-mode, anchor, mixed clause, metadata and reverse controls passed. Verified assessment inputs and four controls. 17,039 lost windows and 563 nonempty bodies checked against refreshed records. No new operative dependency. Mac preparation and static checks only.

Lead ran the sealed offline Linux arm64 commands on independent copies with 2,061 working files and 5,269 Git files each. Verified full history, refs, index, flags, status, diffs, integrity, isolation, exits and retirement. Both preflights, npm run listings, npm test, npm run test:prove-red and local installer supplements passed. Each suite had 1,053 passes, one FKIT_BOARD_BENCH opt-in skip, zero failures or cancellations. Matching names, reader and shutdown included. Suite durations 60.745 s and 61.517 s, below 120 s. Full container command durations 75.218 s and 76.628 s. Mutation commands took 132.415 s and 140.532 s. No CI claim. Both captures verified 0b and 0c green, M1 reviewer matrix, M2 resume, M30 fresh start and M31 intake named failures with exact mutant changes and outer success. Ordinary and special installer paths passed for both lanes, 111 files each, wrapper syntax, escaping, dispatch 17, fallback 23, missing launcher 1. Single-quote hint limitation remains. Docs covered by default suite. No release or scaffold change.

### Checker failures and recovery

Private evidence retained. First preflight exited 125 because a six-character Node temporary suffix missed the ten-character GNU matcher. Used GNU mktemp for the control. Second attempt exited 125 in the mutation checker. The same usage guard trips assertions 2 and 3. Matched exact leaves and suite headings and corrected truncated capture with synchronous writes. Third attempt passed A preflight, smoke, suite and mutation, then installer exited 1 because the checker missed the raw SHARE expansion in the wrapper header. Corrected that field only, confirmed both expected hashes and rejected altered wrappers. Reused verified A receipts and reran affected installer checks on both lanes plus full B. Original logs and corrected controls retained. Private setup checks also corrected state directory counting, streaming stderr, original offsets, lease membership, access-time comparison, scratch untracked membership, receipt path construction and recount roots. No project test repair. No rollback required. Scratch absent.

### Review handoff and residuals

Cleanup-only frozen-to-live.diff SHA256 cb2242ff527f0a5f4f771fedb3858f72a6f2fc2679d963d8c558911bde63a648. Separate working-tree scope includes prior work and administrative records. Independent stateful review pending. 0512 first, 0509 and 0512 V1–V6, 0511 V1–V7 including manifest comparison. 0513 dashboard increment 302, 0514 hook increment 18, 0515 structure increment 4. These units still wait on 0512. Per-unit coverage, independent V4 spots and pointers, V6 long-run rationale and other remaining obligations open. No repeat stability claim.

### Decision log — Build 21

No autonomous project fixes or new source selections. Corrected only demonstrated private checker defects under Plan 21. Lead ran disposable checks, Coder retained source authority.

## Process-review — round 3 · 2026-12-24

**Verification.** Plan 21 approved via live Codex form per plan-review.md § Attempt 16, “Утверждаю план №21”. Build window ended. All seven live files matched B. Reconstructed 603 approved edits from A, including 326 blanks and 277 rewrites. Checked both diffs, the eight held spans and the index. Saved Verify and reviewer reports cover the private copy. Both review passes measured (gpt-6.2-sol and gpt-6.3-astra), with earlier same-model selection, limited isolation evidence and no proof of continuous writer exclusivity.

Rechecked ten final log hashes and exits. A and B each had 1,053 passes, zero failures or cancellations and one benchmark skip. P18 passed twice. Saved prove-red and installer checks passed. Earlier checker exits 125, 125 and 1 remain recorded. No Docker or npm rerun.

### Decision log — round 3

R2 resolved by Build 21. R1 remains open because exact reconstruction cannot establish repeat stability. No autonomous fixes, obvious-winner calls, new selections, accepted residuals or status changes. All eight holds remain. Lead retains follow-up on repeat verification and outstanding scope. Keep 0512 first, with 0509 and 0512 V1–V6, 0511 V1–V7 and 0513–0515 group coverage, V4 samples and pointers and V6 long-block reasons still open.

## Process-review — R1 follow-up · 2026-12-24

### Decision log — five Plan 21 repeat fragments

Lead relayed the owner's direct typed reply in the live Lead session on 2026-12-24, “Согласен, принимаем”. The recommendation was to retain the five remaining fragments after 326 removals and verify the other 0552 requirements separately. Authority is the ADR-055 relay. No autonomous fixes or obvious-winner calls.

R1 was a real verification defect. Replaying the old selection could miss further cuts. The fresh repeat found five further candidates. The owner accepted only the five quotes in review.md § Accepted residuals, “R1 · five Plan 21 repeat fragments”. The latest R1 response records that tradeoff. R2 was already resolved. The ledger is closed-out. Task 0552 remains in progress. No clean repeat, new reviewer verdict or general waiver.

**Evidence.** Checked both record preimages against the supplied hashes and private copies. Matched all 2,061 current input files to inputs.json before writing. Checked the five source quotes against report.md § “0552 · Повторная проверка после плана №21”, d.out (“clear further candidate”) and comparison.tsv. SHA-256 report.md 00d572c01671a2df59f003d877c1fa040f03e5a83d98c9471c06fca62231c017 and d.out a77836593771aa859d7dc99b8dbd013dafa38b3d666fe2c5b9973142da07e22e. Matched all four answer hashes in runs.json. The saved comparison covers 893 comment lines in 368 blocks across seven files. The report records four of four control detections by Astra on the separate 370-block controls.tsv set after excluding the inconsistent Sol control. No new run or tests.

**Limits.** The eight earlier holds stay deferred. The G10 directory lifetime and I10 reinstall guarantee remain uncertain. Other retained text, including the spacing constraints at D3677 and N307, received no new acceptance. The report gives no separate stability check for the other 74 inventory files. The remaining brief requirements and legacy obligations for 0509 and 0511–0515 still need separate verification. See worklog.md § Decision log — round 3, “Keep 0512 first”.

## Step 8 — 0552 close-out evidence · 2026-12-24

**Owner-directed close.** Sprint 16, `ai-agents/tasks/backlog/0552-run-comment-reduction-across-fkit/brief.md`. Lead relayed the owner's live Lead chat answer “Согласен, делай” on 2026-12-24 immediately after recommending acceptance of the measured scope and closure of 0552 with all six older briefs separate. The brief sets no numeric threshold for substantial reduction. The owner accepted the result below despite the limits, including the failed clean-repeat criterion. This decision covers 0552 only. The earlier decision log records the separate five-fragment disposition. No further residual, hold or exception received approval. No autonomous fixes, selections or obvious-winner decisions in this close-out.

**Evidence and currency.** The final audit summary `report.md` consolidates `coder.md`, `cumulative.tsv`, `receipts.tsv`, `repeat.md` and the supplementary checks below. Lead verified all 2,061 preimages unchanged against that audit on 2026-12-24 before this dispatch. This entry uses saved evidence. No new tests, cleanup or review. The records below describe the state before this append.

### Plan and formal review

`plan-review.md` § Attempt 16, Plan 21, round 5.

Plan review: on — the default for fkit-sprint-ship-loop runs (owner ruling 2026-10-24, ADR-059), run ai-agents/sprints/sprint-16.md started 2026-12-24T12:04:02Z

**Plan pass — partial, diversity unverified.** Architect approved. The adversarial [codex] pass used Codex 0.179.0, read-only measurements, exit 0. It reported gpt-6.3-astra against selected gpt-6.2-sol and found no significant remaining issue after correcting the direct-session marker and handoff rules. The record retains the diversity caveat and incomplete timeline. The planner recovered seven earlier calls after an invalid prompt and read the canonical procedures after the isolated loader failed. Lead presented the plan at 12:40 UTC on 2026-12-24. Live Codex interactive form approval that day, exact reply time unspecified in the record.

> Утверждаю план №21. Паузу подтвержу отдельно (рекомендую)

Lead separately confirmed the single-writer window for Build 21. The records do not establish continuous writer exclusivity.

**Formal code review — `review.md`, closed-out after disposition.** Latest reviewer verdict, verbatim.

> **Round 3 verdict. ⚠️ Changes requested — 1 defect (none blocking).** Existing R1 remains open at root scope. Both reviewers found zero new defects in the approved Build 21 increment. R2's specific duplicate is gone. No new finding rows, dispositions or accepted residuals. Status remains in-review.

Coverage **both reviewers measured**. Codex 0.179.0 actual session and turn metadata identify primary gpt-6.2-sol and independent gpt-6.3-astra. The primary reconstructed 603 edits. The independent pass reversed the diff, checked ten paired receipts and exited 0. Both matched ASTs and 67,766 executable tokens with locations. Earlier source assessments used one model. The later ledger disposition resolved R2 and recorded R1 as won't fix (frontier). No new reviewer verdict.

### Brief verification 1 — inventory and counts met, extent accepted

Invocation `$fkit-reduce-comments .` using the canonical procedure. Same 81 first-party paths across plans 7, 17 and 21. Count each physical line containing comment text or a delimiter once, including inline comments and shebangs. Acorn 8.15.0 on Node 24.13.0 plus shell quoting and heredoc, workflow and ignore rules. Empty lines and literal data excluded. The inventory covers launchers, configuration, skill executables, board and tests. Exclusions include prose, planning, templates, managed and generated copies, dependencies, vendor, fixtures, media, runtime data and uncertain ownership. `board/web/index.html` matched the vendor copy. Of 81 paths, seven changed, 54 faced metadata constraints, two protected live board reader continuity, one was JSON and 17 had no selected safe cut.

| Area | Files | Baseline | Before 21 (A) | After 21 (B) |
| --- | ---: | ---: | ---: | ---: |
| Root and workflows | 5 | 76 | 73 | 71 |
| bin | 5 | 678 | 678 | 678 |
| Board | 9 | 233 | 233 | 233 |
| Claude | 14 | 1,486 | 1,486 | 1,486 |
| Codex | 14 | 65 | 64 | 64 |
| Tests | 34 | 3,810 | 3,628 | 3,304 |
| Total | 81 | 6,348 | 6,162 | 5,836 |

The three passes reduced 6,348 → 6,233 → 6,162 → 5,836 by 115, 71 and 326 lines. Net reduction **512 lines (8.07%)**, including 505 in three tests. Across the seven changed files, 1,405 → 893 (36.44%). Plan 21 alone cut 5.29% across the inventory. Its 603 edits comprise 326 blanks and 277 rewrites, preserving physical line numbers. A already included the preceding 71 removals.

Cumulative scope includes `.gitignore`, `install.sh`, `codex/fkit.mjs`, `test/codex-runtime.test.js`, `test/dashboard-contract.test.js`, `test/skill-ownership-hook.test.js` and `test/structure-notice.test.js`. Plan 21 touched the first two and last three only. It shortened local-state and installer descriptions and removed duplicate P18 and test narration. It retained the under-count rationale, ADR-047 identity distinction, independent hook oracle, notice row check and numbered anchors.

### Brief verification 2 — comment-only checks passed, clean repeat unmet

The audit reconstructed the full Plan 21 diff and matched all 81 final files. The review checked strings, fixtures, installer heredoc, directives, required markers and references. No new loss of legal notices or required text was identified. R2's duplicate at `test/dashboard-contract.test.js:3611` was removed and P18 passed twice. Scoped whitespace passed. The wider check flagged 38 trailing-whitespace lines in plan review records.

**R1.** Replaying the old list missed fresh candidates. The repeat covered 893 lines in 368 blocks across seven files. Astra detected four of four controls on a separate set after exclusion of an inconsistent Sol control. Five further candidates remained. The owner replied “Согласен, принимаем” in live Lead chat on 2026-12-24 to retain only `install.sh:104` and `test/dashboard-contract.test.js` lines 1419, 1957, 2084 and 2622 as quoted in `review.md` § Accepted residuals. No clean repeat and no separate repeat for the other 74 files. Future stability checks need fresh selection from the resulting text.

### Brief verification 3 — paired checks passed with recorded limits

Saved baseline and final comparisons in the worklog and `coder.md` include initial `npm test` times of 106.755/105.062 s, 30 release tests passed per side and successful prove-red, generator, dashboard, narrow board, CLI and installer checks. For Plan 21, Lead ran the sealed offline Linux arm64 checks on isolated A/B copies. The formal reviewers verified all ten final receipts. The audit used those logs without rerunning npm or Docker.

- Both preflights and `npm run` listings passed. `npm test` passed on both sides with 1,053 passes, zero failures or cancellations, one optional `FKIT_BOARD_BENCH` skip and 1,097 matching named results including reader recovery and shutdown. Suite times 60.745/61.517 s. Full default commands 75.218/76.628 s, both under 120 s.
- `npm run test:prove-red` passed in 132.415/140.532 s as required for the hook test. Controls 0b/0c passed. Mutations M1, M2, M30 and M31 failed their intended assertions on both sides. Ordinary and special-path local installs passed with 111 files each, dispatch 17, fallback 23 and missing launcher 1. The single-quote hint limitation remains.
- Default suite included docs. Plan 21 omitted `test:release` because release files were untouched. Mac checks were static for this pass. Idle-Mac timing and CI remain unverified.
- Historical failures remain recorded. Mac sandbox startup failed, then 28 baseline failures occurred (9 structure-repair, 16 update-banner, 3 update-reinstall). Linux reader failed before 0561. Plan 21 private checkers exited 125, 125 and 1 on the temporary-name control, mutation expectations with truncated capture and wrapper header expectation. Correcting the checkers and rerunning affected checks yielded the successful receipts above.

### Six separate backlog briefs — mapping and preservation met

The audit compared all 31 paths, six `brief.md` files, `backlog.md` and `sprint-16.md`. The records matched byte for byte across A, B and checkout. Placements and dependencies were preserved. Test overlap started with 0512. Tasks 0513–0515 still wait on 0512. Counts below are cumulative comment lines. Each brief retains its own remaining cleanup and verification.

| Brief | Changed | Before → after | Residual |
| --- | ---: | ---: | --- |
| 0512 | 0/4 | 721 → 721 | Repository structure tests and parity exceptions remain for cleanup and V1–V6. Revised scope drops V7. |
| 0509 | 0/1 | 919 → 919 | `claude/skills/fkit-status/dashboard.sh` remains protected by live reader continuity and inbound references. V1–V6 after edits. Required `install.sh:44–46` pointer predates the current chmod at 77–79. |
| 0511 | 0/4 | 675 → 675 | Four bin tools remain under reader and metadata constraints. V1–V7 after edits. Three numeric references described by the old brief were absent from the current generator. |
| 0513 | 1/2 | 1,220 → 833 | Dashboard contract changed. Throughput counter, long comments and group checks remain. |
| 0514 | 1/14 | 1,124 → 1,044 | Skill ownership hook test changed. Thirteen other launcher and hook files and group checks remain. |
| 0515 | 1/6 | 659 → 621 | Structure notice changed. Five others including `test/release/release-summary.test.js` and group checks remain. |

**Supplementary V4 — Partial review — Codex unavailable.** The original `reviewer.md` reported unverified diversity. The final audit subsequently verified the actual models from both sessions' task, directory, run identity, turn metadata and successful exits. GPT-6.2-Sol and GPT-6.3-Astra both measured. No new confirmed defect in the sample and no new verdict. Sampling reached five distinct comments per changed test using earlier removals. Plan 21 alone removed only four lines in 0515. The pointer check traced 41/41 entries plus later references. The dispatcher timeline was incomplete. Dashboard lines 1752–1754 have stale coordinates with support in review 0020 and `review.md` line 170. P18 refers to the test and 0338 supplement. ADR-047 ends at P17.

V5 found no broken active references in the three changed tests within available files. External consumers, dynamic paths and paraphrases may escape the search. Individual registers remain due. V6 checked 95 blocks over two lines in those tests. Sixty had specific reasons, 31 mixed useful and disputed text, three were deferred and one lacked justification for full retention. Dashboard lines 775, 3852, 2007, 2084, 2085 and 3643 exceed 110 characters. The phrase disposition at 2084 grants no length exception. V7 in the final audit ran `node bin/generate-structure-manifest.mjs --stdout` on isolated A and B inputs. Both outputs matched the 11,246 bytes of `claude/structure-manifest.tsv`.

**Open limits.** All eight holds remain deferred (F407, D701–732, D1275–1277, D1488, D2961, D3072–3074, N199, N235). Directory lifetime at `.gitignore:10` and reinstall guarantees at `install.sh:10` remain uncertain. Spacing constraints at D3677 and N307 remain. Follow-up belongs to the six existing briefs above. No further 0552 decision pending.

**Commit state.** Saved review status evidence includes working-tree changes and earlier staged additions. Build 21 preserved index and refs. No commit or push by this loop. No fresh Git status taken for this record. Lead retains the separate Producer dispatch.

Producer close dispatch intent: 0552-run-comment-reduction-across-fkit (step 9)
