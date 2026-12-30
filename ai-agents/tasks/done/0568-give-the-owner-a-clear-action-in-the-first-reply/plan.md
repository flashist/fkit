0568 · First reply when the owner needs to act

1. Change only the last two Output style bullets in claude/scaffold/universal-rules.md, shared by all roles. Use the owner's language and existing channels. Check current need and authority first. Explain the action before any form, outside verbatim relays. Keep required formats, localized footers, safety, role limits and runtime overrides. Use this wording.

- Use the owner's language. End owner replies after required formats with a brief **What's next?**
  (1-2 steps and why). In the first reply needing input (relays too), give the smallest viable step now,
  where/how (control/text), why and what you'll do next. If no step, say why and what follows.
  Separate later permissions. Do authorized work. Never invent steps or assert repo state
  unchecked this turn (`ai-agents/knowledge-base/conventions/evidence-before-assertion.md`).
- **Ask interactively.** Use `AskUserQuestion`, not prose, per
  `ai-agents/knowledge-base/conventions/asking-the-owner.md`. Workers lack it and return questions.

2. Measure the actual claude/fkit-claude-init.sh emit_block including wrapper (3938 B now, cap 4352 B, keep ≥400 B free and rounded use ≤92%). Run that initializer twice on disposable copies of both root files. Check idempotence, single blocks matching emitted bytes and unchanged surrounding text. Bring back only regenerated AGENTS.md and CLAUDE.md blocks after checking for drift. Verify codex/materialize.mjs instructions for interactive Lead and another role plus a worker include the rule and retain channel limits. Run npm run generate:manifest with full history in isolation. Expect no manifest change because the source is excluded. Stop on unexpected differences.

3. Record simulated first replies and any mock forms in the task’s worklog.md with pass/fail judged without follow-ups. Check what to do now, where/how, why and what follows, or why nothing is needed. Fail the original 0565 quote. Keep both historical stopped-run replays separate from live policy. Only if still needed and available, give exact new-chat wording to Lead for a separate read-only diagnosis, routing and later listener permission. If already covered and no safe action, say none. Neither recovers consent or restarts 0565.

4. Apply the Sprint 19 addendum and ADR-066 over the stale retry ban. Simulate current Codex failure or uncertain delivery at menu and custom text. Explain immediately in the active language, omit private data, state no answer or approval, pause dependent work, offer “Retry” here and end the turn. Only a fresh explicit request per failure lets the same live root reopen the identical full form with fresh IDs after the prior request ends. Recheck scope and evidence before retry and continuation. Require the actual answer. No automatic retry, chat substitute, replay, disguised task or retry on cancellation, decline, refusal or private diagnostics. Preserve language fallback and ADR-064 gates.

5. Simulate a worker request relayed by Lead and a genuine choice in another role using a configured non-English language. Show effects and named control first, then mock options with the recommendation first and the standing explanation option last. Wait for a valid choice. An explanation request or typed question grants nothing. Answer in chat and follow next-turn rules. Also show an authorized check continuing unaided and completion with nothing pending. Check Claude and Codex wording, language and both convention pointers.

6. Run npm test and git diff --check, inspect scope and report skips or failures. Skip test:docs (subset), test:release and test:prove-red (unmapped). No configured lint/build or new tests. No live forms, diagnostics, delivery or channel changes, other tasks, Sprint 18, commit or push. No dependencies or open questions.