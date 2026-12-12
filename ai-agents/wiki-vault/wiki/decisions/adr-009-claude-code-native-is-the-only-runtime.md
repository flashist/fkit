# ADR-009: Claude Code native + Codex is the only runtime; Omnigent is removed

**Date**: 2026-07-11
**Status**: accepted — ⚠️ **Decision 2 amended by [[decisions/adr-054-codex-is-optional-but-recommended-the-claude-only-second-opinion-is-a-flagged-mode]] (2026-10-05)**

**Supersedes**: [[decisions/adr-008-claude-code-native-port-alongside-omnigent]] (dual-runtime)

> ⚠️ **Dated resync 2026-09-16 (sync `b4a1a52`→`81f1429`) — this page repeated a misquote for two
> months, and the caveat is now on it.** The source ADR gained a dated note on 2026-09-15 (task `0393`)
> recording that **three of its line pointers into ADR-008 and `architecture.md` no longer land**, and
> that ⛔ **the words this page quoted as ADR-008's are a PARAPHRASE, not its wording.** The sentence
> below is left byte-identical, with the caveat attached. ⛔ **No decision here is reopened** — only the
> coordinates and the quotation status aged.
>
> ⚠️ **Scope limit, carried from the source:** only pointers into ADR-008 and `architecture.md` were
> assessed. The source-file pointers were **not**, and at least the `claude/fkit-claude-init.sh` ones now
> land on unrelated lines. **Do not read "three" as saying every other pointer still lands.**

## Context
ADR-008 made fkit **dual-runtime**: Omnigent bundles under `omnigent/` plus a Claude Code native port under `claude/`, both on the same `ai-agents/` file contracts. It kept Omnigent as a peer — *"no flavor is deleted until the native port proves itself."*

> ⛔ **That quotation is a paraphrase, not ADR-008's wording** *(corrected 2026-09-16; source note
> 2026-09-15, `0393`)*. What ADR-008 actually says, under §"Options considered", is:
> *"**Port alongside Omnigent (chosen)** — keeps the working Omnigent path as fallback while the native
> port proves itself"*. ⭐ **The meaning carried is right; the quotation marks were not earned.** The
> sentence above is left unchanged as the record of what this page said.

**The port proved itself, and the cost came due:**

- **The dispatch had already inverted in code.** Bare `fkit` ran the Claude flavor; Omnigent had been demoted to a subcommand. Omnigent was *already* the secondary path in practice.
- **Hand-mirroring did not happen.** The doc-drift audit found the Omnigent-side docs, printed strings, and counts **pervasively stale** — its README still documented bare `fkit` as the Omnigent entrypoint, its init printed "6 agents" over a list of five, and its **reconnect script told a user mid-incident to "run `fkit`", which by then started Claude and never started an Omnigent server.** The dual-flavor tax was real and was not being paid.
- **The original driver never went away.** Omnigent's orchestration was unreliable — the failure classes the reconnect/restart tooling existed to paper over.
- **Owner ruling:** Omnigent is legacy; Claude Code native + Codex is the model going forward.

**Crucially, `omnigent/` was not dead weight that could simply be deleted.** The Claude flavor had **three hard dependencies** on it: the **shared scaffold** lived there, the **installer hard-required** it, and **self-update lived there**. Deleting it first would have broken the product three ways at once.

Dependency 3 exposed a **live defect**: `claude/fkit-claude.sh` contained **no update check at all**, so *the default flavor never self-updated* — every user on the default path was silently stuck on whatever version they installed. Self-update had to be **built**, not merely moved.

## Decision
**Claude Code native is fkit's only runtime.** `omnigent/` is removed from the repo.

1. **One flavor.** The team ships as Claude Code subagents + `/fkit-*` skills. The `omnigent` and `claude` subcommands, the `fkit-team` root agent, `.fkit/agents/` vendoring, `.fkit/run`, and the reconnect/restart tooling **all go away with it**.
2. **Codex is a required dependency, not optional.** It is what makes the adversarial second opinion genuinely model-diverse. Its absence is a **setup problem** — but per the owner's later ruling, it produces a **loudly-flagged partial review, not a hard fail**: an outage must not lock the owner out of their own team.

   > ⛔ **Dated amendment 2026-10-10 (sync `3915417`→`79a7dbf`) — Decision 2 is amended by [[decisions/adr-054-codex-is-optional-but-recommended-the-claude-only-second-opinion-is-a-flagged-mode]]; the item above is left
   > byte-identical.** Owner ruling 2026-10-02: Codex is **optional but recommended**; without it there is no
   > model-diverse second opinion, and the review is loudly flagged as not complete. **Overturned:** "required …
   > not a supported degraded mode … no longer a mode fkit offers", the rejected option "Make Codex optional", the
   > consequence "Codex becomes a required install prerequisite", and the matching re-raise trigger. ⛔ **Not
   > overturned:** the sandbox clause (governed by ADR-042) and the model-diversity aim — everything else here
   > stands. The source ADR's body is byte-identical, with a Status-line pointer and a dated end note (task
   > `0476`). ⚠️ ADR-009's own re-raise rule asked for user evidence; **none was offered** — the reopening is by
   > owner ruling, and ADR-054 says so.
3. **Self-update is built for the Claude path.** It **notifies; it never auto-updates and never re-execs itself** — deliberately unlike the Omnigent launcher, which had no timeout and no `GIT_TERMINAL_PROMPT` guard.

**Sequence: extract → build → rewrite → delete.** The phases are genuinely ordered.

## Consequences
- **Single-vendor concentration, taken knowingly.** No fallback runtime. If Claude Code makes a breaking change, fkit has no second leg to stand on. **This is the main thing the decision buys its simplicity with — a finding of the form *"fkit only runs on one vendor's CLI"* is this decision, not a bug.**
- The hand-mirroring tax is gone; docs get written **once**, against one reality.
- **Retired verbs fail loudly** rather than being silently passed to `claude`: `omnigent`, `claude`, `reconnect`, `restart-team`.
- `install.sh` actively `rm -rf`s `$SHARE/omnigent`, so upgrading from an older fkit is clean rather than leaving a dead runtime on disk.
- **fkit's only automated check died with it** — `omnigent/validate-bundles.sh` ([[decisions/adr-003-ci-runs-validate-bundles]]). Nothing replaced it. This is now the project's top structural risk.
- ADRs 003, 004, 006, 007 describe Omnigent-only mechanics and were marked **superseded** once the code was actually removed. **ADR-005's *rule* survives** — only its mechanism died.

### Runtime update, 2026-12-12

`ai-agents/knowledge-base/PROJECT.md` and `ai-agents/knowledge-base/architecture.md` now identify `bin/fkit` as the public Codex launcher. They point to `codex/README.md` for current setup and worker topology. The decision above records the earlier move away from Omnigent.

## Related
- [[systems/fkit]]
- [[decisions/adr-008-claude-code-native-port-alongside-omnigent]]
- [[decisions/adr-010-role-locked-sessions-and-skill-lockdown]]
- [[decisions/adr-005-vendor-wiki-query-skill-reads-decentralized]]
- [[decisions/adr-003-ci-runs-validate-bundles]]
- [[systems/install-and-self-update]]
- [[systems/review-and-model-diversity]]
- [[tasks/sprint-2-remove-omnigent]]
- [[tasks/delete-omnigent-directory]]
- [[decisions/adr-004-fixed-role-based-titles-for-consult-spawns]]
- [[decisions/adr-006-symlink-vendored-query-skill-not-copy]]
- [[decisions/adr-007-plain-copies-plus-sync-script-and-drift-check-for-vendored-query-skill]]
- [[systems/subagent-runner-connectivity]]
- [[tasks/add-ci-validate-bundles]]
- [[tasks/amend-subagent-disconnect-incident-doc]]
- [[tasks/build-claude-self-update]]
- [[tasks/document-consult-chain-envelope]]
- [[tasks/extract-scaffold-into-claude]]
- [[tasks/fix-agent-count-doc-drift-and-fresh-detection-dup]]
- [[tasks/make-codex-a-checked-prerequisite]]
- [[tasks/remove-adversarial-reviewer-eager-spawn]]
- [[tasks/rewrite-docs-post-omnigent]]
- [[tasks/rewrite-installer-single-flavor]]
- [[tasks/rollout-adr-004-fixed-consult-titles]]
- [[tasks/sprint-1-ship-the-onboarding-sequence]]
- [[decisions/adr-014-how-fkit-tests-itself]]
- [[decisions/adr-016-claude-md-and-agents-md-are-the-shared-instructions-layer]]
- [[tasks/remove-fkit-resume-passthrough]]
- [[tasks/give-codex-the-universal-hard-rules]]
- [[tasks/wiki-sync-post-omnigent]]
- [[decisions/adr-015-additive-launch-convergence-no-migration-mechanism]]
- [[decisions/adr-042-a-codex-review-is-reasoning-only-and-reports-must-say-so]] — ⚠️ *Added 2026-08-13:* **bounds the model-diversity guarantee this ADR creates.** Codex being *required* buys **independent reasoning by a different model family — and nothing about execution**, because every call site hard-codes a read-only sandbox. ✅ **The purpose survives intact and is explicitly not made decorative**; what is forbidden is a report implying more
- [[tasks/replace-the-review-coverage-binary-with-adr-042s-three-state-vocabulary]] — *added 2026-08-29:* `0272`; ⭐ **the coverage rewrite is a reporting fix, not a capability complaint — this ADR's model-diversity purpose survives intact**
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`):* [[decisions/adr-054-codex-is-optional-but-recommended-the-claude-only-second-opinion-is-a-flagged-mode]] — **amends Decision 2**: Codex optional but recommended, the Claude-only fallback a supported, loudly flagged mode
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`):* [[tasks/make-every-document-say-codex-is-optional-but-recommended]] — `0476`, which recorded ADR-054 and reworded the live documents
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`, closing a one-way link):* [[tasks/build-a-command-buttons-mod-that-offers-suggested-slash-commands-above-the-prompt]] — Build a command-buttons mod that offers the slash-commands Claude suggested as buttons above the prompt · [[tasks/make-fkit-update-reinstall-from-the-source-and-paths-it-was-installed-from]] — Make `fkit update` reinstall from the source and paths it was installed from
