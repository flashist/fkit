## Verification before launch

- Run permitted unattended checks through the project's existing verification workflow. During
  planning, identify any check that opens windows, plays sound, controls a live app, or depends on
  human observation. Include the required evidence and any owner participation in the plan brief.
- Before an interactive check launches, identify the exact revision and target, the actions and
  cleanup, the operator and control session, the project and native tool approval routes, and the
  observer and evidence. Confirm both the operator and observer are ready for this run. For an
  audible check, confirm someone can hear the actual output and knows when to listen.
- Prefer an agent operating through supported controls. If a native tool needs a live approval,
  place that action in an owner-facing session that can surface the prompt, with the owner present
  to answer it. A worker can still prepare the target, perform supported unattended actions, and
  collect evidence. If the live route is unavailable, agree on owner operation, a supported check
  that produces equivalent evidence, or deferral before launching.
- In the owner-facing session, use `clarify` ahead of launch for any missing owner decision,
  participation, or project consent. Say what will happen, who does what, what the owner will
  observe, and when. Reuse existing consent within its scope and handle any native tool prompt
  through its own approval route when it appears.
- Run `fkit_verification_preflight` before launching the interactive check. For a delegated handoff
  that launches or runs it, include the same setup as `fkit_verification` on the `delegate_task`
  item, and state the worker's assigned actions in `context`. A result of `setup complete` checks
  the declared setup. Tool permissions and owner readiness come from the actual session and owner.
  If a prerequisite is missing, hold that check and continue other permitted checks. Record the
  evidence observed and any remaining verification gap.
