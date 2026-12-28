# ADR-033: The task movers are producer-only again — ADR-025's "any role" grant is reversed

**Date**: 2026-07-23
**Status**: accepted

> **2026-12-28 · [[decisions/adr-065-shared-or-unverified-review-models-warn-without-blocking]]** — D5 still requires `(agent-closed — not owner-verified)`. With two usable passes, shared models or unverified diversity alone require no direct Producer session. Only Producer may run `/fkit-task-done`. Verify delegated close intent, move and marker.

> ⚠️ **This reverses [[decisions/adr-025-spawned-agents-may-invoke-the-task-movers]] Decisions 1–2.** Read the two together: ADR-025 gave the movers to every role but the adversarial reviewer and said plainly that prevention was gone; this takes them back. **A vault page that still says "any role may close" is stale.**

**Source**: `ai-agents/knowledge-base/decisions/adr-033-task-movers-are-producer-only-reversing-adr-025.md`

> **In one line:** only **`fkit-producer`** may run the task movers; every other role — wiki, coder, reviewer, architect, and the evolved lead/orchestrator — **routes closes through the producer** and closes nothing itself.

> ⛔ **Sync 2026-09-30 (`a351cb6`→`3915417`) — §Decision 5 is superseded, but only in a CONVERTED project.** [[decisions/adr-052-aiboard-merges-into-fkit-as-its-built-in-board-the-single-store-for-tasks-and-sprints]] (accepted 2026-09-30) makes fkit's built-in board the single task store. In a project once it is converted, **a producer close with the owner present is no longer owner-verified** — only a close the owner makes himself in the board's web page is (ADR-052 Q3, ruled against the architect's recommendation). ⭐ **Until conversion — fkit itself included, until ADR-052's phase 6 — §5 applies as written.** Decisions 1–4 and *§The limit* are unchanged; after conversion they are enforced by the store, an identity hook and the skill lock. The source ADR carries an inserted notice; nothing was deleted.
>
> ⭐ **Also new in the source: a 2026-09-18 addendum** — a one-time, two-brief owner grant, recorded below under *§Addendum — 2026-09-18*.

## Context

ADR-025 (2026-07-18/19) removed the owner-only close gate and granted `/fkit-task-done` and `/fkit-task-cancelled` to every role but the adversarial reviewer, accepting knowingly that prevention was gone and only a prose marker remained.

**Task 0108 surfaced the cost from the wiki's side.** A wiki task whose vault work was finished sat `🔄 In progress` on the board for roughly a week (task 80; and the six batched syncs had the same shape) because the wiki never invoked the close authority it had — the completion signal lived only in `log.md`, which no board tool reads. The investigation recommended the **wiki self-close**. **The owner ruled the opposite, and more broadly than the wiki:**

> *"Nobody should be able to run the `fkit-task-done` skill except the producer agent. If needed, wiki can ask the producer to run it… Keep the wiki-agent wiki-only."* (owner, 2026-07-23)

Offered three readings — no-self-close / **producer-only strict** / producer+orchestrator — each with its ripple stated, the owner chose **producer-only strict**, including the explicit consequence that ADR-032's orchestrator-close and ADR-019's coder self-close both stop. The driver is a deliberate re-consolidation of close authority into the one role whose job is the task lifecycle, reversing the ergonomics-for-guarantee trade ADR-025 made.

## Decision

1. **Only `fkit-producer` owns the movers.** `skills-for-role.sh` drops both from `lead, coder, architect, reviewer, wiki`; `producer` keeps them. The [[decisions/adr-018-pretooluse-skill-ownership-hook-replaces-consult-skills-exception-list]] `PreToolUse` hook then **denies** a mover call from any non-producer identity **at any spawn depth** — which makes the rule **structural**, unlike ADR-025's prose. The adversarial reviewer never had them and still does not.
2. **The wiki stays wiki-only.** It **flags** completion (ends its report with an explicit *"task N ready to close"*) and the producer runs the mover. This is task 0108's resolution — the investigation's own recommendation is **revised** to match this ADR.
3. **The coder ship-loop no longer self-closes** (amends [[decisions/adr-019-autonomous-coder-ship-loop-default-autonomy-owner-gates]] §Decision 5). Step 9 becomes *route the close to the producer*. **ADR-019's plan gate is untouched**; only its terminal act changes.
4. **The orchestrator closes through the producer** (amends [[decisions/adr-032-fkit-sprint-ship-loop-autonomy-and-consent-model]]). `fkit-sprint-ship-loop` spawns `@fkit-producer` per shipped task; the evolved lead does not hold the movers.
5. **The agent-closed marker persists for agent-performed closes.** A producer **spawned** by another agent to close still writes `✅ Done (agent-closed — not owner-verified)`; only a producer **session with the owner present** yields an owner-verified close.

## The limit — this does not fully restore ADR-025's lost guarantee

ADR-025 established that *"the coder spawns the producer and asks it to mark done"* is functionally *"the coder marks its own work done with an extra hop"* — a spawned producer has no owner channel (ADR-021) and its `⛔ Owner:` banner is advisory. **That remains true here.**

Producer-only re-establishes **separation of the closing *identity*** — the doer role can no longer flip its own board green **under its own identity**, and that part is hook-enforced. It does **not** restore *prevention*: a determined doer can still spawn a producer to close. The win is structural role-separation at the mover, **not a laundering-proof gate**. Do not "harden" beyond the ADR — that residual is accepted and named.

## Options considered

Recorded because this page's re-raise clause points at *"the rejected 'producer + orchestrator' option"* without saying what it was.

- **Producer-only, strict — chosen.** Re-consolidates close authority in the lifecycle role and makes it hook-structural. Cost: unwinds the coder ship-loop's self-close and the orchestrator's direct close; both gain a producer-spawn hop. Does not fully prevent extra-hop laundering (see §The limit).
- **No self-close; the spawner or producer may close.** The doer never closes its own task, but the orchestrator may close work it delegated. Offered; **rejected by the owner** in favor of the stricter rule.
- **Producer + orchestrator only.** An explicit two-role allowlist. Offered; **rejected** — the owner wanted the single lifecycle role, not two. *This is the option the re-raise clause names as the fallback if the added spawn hop proves clunky enough to hurt.*
- **Keep ADR-025 (any role + marker).** The status quo. Rejected: the owner was re-consolidating close authority — the wiki's stuck marker (task 0108) was the trigger, the general preference the reason.

## Consequences

- **Positive:** close authority is one role again **and hook-structural**, not prose — *"a role cannot close its own task under its own identity"* becomes a fact of the runtime; the wiki is cleanly wiki-only and 0108's stuck marker gets a real owner; the lifecycle is coherent (the role that plans and files also closes).
- **Negative, stated plainly:**
  - **The coder ship-loop's autonomy narrows.** Autonomous shipping now ends at a **producer hand-off, not a green board**.
  - **The orchestrator gains a producer-spawn per task** — more spawns, one more hop before a task leaves the board.
  - **Extra-hop laundering is not closed** (above); the marker still carries the only signal and it is **still invisible in `/fkit-status`** (unchanged from ADR-025).
  - **Doc/skill ripple:** `skills-for-role.sh` + four human mirrors; both ship-loops' close steps; the movers' own SKILLs; the hook test. **The mirror checklist proved not to be a complete inventory** — see the finding below.
- **Re-raise only if** extra-hop laundering proves to matter in practice (then: closes only in a producer *session*, or owner-only — reopen the ADR, do not patch the mover), or the added spawn hop makes the ship-loops clunky enough to hurt (then reconsider the rejected "producer + orchestrator" option with concrete friction as evidence). **Do not re-raise** *"any role should be able to close for ergonomics"* (that is ADR-025, reversed here knowingly) or *"the wiki should self-close its own tasks"* (0108 recommended it; the owner declined).

## The standing finding this shipped: a grep for one phrasing is not an inventory

The implementation ([[tasks/revert-task-movers-to-producer-only]]) had its scope **amended three times during the build**, each time because a live source asserting the ADR-025 grant was **outside** the `skills-for-role.sh:12-24` mirror checklist:

- **`claude/scaffold/universal-rules.md`** — the managed rules block that lands in **every agent's context on every turn**. Highest blast radius in the repo.
- **`claude/agents/fkit-producer.md`, `fkit-coder.md`, `fkit-lead.md`** — **system prompts**, which outrank a SKILL in an agent's own context. Left as-is, the runtime would have had the hook denying the coder a mover while the coder's own definition instructed it to invoke one.
- **A hard-rule contradiction nobody owned:** *"a consult is a focused question, not a hand-off"* (in both the coder's and producer's definitions) forbids exactly the producer-spawn-to-close this ADR makes the sanctioned terminal act. Resolved with a **carve-out**, not a deletion — the rule still holds for every other consult.

Two of these would have slipped the verification sweep entirely, because **the sweep matches phrasing, not meaning** (`fkit-lead.md` said *"closes each task itself"*, which no "any role may invoke" regex matches). The grep is **a smoke test, never an inventory** — recorded as an accepted residual, and the reason [[tasks/revert-task-movers-to-producer-only]] fed a follow-up investigation into the fact-inventory gap.

## Addendum — 2026-09-18: a one-time, two-brief owner grant to bypass the identity gate (NOT a precedent)

*Ingested 2026-09-30 (sync `a351cb6`→`3915417`).* A **scoped, spent grant** — it refines and supersedes
nothing; §Decision 5 and `/fkit-task-done`'s *"never fire for a non-owner identity"* bullet stand exactly
as written.

- **Scope, the whole of it:** the briefs of **`0021`** and **`0041`**, both already in `tasks/done/`, whose
  `## Status` read `🔲 Backlog` while their folders sat in `done/` and their Sprint 1 board rows read plain
  `✅ Done`. That is exactly the **contradicted-close repair** (`/fkit-task-done` step 1's second exception,
  built by `0229`) — every bar held **except one**: it never fires for a spawned producer, and no
  owner-present producer session was running.
- **The owner ruled** (selected option text) to authorise a spawned producer to bypass that one gate,
  having been shown in the option that it *"is a real change to a rule that exists to stop agents forging
  closes"* and *"sets a precedent an agent can point at later"*.
- ⭐ **Plain `✅ Done` was written, with no agent-closed marker, on git evidence:** the owner himself closed
  both on 2026-07-10 (commits `f7b23f4`, `6daf3cc`). Stamping the marker would have **downgraded** an
  owner-closed task — which ADR-048's must-never list bars.
- ⭐ **Correction to the record:** the two briefs did **not** drift after close. The `## Status` field did not
  exist then; the folder migration (`331f298`, 2026-07-21) **created both briefs inside `done/` with
  `🔲 Backlog`** — *born wrong, not drifted.*
  - ⛔ *Dated correction 2026-10-10 (sync `3915417`→`79a7dbf`); the bullet above is left byte-identical.* **The source ADR now carries
    a 2026-10-05 correction (task `0472`, owner ruling R6) naming this exact story as wrong.** Git shows both briefs
    were **created in `backlog/` already reading `🔲 Backlog`** (`54abc8f`, `e9c8575`, 2026-07-10); the owner's close
    commits `f7b23f4`/`6daf3cc` moved each **unedited** (R100); `331f298` only **renamed** them (R100). So the field
    **existed at close** and the close did not update it — not "born wrong" in the migration. The addendum's
    conclusion (plain `✅ Done`; the owner closed both) is unaffected.
- ⛔ **What a future agent may NOT take from this:** it is **not** a licence for a spawned producer to bypass
  the identity gate. A spawned producer meeting the same shape **stops and reports** a `NEEDS-DECISION`.
  **`0014`** was examined in the same sweep and **deliberately left alone** (no close commit, no board row;
  owner: *"Leave it, pending 0296."*).
  - ⏱ *Dated note 2026-10-10 (sync `3915417`→`79a7dbf`):* **`0014`'s `## Status` was corrected to plain `✅ Done` on 2026-10-02** by a
    **separate** owner ruling (R7 of task `0472`) overriding *"Leave it, pending 0296"* **for that field only** — the
    owner confirmed he closed it himself (*"Yes, I did — Plain '✅ Done' (you committed it along with the work on
    2026-07-16)."*). No agent-closed marker. **The missing board row stays**, as the specimen for `0296`/`0406`; the
    2026-09-18 grant stays spent. Page: [[tasks/align-conventions-readme-enforcement-item-live-vs-scaffold]].
- Pages: [[tasks/build-fkit-reconnect-tooling]] (`0021`) · [[tasks/fix-claude-agents-md-placeholder-text]] (`0041`).

## Related
- *Added 2026-09-30 (sync `a351cb6`→`3915417`):* [[decisions/adr-052-aiboard-merges-into-fkit-as-its-built-in-board-the-single-store-for-tasks-and-sprints]] — ⛔ **supersedes §5 in converted projects**; keeps Decisions 1–4 and *§The limit*, now store-enforced · [[decisions/adr-049-owner-verified-close-requires-a-verified-human-principal-no-channel-supplies-one]] — cites this ADR's *"not a laundering-proof gate"* as its own honesty standard · [[decisions/adr-050-prose-is-not-a-transaction-how-the-four-movers-are-executed]] — B-1: producer-only is separation of invoking identity, never prevention · [[tasks/build-fkit-reconnect-tooling]] · [[tasks/fix-claude-agents-md-placeholder-text]] — the two briefs the 2026-09-18 addendum repaired
- [[decisions/adr-025-spawned-agents-may-invoke-the-task-movers]] — **reversed** (Decisions 1–2); its forgeability analysis and spawned-producer limit are re-used here, not re-derived
- [[decisions/adr-019-autonomous-coder-ship-loop-default-autonomy-owner-gates]] — §Decision 5 **amended** (self-close → producer route); plan gate unchanged
- [[decisions/adr-032-fkit-sprint-ship-loop-autonomy-and-consent-model]] — **amended** (orchestrator spawns the producer to close)
- [[decisions/adr-031-fkit-lead-becomes-the-orchestrating-front-door]] — the conductor whose close step this constrains
- [[decisions/adr-018-pretooluse-skill-ownership-hook-replaces-consult-skills-exception-list]] — the hook that makes producer-only structural at any spawn depth
- [[decisions/adr-021-askuserquestion-is-session-only-absent-in-consults]] — why a spawned producer is not an owner-verified close
- [[tasks/investigate-making-wiki-task-completion-visible-to-the-board]] — task 0108, the trigger; its recommendation was overruled
- [[tasks/route-coder-ship-loop-close-to-producer]] · [[tasks/route-sprint-ship-loop-close-to-producer]] · [[tasks/revert-task-movers-to-producer-only]] — the three-task landing sequence
- [[systems/fkit]] · [[systems/role-locked-sessions]]
- [[systems/knowledge-base-structure]] — the status-vocabulary page, which carries this producer-only rule as the current one
- [[tasks/amend-project-brief-for-lead-conductor]] — Amend PROJECT.md for the evolved `fkit-lead` conductor
- [[tasks/build-fkit-sprint-ship-loop-skill]] — Build the `fkit-sprint-ship-loop` skill (the lead's sprint-scope conductor loop)
- [[tasks/refresh-architecture-doc-for-lead-conductor-and-stale-lock]] — Refresh architecture.md for the lead conductor + fix the stale §5.2 lock description
- [[tasks/sprint-2-remove-omnigent]] — Sprint 2 — Remove Omnigent, land Claude-native as the only runtime
- [[tasks/wiki-ingest-lead-conductor-and-adrs-031-032]] — task 0117: the wiki flagged its own task *ready to close* under §2 rather than closing it
- [[tasks/record-adr-032-sprint-ship-loop-autonomy-amendment]] — task 0118: its §A3 contrasts the **unenforced** approval marker with this ADR's **hook-enforced** §Decision 1
- [[tasks/track-fkit-coder-declared-approval-carve-out]] — task 0119, closed through an **owner-present producer session** — the marker deliberately refused
- [[tasks/enforce-task-status-vocabulary]] — the status vocabulary whose `Done`/`Cancelled` gating rule this ADR narrows back to one role
- [[tasks/implement-spawned-invocation-for-task-movers]] — task 64, which **built** ADR-025's grant; this ADR reverses it while keeping its A2/A3 amendments and its forgeability analysis
- [[tasks/implement-task-ship-loop-skill]] — the coder loop whose self-close §3 removes, replacing it with a producer hand-off
- [[tasks/harden-task-movers-against-closed-sprint-link-rot]] — earlier mover hardening; its "no longer owner-only" gloss is corrected by this ADR
- [[decisions/adr-020-per-task-plan-and-worklog-artifacts]] — **not amended by this ADR**; only an incidental "owner-only move rule" modifier in its body needed a dated correction
- [[tasks/wiki-skills-flag-ready-to-close]] — `0125`, the flag-don't-close mechanism §2 requires
- [[tasks/wiki-resync-for-adr-033]] — `0126`, the vault's ingest of this decision
- [[tasks/wiki-flag-carries-folder-id-and-brief-path]] — `0153`, which made the flag's task identity unambiguous
- [[decisions/adr-036-the-skill-ownership-site-inventory-is-a-declared-registry]] — **the skill-ownership site inventory is a declared registry**, not a remembered checklist
- [[tasks/tighten-the-wiki-completion-flag-block]] — `0173`, which made the flag pathless; the caller now resolves the ID to a folder before calling the mover
- [[tasks/annotate-the-old-form-completion-flags-in-the-vault-log]] — `0211`, a wiki-owned task whose close still routed here, as every close does
- [[tasks/decide-what-the-sprint-driver-does-when-a-spawned-worker-dies]] — task `0167`, whose own close followed this route: **the wiki and the architect flag; the producer closes**
- [[tasks/decide-whether-process-review-is-always-the-coder-or-the-architect-gains-the-skill]] — task `0200`, which reuses this ADR's **route-don't-widen** pattern for a second step, and copies its honesty about the residual: **the fix restores routing, not prevention**
- [[decisions/adr-038-a-loop-steps-role-is-fixed-by-the-skill-the-step-runs]] — the `0200` ruling recorded (2026-08-06): reuses this ADR's *route-don't-widen* precedent and its prose-plus-detector honesty for loop-step roles
- [[tasks/build-the-producer-owned-structure-check-skill]] — task `0245` (2026-08-07): the structure-check skill was made **producer-owned on exactly this ADR's custodianship reasoning** — the producer already owns the task-file lifecycle and board hygiene. ⚠️ **With one carve-out that keeps ADR-005 intact: any repair under `ai-agents/wiki-vault/` routes to `fkit-wiki`, never the producer**
- [[tasks/sprint-4-ship-the-use-ready-self-healing-update]] — the board whose eight closes were all producer-written and all carry the honesty marker this ADR §5 kept
- [[tasks/the-2026-08-13-vault-resync-chain]] — six wiki rows that were **flagged ready, never self-closed**, this rule working as ruled
- [[tasks/the-2026-08-14-retroactive-review-corrections]] — ⚠️ *Added 2026-08-14:* tasks `0291` and `0295`, two more wiki rows the librarian **flagged complete and did not close**; a producer closed both on 2026-08-14, and both carry the `(agent-closed — not owner-verified)` marker §5 kept
- [[tasks/the-2026-08-15-done-in-fact-wiki-closes]] — ⚠️ *Added 2026-08-22:* tasks `0206` and `0238`, two `fkit-wiki`-owned rows a **producer** closed on a triage verdict — ⚠️ **while this vault's own last word on both was `partial — not ready to close`**
- [[tasks/repair-the-three-decay-shapes-across-the-open-backlog-briefs]] — ⚠️ *Added 2026-08-22:* task `0306`, whose seven residuals each name an owed follow-up brief and each say ⛔ **"this step did not file it; filing is producer-only"** — this ADR working as intended, and the reason four owner-ruled follow-ups left the run unfiled
- [[tasks/widen-task-done-to-repair-a-brief-that-contradicts-a-landed-close]] — *added 2026-08-29:* `0229`, a second owner-only exception in the mover's step 1, verified not to widen this ADR's grant
- [[tasks/build-wiki-flag-convention-test]] — *added 2026-08-29:* `0154`, which pins the wiki flag clause this ADR is the reason for — ⭐ **and whose triage misread that clause as contradicting this ADR**
- [[tasks/fix-the-scaffold-producer-row-fkit-task-brief-omission]] · [[tasks/repair-the-moved-folders-own-self-locators-in-task-done]] · [[tasks/record-that-0250-discharged-0188s-d1-and-warn-off-the-reordering]] — *added 2026-08-29:* `0250` (a coder that could not move its own follow-up's folder), `0325` (the self-locator rule inside the mover), and `0324` (⛔ **agent-closed by a spawned producer — the ruling authorized the work, not a verification of it**)
- [[decisions/adr-044-build-role-follows-the-deliverables-skill-vault-rows-skip-at-step-1]] — *added 2026-08-29:* the ADR whose Decision 3 keeps **Close producer-only** unchanged, and whose skip rule rests on this ADR's *"the wiki stays wiki-only"* clause
- [[tasks/write-the-durable-citation-anchors-convention-page]] — *added 2026-08-29 (lint):* `0171`, whose follow-up filings it could not make itself — filing is producer-only
- *Added 2026-09-10 (sync `cf289c2`→`b4a1a52`):* [[tasks/clean-the-in-scope-broken-link-red-set]] — task `0355`, cancelled — the red set measured 0 · [[tasks/sprint-7-stop-manufacturing-record-repair-rows]] — Sprint 7, the board that attacked the record-repair rate (archived 2026-09-08) · [[tasks/sweep-a-the-citation-rot-class-one-verified-pass]] — task `0356`, Sweep A — the citation-rot class in one pass · [[tasks/sweep-b-the-single-site-correction-notes]] — task `0357`, Sweep B — the single-site correction notes
- *Added 2026-09-16 (sync `b4a1a52`→`81f1429`):* [[decisions/adr-048-a-half-landed-close-gets-a-producer-only-reconcile-mode-that-never-upgrades-the-marker]] — ⛔ **the ADR that WIDENS this one's stated limit by name.** Its producer-only reconcile mode inherits Decision 1's rule and needs no new grant, but an out-of-procedure or forged landed value now gets a mover-shaped record; the widening is accepted and carries a mandatory disclosure · [[decisions/adr-047-a-sprint-has-an-explicit-status-and-current-means-every-in-progress-sprint]] — the sprint movers, which inherit this ADR's identity separation and its §5 agent-closed marker
- *Added 2026-09-16 (sync `b4a1a52`→`c59f4d7`):* [[tasks/build-the-producer-only-sprint-movers]] — task `0341`: ⭐ **this rule applied to SPRINTS**; the mover set grew from two to four, producer-only from the first line
- *Added 2026-09-16 (sync `b4a1a52`→`c59f4d7`):* [[tasks/decide-the-sanctioned-repair-path-for-a-half-landed-close]] — task `0134` → ADR-048, which **widens this ADR's named limit** by name
- *Added 2026-09-16 (sync `b4a1a52`→`c59f4d7`):* [[tasks/sprint-8-give-sprints-the-lifecycle-tasks-already-have]] — the board whose four hard rules open with this one
- *Added 2026-09-16 (sync `b4a1a52`→`c59f4d7`):* [[tasks/record-the-sprint-lifecycle-adr-047]] — task `0337`: ⭐ **SD-3 applied this ADR's reasoning to sprints** — the closing identity separated from the doing identity, role-gating is not prevention, and the marker stays prose
- *Added 2026-09-16 (sync `b4a1a52`→`c59f4d7`):* [[tasks/give-the-task-movers-a-step-for-the-named-exempt-keys]] — task `0381`: ⚠️ **a spawned producer running a mover cannot edit the coder-owned test file the fix needs** — so the option had to say what the producer does instead
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`):* [[tasks/tidy-fkits-documents-after-adr-052-machine-paths-stale-pointers-adr-049-oqs]] — `0472`, the R6 correction of the addendum's causal story and the R7 note on `0014`
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`):* [[tasks/align-conventions-readme-enforcement-item-live-vs-scaffold]] — `0014`, whose status R7 corrected
- *Added 2026-10-10 (sync `3915417`→`79a7dbf`):* [[decisions/adr-053-owner-involvement-capture-closed-format-launcher-only-hook-log]] — `proposed`: its summary line is written by the producer in `/fkit-task-done`, inside this ADR's producer-only close
