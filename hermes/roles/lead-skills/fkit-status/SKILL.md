---
name: fkit-status
description: Ask the producer for the project's sprint status and show the report in this chat.
---

Call `delegate_task` with `fkit_role: "producer"`. Ask the producer to run its
`fkit-status` procedure in the current project. Pass through the owner's
arguments exactly, including any sprint name or report option. A bare
`/fkit-status` requests the producer's default report for all active sprints.

Wait for the producer and relay the complete report in this chat, preserving
its tables, decisions, and next steps. If delegation fails, tell the owner
what failed.
