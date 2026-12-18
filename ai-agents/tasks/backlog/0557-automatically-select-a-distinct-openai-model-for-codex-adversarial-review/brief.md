# Automatically select a distinct OpenAI model for Codex adversarial review

## ID
0557

## Sprint
Backlog

## Priority
Unscheduled

## Status
🔲 Backlog

## Owner
fkit-coder

## Context

The owner has access to OpenAI through the installed Codex CLI. They want FKit to choose a
different model for each adversarial code review from the one that wrote the changes, without
asking them to choose models. The second opinion must also remain distinct from the primary
reviewer. The coder and primary reviewer may share a model.

As documented in `codex/README.md` under Model selection, roles can all inherit the CLI default.
`codex/settings.mjs` resolves project defaults and role overrides. When both review model IDs
are null, `reviewSettings` in `codex/models.mjs` skips complementary selection. Otherwise it can
pick from the bundled catalog, avoiding selected coder and reviewer IDs. An explicit adversarial
override wins. Catalog membership alone does not prove account access.

`codex/server.mjs` compares the second worker's reported model with the caller's selection and
the effective coder setting. An unknown coder alone does not force a partial result. Settings
can differ from the models that actually wrote and reviewed this diff.

## What to build

- For each Codex code review, including repeat rounds and projects with no model IDs, let
  Lead/FKit automatically choose an available OpenAI model through the installed Codex CLI.
  Exclude the actual authoring model for the changes under review and the actual primary
  reviewer model. Apply the choice to the real adversarial worker. No fixed pair, owner
  prompt, saved settings change or fallback to another provider.
- Preserve explicit role settings and distinguish a pinned adversarial model or explicit CLI
  default from an absent override. Honor a compatible override. Report a conflicting or
  unavailable override as partial without silently replacing it. In automatic mode, if a
  candidate is inaccessible, use another eligible model when available.
- Keep `fkit_adversarial` reviewer-only. The second pass stays a fresh, read-only leaf.
  Report requested and runtime-confirmed identities separately for the relevant runs, tied to
  this review and its changes. Require a usable response and confirmed distinctness from both
  models. Different aliases, effort levels or processes alone prove nothing.
- For shared or unverifiable identities, no eligible model or an unusable pass, preserve
  grounded findings, explain the reason and put `[NOT model-diverse — INCOMPLETE]` above
  findings. Keep `🟡 Partial review — Codex unavailable` and the owner-only close decision.
  Preserve the separate behavioral evidence requirement for measured coverage. Update the
  Codex model selection guidance to match.

## Verification steps

1. In an isolated project with no model IDs, have a coder produce a change and a reviewer
   request the real pass through installed Codex. With both on A and B accessible, observe B
   running read-only, usable output and evidence for all three identities. Check no model
   prompt or settings change. Record any unavailable live coverage explicitly.
2. Repeat with author A, reviewer B and eligible C. Verify C runs. Change the author or
   available set for a new round and verify selection follows that round. Simulate a denied
   first choice with another eligible model and verify the successful worker's identity.
3. Exercise inherited settings, explicit CLI default, a compatible pin and pins matching
   either excluded model. Compare worker requests with actual identities. Include a changed
   coder setting after authorship and a different requested ID resolving to the same model.
   Verify compatible choices work and overrides stay intact.
4. Exercise unknown identity for each role, no accessible alternative, an unavailable pin
   and failed or empty output. For each unresolved case and each collision, verify the reason,
   banner, partial verdict, no provider switch and no automatic closure. Verify a non-reviewer
   cannot request the pass and a reasoning-only result never claims measured coverage.

## Notes

- **Depends on:** nothing
- **Blocks:** nothing
- Scope is Codex adversarial review of changes. Leave plan review (0546), sandbox policy
  (ADR-042 and 0273), other runtimes and unrelated roles unchanged.
