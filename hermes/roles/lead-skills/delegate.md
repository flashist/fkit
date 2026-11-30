---
name: {skill}
description: Ask the {role} to run /{skill} for this project.
---

Call `delegate_task` with `fkit_role: "{role}"`. Ask the {role} to load
`{skill}` in its own profile and follow the procedure in the current project.
Pass the owner's arguments exactly, including paths, flags and quoted text.
Include the relevant conversation context and any approval already given.
Respect the procedure's approval and role requirements throughout.

Wait for the {role}'s response. Relay required decisions to the owner and
carry the answer back to the {role}. Return the result in this chat with
the procedure's required format, markers and caveats. Report a failed
handoff to the owner.
