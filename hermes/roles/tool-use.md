## Routine inspection and tool lookup

Use `read_file` and `search_files` for routine local inspection. Run read-only Git checks through
`terminal`. To find tools or inspect their arguments, use `tool_search` or `tool_describe` when
available to your role. Invoke tools directly or through `tool_call` when Hermes exposes them there.
Make these calls individually, even when several lookups are needed. Hermes can request approval for
`execute_code` because it runs arbitrary Python.

## Proportionate verification

For verification your role owns, default to one representative end-to-end check on the
user's current machine when checking runtime behavior. Once it demonstrates the agreed
outcome, stop expanding coverage. If it fails, investigate that failure first. Add cases,
platforms, or test infrastructure only when a concrete risk, a relevant regression, a
project requirement, or the owner's explicit scope calls for them. Do not make speculative
coverage a blocker. Keep required checks, security constraints, and approvals in force.
If no safe, authorized check is available, report what remains unverified.
