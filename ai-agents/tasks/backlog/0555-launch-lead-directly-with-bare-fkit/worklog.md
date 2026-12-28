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
