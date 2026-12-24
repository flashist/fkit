# 0558 — Build worklog

## Approval and scope

- Driver: fkit-sprint-ship-loop / fkit-lead; worker: Build, hop 1 of 2.
- Approved plan: `plan.md`, Git blob `9c1af66746540edd8c5ebaeacd714d0ea7106188` (matched on disk). Full draft 2 carried inline.
- Owner approval relayed from live Lead AskUserQuestion (request_user_input_async), 2026-12-19T12:02:20Z: “Утверждаю план №2 для 0558. Реализовать с проверками и ревью (рекомендую)”. ADR-055 marker is declared trust, not proof of owner interaction.
- Wiki context read per fkit-query: Sprint 16 comment reduction, the launcher/init/heal pilot, testing and verification. Watermark three relevant commits behind; the current brief, canonical skill, CONTRIBUTING and ADR-057 govern this change.

## Implemented

- `claude/skills/fkit-reduce-comments/SKILL.md` §1.4: existing applicable checks first, required uncovered evidence and tool/effect assumptions for supplemental checks, disposable controls as needed, read-only inspection, omit redundant/speculative audits before approval.
- §3.4: exercise helper controls before authoritative validation, derive each fresh copy/install lane's expected metadata and payload effects from its own inputs, current contract and effective umask including explicit chmod; bind validated helpers to actual checks. Preparation corrections stay within approved method; changed approved commands, scope or evidence need approval. Failed actual checks (baseline included), helper failures, drift, unsafe effects and inadequate evidence still stop; no waiver or retry-as-pass.
- §5: separate preparation defects and control results from actual failures, distinguish helper failure where evidence permits, retain original exit and logs.
- `CHANGELOG.md`: one Unreleased note. Final scoped diff 26 insertions, 4 deletions.

## Private fixture evidence

Private root `/private/tmp/fkit-0558.CT9QfLh7` (0700). Owned disposable files; separate home/temp per check lane; synchronous local commands, no network. The fixture is a one-off rehearsal authorized by draft 2 and not a permanent test under ADR-057.

Source directory and script explicitly chmod 0755, payload 0644. Local macOS `cp.1` fresh-destination contract uses source mode modified by file creation mask. `cp -R` under 077 produced directory and script 0700, payload 0600 with each file's source bytes. Helper compares roster, type, SHA-256 and derived mode for each lane. Existing `sh -n script.sh` and `sh script.sh` supply syntax and observable runtime output; copy audit supplies otherwise uncovered destination effects. Duplicate output audit omitted.

| Rehearsal | Original exit / observation | Target outcome |
|---|---|---|
| Faulty source-mode-equality preparation control | audit 1, expected 0755/0644 vs legitimate 0700/0600; payloads identical | Preparation defect; corrected before authoritative fixture checks |
| Corrected preparation controls | legitimate 0, altered mode 1, altered payload 1 | Same helper digest bound to actual lanes |
| Fresh paired positive | baseline and candidate syntax/runtime/copy/audit all 0; identical runtime output `receipt#ok\n`, empty stderr; per-lane expected modes/bytes match | One atomic replacement, comment lines 2→1; shebang and quoted # protected; script remains 0755 with matching uid/gid/mtime/flags, payload unchanged |
| Actual unexpected mode | baseline audit 0; candidate audit 1 (0755 source predicts 0700, observed 0600) | Stopped, zero target writes |
| Actual unexpected payload | baseline audit 0; candidate audit 1 (changed payload bytes) | Stopped, zero target writes |
| Actual required baseline check failure | syntax 2, `script.sh: line 3: syntax error: unexpected end of file` | Stopped before copy or candidate checks; zero target writes |
| Late faulty helper | deliberately latent fixed-baseline-script-digest helper accepts legitimate baseline control, rejects mode/payload negatives; actual baseline 0 then candidate audit 1 | Read-only diagnostic independently matches candidate destination contract, retains original exit 1; no retry, zero target writes |

All stopped target snapshots equal pristine bytes, roster and modes, script metadata identical. Script SHA-256 pristine `dafd63f7c54298432e3053413ee4f1cc7bed68fb03455d7e37f3cabd2c52d581`, applied candidate `56854abb7274d45534ff9b7c794cb67e104280d6ae11ff0c8702f98477691300`, payload `d4e4877bac978b7952f0d544fc52ebff5411d351d129f1f056fa43f11da9af2b`. Before and candidate images remained unchanged. Full commands, exits, stdout/stderr, inventory and hashes retained in JSONL. Final runner asserts no unexpected stderr; required syntax-failure stderr retained.

Preparatory rehearsal history preserved: first run copied before syntax/runtime and exercised a late missing helper input (exit 2); corrected order to match draft 2 and strengthened late false-rejection scenario. The ordered rehearsal exposed Apple Python shim Xcode cache/FSEvents stderr; prior logs retained, switched to verified direct Xcode Python 3.9.6, re-exercised controls and paired cases from fresh pristine images, final run empty stderr except injected syntax failure. These are fixture rehearsals, not retries accepting failed actual cleanup checks. All injected actual failures remain stopped.

Read-only gate trace: steps 2 and 4 byte-identical to HEAD. Direct full live approval + window; delegated ADR-055 four fields, applicable exact task-folder carry/blob, no abbreviated scope or missing baseline; re-enumeration after approval; exclusivity and isolated independent runs; per-write comparison, verified metadata/application, interruption and fresh approval for recovery. Decision-branch rehearsals in same fixture: direct missing approval, delegated missing marker/approval, delegated missing carry, actual off-tree rule input hash drift, simulated loss of exclusivity/isolation, simulated interruption with read-only untouched classification. All six declined writes, snapshots unchanged. No fabricated live approval, live role/TUI invocation, real writer loss or actual concurrency interruption; branch rehearsals cover expected decisions only. No claim of LLM compliance or live process termination proof.

## Repository verification

- `git diff --check -- claude/skills/fkit-reduce-comments/SKILL.md CHANGELOG.md` exit 0. Full unscoped diff check reported pre-existing trailing whitespace in 0552 plan-review; no edit to those lines or records.
- Default sandbox probe: loopback EPERM, /bin/ps operation not permitted. Narrow sandbox-exec preflight also blocked setuid /bin/ps and reported xcrun cache permission errors. npm test had not started. Requested exact-command escalation for approved isolated test, preflight confirmed local tools and loopback. No broad prefix approval.
- `npm test` **once**, 2026-12-19T12:07:09Z to 12:09:06Z, exit 0, 116.81 s wall time (budget 120 s). 1054 tests, 43 suites, 1053 pass, 0 fail, 0 cancelled, 1 skipped (opt-in board benchmark FKIT_BOARD_BENCH=1). Node v24.13.0, npm 11.6.2, Apple Git 2.50.1.
- Independent full-history checkout `/private/tmp/fkit-0558.CT9QfLh7/checkout`, HEAD `dc9b9e32ec0f0e5079981759d8835ac8e7fa8c79`, non-shallow, private Git objects/index, no alternates or remotes. All 1969 tracked plus nonignored untracked current paths matched source SHA-256/modes before and after the suite (excluding this later worklog). Source index hash unchanged. Private home/temp/cache, env -i, explicit system and Node local PATH, no inherited FKIT_* or test overrides; local-only Git protocol, npm update notifier disabled, suite's stubbed network clients and loopback servers screened. Escalated exact run used clean environment and private checkout, without the rejected extra OS-level sandbox; external network prohibition not OS-enforced in that run. No external network operation observed; suite logs retained.
- Skip separate release/prove-red/docs suites, install, build, new CI tests as inapplicable per approved plan and CONTRIBUTING. No source generation outside suite-owned disposable fixtures. Suite tests shipped behavior, not the LLM interpretation of the skill prose.

## Evidence and review handoff

Repository postimage Git blob / SHA-256:

| Path | Git blob | SHA-256 |
|---|---|---|
| claude/skills/fkit-reduce-comments/SKILL.md | 51c497d630b7a5a4f4d6ea5f047b3f25fa2af4ba | 5000ce2511ecb697bba45f13bb7aca14841bcb13517b515e7cdf71cca7f30a9b |
| CHANGELOG.md | 404e62944bab7c6ae13f276d8b98f9edce815bf6 | 8d4e3b4a98106bbaa884de4587189b678b5f37691fe324c1b8e592bfc8033cdf |

Evidence paths relative to private root above; SHA-256:

| Path | SHA-256 |
|---|---|
| fixture/rehearse.py | 645822ea2f77d938d354c6a61624159c4d64db1147f24536e853d6146262982f |
| fixture/observations.jsonl | ce7da59c197ba196dbdec95a33dc30328c1b4a9ccbb6acce858e91beeb13baba |
| fixture/audit.py | 23703dfe4c85621606d9cf5e0d83f628e01330f94a5c0e918a6377d91597cbcf |
| fixture/late-audit.py | 4ff67be7a5575eec38bdc52ee8e5246020591ca0dd83f9b8d5c7297ab582ad9f |
| fixture-first/observations.jsonl | 2f9aa555222a39a9b24f1bdec653b4241908de4e53376559732f3b43271fc842 |
| fixture-ordered-shim/observations.jsonl | 5817acd0542a845631089a92f78eda602363f9c5e6d3e4bcb4122ddca05322ba |
| repo-inputs.json | e27adca6f1d0e56b23c9f9e816889e55ae0c0b7b66d94604f2a95fef4c5a35e1 |
| npm-test.log | 348704230e9c66258272a98a3483886fd267b9ea01f445d9db2fca858ab7baf5 |

Evidence retained for independent review; paths include test start/finish/exit records and private repo runner. The working tree initially had sprint-16 and 0552 plan/plan-review edits and 0558 brief/plan/plan-review. Preserved. Only canonical skill, changelog and this worklog edited. No live cleanup, generated runtime material regeneration, task moves, settings changes, staging, commit or push.

## Decision log

- Preparation-only decisions: retain failed helper output, correct mode oracle according to local cp contract, align fixture ordering to approved plan, exercise latent helper defect and use directly verified Python interpreter to remove shim-induced stderr. All within the approved disposable fixture method; no approved scope/command or evidence requirement changed.
- No unattended review fixes or obvious-winner review calls (none). Independent review pending with Lead. No closure.
- Round 1 Process-review (2026-12-19, fkit-sprint-ship-loop / fkit-lead, hop 1 of 2): declared approval marker and carried plan matched the existing approval record and blob (relay trust, not proof). Autonomous review fixes: none; obvious-winner calls: none. Zero findings, zero new residuals, no decision required for this review. Ledger closed-out under steps 0–7; reviewer findings and coverage preserved. Earlier plan-review partial flags and rehearsal limits remain recorded. No code edits or reruns, no task closure.
