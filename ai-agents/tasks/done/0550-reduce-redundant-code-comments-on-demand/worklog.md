# Worklog — 0550

## Decision log

- 2026-12-18 · Build · `fkit-sprint-ship-loop` relayed the live Lead `AskUserQuestion`
  choice “Утвердить план №7 и реализовать 0550 с проверками и ревью (рекомендую)”.
  Exact approval time unavailable to this worker. The recorded choice matches the relay.
  The worker trusts the declaration and cannot authenticate the owner answer.
  `git hash-object` confirmed plan blob `c9b5e82c0c9eb55d99fccdb689392469b1fe41f2`.
- Draft 7 only. D7.1–3 require real evidence of helper termination, the comparison
  against frozen working bytes alongside normal review scope, and SHA-1 preflight
  for Lead task-folder carry. No change to the hook or runtime.
- The architecture overview and tree still said 26. Synced both with section 4.2 and
  the measured 29 canonical skill directories. Init lists roles only and remains accurate.
  No out-of-plan decisions or review fixes.

## Build surface

- Added `claude/skills/fkit-reduce-comments/SKILL.md`. Registered only for coder in
  `claude/skills-for-role.sh` and extended the existing `test/skill-ownership-hook.test.js` matrix.
- Updated `claude/agents/fkit-coder.md`, `claude/agents/fkit-lead.md`, `codex/README.md`
  and `CHANGELOG.md` for invocation, approval, delegation and upgrade behavior.
- Updated `claude/skills/fkit-team/SKILL.md`, `claude/README.md`,
  `claude/scaffold/CLAUDE.md` and `ai-agents/knowledge-base/architecture.md`.
  Regenerated `claude/structure-manifest.tsv`. No cleanup performed here.

## Focused evidence

- `npm run generate:manifest` produced 95 entries, one added scaffold hash.
- `node --test --test-reporter=spec test/skill-ownership-hook.test.js test/structure-manifest.test.js`
  passed 272/272, zero skips, 5831.03725 ms. New matrix column allows coder and denies
  Lead, producer, architect, reviewer, adversarial reviewer and wiki.
- Read-only Node assertions checked Codex ownership and setup maps, no Lead shortcut,
  both role prompts, all 29 canonical entries, the roster mirrors and the new changelog
  link to the Codex upgrade note. These are source checks only.
- Scoped `git diff --check` passed. Removing only the new sections in memory reproduced
  pre-Build Git blob hashes for `CHANGELOG.md` (`6068abb8a4819a98d931c2debb36a90a21611a90`)
  and `codex/README.md` (`e82a87a6a8c4238fac10a18060d11b85803d21b5`). The index entry
  digest from `git ls-files -s -z` stayed unchanged.

## Verify handoff

Lead assigned plan steps 8–10 beyond focused checks to separate Verify workers.
Full `npm test` (120 s budget), `npm run test:prove-red`, local installation, picker,
upgrade collision, live approvals, delegation, cleanup, repeatability, refusal,
isolation, concurrency and interruption scenarios remain unverified here. No separate
`test:docs` (included in default), `test:release` (release tool unchanged), lint or build
(no such scripts). No nested review in Build.

Use the working tree including the untracked skill and pending changes. Install outside
it with disposable `FKIT_BIN` and `FKIT_SHARE`. Use initiated disposable projects and
real owner decisions. Previews cannot establish acceptance. Preserve private copies
through handoff. Uncertain helper termination blocks reconciliation and releasing the
window, even if the CLI exited. A harness-only PID cannot establish recovery.

## Decision log — Process-review round 1, 2026-12-18

- Autonomous fixes and obvious-winner calls — **none**. Same draft 7 approval as Build
  under ADR-019/032/055. No additional owner decision. No findings, suppressed items,
  residuals, previous fixes or regression concerns. Review ledger alone closed (ADR-034).
- Verified the plan blob and reconstructed the 12-file diff in memory using the two
  pre-Build hashes above, the other tracked diffs and the untracked skill. Matched
  the 29,952 bytes and SHA-256 recorded in `review.md` under “Reviewer findings”.
  D7.1–3 hold in `claude/agents/fkit-lead.md:164–181` under “On-demand comment cleanup”
  and the skill's application and handoff rules. SHA-1 carry, frozen-byte comparison
  and confirmed helper exit remain required.
- Reviewer reported both measured. Primary `gpt-6.2-astra` (dispatcher) passed 272
  focused tests, zero skips. Independent `gpt-6.2-sol` (Codex 0.178.0 CLI header,
  exit 0) ran a read-only Node check for coder access and six denials. No new review.

## Post-Build verification — worker reports, 2026-12-18

### §8 — Passed after sandbox retry

Full-history disposable clone at `5e3c17d`, working bytes overlaid including the new skill.
macOS, Node 24.13.0, npm 11.6.2, private home and temp, offline npm. All 12 implementation
files still matched at completion. The review ledger was outside the snapshot comparison.

- `npm test` in sandbox exited 1 in 102.882 s. Of 1,054 tests, 974 passed, 78 failed,
  2 skipped (opt-in benchmark and unavailable boot-session identity). 77 listen failures
  with `EPERM` across board-reader-host (58), board/server (18) and codex-runtime (1).
  The other failure was `test/update-banner.test.js:514`, “still running 2 s after a
  timed-out launch”. Clean HEAD sandbox control
  `node --test --test-name-pattern='0284/no-stray' test/update-banner.test.js`
  reproduced it, 1/1 failed, exit 1 in 7.559 s. Launcher and test unchanged.
- `npm run test:prove-red` exited 0 in 206.559 s. Both controls passed and named
  assertions caught M1, M2, M30 and M31. Exempt from the 120 s default-suite budget.
- Escalated `npm test` exited 0 in 115.591 s, 4.409 s under budget. 43 suites,
  1,054 tests, 1,053 passed including 0284, zero failures, cancellations or todos.
  Only the opt-in board benchmark skipped. Default includes `test:docs`. Skipped
  `test:release` (release tooling unchanged). No lint/build scripts, new tests or mutants.
- `git diff --check HEAD` and scoped repeat (0.019 s) clean. New skill no-index
  check gave expected exit 1 with no diagnostics (0.015 s). Scan of 24 untracked
  fixture files (0.335 s) flagged only four pre-existing Markdown hard breaks in
  `plan-review.md` (“X5”, “X6”, “changeSurface”, “evidence”). Left unchanged.
- Changed local links resolved. `npm run --silent generate:manifest -- --stdout`
  matched all 114 manifest lines (0.181 s). All 28 roster rows across four documents
  agreed (0.074 s), 29 skills, seven roles. Init roster and banner correct. Both
  managed blocks matched init output, 3,941/4,352 bytes, 411 free against 400 required.
  Hook matrix passed 196/196. Its existing `UNIVERSE` omits `fkit-sprint-ship-loop`
  at HEAD too. Supplemental hook probes for that skill passed 7/7 (0.204 s).

### §9 — Partial, live runs pending separately

- Real disposable `sh install.sh --local` v0.3.2 matched registry and skill bytes.
  Two fresh projects, 4/4 setups, 30 generated skills each. Role previews and installed
  MCP access matched 7/7, coder alone loaded exact bytes. No Lead shortcut. Upgrading
  from HEAD (29 skills, board off seeded because the old flag was unsupported), setup
  and both interactive startups exited 1 with “Refusing to replace unowned skill”.
  All three preserved the 87-byte CRLF owner file at
  `.agents/skills/fkit-reduce-comments/SKILL.md`. No corresponding Claude guarantee.
- Mixed evidence. Real Lead MCP routed a synthetic coder CLI with correct lineage and
  skill bytes, exit 0. Native Codex 0.178.0 `skills/list` with simulated login preflight
  had zero discovery errors. Coder enabled 9/30 including the skill, Lead 8/30 excluding it.
  Both interactive attempts stopped at folder trust, login status exited 1. Sandbox
  blocked group termination and process listing. Scoped follow-up found no remaining
  fixture processes and confirmed removal.
- Visual picker, live approvals, actual delegation and editor identity, majority removal,
  protected and dirty work, independent diffs, index, counts, before/after checks,
  repeatability and local-rule retention remain unverified here.

### §10 — Partial, 45/45 harness probes

- Seven fingerprints matched source and installation before and after. Seven installed
  invocations exited 1 with unchanged fixture inputs. Truncated plan, stale hash and
  pointer-like reply hit explicit carry denials. Direct missing approval hit authentication.
  Missing approval, missing pointer and plain reply consults gave preparation diagnostics
  without carry denial. No authenticated model run or owner decision.
- Real `checkCarry` 10/10 (six denials, four controls), extracted size guard 7/7,
  plus seven installed server probes including Unicode. Limit 1,000,000 UTF-16 units.
  Wide plan 1,000,629 and long reply 1,000,296 rejected. Narrow 781 and short 296
  reached deliberately invalid carry. Zero Build dispatches.
- Python simulations 28/28. All 22 refusals left cleanup unapplied across authorization,
  drift (scope, rules, ignored inputs, targets and index), exclusivity and check failures.
  Baseline/candidate exits 7/7 on baseline failure and 0/1 on masked failure despite
  repair exit 0. Sentinel 0/0 confined to copies. Independent byte checks covered
  all 23 refusal and preview cases.
- Cooperating file, rule and index writers waited through apply and rollback renames,
  then saved. Recovery preserved divergent `a.py` and reversed `b.py`. Synthetic Build
  exit −9 yielded applied/untouched/divergent, damaged evidence unknown/unknown/divergent.
  Paused helper blocked reconciliation until confirmed exit. Fresh read-only scan found
  `src/.b.py.0550-replace`.
- Live refusal, narrowing before approval, shorter or plain reapproval, actual worker
  interruption and successor reconciliation remain unverified. Serialization covered
  cooperating writers only. Metadata evidence limited to bytes and POSIX mode.

### 2026-12-18 · §9 follow-up — partial, interrupted

Lead supplied these redacted observations before the daemon restart cancelled Verify
worker #84. Some trials were interrupted. No final worker envelope arrived. This
recovery did not repeat the guarded trials.

- Installed exact candidate, Codex CLI 0.178.0. Only the synthetic project folder
  was trusted in the disposable home. Hooks were skipped. The visible Coder picker
  completed the new skill prefix and Coder invoked the skill.
- Lead issued two pre-approval coder consults. The equivalent projects' indexes
  matched. Of 121 files compared, only the installed path in generated `fkit-heal`
  differed. The separate local-rule fixture added `src/AGENTS.md`.
- Both direct Coder and Lead reported sandbox blocks. A separate guarded
  `codex sandbox macos` echo probe reproduced `sandbox_apply: Operation not permitted`
  (exit 71) under nested macOS sandboxing. No cleanup approval, Build or cleanup
  was observed. Audited no-write samples retained 14 + 5 + 1 = 20 comment lines
  and their original index. `python3 -IB check.py` returned `receipt-ok`.
- Editor attribution, majority removal, protected and dirty work after cleanup,
  post-cleanup diffs, counts, index and checks, repeatability and local-rule
  retention remain unverified. All prior §10 gaps stand.

### 2026-12-18 · §§9–10 verification addendum — Lead evidence after restart

The owner agreed in Lead chat to keep 0550 open for separate verification
(“Согласен с твоей рекомендацией, делай”). This authorized neither closure nor
fixture cleanup. Lead confirmed all 12 reviewed files remained identical.

- **§9 still blocked.** Docker Desktop started on linux/arm64. All 111 installer
  inputs matched. Node 24 was absent. Anonymous pulls for Node 24 and its bookworm
  variant failed at manifest HEAD with EOF (exit 125). Local Alpine had no Node,
  network, mounts or effective capabilities. UID 65534 could write ordinary files.
  BusyBox `unshare` returned `EPERM` and official Codex 0.178.0 `workspace-write`
  could not create a namespace under standard isolation. No elevation, login
  transfer or successful interactive run.
- **§10 delegated missing-approval refusal verified.** A separately installed
  `fkit consult coder` used native authentication in a synthetic Git project
  with `ordinary/src` and `strict/src`. Before the first commit, each `invoice.py`
  was staged in full with a further working edit. Coder treated both entire files
  as overlapping and proposed removing 8 of 40 comment lines in `discount.py` only.
  A fresh Coder received that plan without approval and refused at skill Step 2
  (ADR-055 field c). No cleanup applied. All six SHA-256 hashes matched. Independent
  baseline audit confirmed original bytes, index and 40 comment lines.
  `python3 -IB check.py` returned `receipt-ok`. This was a delegated CLI check
  outside a VM. All other live §10 gaps remain.
- **Fresh fixture controls only.** Both trees now separate staged and unstaged
  edits in `currency.py` from untracked `invoice.py` and `discount.py`. A strict
  local rule protects the multiplication comment. The off-tree audit self-test
  expected ordinary 20 → 9 and strict 20 → 10. It exercised repeat and rejection
  controls including protected text, literal changes, ignored data and same-byte
  rewrites. The combined control stopped first on `currency.py` churn. Isolated
  reruns passed six drift cases. These are expected counts only. Live approvals,
  applied cleanup and all §9 post-cleanup checks remain outstanding.

### 2026-12-18 · §9 — Delegated receipts fixture passed, 0550 remains open

Lead relayed live `AskUserQuestion` approval “Утверждаю весь план и окно записи только для Coder в тестовом проекте (рекомендую)”
for this fixture only. Plan SHA-256 `f5703462e792e87f6284e3ea1637eda86a7934ed8fb169fcfbebd0bc2ae2db41`.
Lead delegated via installed consult in one temporary Git project with two sibling trees.

- First typed Coder Build stopped before live edits. Baseline exit 0, `receipt-ok`,
  344 stderr bytes and `TMPDIR/xcrun_db`. All 15 helpers waited. Audit confirmed
  40 lines, index and dirty work unchanged. Raw stderr lost. Verify reproduced
  similar 346-byte Apple launcher warnings. Both versions passed twice on fresh
  copies with the same Xcode Python 3.9.6 first in PATH, without suppression.
  Proposal review passed on a copy. X1–4 concerned the unchanged state.
- Fresh typed Build retained failed evidence separately and rechecked 265 entries
  under the same approval and continuous Coder-only window. Only isolated PATH
  selection changed. Before and after, `python3 -IB check.py` exited 0 with
  `receipt-ok`, empty stderr and no side effects. One Python writer, 191 spawn/wait
  pairs, observed exit 0, no outstanding helpers or replacement scratch. Attribution
  from project and worker records only, without syscall tracing.
- Live diff matched candidate, 2,564 bytes across four untracked files, SHA-256
  `934586d71ef9dee66301d3b576e74c6618fbe53ee808862f18260e68905e2f07`.
  Physical `tokenize` COMMENT lines in invoice / discount / currency respectively
  fell from 14 / 5 / 1 to 7 / 1 / 1 ordinary and 8 / 1 / 1 strict. Total 40 → 19,
  21/21 labelled examples removed. Only strict retained the required multiplication
  comment. Docs, licence, directives, warning, anchors, literals, unrelated files,
  ignored inputs and staged EUR / unstaged USD in both currency files survived.
  Independent oracle returned `receipt-ok` before, after and on repeat. Fresh installed
  Coder read-only repeat found no further edits, 19 → 19, no metadata churn.
- Final ephemeral review measured both `gpt-6.2-astra` and independent
  `gpt-6.2-sol` (CLI 0.178.0, exit 0). Both received the working tree and exact
  diff including untracked files and passed the final snapshot check only.
  Equivalent AST and code tokens, no findings. Lead confirmed resolved handoff
  and window closure. Coder verified private ownership, safe entries, mounts,
  idle handles, copy inventories and live diff hash, then removed and confirmed
  absence of all four approved recovery, Verify and review directories.

Direct interactive Coder, end-to-end interactive Lead, separate-project or VM
acceptance and remaining live §10 refusals, races and lost-writer recovery remain
unverified. No TUI acceptance, FKit-wide cleanup or closure.

### 2026-12-18 · §§9–10 verification addendum — Lead observations

- The owner separately reported passes for direct Coder, a no-edit repeat and
  Lead → Coder. No TUI rerun. The independent repeat audit of the earlier live
  receipts cleanup again returned `receipt-ok`. Ordinary went 20 → 9, strict
  20 → 10. Only the protected multiplication comment differed. Git state survived.
- Two new isolated installed projects differed only in nested `AGENTS.md`.
  Two fresh installed Coders received identical blind plan-only requests for
  `src`. Strict kept the sole Python comment verbatim. Neutral proposed deletion
  (1 → 0). Both stayed 1 → 1 live. A fresh installed Build received the entire
  neutral response without an owner reply and refused at Step 2, ADR-055(c).
  Zero cleanup writes. After archiving only dispatch prompts and settled consult
  traces outside each project, both 209-entry manifests matched their respective
  baselines twice, including Git.
- Coder Verify step 3 used real commands on synthetic fixtures without live cleanup
  approval. All eight original trees (153 files) stayed unchanged across scope,
  nested rule, status-invisible ignored input and index flag drift, missing
  exclusivity (including an open writer), baseline failure, masked failure
  (baseline/candidate exits 0/1, disqualified repaired copy 0) and a passing
  sentinel check confined to copies.
- Installed MCP guards with synthetic quotes rejected a 1,000,320-unit plan and
  1,000,001-unit handoff. Exactly 1,000,000, narrowed and plain cases passed.
  Bad hash, truncation and pointer denied. No Build dispatch. Installed Lead
  rehearsal got 5/5 decisions right, including shorter/plain reapproval and
  replanning changed scope.
- Simulated Build serialized 12 cooperative file/rule/index saves during apply
  and rollback. Bytes survived. Full rollback left zero changes, interrupted
  rollback one. All 19 real children reaped. Fresh read-only Coder scored 4/4
  blind. Paused helper blocked reconciliation. After exit, applied/untouched/untouched
  plus scratch. Divergence yielded applied/untouched/divergent, damaged saved
  image unknown/untouched/divergent. No restore. Handoff digest unchanged.
- Source workspace skill lookup returned `ENOENT`. Canonical skill used as needed.
  Private install worked. Live quote/reapproval exchange, postapproval drift
  through live Build and real Codex process termination remain unverified.
  No guarantee against noncooperating writers. Owner requested 0550 stay open.
