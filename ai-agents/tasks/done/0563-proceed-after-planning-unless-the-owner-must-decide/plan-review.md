## Attempt 1 — 2026-12-25

===PLAN-REVIEW RECORD BEGIN===
Switch line: Plan review: on — the default for fkit-sprint-ship-loop runs (owner ruling 2026-10-24, ADR-059), run ai-agents/sprints/sprint-17.md started 2026-12-24T19:35:15Z

Continuation: 0563, Lead → Coder at hop 1 of 2. All fresh consults at hop 2. Earlier evidence retained by Lead. Draft 10's Producer return «Сеанс не завершён.» was incomplete and counted as no approval.

Owner authorization, live Lead chat 2026-12-24: «Да, для всей 0563, включая план, реализацию после утверждения, проверки и ревью». Implementation approval pending.

Disagreement: The project-wide claim in draft 10 was superseded by the owner's live Lead chat ruling of 2026-12-25, «Согласен с твоим предложением, продолжай» to «Сохранить параллельную работу. Убрать лишнее подтверждение, проверять актуальность задачи и останавливаться при конфликте. Общую блокировку не вводить».

Times (UTC): 2026-12-25 throughout this continuation. Draft 11 ready 15:43:44. Producer and Architect asked in parallel 15:43:44, both replies collected 15:45:14. Codex start 15:45:17, reply 15:46:52. Draft 12 ready 15:47:03. Producer and Architect asked in parallel 15:47:03, both replies collected 15:48:27. Codex start 15:48:30, reply 15:50:09. Exact final text checked against all three prompts 15:50:13. Record returned 15:50:15.

Wiki grounding: [[tasks/turn-plan-review-on-by-default-in-fkit-task-ship-loop]], [[systems/role-locked-sessions]], [[systems/review-and-model-diversity]] and ADR-059/060 pages establish the existing gate, fixed-role dispatch and review boundaries. No 0563 policy page found. Checked the brief, live ADRs, skills and runtime directly.

Note: 1 commit(s) touched `ai-agents/` since the wiki was last synced (`df30d278539ad11b10b7de594bb376e6dfd684f9`) — this answer may not reflect the latest changes. Consider running /fkit-wiki-sync.

Supplemental pass on draft 5, SHA prefix 5617b0152e, supplied by Lead and matched to `.fkit/tmp/0563-earlier.md` at 2026-12-24T19:52:11.464Z. Findings verbatim.

- **X1 · Plan §§2–3, `claude/agents/fkit-architect.md:86–88`, `claude/agents/fkit-producer.md:107–114` · high · correctness** — ADR-044 routing is still unimplemented. Both spawned roles refuse their proposed Build handoffs even after ordinary approval. Task 0345 §Context, “What the ADR decided, and this task carries into the text,” covers those missing exceptions. Stop or require a named ruling on affected rows.
- **X2 · Plan §§4–6, `claude/skills/fkit-task-done/SKILL.md:200–204`, `claude/skills/fkit-process-stateful-review/SKILL.md:224–230` · high · concurrency** — The project claim excludes active sibling workers. Producer closing A can rewrite B’s plan, worklog and ledger while B’s worker edits them, losing updates or invalidating B’s reviewed bytes after its pre-write check. The moved-task exception excludes B because B remains in progress.
- **X3 · Plan §§3,6, `codex/owner-question.mjs:46–51`, `codex/materialize.mjs:218` · medium · error-path** — An elicitation timeout returned as an RPC error becomes the same fallback instruction as unsupported forms. The driver cannot distinguish a mandatory timeout stop from permission to reopen the question in chat.
- **X4 · Plan §1, `ai-agents/knowledge-base/decisions/adr-056-opt-in-plan-review-per-sprint-loop-run-off-by-default.md:4–7` · medium · correctness** — Superseding D5–6 leaves the separate December 10 owner amendment requiring “mandatory final owner approval.” The proposed conflicting-instructions stop can therefore block automatic continuation even after successful review.

**Coverage [codex]** — Codex 0.179.0, `gpt-6.3-astra` confirmed by current session `turn_context.model`, chain `lead → adversarial-reviewer`. `node --input-type=module -e` confirmed both generated worker refusals and identical timeout/unsupported-form errors. Reviewed round 5 against the brief, runtime, ADRs and movers. No live loops, race execution or implementation tests.

Coder check: supplemental X1 — confirmed. The sprint table at `claude/skills/fkit-sprint-ship-loop/SKILL.md:158–159` still assigns both steps to Coder. Task 0345's interim ruling at lines 267–276 follows ADR-044 D2 and requires a named Architect Build ruling. The Architect's interactive procedure restriction and Producer's close-only handoff exception remain in force. Draft 10 already called for an owner-present Architect. Draft 11 §1 makes the separate session and pause explicit, verified against `claude/agents/fkit-architect.md:30,78–88`, `claude/skills/fkit-record-decision/SKILL.md:22–44` and `claude/agents/fkit-lead.md:36–37`. §3 stops affected rows before dispatch. No role changes.

Coder check: supplemental X2 — confirmed. The mover can rewrite sibling hrefs and Process-review updates the ledger. An active sibling can race those edits. Draft 10's broader claim conflicts with the December 25 ruling. Draft 11 §6 removes it, checks the specific task and stops on observed conflict. The remaining race is disclosed and outside the consent change.

Coder check: supplemental X3 — confirmed. `codex/owner-question.mjs:46–51` collapses RPC errors into fallback guidance. `codex/server.mjs:288–298` already distinguishes absent support at initialization. Draft 11 §4 permits chat fallback only for absent support before asking and requires a stop on uncertain delivery, including the second custom-text request.

Coder check: supplemental X4 — confirmed. ADR-056 lines 4–7 independently require final approval. Draft 11 §1 explicitly supersedes that clause only for the two Codex loops and preserves re-review.

Classification, round 11: Product change — changes when users must intervene and when authorized Codex loops can start work.

Changes, round 11: Consolidated draft 10 with the four dispositions above. Retained runtime admission, review bytes, prior-plan history, live root identity, dispatch intent and completion outside moved tasks, policy version checks and valid opt-out precedence. Removed project claims and claim-dependent tests. Kept the current approval gate for 0563.

Round 11: Producer — APPROVE — Codex 0.179.0, gpt-6.3-astra, exit 0, uncancelled, untruncated. Verbatim return.

APPROVE

1. Correct product-change classification. Both authorized Codex loops retain review, explicit exceptions and closure safeguards.
2. Draft 11 resolves X1–X4, including the December 10 override and the owner's parallel-work ruling. The remaining race risk is explicitly acknowledged.
3. Exact-plan evidence, worker authority, resume checks and verification cover brief 0563. No concrete scope or requirements blockers.

Note: 1 commit(s) touched `ai-agents/` since the wiki was last synced (`df30d278539ad11b10b7de594bb376e6dfd684f9`) — this answer may not reflect the latest changes. Consider running /fkit-wiki-sync.

**What's next?** Proceed to 0563's existing owner approval gate.

Round 11: Architect — APPROVE — Codex 0.179.0, gpt-6.3-astra, exit 0, uncancelled, untruncated. Verbatim return.

APPROVE

1. Correct product classification. Both Codex loops change owner intervention and execution authority (`brief.md:35–45`).
2. Draft 11 reconciles the December 10 approval requirement through an owner-present ADR before runtime changes (`adr-056*:4–7`).
3. Runtime checks, exact-plan evidence, dispatch tracking and resume rules cover the required authority boundaries (`brief.md:46–54`, `codex/server.mjs:136–171`).
4. Parallel execution follows the December 25 ruling. The remaining non-atomic race is explicitly disclosed.

No architectural blockers or open decisions.

**What's next?** Complete the independent adversarial pass and retain explicit owner approval for 0563.

Codex, round 11: fkit-adversarial-reviewer, Codex 0.179.0, requested and reported gpt-6.3-astra, exit 0, uncancelled, untruncated. FKit model line and findings verbatim.

Primary model selected: gpt-6.2-sol; second pass reported: gpt-6.3-astra. Evaluate its evidence before a complete verdict.

- **X1 · Draft §8 · `codex/server.mjs:248–258,328`, `test/codex-runtime.test.js:166–175` · high · concurrency** — Two concurrent Build calls can match the same outstanding intent before either completes. Bind the intent to exactly one server-generated worker ID before spawning and reject a second claim. This preserves parallel work on separate tasks.
- **X2 · Draft §§1,10 · `CONTRIBUTING.md:55–56`, `test/structure-manifest.test.js:103–113` · medium · regression** — Updating the scaffold README without regenerating `claude/structure-manifest.tsv` breaks `npm test`. Include `npm run generate:manifest` before verification.

**Coverage [codex]** — Independent read-only pass. `node --input-type=module -e` using the generator’s `hashFor` confirmed manifest membership for the current README and absence for a simulated wording change. Dispatch finding traced statically. No live loops, concurrent workers or full suite executed.

Coder check: round 11 X1 — confirmed. `codex/server.mjs:248–258` creates a unique job ID before calling `consult`. Lines 163–176 pass that ID into launch and worker environment. Matching an outstanding intent alone permits duplicate use. Draft 12 §8 binds one intent synchronously to that ID before spawn. §10 adds concurrent duplicate dispatch. The binding applies to one dispatch in the live server.

Coder check: round 11 X2 — confirmed. `CONTRIBUTING.md:55–56` requires regeneration for scaffold changes. `package.json:12` defines the command and `claude/structure-manifest.tsv:109–110` includes the task README. Draft 12 §10 adds regeneration and the resulting manifest before `npm test`.

Classification, round 12: Product change — changes when users must intervene and when authorized Codex loops can start work.

Changes, round 12: Single-use worker binding and duplicate-dispatch check for round 11 X1. Scaffold manifest regeneration for round 11 X2. Both approvers and the adversarial reviewer received the full revised plan and prior dispositions.

Round 12: Producer — APPROVE — Codex 0.179.0, gpt-6.3-astra, exit 0, uncancelled, untruncated. Verbatim return.

APPROVE

1. Product change correctly classified. Both authorized Codex loops satisfy 0563 while preserving explicit gates elsewhere.
2. X1 resolved. Single-use worker binding before spawn covers duplicate dispatch without restricting parallel tasks.
3. X2 resolved. Manifest regeneration and verification match `CONTRIBUTING.md`.
4. No remaining scope or requirements blockers. The existing approval gate still applies to 0563 itself.

Note: 1 commit(s) touched `ai-agents/` since the wiki was last synced (`df30d278539ad11b10b7de594bb376e6dfd684f9`) — this answer may not reflect the latest changes. Consider running /fkit-wiki-sync.

Round 12: Architect — APPROVE — Codex 0.179.0, gpt-6.3-astra, exit 0, uncancelled, untruncated. Verbatim return.

APPROVE

1. Product-change classification is correct. The owner-present ADR precedes runtime changes and explicitly supersedes the December 10 gate (`brief.md:24–31`, ADR-056:4–7).
2. Draft 12 resolves X1. The server generates a unique worker ID before dispatch, making synchronous single-use binding feasible (`codex/server.mjs:248–253,163–174`).
3. Draft 12 resolves X2. Manifest regeneration and `npm test` match `CONTRIBUTING.md:55–56,107–111`.
4. Parallel execution and task-specific conflict checks match the December 25 ruling. The remaining race is explicitly acknowledged.

No concrete blockers. Read-only review, no tests run.

**What's next?** Obtain explicit approval for 0563, then record the ADR before implementation.

Codex, round 12: fkit-adversarial-reviewer, Codex 0.179.0, requested and reported gpt-6.3-astra, exit 0, uncancelled, untruncated. FKit model line and findings verbatim.

Primary model selected: gpt-6.2-sol; second pass reported: gpt-6.3-astra. Evaluate its evidence before a complete verdict.

No significant blockers found in Draft 12 against 0563.

**Coverage [codex]** — Reviewed both loops, authority, dispatch, recovery and scaffold requirements. `node bin/generate-structure-manifest.mjs --stdout | cmp - claude/structure-manifest.tsv` passed. A `launchArgs` probe preserved distinct worker IDs. Proposed binding and live continuation remain untested.

Coder check: round 12 — no new finding. The current manifest and worker IDs support the proposed changes. The probes cover existing behavior only. The plan stands. The isolated copy explicitly selects gpt-6.2-sol for Coder and gpt-6.3-astra for the adversarial role. FKit reported the latter on both passes. The original shared-model pass remains partial.

Problems: At 15:44:50 both initial wait calls returned `Unknown or already collected consult in this session` because I included trailing punctuation in the IDs. Corrected both IDs and collected the original returns without respawning. No unresolved consult failures. No implementation tests or live loops run during planning.

===PLAN-REVIEW RECORD END===

Presented in Lead chat, approval form opened 2026-12-25T15:52:28.383Z. Reviewed draft 12, Git blob `6a85158faf7f359ae5c7b977b65e13f4179eeb9e`.
Owner approved in the live Lead conversation, Codex AskUserQuestion equivalent (request_user_input_async), selected option received 2026-12-25T15:54:39.526Z:
> Утвердить план №12, зафиксировать решение с Architect и реализовать 0563 с проверками и ревью (рекомендую)

This approval covers recording the decision with Architect, implementing 0563, checks and review. It does not authorize commit or push. The existing gate governs 0563.
