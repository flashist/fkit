---
name: fkit-heal
description: Ask the producer to check the project structure and report any repairs.
---

For a structure check, call `delegate_task` with `fkit_role: "producer"`.
Ask the producer to load `fkit-heal` and run its read-only check in the
current project. Pass the owner's arguments exactly. Relay the report here.

If the owner asks to apply repairs, direct them to run `fkit-terminal producer`
in the project and enter `/fkit-heal` there. The producer presents the exact
proposed changes for approval in that live session. Never delegate a repair
or treat the shortcut as approval.
