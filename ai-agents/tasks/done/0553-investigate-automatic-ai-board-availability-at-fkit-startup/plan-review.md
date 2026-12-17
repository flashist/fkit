## Attempt 1 — 2026-12-17

===PLAN-REVIEW RECORD BEGIN===
Switch line: Plan review: on — the default for fkit-sprint-ship-loop runs (owner ruling 2026-10-24, ADR-059), run ai-agents/sprints/sprint-15.md started 2026-12-17 08:27:10 UTC

Times (UTC): 2026-12-17.
Round 1: drafted 08:33:36. Architect asked 08:33:36, returned 08:35:07. Producer asked 08:33:36, returned 08:35:17. Codex 08:35:21–08:37:22.
Round 2: drafted 08:37:54. Architect asked 08:37:55, returned 08:39:25. Producer asked 08:37:55, returned 08:39:35. Codex 08:39:40–08:41:22.
Round 3: drafted 08:41:48. Architect asked 08:41:48, returned 08:43:05. Producer asked 08:41:48, returned 08:43:05. Codex 08:43:15–08:44:42.
Round 4: drafted 08:45:16. Architect asked 08:45:16, returned 08:46:46. Producer asked 08:45:16, returned 08:46:46. Codex 08:46:51–08:48:52.
Record returned: 08:49:05 UTC.

Classification: product change — the decision concerns user-visible startup and automatic exposure of project data. This task delivers only an evaluation.

Model evidence: active coder turn_context reported gpt-6.3-astra. Architect and producer each reported gpt-6.3-astra in all four rounds. All four adversarial calls reported Codex 0.177.4, gpt-6.2-sol, exit 0, uncancelled, untruncated. Every adversarial dispatcher response stated:
Primary model selected: gpt-6.3-astra; second pass reported: gpt-6.2-sol. Evaluate its evidence before a complete verdict.
Distinct concrete model identities observed. Round 1 reviewer’s partial flag retained verbatim below.

Round 1: architect — APPROVE — internal evaluation of a prospective product change warrants both approvers. Installed evidence is essential. Confirm priorities and candidates through Lead. Sprint gates preserved.
Round 1: producer — APPROVE — investigation scope, lifecycle, installed verification, isolation, recovery and owner decision gate match the brief.
Changes, round 1: Incorporated X1–X5 into draft 2. Added linked data, manual ownership, failed launches, differentiated link checks and clean environment. Made missing installed evidence explicitly incomplete.

Round 2: architect — APPROVE — X1–X5 addressed, isolation and incomplete-evidence safeguards adequate, no new blockers.
Round 2: producer — APPROVE — all five findings addressed within scope. Priorities and candidate confirmation remain with Lead.
Changes, round 2: Incorporated X1–X3 into draft 3. Added lost registration replies, fresh explicit-role launches and incompatible existing readers. Clarified fixture manifest checks.

Round 3: architect — APPROVE — revisions match source and preserve investigation boundaries, owner decision and 0554 gate.
Round 3: producer — APPROVE — bounded evaluation covers required scenarios and separates observations from projections.
Changes, round 3: Incorporated X1–X2 into draft 4. Added retained capacity and repeated validation to source-based lifecycle and startup analysis.

Round 4: architect — APPROVE — all previous findings addressed, including retained capacity and repeated validation. No open owner questions.
Round 4: producer — APPROVE — all previous findings addressed. Installed evidence and projections remain distinct. Owner and delivery gates preserved.
Changes, round 4: None. Both additional observations are valid source-level examples within the approved compatibility, recovery and duplicate-prevention analysis. No additional installed configurations or test matrix warranted for the bounded investigation.

Disagreement: No unresolved owner decision. The current fkit-plan-task procedure requires continued evidence-based revision while the draft improves and fresh approval after changes. Followed that procedure over the older two-round wording in the sprint driver.

Codex: round 1

[codex]

**[NOT model-diverse — INCOMPLETE]** Model diversity unverified. Use the partial verdict and withhold agent closure.

- **X1** · Steps 1, 3–4 · `bin/fkit-board.mjs:241–255, 516–518, 640–642` · **medium** · **security** · The isolation cases omit linked data inside a valid root. A task directory linked from A into B can expose B’s content while the response identifies A as the root. The comparison needs to establish whether consent for A covers linked data.
- **X2** · Steps 3–4 · `bin/fkit-board.mjs:809–810, 865–868, 1287–1303` · **medium** · **correctness** · The lifecycle matrix omits a compatible, manually owned server already running. If manual A owns the listener and automatic B joins, B’s session exit leaves B registered. Stopping the listener would also take A offline.
- **X3** · Steps 1, 4 · `codex/fkit.mjs:302–307, 414–435` · **medium** · **security** · The participation analysis omits cancelled and failed interactive launches. Setup can create the board tree before the role menu, and runtime preflight can fail after selection. Registering at either point can expose a project when no session opens.
- **X4** · Steps 3–4 · `bin/fkit-board.mjs:1148–1175` · **medium** · **correctness** · The link checks need distinct outcomes for an unknown ID, a valid link to the wrong project, and a page whose board data is unavailable. A valid B link can return 200 when A was intended, and a project page can return 200 while its data request returns 503.
- **X5** · Steps 2–3 · `bin/fkit-board.mjs:116–120, 1276–1297` · **low** · **edge** · The stated environment cleanup omits `FKIT_AIBOARD`. An inherited override can read a file outside the fixture and switch off shared registration, invalidating the installed baseline.

**Coverage [codex]** · Direct read-only review of the plan, brief, Sprint 15 notes, worklog and source. Findings are based on reading and reasoning. No probes, tests or second CLI ran.

Coder check: X1 — confirmed — `optionalStat` follows links at `bin/fkit-board.mjs:226–227,249–253`. Added synthetic linked-data coverage and consent analysis.
Coder check: X2 — confirmed — registration persists in the reader’s map at `bin/fkit-board.mjs:809–810,867` and `docs/board.md:16–25` describes server lifetime. Added manual ownership.
Coder check: X3 — confirmed — setup precedes menu selection and runtime preflight. Added cancellation and failed-start analysis.
Coder check: X4 — confirmed — page and data responses follow separate paths at `bin/fkit-board.mjs:1153–1175`. Added distinct identity and availability outcomes.
Coder check: X5 — confirmed — the environment override precedes the bundled page and disables shared mode. Explicitly excluded it from the baseline.

Codex: round 2

[codex]

- **X1 · Steps 3–4 · `bin/fkit-board.mjs:864–868,939–940` · medium · concurrency.** Cover cancellation or timeout between registration and receipt of the link. The reader publishes B before replying, so a failed startup can leave B discoverable on A’s manually owned server.
- **X2 · Steps 1 and 4 · `codex/fkit.mjs:414–423,438–440`, `claude/fkit-claude-init.sh:206–208`, `bin/fkit-board.mjs:146–149` · medium · correctness.** Trace an explicit role launch into a fresh root. Setup creates the directories the reader accepts before onboarding completes, and an explicit role bypasses the bare-launch onboarding branch. A root check after setup can therefore expose a project that has yet to complete onboarding or grant board consent.
- **X3 · Steps 2–4 · `bin/fkit-board.mjs:903–920,1276–1303`, `docs/board.md:99–104` · medium · regression.** The matching bundled-reader and unrelated-listener cases leave out an existing board that refuses joins. A custom-page reader or a reader from another install can serve A successfully on the default port while refusing B. Trace each option’s recovery and effect on A, using source evidence where the clean baseline excludes these cases.

**Coverage [codex]** · Read and reasoned over the revised plan, brief, Sprint 15 notes, 0549 worklog, and source. No installer, board, agent session, or tests executed.

Coder check: X1 — confirmed — publication at line 867 precedes the reply at line 940. Added lost-reply analysis.
Coder check: X2 — confirmed — scaffold creation and reader directory validation are independent of onboarding completion. Added fresh bare and explicit roles.
Coder check: X3 — confirmed — matching fingerprints govern joins and custom pages run alone. Added incompatible readers to source analysis.

Codex: round 3

[codex]

- **X1 · Plan §4 · `bin/fkit-board.mjs:834–868` · medium · edge** — The two-project traces miss capacity exhaustion from valid registrations whose sessions have exited. A reader that stays up can retain 32 such registrations and refuse the 33rd project while existing boards remain reachable. Trace this from source for each long-lived option.
- **X2 · Plan §§3–4 · `bin/fkit-board.mjs:677–680`, `:839–865`, `:1257–1259`, `:1289–1296` · medium · error-path** — The plan covers a timeout after registration, but misses slow validation before registration. An installed join runs the dashboard probe locally before attempting to bind, then the live reader validates again. A healthy listener and ordinary fixture timings can therefore hide a startup-blocking delay. Trace that delay and its effect on the session for each option.

Coverage self-assessment · [codex] · Read and reasoned from the revised plan, brief, Sprint 15 notes, 0549 worklog, and source. No investigation probes or tests executed.

Coder check: X1 — confirmed — `MAX_WORKERS` is 32 at line 630 and publication checks occupied and reserved slots at line 857. Added retained slots and full readers.
Coder check: X2 — confirmed — local validation precedes binding at line 1259, with reader-side validation at lines 839 and 865. Added both stages to source analysis.

Codex: round 4

[codex]

- **X1 · §§2–4 · `bin/fkit-board.mjs:116`, `:1276` · medium · regression.** The clean baseline clears `FKIT_AIBOARD`, and the incompatible-reader case covers a custom page already running. With a valid inherited override and a free port, the prospective starter itself serves a single-project page and disables joins. The plan leaves that startup and reuse case unevaluated.
- **X2 · §§3–4 · `bin/fkit-board.mjs:1245`, `:1287` · medium · concurrency.** The plan checks manual `--port` recovery but leaves the next default launch unspecified. Once the default port clears, that launch can start a second reader for the same project while the recovered reader remains live, splitting registrations and links across ports.

Coverage [codex] · Read and reasoned across the Round 4 plan, task brief, Sprint 15 notes, 0549 worklog, and current source. No investigation commands or tests run.

Coder check: X1 — confirmed — lines 1276–1280 select shared mode only for the bundled page. Retain as a source-based compatibility example under §4. Declined expanding §2’s clean installed baseline to inherited configuration.
Coder check: X2 — confirmed — lines 1244–1245 choose the default independently of a previous explicit port and line 1287 starts on the chosen port. Retain as a source-based example in §§3–4’s manual recovery and duplicate-prevention analysis. No separate live multi-port scenario required by the brief.

Problems: Materialized `.agents/skills/` absent. Both `fkit_skill` reads returned ENOENT. Used canonical `claude/skills/fkit-query/SKILL.md` and `claude/skills/fkit-plan-task/SKILL.md` without materializing files. No failed approver or adversarial calls. Round 1 reviewer self-reported unverified diversity despite dispatcher evidence of distinct models. No owner approval received in this worker.
===PLAN-REVIEW RECORD END===
Presented: 2026-12-17 08:51:08 UTC
Owner decision: approved via Lead interactive owner form response, 2026-12-17 08:54:01 UTC (recorded), “Одобрить план №4 и провести только исследование (рекомендую)”
