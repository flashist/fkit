# 0555 worklog

## Attempt 1 — 2026-12-25

Authority: {"policy":"ADR-064/v1","root":"d191ca04-ebc4-4472-a6e0-ed6ec6bc55d7","task":"0555","attempt":1,"folder":"ai-agents/tasks/backlog/0555-launch-lead-directly-with-bare-fkit","brief":"2828b60ee470a5b5a36649695d9817415e44af5d","plan":"0b539cb45833aafa3629341ff017417ae872a3b3","review":"plan-review.md#Attempt 1","reviewBlob":"27eb10f3b6fa83a535caeb1c84985475e016c583","outcome":"Reviewed (partial)","presented":"2026-12-25T19:13:58Z","execution":"$fkit-sprint-ship-loop","channel":"Codex chat","utc":"2026-12-25T18:51:07Z","answers":[{"question":"Run the ship loop on ai-agents/sprints/sprint-18.md for 0555, 0382 and 0144 in that order?","answer":"Start and ship Sprint 18 in that order (recommended)","channel":"fkit_ask_owner","utc":"2026-12-25T18:52:05Z"}],"basis":"ADR-064"}
In progress brief: eb86944971c276a4d48eda18d0e0f8846084db71

### Build · 0555 · attempt 1 · 2026-12-25

- Verified the bound Build worker, live task and sprint, review, authority and 4113-byte plan against ADR-064/v1. Plan coverage remains **Reviewed (partial)**, shared gpt-6.3-astra.
- Removed the initialized-project picker from the public launcher. Implicit interactive launches reject empty root and prompt-file values and unknown runtimes before setup, including masked values. Kept fresh intake, explicit roles, board controls and the separate Claude launcher.
- Updated help, launch guidance, installer comments, shared instructions and Unreleased. Regenerated the manifest. Only the new scaffold CLAUDE.md hash was added. Extended the existing Codex runtime tests.
- Offline baseline and candidate each passed 63 routing and launch cases plus six intake cases. Real PTYs with stdin held open reached exactly one Lead without input on bin/fkit, temporary local install, fkit-codex and installed fkit self-hosting in a disposable checkout. Compared dispatch paths and source bytes. Within each path, bare and explicit Lead arguments matched after run ID normalization, including model, language, permissions, skills and board controls.
- Verified all seven roles and both aliases, rejected a foreign skill through MCP, and checked generated Lead instructions, team skill and fresh scaffold. Fresh and saved intake reached Producer then Lead. Interrupt opened no session. Producer failure and incomplete initiation stopped before Lead. Fresh explicit Coder opened alone.
- Offline CLI doubles recorded dispatch and simulated Producer outcomes. No live model, account, real update, browser or user installation changes. Board and update command routing used stubs. The real intake script needed terminal access outside the sandbox. The test suite needed local listeners.
- **Timing target missed twice.** Timed `npm test` exited 0 twice with 1055 passed, 0 failed and 1 optional board benchmark skipped per run. Wall times 128.66 s and 125.72 s against 120 s. Before retry, CPU idle sampled at 82.90% and 81.17%. Sustained idle and CI timing unverified. No attribution to this change established.
- `git diff --check` passed. Release and prove-red lanes do not apply under CONTRIBUTING.md. No CI run.
- Separate review remains warranted for `--root --preview --root .`. The parser consumes the apparent flag as a path and the repeat replaces it. Verified it now opens Lead. Dash-prefixed paths can be valid. No option grammar change in this plan.
- 0145 menu picks and Enter apply to the separate Claude picker. 0382 covers fresh explicit Coder and 0144 covers invalid commands separately. No changes to those tasks, historical decisions or the Claude launcher-contract suite.

## Decision log · Build · attempt 1

- Autonomous fixes or obvious-winner decisions beyond the released steps — none.

## Decision log · Process-review · attempt 1 · round 1 · 2026-12-25

- R1 — CORRECT, low-severity test defect. No prior response, accepted residual, ADR suppression or oscillation. The public Claude preview returns before dispatch (`codex/fkit.mjs:567`, “if (options.preview)”). The bare Codex case only inspected Codex server arguments. The separate launcher-contract suite exercises the legacy launcher. The actual public path selects Lead, skips fresh intake on initialized projects and dispatches via `codex/claude.mjs:4` “native-owner”. No functional dispatch defect observed.
- Under Mark's 2026-12-25 ruling, ADR-064 D5 and ADR-037, added a localized regression case in `test/codex-runtime.test.js` for plan steps 4 and 6. CONTRIBUTING.md “key list” and ADR-057 D2.3 require coverage of launch arguments to Claude. The test saves Claude as the runtime, uses an offline double and simulated terminal with no input, and checks no picker, one interactive Lead invocation, agent arguments and MCP mode. No production or legacy launcher changes. No other autonomous decisions.
- **🟡 Partial review — Codex unavailable. [NOT model-diverse — INCOMPLETE]** Plan remains Reviewed (partial). Driver reports shared gpt-6.3-astra for author, primary reviewer and adversarial pass. Withhold agent closure. R1 recorded as ✅ done. Ledger remains in-review pending re-verification and independent review. No new accepted residuals.

### Verification · Process-review · round 1

- Focused Claude test passed. **Both timed `npm test` runs failed** (126.73 s and 126.07 s, each 1055 passed, 1 failed, 1 optional benchmark skipped). R1 passed both times. “Lead board lookup is scoped, disposable and single-use across MCP calls” twice returned the empty lookup reply before the expected ping reply, `AssertionError [ERR_ASSERTION]: 3 !== 4` at `test/codex-runtime.test.js:2302` “server.request('ping')”.
- The board test passed alone. The same default Node test globs with only R1 excluded via `--test-skip-pattern` passed (123.18 s, 1055 passed, 0 failed, 1 optional benchmark skipped). A scheduling interaction is possible. Cause unproven. Stopped for regression judgment without changing board behavior, timing or assertions.
- All runs of the suite exceeded 120 s. Earlier Verify reported 128.18 s candidate and 126.72 s baseline. Sustained idle Mac and CI unverified. `git diff --check` passed. No release or prove-red lane applies. No live Claude session or repeat of Build PTYs. The dash-prefixed path ambiguity remains for separate review.

## Attempt 2 — 2026-12-28

### Prior plan history — attempt 1

Attempt 1 · 4113 UTF-8 bytes · blob 0b539cb45833aafa3629341ff017417ae872a3b3 · delimiter newlines excluded

```text
# 0555 — Open Lead directly
1. Capture pre-change behavior in temporary projects with isolated settings, offline CLI doubles and session logs. Compare the same cases after editing. Keep update and board checks local with stubbed dispatch, no real update or user install changes.
2. In codex/fkit.mjs remove only the initialized interactive role picker in launch(). Make the existing options.role ?? 'lead' binding const. Keep options.role unset for implicit launches so fresh intake still runs. Preserve valid routing, explicit roles, configure readline, setup, interview and Producer success plus initialized-project checks, board eligibility, runtime selection and the shared run path. Track invalid values as parse consumes each option, including repeats. Before root resolution on implicit interactive launches reject any empty --root or --prompt-file and any --runtime outside RUNTIMES, even if overwritten. Empty paths can select cwd or bypass headless mode and leading runtime rotation can mask a bad value. Keep valid option precedence. Preserve explicit-role, preview, help and headless behavior. Flag any further routing conflicts for separate review.
3. Update HELP, README.md, codex/README.md and docs/board.md for direct Lead, explicit roles and fresh bare onboarding. Remove stale menu claims from install.sh comments including the generated launcher comment. Add the change under Unreleased in CHANGELOG.md. Correct only launch guidance in claude/README.md, claude/agents/fkit-lead.md (description and body), claude/skills/fkit-team/SKILL.md and claude/scaffold/CLAUDE.md. Distinguish public usage from the separate Claude picker. Leave wrapper logic, permissions and that picker intact. Run npm run generate:manifest, check claude/structure-manifest.tsv for only the expected scaffold change and verify generated instructions, skill and fresh scaffold in fixtures. Leave existing project copies alone.
4. In test/codex-runtime.test.js remove simulated menu answers from interactiveFixture and boardLaunch. Replace the menu case with initialized bare success, no role list or prompt, exactly one new interactive Lead call and saved language/skill checks. Verify fresh Producer then Lead exactly. Replace stalled-stat quit input with no input, retaining the stat-only trace and checking one Lead via calls.jsonl since unsupervised spawnSync bypasses the trace. Keep supervised and explicit board checks. Check empty paths and --runtime codex --runtime invalid for nonzero exit and zero sessions before setup or intake, including masked invalid values and a valid runtime control.
5. In bounded real PTYs hold stdin open without input on initialized bin/fkit, a temporary install.sh --local install outside self-hosting, and the owner's fkit-codex path. Also check installed fkit self-hosting in a disposable checkout. Verify the actual dispatch and matching source bytes. Compare each to explicit lead for one session, no picker, root, runtime/model, language, instructions, skills, permissions and board controls, allowing per-run metadata. Exercise fresh intake success, saved intake, interruption, Producer failure and incomplete initiation. Require no Lead on cancellation or failure and no intake for fresh explicit coder.
6. Compare all seven roles and adv/adversarial, role locks and allowed skills including a denied cross-role MCP request. Check help, board, update aliases, setup, settings, models/configure, --root, runtime overrides, consult, preview, headless text/stdin/file, coder review flags and conflicts. Require no session on unknown roles/options or noninteractive launch without a task. Run timed npm test (120 s budget), check diff and report failures, skips and limits of doubles. CONTRIBUTING.md requires no release or prove-red lane for these paths. No new test files or mutations.
7. Report 0145 picks and Enter as legacy Claude-only expectations, 0382 as separate fresh explicit Coder coverage and 0144 as separate invalid-command coverage. Leave those tasks, historical decisions and the Claude launcher-contract suite unchanged. No dependencies or open owner choices.
```

Authority: {"policy":"ADR-064/v2","root":"61532c69-0018-4e8f-ad87-1bd9f5958e53","task":"0555","attempt":2,"folder":"ai-agents/tasks/backlog/0555-launch-lead-directly-with-bare-fkit","brief":"c3417f8b0a5848926246af4823db20308c07fa1b","plan":"a5a210caca984b0f044f05d508c8a4b1b1727e56","review":"plan-review.md#Attempt 2","reviewBlob":"cdc245d15aebf2729d3c836f36b142ebd071b538","outcome":"Reviewed (partial)","presented":"2026-12-28T19:25:31Z","execution":"Recover 0565 and continue Sprint 18.","channel":"Codex chat","utc":"2026-12-28T12:56:23Z","answers":[{"question":"For 0555 attempt 2 only, allow Verify outside the sandbox once each for python3 \"$V/intake.py\" after (terminal access only) and npm test (local loopback listeners only)?","answer":"Allow both scoped checks once (Rec)","channel":"fkit_ask_owner","utc":"2026-12-28T19:23:25Z"}],"basis":"ADR-064"}
In progress brief: 6443878712dfbff4735fc6e15751bd7452684144

### Build · 0555 · attempt 2 · 2026-12-28

- **🟡 Partial review** ⚠️ [NOT model-diverse — INCOMPLETE] All nine static plan passes across three rounds used gpt-6.3-astra per enclosing headers. On the same-loop resumption at 18:46:06 UTC, Mark’s 2026-12-28 ruling (ADR-065 §6) supersedes only the diversity-based “Withhold agent closure” in `review.md:6` and the round 1 Process-review decision log. Prior failures stand. Fresh verification, independent two-pass code review, access limits and Producer-only closure still apply.
- Rechecked ADR-064/v2 parent, sole bound Build intent and worker, exact Authority and 4,516-byte plan, three review rounds, archived plan and status-only transition at entry and before append. Sprint 18 P1 and brief agree on In progress and Coder. The row names 0564 and the addendum adds 0565. Both are done (agent-closed — not owner-verified).
- Static comparison of `c393891..ac56f51` and working bytes passed, including scoped `git diff --check`. Pre-Verify blobs match — `codex/fkit.mjs` eb6f18d91c2d2718ed56f78d9efd6234b33b13d2 and `test/codex-runtime.test.js` 8a9753fb0ab92cc99221f35b890a95d1de492a59. Preserved R1 (saved Claude, one interactive Lead without picker), 0382, 0565 and later unrelated changes.
- `bin/fkit` retains self-host and management dispatch. The parser rejects empty paths and invalid runtimes, including overwritten values, before setup on implicit interactive launches. The local default is Lead while `options.role` stays unset for fresh intake. Interview interruption, Producer failure or incomplete initialization stops launch. Initialized bare and explicit Lead share the final run path. Board controls depend on eligibility and timely stat results. Fresh intake clears the board. The resolved root feeds setup, run and child cwd. Redirection remains behaviorally unproven.
- Known ambiguity retained — `--root --preview --root .` consumes `--preview` as a path and then replaces it with `.`. An interactive launch can reach Lead. Headless `--root '' --exec hello` still resolves to cwd.
- Checked HELP, root and Codex READMEs, board guide, changelog, installer comments, Claude README, Lead agent, team skill and scaffold guidance. Scaffold CLAUDE.md SHA-256 matches its manifest entry. Separate Claude launcher, contract suite and harness unchanged. 0145 menu picks and Enter apply only to Claude. Fresh explicit Coder (0382) and rejection of team arguments (0144) remain separate Codex tasks.
- Build covered steps 1–2 only. No behavioral runs or special access. Verify owns steps 3–6 and the post-run blob checks.

### Decision log · Build · attempt 2

- Autonomous fixes or discretionary decisions — none.

### Process-review · 0555 · attempt 2 · round 2 · 2026-12-28

🟡 Partial review ⚠️ [NOT model-diverse — INCOMPLETE] All nine 0555 static plan review passes used gpt-6.3-astra. All three rounds remain Reviewed (partial).

🟡 Partial review ⚠️ [NOT model-diverse — INCOMPLETE] Both usable code passes shared gpt-6.3-astra (runtime-default selectors), Codex 0.180.0, exit 0, not cancelled or truncated. Primary 0338bd87-485c-49bf-b961-4230b3a074e0 and read-only leaf d66ea18a-077d-481e-aa86-e24f9aded98f, reasoning-only second opinion, both static only. The same-round addendum confirms the enclosing primary Model matched the leaf. Each found no open defect in the retained changes including R1. No fallback. Verify alone supplied behavioral measurements.

- Lead relayed same-loop resumption “Recover 0565 and continue Sprint 18.” via Codex chat 2026-12-28T18:46:06Z. After rechecking both passes, Mark’s 2026-12-28 ruling (ADR-065 §6) supersedes only “Withhold agent closure” in `review.md` § Historical round 1 header (original line 6) and the round 1 Process-review decision log. Prior failures, live-use limits, verification and Producer-only closure rules stand.
- Rechecked ADR-064/v2 parent, sole bound Process-review intent and worker, completed Build, latest live authority, exact 4,516-byte plan, review record, prior plan history and status-only release. Sprint 18 P1 and brief remain In progress with Coder. The row and addendum require 0564 and 0565, both done (agent-closed — not owner-verified).

### Verification · attempt 2 · relayed by Lead

Darwin arm64, Node v24.13.0. Load averages at start, 1/5/15 minutes.

| Check | Exit | Pass/fail/skip | Wall time | Load |
|---|---:|---:|---:|---|
| Launcher fixture | 0 | 63/0/0 | 38.764 s | 8.88/9.07/12.57 |
| Intake fixture | 0 | 6/0/0 | 6.716 s | 9.83/9.15/12.41 |
| `npm test` | 0 | 1057/0/1 | 133.25 s | 8.97/9.00/12.28 |
| 0565 focused, reused | 0 | 1/0/0 | 5.83 s | 15.58/13.54/13.04 |
| 0565 runtime, reused | 0 | 45/0/0 | 120.62 s | 15.41/13.66/13.10 |

**Default suite exceeded 120 s by 13.25 s on a loaded Mac.** Node reported 133.096 s. The prior 0565 attempt 4 default run also exceeded budget at 128.57 s. Idle-Mac compliance and CI unverified (ADR-057 D10). One opt-in board benchmark skipped. `MODULE_TYPELESS_PACKAGE_JSON` warnings. No failures, cancellations or access errors in the reported checks.

- Four bounded no-input PTY paths passed — public launcher, isolated local installation, owner wrapper and installed self-hosting launcher. Matching dispatch and source bytes. Exactly one interactive Lead, no picker. Arguments matched explicit Lead except run ID, including project, runtime/model, language, instructions, skills, permissions and board controls.
- All 52 preserved baseline comparisons matched. Four bare and seven masked cases checked separately. Seven roles, both adversarial aliases, role locks, enabled skills and denied cross-role MCP passed.
- Help, stubbed board/update aliases, setup, settings, models/configure, runtime overrides, preview, consult, headless text/stdin/file and Coder review flags passed. Invalid arguments, conflicts, noninteractive refusal and masked invalid implicit interactive values opened no session.
- Fresh and saved intake opened Producer then Lead. Interrupt opened zero sessions. Failed and incomplete Producer stopped before Lead. Explicit Coder opened alone. Generated guidance passed.
- Default suite confirmed board lookup, R1 saved-Claude launch and 0382 fresh Coder exactly once each. Synchronized and stalled board cases passed.
- `implicitRoot.txt` confirmed Lead and the fixture project. Static routing reaches setup, run and child cwd. Distinct-root redirection remains behaviorally unproven because preview used cwd and existing logs can mask misrouting.
- Known ambiguity retained — `--root --preview --root .` opened Lead. Static inspection confirms headless `--root '' --exec hello` resolves to cwd.
- Offline doubles only. Live workflows, real updates, exact ping timing, release and prove-red lanes unverified or outside scope. 0145 remains Claude-only. 0382 and 0144 remain separate tasks.

Verify reported matching release evidence and unchanged before/after hashes. Process-review confirmed current blobs and the reused 0565 attempt 4 fixture and measurements.

| File | Git blob |
|---|---|
| `codex/fkit.mjs` | `eb6f18d91c2d2718ed56f78d9efd6234b33b13d2` |
| `test/codex-runtime.test.js` | `8a9753fb0ab92cc99221f35b890a95d1de492a59` |
| `check.py` | `bbd528380991b2e69402665ee3e93e647551609b` |
| `intake.py` | `f9c8dfe69dfedd46a19cdc3f223dd723ff1d9f00` |
| `before.json` | `c14b175e7439b756858b13e3022b3f33ff8771e8` |

Verify ran the sandbox launcher check once. Separate escalated intake terminal and npm loopback runs once each. Both permissions exhausted. No retries, inherited permissions, added tracing, installation changes, repository writes or task moves by Verify.

### Decision log · Process-review · attempt 2 · round 2

- Autonomous fixes and obvious-winner calls — none. Mark's 2026-12-25 ruling, ADR-064 D5 under ADR-037 covers verified localized in-plan fixes only. This release permits no source edits. Process-review ran no tests.
- R1 remains CORRECT, low, Defect, ✅ done. The original gap affected required Claude argument coverage (CONTRIBUTING.md § key list, ADR-057 D2.3). Preview returns before dispatch. Initialized bare launches default to Lead, skip fresh intake and use the configured runtime (`codex/fkit.mjs:589–596,637–653`, “return run”). Claude receives “native-owner” and the Lead agent without print mode (`codex/claude.mjs:4–13`). The existing public fixture sends empty input and checks no picker, one call, agent and mode (`test/codex-runtime.test.js:1194–1202,1351–1369`, “const bare = await open()”). No production failure evidenced.
- No novel IDs, settled suppressions, frontier moves, accepted residuals, regression or oscillation identified. The earlier board failures remain recorded. The current board and R1 checks passed together. Converged under ADR-034. Close out the review ledger only, preserving the existing R1 response and reviewer evidence.
