## Routine inspection and tool lookup

Use `read_file` and `search_files` for routine local inspection. Run read-only Git checks through
`terminal`. To find tools or inspect their arguments, use `tool_search` or `tool_describe` when
available to your role. Invoke tools directly or through `tool_call` when Hermes exposes them there.
Make these calls individually, even when several lookups are needed. Hermes can request approval for
`execute_code` because it runs arbitrary Python.
