## Proposed plan for approval

1. **Record the narrow policy change.** Have Architect record the approved exception under `ai-agents/knowledge-base/decisions/`, preserving ADR-064’s original text with a dated reversal notice for D2. Failed delivery pauses dependent work. An explicit owner request may reopen the same decision in the same live session. All remaining authority and resume checks stand.

2. **Make failure actionable.** Update `codex/owner-question.mjs` and `codex/server.mjs` to distinguish failed or unverified delivery, timeout and unusable responses from deliberate cancellation or refusal. Cover both menu and custom-text steps. Preserve error signaling, cleanup, withdrawal, fresh request IDs and stale-response isolation. Avoid exposing raw errors or owner data.

3. **Define recovery in `codex/materialize.mjs`.** Immediately explain the failure in the active owner language and offer a concrete action. Example:

   > The confirmation form failed. I received no approval, so implementation is paused. Reply “Retry” here and I’ll reopen the same confirmation form. You can stay in this session.

   Wait for an explicit retry request. Reissue the complete original decision with fresh IDs and identical choices. Never automatically retry, overlap an unresolved request, replay an answer or treat “Retry” as consent. Repeated failures require another explicit request.

4. **Preserve consent boundaries.**
   - Cancellation, decline or explicit refusal stops the decision without a retry prompt.
   - Explanation requests retain their existing next-turn behavior. Custom selection alone grants nothing.
   - Chat remains a decision channel only when form support was absent before asking. Preserve the separate `fkit_language` single-use pending-token fallback and private diagnostics’ no-retry restriction.
   - Retain explicit approval of the exact plan wherever required, including ordinary Lead delegation. Preserve worker restrictions, five-minute loop deadlines and existing standalone timing.

5. **Align both Codex loops and documentation.** Update `claude/skills/fkit-{task,sprint}-ship-loop/SKILL.md`, including the sprint timeout clause, and `codex/README.md`. Before retry and continuation, revalidate live scope, plan, authority, records and status. Stop on drift. Advance the internal policy generation consistently across `codex/materialize.mjs`, `claude/agents/fkit-{lead,coder}.md`, both loop skills, `claude/skills/fkit-plan-task/SKILL.md` and runtime fixtures. Preserve mixed-version rejection. Loading updated software may require a fresh launch once. Subsequent form failures require no restart.

6. **Verify offline.** Extend existing `test/codex-runtime.test.js` using its `ownerSession` harness. Exercise failure → fresh request → actual answer in one server process, both steps, repeated failure, stale replies, cancellation, refusal, explanation, exact custom answers, unavailable forms, language isolation and mixed policy versions. Use temporary synthetic probes for deadline and send-failure paths. Inspect generated instructions separately. Run syntax checks, scoped `git diff --check`, focused runtime tests and `npm test`, followed by independent review. No new test files, prove-red cases, live diagnostics or release checks.

## Evidence and conflicts

- `codex/owner-question.mjs:6,57–77,98–145,183–198` rejects delivery failures and cleans up individual requests. No permanent session lock.
- `codex/server.mjs:725–737` accepts subsequent calls. `codex/materialize.mjs:207–209,250–252` expressly forbids recovery.
- `codex/owner-language.mjs:89–103` and `test/codex-runtime.test.js:1642` establish the separate language fallback.
- [[decisions/adr-064-codex-ship-loops-continue-within-authorized-scope-after-planning]] and [[systems/role-locked-sessions]] establish scope and policy consistency.
- **0568 explicitly prohibits retry.** Leave that brief unchanged as instructed. Its conflicting acceptance criterion needs reconciliation when that task is eventually addressed.
- Preserve Sprint 19, 0568, 0410, backlog, 0562 and existing local work. No new delegation route. No claim that recovery fixes the underlying intermittent delivery problem.