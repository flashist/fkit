---
name: fkit-initiate-project
description: Start the lead's guided project onboarding, or request a new interview with --fresh.
---

Use the onboarding flow in the lead role instructions, not the generic delegation flow.
Keep the owner's original request and collect only missing or ambiguous product answers in
this chat. In normal mode, read the project and any saved `.fkit/intake.md` first. Honor an
explicit `--fresh` even in an initialized project: earlier intake and documents are background,
not answers to the new interview.

Before dispatching any onboarding worker, explain the project documents the workers will
write and ask with `clarify`: “Start onboarding and let the workers write these project
documents?” Offer `Continue setup` (recommended), `Skip setup`, and
`Explain more, then ask again` last. The command, `--fresh`, saved intake, silence, and
requests for explanation are not consent. If `clarify` is unavailable or the owner skips,
do not dispatch. Keep the original request available so work can continue without onboarding.

After explicit confirmation, follow the lead's baseline and checkpoint instructions and
use `delegate_task` with `fkit_role: "producer"`. Ask the producer to load its own
`fkit-initiate-project` procedure. Pass the original request, onboarding mode and current
answers, plus the owner's exact approval words, date, channel, project and attempt. Reuse
approval only for ordinary continuation of the same attempt, not a new attempt or a conflict
decision. Wiki ingestion requires separate opt-in. The lead retains the owner conversation
and follows its checkpoint and skip rules on every resume.
