# Set the project's owner communication language from the Lead

## ID
0548

## Sprint
Sprint 12

## Priority
P17

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

The owner wants to choose once which language FKit uses with them in a project. English is the default, including for existing projects with no saved preference. Today the launcher supplies role-specific greetings and instructions. Codex owner forms and the turn-completion hook also contain English text, including the literal `What's next?`. A change confined to the Lead's replies would leave owner questions and worker handoffs inconsistent.

## What to build

- Expose a discoverable language skill in the interactive Lead session, suggested name `fkit-language`. The owner can select `$fkit-language` from the Codex skill picker or invoke its slash form on a supported interface. Show the current language and ask which language to use. Offer English and Russian and accept another language by name. Use chat when forms are unavailable. Cancelling or dismissing leaves the previous preference in effect.
- Persist the choice per project. Acknowledge a successful selection in the chosen language and use it for the active Lead's subsequent replies. Apply it on later launches, including the first greeting, in all owner-facing roles and when relaying a newly consulted worker's results or questions. Reopening the skill allows the owner to change it again.
- Cover FKit-authored explanations, questions, decision choices and next-step prompts. Preserve the meaning and effects of built-in choices such as asking for an explanation, entering a custom answer and cancelling. Maintain machine-readable markers and the turn-completion contract. Preserve commands, paths, IDs, code, quoted evidence and the original wording wherever a verbatim relay is required. A localized explanation can accompany a required original.
- The preference governs conversation. It does not trigger translation of project files or change their established authoring language. FKit's global settings, the host CLI's interface language, and third-party UI translations are outside scope.

## Verification steps

1. Open a new project and an existing project with settings but no language preference. Check that both greet and reply in English and that the existing project's other settings still work.
2. From the Lead's picker choose Russian. Verify that the acknowledgement, next reply, question and decision choices use Russian in the same session. Open the skill again and cancel. Check that Russian remains selected. Exercise both a supported form and the chat fallback, including entering a language other than the two suggested choices.
3. Relaunch the first project. Check a direct role greeting and a Lead consultation that relays a worker's result and a decision. Confirm the selected language reaches each owner-facing exchange. Check an actual next-step prompt with the completion hook enabled and verify the turn can finish normally.
4. Inspect a response containing a command, path, task ID, machine marker and a required verbatim quote. Verify each against its original and review the project's files for unintended translations.
5. Start a second project with no preference while the first uses another language. Verify the second still uses English. Switch the first back to English, relaunch it, and verify both its greeting and its saved choice.

## Notes

- **Depends on:** nothing
- The selection and its use by the roles form one deliverable. An owner can verify the setting by carrying on a conversation immediately and after a restart.
- Relevant contracts are the role skill registry, Codex role instructions and greeting, owner forms, turn-completion hook, and [asking the owner](../../../knowledge-base/conventions/asking-the-owner.md).
- P17 is the append rank at filing. On merit this belongs directly below 0547, whose diagnostics address an observed sprint failure.
