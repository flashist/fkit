## Attempt 1 — 2026-12-25

===PLAN-REVIEW RECORD BEGIN===
Switch line: Plan review: on — the default for fkit-sprint-ship-loop runs (owner ruling 2026-10-24, ADR-059), run ai-agents/sprints/sprint-18.md started 2026-12-25T18:51:07Z
Times (UTC): 2026-12-25. Draft 1 18:54:48Z · architect ask 18:55:13Z / return 18:56:51Z · producer ask 18:55:44Z / return 18:56:51Z · Draft 2 18:57:06Z · architect ask 18:57:11Z / return 18:58:45Z · producer ask 18:57:11Z / return 18:58:45Z · Codex start 18:58:48Z / end 19:00:28Z · Draft 3 19:00:58Z · architect ask 19:00:59Z / return 19:02:43Z · producer ask 19:00:59Z / return 19:02:43Z · Codex start 19:02:46Z / end 19:04:32Z · Draft 4 19:04:48Z · architect ask 19:04:49Z / return 19:06:38Z · producer ask 19:04:49Z / return 19:06:38Z · Codex start 19:06:42Z / end 19:08:29Z · record returned 19:08:41Z
Policy and handoff: ADR-064/v1. Root d191ca04-ebc4-4472-a6e0-ed6ec6bc55d7. Worker 870e3bea-906f-497b-8a4b-17cfaa450a80. Sprint Plan only. Instructional write restriction observed. No owner approval or implementation authority asserted by this worker.
Review evidence: All eleven complete pasted drafts extracted from saved consultation prompts and checked with git hash-object --stdin. Each matched its draft, byte count and reviewer-reported blob. All eleven consultations returned exit 0, cancelled false, truncated false. All reported codex 0.179.0, gpt-6.3-astra, requested runtime default.
Round 1 blob: dfa1546d8ebf6aa91534fbfa7457611dc32f1d72
Classification: product change — bare interactive launch changes user-visible behavior.
Round 1: architect — CHANGES REQUESTED — dfa1546d8ebf6aa91534fbfa7457611dc32f1d72 — add the required changelog entry and handle empty implicit root.
Round 1: producer — APPROVE — dfa1546d8ebf6aa91534fbfa7457611dc32f1d72 — scope, intake, role isolation and verification match the brief.
Architect original, 4325af78-56cb-4d57-8422-ad74191bcbb8

CHANGES REQUESTED

Blob `dfa1546d8ebf6aa91534fbfa7457611dc32f1d72` verified, 3302 UTF-8 bytes.

1. Add the user-visible default change under `CHANGELOG.md:12` as required by `CONTRIBUTING.md:131–133`.
2. Resolve implicit `--root ''` alongside empty `--prompt-file`. It resolves to the current directory and can open Lead after picker removal (`codex/fkit.mjs:81–88,558,617–632`). Require zero sessions for the invalid implicit invocation while preserving existing explicit-role coverage (`test/codex-runtime.test.js:2072`, brief lines 33–34).

Producer original, 132df47a-3969-4208-b4fc-121c51ad4269

APPROVE

Blob `dfa1546d8ebf6aa91534fbfa7457611dc32f1d72` — verified, 3302 UTF-8 bytes.

1. Product change classification correct. Direct Lead launch matches 0555.
2. Preserves fresh intake, explicit roles, isolation and command routing. Empty `--prompt-file` rejection satisfies the invalid-argument requirement.
3. Verification covers all required launch paths, documentation and regression checks within Sprint 18 limits.
4. Keeps 0145, 0382, 0144 and legacy Claude behavior separate.
5. Wiki is one commit behind `20e69c0d072687e45e78f29aee5b93454baba12b`. Checked the current brief, sprint board and launcher directly.

Coder check: architect 1 — confirmed — CONTRIBUTING.md requires an Unreleased line for visible changes. CHANGELOG.md has that section. Accepted.
Coder check: architect 2 — confirmed — parse resolves an empty root to cwd. Existing explicit-role tests cover the empty-root and empty-prompt-file cases. Accepted narrowly for implicit interactive launches.
Changes, round 1: added changelog and both empty-path rejection checks in draft 2. Both assigned reviewers repeated their review. Adversarial review was not due on the rejected draft.
Disagreement: none. The evidence resolves both architect requests without changing explicit-role behavior.
Round 2 blob: a24fd468bce6355682789ce66fe570146a66df8a
Classification: product change — bare interactive launch changes user-visible behavior.
Round 2: architect — APPROVE — a24fd468bce6355682789ce66fe570146a66df8a — both prior requests resolved and verification scope matches project rules.
Round 2: producer — APPROVE — a24fd468bce6355682789ce66fe570146a66df8a — scope and acceptance criteria covered.
Codex: [codex] a24fd468bce6355682789ce66fe570146a66df8a completed (partial) — [NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.
Architect original, 84acdbbb-c633-4928-8c64-f7fbdb25016c

APPROVE

Blob `a24fd468bce6355682789ce66fe570146a66df8a` verified, 3415 UTF-8 bytes.

1. Product-change classification correct. Removing the picker preserves fresh intake and shared dispatch (`codex/fkit.mjs:558,605–632`).
2. Both previous requests resolved. Empty-path guards precede root resolution while preserving explicit cases (`codex/fkit.mjs:79–88`, `test/codex-runtime.test.js:2072–2073`). Unreleased entry included (`CONTRIBUTING.md:131–133`).
3. Verification covers launcher parity, role isolation, onboarding failures and board behavior. Test lanes match `CONTRIBUTING.md:106–114`. No outstanding architectural decisions.

Producer original, 49742fc5-10c5-4e08-a4dd-6d83a2aed668

APPROVE

Blob `a24fd468bce6355682789ce66fe570146a66df8a` — verified, 3415 UTF-8 bytes.

1. Product-change classification correct. Direct Lead launch preserves fresh intake, explicit roles and role isolation.
2. Both architect requests addressed. Empty-path rejection stays scoped to implicit interactive launches. Unreleased entry satisfies `CONTRIBUTING.md`.
3. Verification covers 0555 acceptance criteria and Sprint 18 test constraints. Tasks 0145, 0382 and 0144 remain separate.
4. Wiki one commit behind. Verified scope against current brief, sprint board and launcher source. No outstanding scope decisions.

Adversarial original, 7e929e9a-026d-4c4a-91b5-067f66589143

**[codex]** · Draft 2 · `a24fd468bce6355682789ce66fe570146a66df8a` · 3415 bytes · verified

- **X1 · Step 3 · medium · regression** — `claude/skills/fkit-team/SKILL.md:31–32`, `claude/agents/fkit-lead.md:23`. Codex inherits both menu claims through `codex/materialize.mjs:140,279`. All seven roles retain instructions to tell users bare `fkit` shows a menu, and Lead assumes the owner selected it. Include these shared instructions in the documentation alignment.
- **X2 · Step 3 · low · correctness** — `claude/scaffold/CLAUDE.md:17`, `claude/README.md:152,164–165`. Fresh Codex setup installs the scaffold through `codex/materialize.mjs:169` and `claude/fkit-claude-init.sh:327,332`. New projects and the public installation example will still promise a picker. Distinguish the public launcher from the legacy Claude menu.

**Coverage [codex]** — `printf %s | git hash-object --stdin` matched the expected blob. `node --input-type=module` confirmed `leadMenu: true`, `teamMenu: true`, `roles: 7`. Traced routing, intake, board and test paths. No implementation or PTY suite executed.

Coder check: X1 — confirmed — claude/skills-for-role.sh assigns fkit-team to all seven roles. codex/materialize.mjs loads the shared skill and Lead prompt. Correct the team instructions and both Lead menu references.
Coder check: X2 — confirmed — setup calls the shared initializer, which copies the scaffold to new projects. claude/README.md also contains public picker examples. CONTRIBUTING.md requires manifest regeneration for scaffold changes. Include these corrections, verify the generated manifest and preserve existing project copies.
Changes, round 2: added shared launch guidance, fresh scaffold, Claude guide and manifest generation checks to draft 3. Preserved the separate Claude picker.
Disagreement: none. Both findings accepted.
Coverage note: adversarial role reported gpt-6.3-astra, shared with both approvers. Server diversity unverified. Partial retained.
Round 3 blob: 0ce11e1e397f0e6cbaf8020454f8a704e6e8604f
Classification: product change — bare interactive launch changes user-visible behavior.
Round 3: architect — APPROVE — 0ce11e1e397f0e6cbaf8020454f8a704e6e8604f — shared prompt and scaffold corrections resolve X1 and X2.
Round 3: producer — APPROVE — 0ce11e1e397f0e6cbaf8020454f8a704e6e8604f — revised scope preserves explicit roles and legacy behavior.
Codex: [codex] 0ce11e1e397f0e6cbaf8020454f8a704e6e8604f completed (partial) — [NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.
Architect original, 9388b788-978a-4284-b720-799782103646

APPROVE

Blob `0ce11e1e397f0e6cbaf8020454f8a704e6e8604f` — verified, 3853 UTF-8 bytes.

1. Product classification correct. Removing the picker preserves fresh intake, explicit roles and shared execution (`codex/fkit.mjs:558,605–632`).
2. Both empty-path guards address implicit-launch fallthrough before resolution (`codex/fkit.mjs:80–88,582–593`).
3. X1/X2 resolved. Canonical role, skill and scaffold corrections cover generated guidance. Manifest regeneration and existing-copy preservation are appropriate (`codex/materialize.mjs:161–174,278–279`, `CONTRIBUTING.md:55–56`).
4. PTY and fixture checks cover dispatch, session counts, isolation and board behavior. Test scope matches Sprint 18 and `CONTRIBUTING.md:107–111`. Prior partial coverage remains flagged. No new architecture decision.

Producer original, f6a4f2c2-fe18-418f-accc-7d49a5cc685c

APPROVE

Blob `0ce11e1e397f0e6cbaf8020454f8a704e6e8604f` — verified, 3853 UTF-8 bytes.

1. Product-change classification correct. Scope matches 0555 and Sprint 18.
2. X1/X2 addressed. Shared instructions, generated skills, fresh scaffold and manifest covered. Legacy Claude picker and existing project copies preserved.
3. Empty-path checks, intake safeguards, role isolation and launcher verification cover the acceptance criteria.
4. Test scope respects ADR-057. Tasks 0145, 0382 and 0144 remain separate.
5. Wiki one commit behind. Checked current brief, board and source directly. No new scope gaps found.

Adversarial original, 35e34606-8ad3-4ba4-a750-6d5e03826793

[NOT model-diverse — INCOMPLETE] Model diversity unverified.

Blob `0ce11e1e397f0e6cbaf8020454f8a704e6e8604f` verified, 3853 UTF-8 bytes.

- **X1 · Draft §2, §6 · `codex/fkit.mjs:48,80–91,558,617–632` · medium · correctness** — `fkit --runtime codex --runtime invalid` silently discards the invalid runtime. The existing parser moves the first pair last and validates only the surviving value. Removing the picker makes this malformed invocation open Lead immediately on initialized projects, contradicting the brief’s “An invalid argument must never default to Lead.” Include this conflict in the planned routing checks.

**Coverage [codex]** — `printf %s … | git hash-object --stdin` matched. `node codex/fkit.mjs --runtime codex --runtime invalid --preview` returned Lead/Codex, exit 0, versus exit 1 for the invalid runtime alone. Verified shared guidance, ownership, scaffold generation and test paths by inspection. No edits, PTYs or full suite.

Coder check: X1 — confirmed — independently reproduced the masked runtime with --preview returning Lead/Codex and the invalid runtime alone returning the runtime error. The parser rotates the leading pair and validates only the retained value. Require per-occurrence validation on the affected implicit interactive path and preserve valid precedence.
Changes, round 3: draft 4 adds masked invalid runtime and path validation with a valid runtime control. Both approvers and the adversarial reviewer repeated review.
Disagreement: none. Accepted within the brief’s invalid-argument requirement.
Coverage note: adversarial role reported gpt-6.3-astra, shared with both approvers. Server diversity unverified. Partial retained.
Round 4 blob: 0b539cb45833aafa3629341ff017417ae872a3b3
Classification: product change — bare interactive launch changes user-visible behavior.
Round 4: architect — APPROVE — 0b539cb45833aafa3629341ff017417ae872a3b3 — per-occurrence validation addresses masking while preserving valid precedence and explicit roles.
Round 4: producer — APPROVE — 0b539cb45833aafa3629341ff017417ae872a3b3 — revised plan covers the brief and remains within Sprint 18 scope.
Codex: [codex] 0b539cb45833aafa3629341ff017417ae872a3b3 completed (partial) — [NOT model-diverse — INCOMPLETE] model diversity unverified. Use the partial verdict and withhold agent closure.
Architect original, 0dfded17-0823-410c-8d4b-3929c31d1e89

APPROVE

Blob `0b539cb45833aafa3629341ff017417ae872a3b3` — verified, 4113 UTF-8 bytes.

1. Product-change classification correct. Removing only the picker preserves fresh intake, role isolation and shared dispatch (`codex/fkit.mjs:558,605–632`).
2. Per-occurrence validation closes the masked-runtime case while preserving valid precedence and existing explicit-role behavior (`codex/fkit.mjs:47–91`).
3. Regression coverage addresses both supervised and unsupervised launches, including the stalled-stat case (`test/codex-runtime.test.js:2042–2078`).
4. Documentation, manifest and verification scope consistent. No new architectural decision required. Prior partial-coverage flag remains.

Producer original, 6a7920c0-f8f9-4c0d-89e4-6f28233cc435

APPROVE

Blob `0b539cb45833aafa3629341ff017417ae872a3b3` — verified 4113 UTF-8 bytes.

1. Product-change classification correct. Direct Lead launch preserves fresh intake, explicit roles and role isolation.
2. Per-occurrence validation addresses masked invalid runtimes and empty paths while preserving valid precedence and existing routing elsewhere.
3. Verification covers the brief, including real terminals, installed launchers, board behavior and failure paths. Documentation and manifest changes remain scoped. No new blocker found.
4. Prior review coverage remains partial. Wiki one commit behind. Checked current brief, Sprint 18 and launcher sources directly.

Adversarial original, 53f25caa-f767-4421-ad68-6dac684a0b40

⚠️ [NOT model-diverse — INCOMPLETE] Model diversity unverified.

**[codex]** Blob `0b539cb45833aafa3629341ff017417ae872a3b3` · 4113 bytes · match.

**X1 · Plan §2 · `codex/fkit.mjs:79–85,591,617` · low · edge** — `--root --preview --root .` consumes `--preview` as a path and overwrites it. Removing the picker would open Lead directly on an initialized terminal. Flag for separate review as planned, since dash-prefixed paths can be legitimate.

No other significant issues found. The revised runtime validation addresses the previously reproduced masking issue.

**Coverage** [codex] · `printf %s … | git hash-object --stdin` matched. `node codex/fkit.mjs` probes confirmed masked runtime and swallowed preview reach the noninteractive guard. Reviewed routing, fixtures, installation and guidance. No implementation or PTY tests executed.

Coder check: X1 — confirmed — independently reproduced --root --preview --root . reaching the noninteractive refusal, exit 1. parse consumes the next token as a path regardless of its leading dash. The same behavior can represent a legitimate path. Flagged separately as recommended. The existing step 2 already requires this disposition. No blanket rejection or option grammar change added.
Changes, round 4: none. Final draft retained and frozen at 4113 UTF-8 bytes. All final votes approve this exact blob.
Disagreement: none. The low-severity path edge remains disclosed for separate review.
Coverage note: adversarial role reported gpt-6.3-astra, shared with both approvers. Server diversity unverified. All partial banners retained.
Owner questions: none. No scoped owner answers or approval obtained by this worker.
Problems: none
===PLAN-REVIEW RECORD END===

Plan blob: 0b539cb45833aafa3629341ff017417ae872a3b3
Review outcome: Reviewed (partial)
Final pass: architect 0b539cb45833aafa3629341ff017417ae872a3b3 APPROVE
Final pass: producer 0b539cb45833aafa3629341ff017417ae872a3b3 APPROVE
Final pass: adversarial-reviewer 0b539cb45833aafa3629341ff017417ae872a3b3 completed
