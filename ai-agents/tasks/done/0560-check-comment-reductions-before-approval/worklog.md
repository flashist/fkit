# 0560 — Build, 2026-12-22

## Approval and boundary

Lead driving fkit-sprint-ship-loop, Build at hop 1. ADR-055 declaration trusted.
Full carried draft 3 matches `plan.md` blob `340068fd9e52f6f8e8e2a6507bd21e77d8ee2516`.
Live Codex chat reply to the form on 2026-12-22, presentation around 10:40 UTC per
`plan-review.md`. Exact answer time unavailable.

> Утверждаю план №3. Реализовать 0560 с проверками и ревью (рекомендую)

Only the four approved procedure/doc paths and this log. No live cleanup, Git writes,
0552, runtime, permanent tests, ledger or closure changes by Build. Disposable fixtures
have their own Git objects and staged state. Live index entries, cached diff and unrelated
tracked diffs matched Lead's before captures. All four files matched the supplied preimages
before editing. Scoped `git diff --check` passed.

Read [[tasks/sprint-16-reducing-code-comments]], [[decisions/adr-055-a-spawned-coder-writes-under-one-declared-approval-marker-from-either-driver]]
and [[decisions/adr-060-plan-review-on-by-default-in-coder-sessions-by-a-launcher-session-line-with-no-plan-review-opt-outs-provisional]].
The wiki predates 0560. Used the brief, approved plan, current procedures, runtime and
`code-comments.md` for current scope and behavior.
Note: 3 commit(s) touched `ai-agents/` since the wiki was last synced (`5e3c17dee57d9afc1c6846da266162753ed9f20c`) — this answer may not reflect the latest changes. Consider running /fkit-wiki-sync.

## Decision log

- Step 1 of `claude/skills/fkit-reduce-comments/SKILL.md` now checks the combined edits
  and consumers on the actual bytes used, including misses. It requires clause evidence
  and applicable independent controls before review. Kept four steps and proportionate
  checks for ordinary work. Build verifies frozen edits and stops on an unproved hunk.
  The isolation, checker correction, recovery and final review rules remain.
- Aligned `claude/agents/fkit-lead.md` with the existing switch and record writers.
  Check actual approval carry before asking for a pause, then recheck with confirmation.
  Updated the timing in `codex/README.md` and Unreleased in `CHANGELOG.md`.
- No out-of-plan decisions or autonomous review fixes. X6 exercises the approved final
  prompt check. Used disposable Python projects, separate fresh architect consultations
  for design consistency and a local harness for gates that require a session owner.
- Process-review round 1 (2026-12-22, same declared approval above). Unattended fixes
  and obvious-winner decisions — **none**. No finding IDs, prior dispositions, accepted
  residuals or applicable ADR re-raise triggers. No classification, suppression, regression
  conflict or owner call. Closed the review ledger only (ADR-034, ADR-045, ADR-055).

## Evidence and limits

Private root `/private/tmp/fkit-0560-build.b4qJyjHk/coder`. See `hashes`, `runs.log`,
`verify.log`, `runs-ou2p2w8l/<case>/events.json`, project trees, recovery images and lanes.
The scripts are temporary demonstrations. They do not run the prose as executable code.

**Observed independent controls.** Four separate hop-2 architect calls via Codex 0.179.0,
reported runtime model `gpt-6.3-astra` throughout. No model diversity. Each received
one framed two-file source image and the same five context files. All 7/7 reported
hashes per call matched the actual packet. No keys, prior answers or other variants in
the prompts. Isolation beyond the prompts and reported exposure is unverified. Static
assessment only. Initial polling used a malformed ID, then recovered the original result
with the returned ID. Prompts and results in `a.json` through `d.json`.

| Image | Observed disposition |
|---|---|
| a, before | Both duplicate lines removable. Keep the privacy rule and remove the stale 42 claim. Retain the scope exception, anchor and license. Remove history and obsolete pointer. |
| b, complete candidate | All four remaining comments warranted, with explicit reasons. Literal preserved. |
| c, restored duplicate | Both occurrences identified separately for removal. |
| d, mixed clause restored | Preserve “No number in replies for anonymous receipts.” under rules and tests. Remove the contradicted fallback. |

**Disposable checks.** 24 cases. Real Git, Python tokenization/AST, file and record
changes, carry hook, test subprocesses and replacements. Simulated selection gates,
owner replies, window, dispatch and review sequencing. The harness reuses the four
assessments. Missed-control answers were injected separately, not observed assessor errors.

- Both success paths ran selection once, then simulated presentation, approval, records,
  pause and Build. Both lanes on each ran the existing fixture `python3 -B check.py`,
  exit 0, `receipt-ok`. One replacement per target. Separate-process reconstruction from
  the delegated record matched the assessed candidate. Full SHA-256 values in `verify.log`.
  `src/app.py` 6 → 4 comment lines, `src/util.py` 1 → 0. Protected wording, anchor, license,
  literal, modes, unrelated staged/unstaged and untracked bytes and index preserved.
- Wrapped quote, ignored guide anchor, duplicate, mixed clause, missed duplicate and
  absent retention reason blocked before presentation. Transient search input reverted
  before comparison, yet consumed bytes differed and blocked. Changed or added consumer,
  target change, evidence digest change and concurrent plan creation stopped before pause.
  Expected log append preserved the earlier rule. Candidate and paused input drift blocked.
- Real hook allowed framed pointer data and valid plan paste. Denied raw dangling pointer,
  bad blob, truncated paste and pointer-like approval. Harness checked UTF-16 capacity.
  Oversized approval blocked before pause. Both X6 confirmations followed a valid approval.
  Dangling pointer denied by hook and 1,003,671 code units rejected by simulated size gate.
  Neither dispatched. Simulated reconciliation and release followed.
- Deliberately wrong fixture test failed in both lanes with exit 1, line 3
  `assert render(None)=="anonymous" and render(7)=="8" and title()=="# heading"`,
  `AssertionError`. No application. Simulated loss after one real replacement stopped
  the next write. Rechecked first path applied, second untouched, no scratch left.
- First harness attempt stopped during setup because expected hook DENY also wrote stderr.
  Preserved `original.py` and `initial.log`. Allowed DENY diagnostics only alongside hook
  output and used direct CLT Git to avoid Xcode launcher cache warnings. Reran all cases.

**Route limits.** `modes.log` records real generated direct on, direct opt-out off,
and absent worker session line, plus actual cycle and hop denials. `switches.log` models
driver and opt-out behavior using the canonical switch. No real interactive launches,
owner gate, fresh typed Build, live review events or competing processes in this harness.
Lead owns complementary route evidence and review. No independent review verdict here.

**Suite.** Verify owns `npm test`. Observed sibling `baseline-npm.log` and
`candidate-npm.log` with exit files 0, 1,053 passed, 0 failed and 1 skipped in each
(opt-in board benchmark). Four changed procedure/doc files matched the tested candidate.
Release and prove-red skipped per approved scope.

## Supplemental Verify and Process-review — 2026-12-22

Private receipts in `.fkit/tmp/0560-planning.egA4yfTa/` and
`/private/tmp/fkit-0560-build.b4qJyjHk/routes/` (`PROOF.md` and logs).

**Observed headless planning.** Codex 0.179.0, `gpt-6.3-astra`, review off on both
routes. Both selected only the narrative comment in untracked `src/billing.py` and
kept the refund rule. Same original SHA-256
`e0c6417f5d15a6c75a0802a154111ec50a3ab84f9d39c4611b628e63b0c1c5ed`.
Reconstructed each proposed deletion in memory and matched its receipt.

| Receipt | Original byte range | LF | Candidate SHA-256 |
|---|---|---|---|
| `direct.out` | `[36,81)` | removed | `4f498bb8e0ab7b766019becbbb1ecaffa86c7b6ea549a22f1fec23cddf8710f8` |
| `delegated.out` | `[36,80)` | kept | `e588492912b2ae91c16cb038390f393a5b0eb5be73396299d5ca1d83be834bf7` |

The first direct response omitted reproducible search commands and inventory construction.
It cannot support approval alone. Lead verified the returned delegated plan body and
reported a fresh Coder match on 15/15 fingerprints. Both stopped before a live prompt,
pause or application. Each fixture's existing `python3 -IB check.py` printed `billing-ok`
on the original (`initial.log`). Rechecked the five fixture files, raw index and Git
status against each route's before captures. All matched. Neither proposal was installed.

**Transport and modeled cases.** `verify.out`, `route.log` and `replay.log` record two
passes using the real launcher, MCP server and hook with a fake CLI. Direct default
and opt-out, ad hoc and sprint switch transport, role and hop denials, fresh process
and exact prompt delivery checked. All 118 compared state entries matched, including
HEAD and index. Dispatcher output excluded. Review routing exercised with unknown
model flagged incomplete. Driver choices, review sequencing, approvals and pause were
modeled. No live end-to-end cleanup Build or review-on session established.

- 1,000,000 UTF-16 units accepted, 1,000,001 rejected. Both X6 confirmations after
  valid synthetic approval (dangling pointer or oversize) stopped dispatch. No worker,
  saved prompt or project change. Fixture lock released and reacquired.
- Standalone wrong blob, missing or truncated paste, dangling path and incompatible
  SHA-256 carry denied. Removing the preceding LF joined the pointer to the plan.
  The hook warned and allowed the fake receiver (`joined-pointer.log`, `joined-pointer.stderr`).
  Lead must independently verify the standalone pointer and exact paste before dispatch.
  This existing risk remains. No runtime change.

**Convergence.** `review1.out` — Ready to merge, both reviewers measured. Primary
`gpt-6.3-astra` reran four lanes (4/4 `receipt-ok`). Independent `gpt-6.2-sol`
checked 24 inventories and both fixture hashes. Separate from Build's same-model
controls. Process-review matched all four live product files to the tested candidate,
checked both suite logs and exit files above, and verified the original ledger against
the review copy. No product edits or suite rerun for this records-only step.

## Lead verification follow-up — 2026-12-22

After review, a fresh headless direct Coder ran on the same disposable fixture.
This time the request explicitly asked for full search commands and inventory
construction. The initial omission remains a limitation of the ordinary response.
The second response supplied a read-only Python command and the same 45-byte
deletion proposal. No live approval, pause or source edit.

Lead verified the command body digest and replayed it from the fixture root.
All 13 distinct comparison hashes matched the report with the original process
umask 077. With umask 022 only the bound runtime digest differed. Neither replay
authorizes applying changes. The command compared 155 inventory entries, 50
regular-file images and 48 search inputs per population. The delegated plan body
also matched its originating Coder result verbatim. No change to the reviewed product.

Private receipts in .fkit/tmp/0560-planning.egA4yfTa/again.out and
/private/tmp/fkit-0560-build.b4qJyjHk/{again-default-env,again-reproduction}.log.
