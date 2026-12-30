// A deny missing hookEventName silently fails open. Check the JSON even on exit 0 (ADR-018).
//
// ⚠️ Invoked as `bash <path>`, never `./<path>` — same reasoning as dashboard-contract.test.js
// (ADR-017 rule 2): the exec bit is not guaranteed to survive the install/copy chain.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { REPO } from './harness.mjs';

// prove-red points FKIT_SKILL_OWNERSHIP_HOOK at a copy so the hook loads that copy’s skills-for-role.sh.
// ⚠️ Announce a non-default script to stderr, same reasoning as harness.mjs's FKIT_LAUNCHER guard: a
// stale inherited env var would otherwise make `npm test` silently test the wrong file and report green.
const DEFAULT_SCRIPT = join(REPO, 'claude', 'skill-ownership-hook.sh');
const SCRIPT = process.env.FKIT_SKILL_OWNERSHIP_HOOK || DEFAULT_SCRIPT;
if (SCRIPT !== DEFAULT_SCRIPT) {
  process.stderr.write(`[skill-ownership-hook.test.js] ⚠ testing NON-default script via FKIT_SKILL_OWNERSHIP_HOOK: ${SCRIPT}\n`);
}

function run(payload) {
  const r = spawnSync('bash', [SCRIPT], { input: payload, encoding: 'utf8' });
  return { code: r.status, out: r.stdout || '', err: r.stderr || '' };
}

function assertDeny(r, label) {
  assert.equal(r.code, 0, `expected deny-via-exit-0, got exit ${r.code} (stderr: ${r.err})`);
  let parsed;
  try {
    parsed = JSON.parse(r.out.trim());
  } catch (e) {
    assert.fail(`${label}: deny stdout is not valid JSON: ${JSON.stringify(r.out)} (${e.message})`);
  }
  const out = parsed.hookSpecificOutput;
  assert.ok(out, `${label}: missing hookSpecificOutput in deny stdout: ${r.out}`);
  assert.equal(out.hookEventName, 'PreToolUse', `${label}: wrong/missing hookEventName`);
  assert.equal(out.permissionDecision, 'deny', `${label}: wrong/missing permissionDecision`);
}

// Both decisions exit 0. Only an allow leaves stdout empty.
function assertAllow(r, label) {
  assert.equal(r.code, 0, `${label}: expected allow, got exit ${r.code} (stderr: ${r.err})`);
  assert.equal(r.out.trim(), '', `${label}: expected allow (empty stdout), but got a decision on stdout: ${r.out}`);
}

function payload({ agentType, agentId, toolName = 'Skill', skill }) {
  const fields = [];
  fields.push('"session_id":"test-session"');
  fields.push('"transcript_path":"/tmp/transcript.jsonl"');
  fields.push('"cwd":"/tmp/test-project"');
  fields.push('"permission_mode":"default"');
  if (agentId !== undefined) fields.push(`"agent_id":"${agentId}"`);
  if (agentType !== undefined) fields.push(`"agent_type":"${agentType}"`);
  fields.push('"effort":{"level":"high"}');
  fields.push('"hook_event_name":"PreToolUse"');
  fields.push(`"tool_name":"${toolName}"`);
  fields.push(`"tool_input":{"skill":"${skill}"}`);
  return `{${fields.join(',')}}`;
}


// The hook sees agent_type but no depth field. The same ownership rule must apply to a
// top-level session and a leaf two hops deep (see the hook header).



test('reviewer owns fkit-stateful-review -> allow', () => {
  const r = run(payload({ agentType: 'fkit-reviewer', skill: 'fkit-stateful-review' }));
  assertAllow(r, 'reviewer x fkit-stateful-review');
});

test('reviewer owns fkit-review -> allow', () => {
  const r = run(payload({ agentType: 'fkit-reviewer', skill: 'fkit-review' }));
  assertAllow(r, 'reviewer x fkit-review');
});

test('coder owns fkit-plan-task -> allow', () => {
  const r = run(payload({ agentType: 'fkit-coder', skill: 'fkit-plan-task' }));
  assertAllow(r, 'coder x fkit-plan-task');
});

test('coder owns fkit-task-ship-loop -> allow (task 53 / ADR-019)', () => {
  const r = run(payload({ agentType: 'fkit-coder', skill: 'fkit-task-ship-loop' }));
  assertAllow(r, 'coder x fkit-task-ship-loop');
});

test('a non-coder role does NOT own fkit-task-ship-loop -> deny (ADR-019: coder-only is what authorizes autonomy)', () => {
  const r = run(payload({ agentType: 'fkit-producer', skill: 'fkit-task-ship-loop' }));
  assertDeny(r, 'producer x fkit-task-ship-loop');
  assert.match(r.err, /does not own skill 'fkit-task-ship-loop'/);
});

test('lead owns fkit-sprint-ship-loop -> allow (task 0112 / ADR-032: lead is the sprint conductor)', () => {
  const r = run(payload({ agentType: 'fkit-lead', skill: 'fkit-sprint-ship-loop' }));
  assertAllow(r, 'lead x fkit-sprint-ship-loop');
});

test('a non-lead role does NOT own fkit-sprint-ship-loop -> deny (ADR-032: lead-only is what authorizes the conductor)', () => {
  const r = run(payload({ agentType: 'fkit-coder', skill: 'fkit-sprint-ship-loop' }));
  assertDeny(r, 'coder x fkit-sprint-ship-loop');
  assert.match(r.err, /does not own skill 'fkit-sprint-ship-loop'/);
});

test('a spawned subagent identity (agent_id present) is honored the same as a session', () => {
  const r = run(payload({ agentType: 'fkit-reviewer', agentId: 'abc123', skill: 'fkit-stateful-review' }));
  assertAllow(r, 'subagent identity honored');
});

// Universal skills come from each role's skills_for_role() list without a hook bypass.

for (const role of ['lead', 'producer', 'coder', 'architect', 'reviewer', 'adversarial-reviewer', 'wiki']) {
  for (const universal of ['fkit-team', 'fkit-query']) {
    test(`universal skill ${universal} is allowed for ${role}`, () => {
      const r = run(payload({ agentType: `fkit-${role}`, skill: universal }));
      assertAllow(r, `${role} x ${universal}`);
    });
  }
}



test('architect owns fkit-survey-project (the old CONSULT_SKILLS case) -> allow', () => {
  const r = run(payload({ agentType: 'fkit-architect', skill: 'fkit-survey-project' }));
  assertAllow(r, 'architect x fkit-survey-project');
});

test('a non-fkit-* skill is allowed regardless of role', () => {
  const r = run(payload({ agentType: 'fkit-coder', skill: 'dataviz' }));
  assertAllow(r, 'non-fkit-* skill out of scope');
});


test('coder does NOT own fkit-review -> deny, the original bug this task fixes', () => {
  const r = run(payload({ agentType: 'fkit-coder', skill: 'fkit-review' }));
  assertDeny(r, 'coder x fkit-review');
  assert.match(r.err, /does not own skill 'fkit-review'/);
});

test('coder does NOT own fkit-stateful-review -> deny', () => {
  const r = run(payload({ agentType: 'fkit-coder', skill: 'fkit-stateful-review' }));
  assertDeny(r, 'coder x fkit-stateful-review');
});

test('producer does NOT own fkit-review -> deny', () => {
  const r = run(payload({ agentType: 'fkit-producer', skill: 'fkit-review' }));
  assertDeny(r, 'producer x fkit-review');
});

test('missing agent_type entirely -> deny (an unrolled plain `claude` session)', () => {
  const raw = '{"session_id":"x","hook_event_name":"PreToolUse","tool_name":"Skill","tool_input":{"skill":"fkit-review"}}';
  const r = run(raw);
  assertDeny(r, 'missing agent_type');
  assert.match(r.err, /no agent_type/);
});

test('agent_type present but not an fkit-* agent -> deny for an fkit-* skill', () => {
  const r = run(payload({ agentType: 'some-other-agent', skill: 'fkit-review' }));
  assertDeny(r, 'non-fkit agent_type');
  assert.match(r.err, /not an fkit-\* agent/);
});


// THE FOUR MOVERS (ADR-033, task 0124 — REVERSING ADR-025; the two SPRINT movers added by ADR-047 §4,
// task 0341).
//
// ADR-033 limits the closing identity. A caller can still spawn a producer to close.
// Missing agent_type must fail closed for fkit-* skills. The agent-closed marker is a prose rule.


// Registration precedes initialization of `MOVERS`. Its temporal dead zone requires
// a separate literal here. Keep the two lists in step by hand.

for (const mover of ['fkit-task-done', 'fkit-task-cancelled', 'fkit-sprint-done', 'fkit-sprint-cancelled']) {
  test(`producer owns ${mover} -> allow (ADR-033: the producer is the ONLY role that may close)`, () => {
    const r = run(payload({ agentType: 'fkit-producer', skill: mover }));
    assertAllow(r, `producer x ${mover}`);
  });

  // Task 0124 reversed the task-mover grants (ADR-033); sprint movers shipped producer-only (ADR-047 §4).
  // Keep the named reversal regressions alongside the matrix to pin the specific ownership-denial reason.


  for (const role of ['lead', 'coder', 'architect', 'reviewer', 'wiki']) {
    test(`${role} does NOT own ${mover} -> deny (ADR-033 reverses ADR-025: closes route through the producer)`, () => {
      const r = run(payload({ agentType: `fkit-${role}`, skill: mover }));
      assertDeny(r, `${role} x ${mover}`);
      assert.match(r.err, new RegExp(`does not own skill '${mover}'`));
    });
  }

  test(`adversarial-reviewer does NOT own ${mover} -> deny (owner ruling: findings-only)`, () => {
    const r = run(payload({ agentType: 'fkit-adversarial-reviewer', skill: mover }));
    assertDeny(r, `adversarial-reviewer x ${mover}`);
  });

  test(`${mover} with NO agent_type -> deny (unrolled session must not move task files)`, () => {
    const raw = `{"session_id":"x","hook_event_name":"PreToolUse","tool_name":"Skill","tool_input":{"skill":"${mover}"}}`;
    const r = run(raw);
    assertDeny(r, `no agent_type x ${mover}`);
    assert.match(r.err, /no agent_type/);
  });

  test(`${mover} from a non-fkit agent_type -> deny`, () => {
    const r = run(payload({ agentType: 'some-other-agent', skill: mover }));
    assertDeny(r, `non-fkit agent_type x ${mover}`);
    assert.match(r.err, /not an fkit-\* agent/);
  });
}

test('malformed / non-JSON payload -> deny, not a crash', () => {
  const r = run('not even json {{{');
  assertDeny(r, 'malformed payload');
});

test('empty payload -> deny', () => {
  const r = run('');
  assertDeny(r, 'empty payload');
  assert.match(r.err, /empty hook payload/);
});

test('missing tool_input.skill -> deny', () => {
  const raw = '{"agent_type":"fkit-coder","hook_event_name":"PreToolUse","tool_name":"Skill","tool_input":{}}';
  const r = run(raw);
  assertDeny(r, 'missing tool_input.skill');
  assert.match(r.err, /tool_input\.skill/);
});

test('a tool_name other than Skill reaching this hook -> deny, defensively (matcher misconfiguration)', () => {
  const raw = '{"agent_type":"fkit-coder","hook_event_name":"PreToolUse","tool_name":"Bash","tool_input":{"command":"ls"}}';
  const r = run(raw);
  assertDeny(r, 'wrong tool_name reaching the hook');
});


// `skills_for_role()` defines a security boundary: test every listed role–skill pair (0052 review R3).
// Representative spot checks can miss accidental grants.


// ⚠️ HARD-CODED ON PURPOSE (mirrors ADR-014 §5, the old Group B's own warning): OWNED is a maintained
// MIRROR of skills_for_role(), not derived from it. A test whose oracle is the implementation tests
// nothing — a role accidentally mis-scoped to (or dropped from) a skill in skills-for-role.sh must
// move THIS table out of sync with reality and go red, not silently agree with whatever shipped.


const UNIVERSE = [
  'fkit-adversarial-review', 'fkit-design-spec', 'fkit-evaluate-approach', 'fkit-heal',
  'fkit-initiate-project',
  'fkit-inspect', 'fkit-plan-task', 'fkit-process-review', 'fkit-process-stateful-review',
  'fkit-dumb-down', 'fkit-html-info', 'fkit-open-questions-interview',
  'fkit-query', 'fkit-record-decision', 'fkit-reduce-comments', 'fkit-review', 'fkit-stateful-review', 'fkit-status',
  'fkit-sprint-cancelled', 'fkit-sprint-done',
  'fkit-survey-project', 'fkit-task-cancelled', 'fkit-task-done', 'fkit-task-brief',
  'fkit-task-ship-loop', 'fkit-team',
  'fkit-wiki-ingest', 'fkit-wiki-lint', 'fkit-wiki-sync',
];

// ADR-047 §4 applies ADR-033’s reasoning verbatim to sprint movers.

// The TASK movers were producer-only until 2026-07-19, ADR-025 granted them to every role but the
// adversarial reviewer, and ADR-033 takes that back knowingly: close authority re-consolidates in the
// one role whose job is the lifecycle, and the ADR-018 hook makes it structural rather than prose.
// The SPRINT movers have no such history — they shipped producer-only and were never granted to any
// other role. ADR-033 §2–4 separates routing from authority to close.
// If prose and the ownership mapping disagree in either direction, the mapping wins. Fix the prose.


// ⚠️ `MOVERS` is now FOUR names, and it still appears on EXACTLY ONE role. That is the invariant, not
// an accident of editing: spreading any of the four into a second role's list is the precise mistake
// this table exists to catch.
const MOVERS = ['fkit-task-done', 'fkit-task-cancelled', 'fkit-sprint-done', 'fkit-sprint-cancelled'];

const OWNED = {
  // No movers: the sprint ship-loop's driver spawns @fkit-producer per shipped task (ADR-033 §4).
  // (`fkit-sprint-ship-loop` itself is absent from UNIVERSE above, so it is not mirrored here either
  // — pre-existing gap, not this task's to close; the two spot tests above cover that pair.)
  lead: ['fkit-team', 'fkit-query', 'fkit-open-questions-interview', 'fkit-dumb-down', 'fkit-html-info'],
  // fkit-heal: the read-only structure check (task 0245) — producer-owned per the owner's 2026-08-06
  // Q4 ruling ("Yes, producer"); the same custodianship as the task lifecycle and board hygiene.
  producer: ['fkit-team', 'fkit-query', 'fkit-open-questions-interview', 'fkit-dumb-down', 'fkit-html-info', 'fkit-initiate-project', 'fkit-task-brief', ...MOVERS, 'fkit-status', 'fkit-heal'],
  // No movers: the coder ship-loop's terminal act is a producer route, not a self-close (ADR-033 §3).
  coder: ['fkit-team', 'fkit-query', 'fkit-open-questions-interview', 'fkit-dumb-down', 'fkit-html-info', 'fkit-plan-task', 'fkit-process-review', 'fkit-process-stateful-review', 'fkit-task-ship-loop', 'fkit-reduce-comments'],
  architect: ['fkit-team', 'fkit-query', 'fkit-open-questions-interview', 'fkit-dumb-down', 'fkit-html-info', 'fkit-survey-project', 'fkit-inspect', 'fkit-design-spec', 'fkit-evaluate-approach', 'fkit-record-decision'],
  reviewer: ['fkit-team', 'fkit-query', 'fkit-open-questions-interview', 'fkit-dumb-down', 'fkit-html-info', 'fkit-review', 'fkit-stateful-review'],
  // NOT the movers — deliberate owner ruling (2026-07-19), not an omission. Findings-only contract,
  // restricted Codex allowlist (ADR-022).

  'adversarial-reviewer': ['fkit-team', 'fkit-query', 'fkit-adversarial-review'],
  // No movers: the wiki leaves task moves to Producer and FLAGS completion for the producer to close (ADR-033 §2).
  wiki: ['fkit-team', 'fkit-query', 'fkit-open-questions-interview', 'fkit-dumb-down', 'fkit-html-info', 'fkit-wiki-ingest', 'fkit-wiki-lint', 'fkit-wiki-sync'],
};

for (const role of Object.keys(OWNED)) {
  const owned = new Set(OWNED[role]);
  for (const skill of UNIVERSE) {
    const shouldAllow = owned.has(skill);
    test(`matrix: ${role} × ${skill} -> ${shouldAllow ? 'allow' : 'deny'}`, () => {
      const r = run(payload({ agentType: `fkit-${role}`, skill }));
      if (shouldAllow) {
        assertAllow(r, `${role} × ${skill}`);
      } else {
        assertDeny(r, `${role} × ${skill}`);
      }
    });
  }
}







test('every deny path resolves via the full JSON deny shape, never a bare/partial one', () => {
  const cases = [
    '',
    'garbage',
    '{"agent_type":"fkit-coder","hook_event_name":"PreToolUse","tool_name":"Skill","tool_input":{"skill":"fkit-review"}}',
    '{"hook_event_name":"PreToolUse","tool_name":"Skill","tool_input":{"skill":"fkit-review"}}',
  ];
  for (const c of cases) {
    assertDeny(run(c), `case ${JSON.stringify(c)}`);
  }
});

// Keep a named regression test for `hookEventName` even though assertDeny() checks it
// per case, so weakening the helper cannot silently lose this fail-open guard.


test('a deny is never signalled by a malformed/partial JSON shape that a real Claude Code would ignore', () => {
  const r = run(payload({ agentType: 'fkit-coder', skill: 'fkit-review' }));
  assert.equal(r.code, 0);
  const parsed = JSON.parse(r.out.trim());
  assert.equal(parsed.hookSpecificOutput.hookEventName, 'PreToolUse');
  assert.equal(parsed.hookSpecificOutput.permissionDecision, 'deny');
  assert.ok(typeof parsed.hookSpecificOutput.permissionDecisionReason === 'string' &&
    parsed.hookSpecificOutput.permissionDecisionReason.length > 0, 'reason should be a non-empty string');
});
