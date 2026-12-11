// Child stderr may contain credentials or private endpoints; relay only recognized error categories.
export function startupDiagnostic(code, stderr, output) {
  if (code === 0 || output.trim()) return null;
  if (/error: the argument '--approve-for-me' cannot be used with '--sandbox/.test(stderr)) return 'CLI argument conflict: --approve-for-me already selects workspace-write; omit --sandbox.';
  if (/unexpected argument|unrecognized (?:option|argument)/i.test(stderr)) return 'CLI rejected a launch argument. Check the installed Codex version and launcher compatibility.';
  if (/error (?:loading|parsing)|failed to (?:load|parse).*config|invalid.*configuration/i.test(stderr)) return 'Codex could not load its configuration. Inspect configuration locally; private diagnostics were withheld.';
  if (/required.*mcp|mcp.*required|mcp.*failed to (?:start|initialize)/i.test(stderr)) return 'A required MCP server failed to initialize. Inspect local server configuration; private diagnostics were withheld.';
  return 'Codex returned no usable response. Cause unknown. Inspect the session locally; private diagnostics were withheld.';
}

const reasonText = {
  deadline: 'Consult timed out',
  cancelled: 'Consult cancelled',
  shutdown: 'Parent server shut down',
  'output-limit': 'Consult output limit exceeded',
  'preparation-failure': 'Consult preparation failed',
  'launch-failure': 'Worker launch failed',
  'exit-failure': 'Worker exited unsuccessfully',
  success: 'Consult result',
};

export function consultDiagnostic(summary) {
  const { id, reason, degraded, snapshot, response, code, signal, category } = summary;
  if (reason === 'success' && response !== 'absent' && !degraded && !category) return null;
  const parts = [category && reason === 'success' ? category : reasonText[reason] ?? reasonText['exit-failure'], `run ${id}`];
  if (Number.isSafeInteger(code)) parts.push(`exit code ${code}`);
  if (signal) parts.push(`signal ${signal}`);
  if (snapshot) {
    parts.push(`deadline ${snapshot.deadlineMs} ms`);
    parts.push(snapshot.last ? `last observed work ${snapshot.last.event} (${snapshot.last.role} ${snapshot.last.id}) ${snapshot.last.ageMs} ms before expiry` : 'last observed work unknown');
    for (const [key, label] of [['completed', 'completed'], ['outstanding', 'outstanding']]) {
      const known = snapshot[key].map(call => `${call.role} ${call.id}`).join(', ');
      parts.push(`${label}: ${snapshot.complete ? snapshot[key].length : 'unknown'}${known ? ` (observed: ${known})` : ''}`);
    }
    if (snapshot.unplaced.length) {
      const seen = snapshot.unplaced.map(call => `${call.role} ${call.id} (${call.completed ? 'settled' : 'started'})`);
      parts.push(`nested observations with unknown cutoff timing: ${seen.join(', ')}`);
    }
    parts.push(`final response at expiry: ${snapshot.response}`, 'pause cause unknown');
  } else {
    parts.push(`final response: ${response ?? 'unknown'}`);
    if (category && reason !== 'success') parts.push(category);
  }
  if (degraded || snapshot?.complete === false) parts.push('timeline coverage incomplete');
  return parts.join('; ');
}
