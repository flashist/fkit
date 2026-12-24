

// SCOPE: ADR-014 §2 fenced fkit's test scope at "exactly two things" (the argv handed to `claude`, and
// the skillOverrides map). ADR-017 rule 4 WIDENS that fence to a third: the stdout contract of a
// shipped skill executable.


// Fixture trees isolate the stdout contract from models, authentication and the network.


// ⚠️ DELIBERATELY NOT ROUTED THROUGH THE LAUNCHER. harness.mjs's makeProject() spawns fkit-claude.sh
// and stubs `claude` on PATH. Going through `exec claude` would test the wrong boundary
// (2026-07-16-design-deterministic-dashboard-for-fkit-status.md §7, Harness caveat).


// ⚠️ Invoked as `bash <path>`, never `./<path>` — mirroring the skill's real call site, which is what
// makes the exec bit irrelevant (ADR-017 rule 2). Direct execution depends on local permissions and
// cannot establish portability to consumer machines.

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, readdirSync, chmodSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { REPO, cleanup } from './harness.mjs';

const SCRIPT = join(REPO, 'claude', 'skills', 'fkit-status', 'dashboard.sh');
const MADE = [];
after(() => MADE.forEach(cleanup));

// `briefs` maps "<dir>/<file>.md" to brief bodies.

// Folder layout (0062). Exact stdout needs `tasks/<board>/<NNNN>-<slug>/brief.md`.
// Four-digit IDs follow insertion order. Fill missing IDs in matching headers to avoid `brief-missing-id`.

// Only matching flat hrefs for supplied slugs are folded. Preserve the board token
// so link-rot and relocation cases still fire.



const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');




function foldBriefsAndPlan(agents, briefs, planText) {
  let seq = 0;
  const idBySlug = {};
  for (const [rel, body] of Object.entries(briefs)) {
    const [board, file] = rel.split('/');
    const slug = file.replace(/\.md$/, '');
    seq += 1;
    const id = String(seq).padStart(4, '0');
    idBySlug[slug] = id;
    const folder = join(agents, 'tasks', board, `${id}-${slug}`);
    mkdirSync(folder, { recursive: true });
    const withId = /\n## ID\n/.test(body)
      ? body
      : body.replace(/^(# .*\n\n)/, `$1## ID\n${id}\n\n`);
    // A missing `## Owner` triggers
    // `brief-missing-owner` drift. Inject a default owner when absent so existing fixtures stay clean;
    // a fixture that WANTS the missing-owner case declares `## Owner` with an empty value (that matches
    // this guard, so no injection, and the empty value renders `—` + drift).
    const withOwner = /\n## Owner\n/.test(withId)
      ? withId
      : withId.replace(/^(# .*\n\n(?:## ID\n\d+\n\n)?)/, `$1## Owner\nfkit-coder\n\n`);
    writeFileSync(join(folder, 'brief.md'), withOwner);
  }
  let out = planText;
  for (const [slug, id] of Object.entries(idBySlug)) {
    out = out.replace(
      new RegExp(`(\\.\\./(?:\\.\\./)?tasks/(?:backlog|done|cancelled)/)${escapeRe(slug)}\\.md`, 'g'),
      (_m, prefix) => `${prefix}${id}-${slug}/brief.md`,
    );
  }
  return out;
}

// `planName` lets ADR-040 fixtures control the filename fallback or disable it with a prose stem.

function fixture({ plan, briefs = {}, planDir = 'sprints', planName = 'sprint-1.md' }) {
  const root = mkdtempSync(join(tmpdir(), 'fkit-dash-'));
  MADE.push(root);
  const agents = join(root, 'ai-agents');
  for (const d of ['tasks/backlog', 'tasks/done', 'tasks/cancelled', 'sprints', 'sprints/done']) {
    mkdirSync(join(agents, d), { recursive: true });
  }
  const planText = foldBriefsAndPlan(agents, briefs, plan);
  const planPath = join(agents, planDir, planName);
  writeFileSync(planPath, planText);
  return planPath;
}

function brief({ title = 'T', sprint = 'Sprint 1', status = '🔲 Backlog', priority = 1, id = null, extra = '' }) {
  const idBlock = id ? `## ID\n${id}\n\n` : '';
  return `# ${title}\n\n${idBlock}## Sprint\n${sprint}\n\n## Priority\n${priority}\n\n## Status\n${status}\n\n## Context\n\nBody.\n${extra}\n`;
}

// ADR-047 §2 — the line-3 sprint-status banner. ⚠️ THE DEFAULT IS NOT DECORATION: after ADR-047 a
// board with no banner has status `unresolved`, is never eligible, and (with an eligible identity)
// emits `drift sprint-status-missing`. The default keeps unrelated render tests free of that drift.





// ⚠️ ACCEPTED COST, NAMED: "no banner" stops being the default fixture state, so a regression where the
// render path FAILS to emit `sprint-status-missing` is pinned by P3 alone. ⛔ P3 is therefore not
// optional and must assert both routes.
//
// Pass `banner: null` for a fixture that must genuinely carry no status.
const DEFAULT_BANNER = '> ## 🔄 In progress — 2026-01-01.';


function plan(rows, { title = '# Sprint 1 — Test', extraSections = '', banner = DEFAULT_BANNER } = {}) {
  const head = banner ? `${title}\n\n${banner}\n>\n` : `${title}\n`;
  return `${head}\nIntro prose that claims 99 tickets, which is a lie the script must ignore.\n\n## Status\n\n| Status | Priority | Task | Brief |\n|---|---|---|---|\n${rows.join('\n')}\n\n## Notes\n\nTail.\n${extraSections}\n`;
}

function run(planPath) {
  const r = spawnSync('bash', [SCRIPT, planPath], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout || '', err: r.stderr || '' };
}


function boardRows(out) {
  const body = out.split('⟦BOARD⟧')[1].split('⟦FACTS⟧')[0];
  return body.split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| Status |'));
}
function facts(out) {
  return out.split('⟦FACTS⟧')[1].split('⟦END⟧')[0].trim().split('\n').filter(Boolean);
}
function rollup(out) {
  const body = out.split('⟦BOARD⟧')[1].split('⟦FACTS⟧')[0];
  return body.split('\n').find((l) => l.includes('—  of '));
}

function rollupSum(out) {
  return rollup(out)
    .split('—  of ')[0]
    .split('·')
    .map((t) => parseInt(t.trim(), 10))
    .filter((n) => !Number.isNaN(n))
    .reduce((a, b) => a + b, 0);
}

// 1 — a clean sprint renders, and the roll-up carries NON-ZERO TERMS ONLY (no zero-filled slots).
test('clean sprint: board renders; roll-up prints only non-zero terms', () => {
  const p = fixture({
    plan: plan([
      '| ✅ Done | 1 | Alpha | [`a.md`](../tasks/done/a.md) |',
      '| 🔲 Backlog | 2 | Beta | [`b.md`](../tasks/backlog/b.md) |',
    ]),
    briefs: {
      'done/a.md': brief({ title: 'Alpha', status: '✅ Done', priority: 1 }),
      'backlog/b.md': brief({ title: 'Beta', priority: 2 }),
    },
  });
  const { code, out } = run(p);
  assert.equal(code, 0);
  assert.match(out, /^⟦fkit-dashboard v2⟧/);
  // The roll-up still counts the hidden ✅ row so scope stays visible.

  assert.equal(boardRows(out).length, 1, 'the done row is filtered out of the board');
  assert.match(boardRows(out)[0], /Beta/);
  assert.equal(rollup(out).trim(), '1 done · 1 backlog  —  of 2');
  assert.doesNotMatch(rollup(out), /0 /, 'zero-filled slots are the N/A-grade anti-pattern');
});

// 2 — THE invariant: counts sum to M, and M is the ROW COUNT, never a number the plan's prose quotes.
test('counts sum to M, and M is the row count — not the prose', () => {
  const rows = [];
  const briefs = {};
  for (let i = 1; i <= 7; i++) {
    rows.push(`| ✅ Done | ${i} | T${i} | [\`t${i}.md\`](../tasks/done/t${i}.md) |`);
    briefs[`done/t${i}.md`] = brief({ title: `T${i}`, status: '✅ Done', priority: i });
  }
  rows.push('| 🔲 Backlog | 8 | T8 | [`t8.md`](../tasks/backlog/t8.md) |');
  briefs['backlog/t8.md'] = brief({ title: 'T8', priority: 8 });

  const { out } = run(fixture({ plan: plan(rows), briefs }));
  assert.match(rollup(out), /—  of 8$/, 'M is the row count, not the prose "99 tickets"');
  assert.equal(rollupSum(out), 8, 'the roll-up terms must sum to M');
  assert.ok(facts(out).includes('total 8'));
});

// 3 — disagreement drift: the `waiting on owner` OVERRIDE + the fact + the roll-up clause.
test('disagreement drift: waiting on owner override, fact, and roll-up clause', () => {
  const p = fixture({
    plan: plan(['| ✅ Done | 1 | Alpha | [`a.md`](../tasks/done/a.md) |']),

    briefs: { 'done/a.md': brief({ title: 'Alpha', status: '🔲 Backlog', priority: 1 }) },
  });
  const { out } = run(p);
  assert.match(boardRows(out)[0], /\| waiting on owner \|$/, 'a drifted ✅ row reads waiting on owner, not closed');
  assert.ok(facts(out).some((f) => f.startsWith('drift disagreement 0001 ')), 'the fact must be emitted');
  assert.match(rollup(out), /drift on tasks 0001 — see above\./);
  assert.equal(rollupSum(out), 1, 'drift does not break the sum');
});

// 4 — ⚠️ THE SPLIT THAT MATTERS. Nonconformance does NOT take the override: a cancelled row stays
// `dead`. Printing `waiting on owner` on five dead rows makes a graveyard look like a to-do list.
test('nonconformance (⛔ without a reason): fact emitted, next step STAYS dead', () => {
  const p = fixture({
    plan: plan(['| ⛔ Cancelled (2026-07-11) | 1 | Alpha | [`a.md`](../tasks/cancelled/a.md) |']),
    briefs: { 'cancelled/a.md': brief({ title: 'Alpha', status: '⛔ Cancelled (2026-07-11)', priority: 1 }) },
  });
  const { out } = run(p);
  assert.ok(
    facts(out).some((f) => f.includes('drift nonconformance 0001 kind="cancelled-without-reason"')),
    'a ⛔ cell with no — reason is nonconformance',
  );
  assert.match(boardRows(out)[0], /\| dead \|$/, 'nonconformance must NOT take the waiting-on-owner override');
});

// 5 — ⚠️ MATTERS. A ➡️ Moved row whose brief's ## Sprint matches the target is NOT drift. Flagging it
// would flag every moved row of every closed sprint forever, and hand the owner phantom decisions.
test('➡️ Moved with a matching brief ## Sprint: NOT drift; next step is in Sprint N', () => {
  const p = fixture({
    plan: plan(['| ➡️ Moved to [Sprint 2](../sprint-2.md) — priority 12 (rescoped) | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),

    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 2', status: '🔲 Backlog', priority: 12 }) },
  });
  const { out } = run(p);
  assert.equal(facts(out).filter((f) => f.startsWith('drift')).length, 0, 'a correctly-moved row is not drift');






  assert.equal(boardRows(out).length, 0, 'a clean moved row is off the board');
  assert.doesNotMatch(rollup(out), /drift/);
});

// 6 — ⚠️ MATTERS. The other half of rule 2: the ➡️ target IS checked against the brief's ## Sprint.
test('➡️ Moved whose target disagrees with the brief ## Sprint: IS drift', () => {
  const p = fixture({
    plan: plan(['| ➡️ Moved to [Sprint 2](../sprint-2.md) — priority 12 | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 5', status: '🔲 Backlog', priority: 12 }) },
  });
  const { out } = run(p);
  assert.ok(
    facts(out).some((f) => f.includes('drift disagreement 0001') && f.includes('moved_target="Sprint 2"') && f.includes('brief_sprint="Sprint 5"')),
    'plan says moved to Sprint 2, brief claims Sprint 5 — real drift',
  );
  assert.match(boardRows(out)[0], /\| waiting on owner \|$/);
});

// 6b — Rule 1 also covers non-moved rows. On a numbered sprint board a foreign ## Sprint skips
// the status cross-check so departed rows don't keep generating phantom owner decisions.



test('rule 1: a brief claiming another sprint skips the status cross-check, even on a non-moved row', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),


    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 2', status: '✅ Done', priority: 1 }) },
  });
  const { out } = run(p);
  assert.equal(
    facts(out).filter((f) => f.startsWith('drift disagreement')).length,
    0,
    'the brief belongs to another sprint — not this plan\'s drift to report',
  );
  assert.doesNotMatch(boardRows(out)[0], /waiting on owner/, 'and it must not take the override');
});

// 7 — link rot (tasks 21/22): the plan links backlog/, the brief is in done/. Resolve it, report it,
// and render the CORRECTED link — a script that trusts a stale link renders a broken board.
test('link rot: brief resolved by filename, relocated fact, corrected link rendered', () => {
  const p = fixture({
    plan: plan(['| ✅ Done | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'done/a.md': brief({ title: 'Alpha', status: '✅ Done', priority: 1 }) },
  });
  const { out } = run(p);
  assert.ok(
    facts(out).some((f) => f.includes('drift relocated 0001') && f.includes('found="../tasks/done/0001-a/brief.md"')),
    'the relocation is reported',
  );
  assert.match(boardRows(out)[0], /\(\.\.\/tasks\/done\/0001-a\/brief\.md\)/, 'the board renders the corrected link');
});

// 8 — a missing brief is reported, and THE ROW STILL RENDERS. A board that drops a row lies about scope.
test('missing brief: fact emitted, row still renders', () => {

  const p = fixture({ plan: plan(['| 🔲 Backlog | 1 | Ghost | [`gone`](../tasks/backlog/0099-gone/brief.md) |']), briefs: {} });
  const { out } = run(p);
  // ⚠️ `0099`, NOT the priority `1` — task 0103. `tid` is derived SYNTACTICALLY from the href, with no
  // filesystem requirement, so an unresolvable row still names the task the reader must go and find.
  assert.ok(facts(out).some((f) => f.includes('drift missing-brief 0099')));
  assert.equal(boardRows(out).length, 1, 'the row still renders');
  assert.equal(rollupSum(out), 1);
});

// 9 — preserve dependency text in the sentinel. Readiness is the skill's call because
// guessing at free-text dependencies can invent a `ready`.
test('🔲 with a Depends on: line → ⟨derive: …⟩ carrying the raw text, never a guess', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra: '\n- **Depends on: task 26 and task 27.**\n' }) },
  });
  const { out } = run(p);
  assert.match(boardRows(out)[0], /⟨derive: task 26 and task 27\.⟩/, 'raw text, verbatim');
  assert.ok(facts(out).some((f) => f === 'derive 0001 depends="task 26 and task 27."'));
  assert.doesNotMatch(boardRows(out)[0], /after 26|ready/, 'the script must never resolve the dependency itself');
});

test('no Depends on: line → ⟨derive: none recorded⟩ — still not a guess', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1 }) },
  });
  const { out } = run(p);
  assert.match(boardRows(out)[0], /⟨derive: none recorded⟩/);
});

// 9b — task 0107: a DECORATED declaration (label not flush against `**`) is the task-84 misreport
// shape. It must render LOUD (⟨UNPARSEABLE — see brief⟩ + drift), NEVER silent `none recorded`/`ready`.
test('decorated Depends-on (⚠️ before the label) → LOUD ⟨UNPARSEABLE⟩ + drift, never a false ready', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: {
      'backlog/a.md': brief({
        title: 'Alpha',
        priority: 1,
        extra: '\n- **⚠️ Depends on tasks 82, 83 and 81 Part D — a real dependency.** The work…\n',
      }),
    },
  });
  const { out } = run(p);
  assert.match(boardRows(out)[0], /⟨derive: UNPARSEABLE — see brief⟩/, 'the decorated declaration is read LOUD');
  assert.doesNotMatch(boardRows(out)[0], /none recorded|ready|after/, 'never a fabricated absence');
  assert.ok(
    facts(out).some((f) => /^drift depends-unparseable 0001 /.test(f) && /form="U"/.test(f)),
    'a drift fact is emitted so the LOUD row reaches the owner',
  );
});

// 9c — An ASCII letter before "Depends on" or a code span around it blocks the guard.
// Treating every mention as a declaration would fabricate drift on 0107’s own brief.

test('prose mention of Depends on (letters before the label) → still ⟨none recorded⟩, no drift', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: {
      'backlog/a.md': brief({
        title: 'Alpha',
        priority: 1,
        extra: '\nObserved: task 84 declares "Depends on tasks 82, 83" in its Notes, and teaching the\nscript to read a `Depends on:` line is one option.\n',
      }),
    },
  });
  const { out } = run(p);
  assert.match(boardRows(out)[0], /⟨derive: none recorded⟩/, 'a bare prose mention is not a declaration');
  assert.equal(facts(out).filter((f) => f.startsWith('drift')).length, 0, 'no phantom drift on prose');
});

// 10 — a ## Status value is free text that MAY WRAP. Match the marker PREFIX, not the whole line.
test('brief ## Status wrapping across lines: matched by marker prefix', () => {
  const p = fixture({
    plan: plan(['| ✅ Done | 1 | Alpha | [`a.md`](../tasks/done/a.md) |']),
    briefs: {
      'done/a.md': brief({
        title: 'Alpha',
        priority: 1,
        status: '✅ Done — landed after a long review that\nspilled onto a second line and kept going.',
      }),
    },
  });
  const { out } = run(p);
  assert.equal(facts(out).filter((f) => f.startsWith('drift')).length, 0, 'the wrapped ✅ matches ✅ — no phantom drift');
  // Clean ✅ ⇒ filtered from the board (task 65). For an inert marker, "absent" is equivalent to
  // "undrifted": a phantom drift fact would have forced the row to render.
  assert.equal(boardRows(out).length, 0, 'no drift, so the done row stays off the board');
});

// 11 — a malformed plan exits NON-ZERO with a message on stderr. This is what drives the skill's
// short flagged fallback (§5.4): degrade loudly, never wall the owner out of their own status.
test('malformed plan (no ## Status table): non-zero exit, message on stderr', () => {
  const root = mkdtempSync(join(tmpdir(), 'fkit-dash-'));
  MADE.push(root);
  mkdirSync(join(root, 'ai-agents', 'tasks', 'backlog'), { recursive: true });
  mkdirSync(join(root, 'ai-agents', 'sprints'), { recursive: true });
  const p = join(root, 'ai-agents', 'sprints', 'sprint-1.md');
  writeFileSync(p, '# Sprint 1\n\nNo status section at all.\n');
  const { code, err } = run(p);
  assert.notEqual(code, 0, 'must fail loudly, not emit an empty board');
  assert.match(err, /dashboard\.sh:/);
});

test('missing plan file: non-zero exit, message on stderr', () => {
  const { code, err } = run('/nonexistent/sprint-99.md');
  assert.notEqual(code, 0);
  assert.match(err, /no such sprint plan/);
});

// 12 — a reason recorded as a paragraph is trimmed to its FIRST CLAUSE; the table NEVER wraps.
// ⚠️ Use a real clause boundary and assert the trim point. Length and `…` alone admit a byte cap.



test('paragraph reason in a cell: trimmed at the first clause boundary', () => {
  const p = fixture({
    plan: plan(['| 🚧 Blocked — the owner must rule first. Then a second clause. And a third. | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', status: '🚧 Blocked — reason', priority: 1 }) },
  });
  const { out } = run(p);
  const cells = boardRows(out)[0].split('|').map((c) => c.trim());
  assert.equal(cells[1], '🚧 Blocked — the owner must rule first…', 'cut at the first ". ", ellipsis visible');
  assert.equal(boardRows(out).length, 1, 'one row per task — never wraps into a second');
});

// A short multi-clause cell is NOT immune just because it is under some byte count, and a long
// single-clause cell is NOT cut mid-sentence.
test('the clause trim is not a byte count: long single clause survives whole', () => {
  const oneClause = `🔲 Backlog — ${'word '.repeat(40).trim()}`;
  const p = fixture({
    plan: plan([`| ${oneClause} | 1 | Alpha | [\`a.md\`](../tasks/backlog/a.md) |`]),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1 }) },
  });
  const { out } = run(p);
  const cells = boardRows(out)[0].split('|').map((c) => c.trim());
  assert.equal(cells[1], oneClause, 'no clause boundary → nothing to trim, however long');
  assert.doesNotMatch(cells[1], /…/);
});

// ⚠️ A markdown link contains a period (`sprint-2.md`). Cutting at the first bare `.` would sever it.
// The boundary is period-SPACE.
test('the clause trim never severs a markdown link in a moved cell', () => {
  const p = fixture({
    plan: plan(['| ➡️ Moved to [Sprint 2](../sprint-2.md) — priority 12 (rescoped) | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    // A clean ➡️ Moved row is filtered (0039). Keep this fixture without a brief so
    // `missing-brief` forces it to render. Keep the sole direct `in Sprint N` assertion (0039 review R1).

    briefs: {},
  });
  const { out } = run(p);
  const cells = boardRows(out)[0].split('|').map((c) => c.trim());
  assert.match(cells[1], /\(\.\.\/sprint-2\.md\)/, 'the link survives intact');
  assert.doesNotMatch(cells[1], /…/);




  assert.match(boardRows(out)[0], /\| in Sprint 2 \|$/, 'moved rows still resolve to `in Sprint N`');
});

// 13 — two ## Status tables: parse the FIRST and REPORT the fact. The script must not silently pick
// one of two candidate boards. This is a hand-edit guard.
test('two ## Status sections: the first is parsed, and the ambiguity is reported', () => {
  const p = fixture({
    // ⚠️ An OPEN row, so the board-length assertion below measures table selection rather than the
    // open-work filter. A clean ✅ row would be hidden.

    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |'], {
      extraSections: '\n## Status\n\n| Status | Priority | Task | Brief |\n|---|---|---|---|\n| 🔲 Backlog | 9 | Decoy | [`z.md`](../tasks/backlog/z.md) |\n',
    }),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1 }) },
  });
  const { out } = run(p);
  assert.equal(boardRows(out).length, 1, 'only the first table is parsed');
  assert.doesNotMatch(out, /Decoy/, 'the second table is not silently merged in');
  assert.ok(facts(out).some((f) => f.includes('drift multiple-status-tables count=2')), 'reported, not guessed');
});

// The unrecognized bucket exists so that a marker outside the closed six cannot silently vanish from
// the roll-up. `counts sum to M` is BY CONSTRUCTION — an unbucketed row would break it silently.
test('a marker outside the six: reported as nonconformance and still counted', () => {
  const p = fixture({
    plan: plan([
      '| ✅ Done | 1 | Alpha | [`a.md`](../tasks/done/a.md) |',
      '| WIP | 2 | Beta | [`b.md`](../tasks/backlog/b.md) |',
    ]),
    briefs: {
      'done/a.md': brief({ title: 'Alpha', status: '✅ Done', priority: 1 }),
      'backlog/b.md': brief({ title: 'Beta', priority: 2 }),
    },
  });
  const { out } = run(p);
  assert.ok(facts(out).some((f) => f.includes('drift nonconformance 0002 kind="unknown-marker"')));
  assert.equal(rollupSum(out), 2, 'an unrecognized marker must not vanish from the sum');
  assert.match(rollup(out), /1 unrecognized/);
});


// Mutation testing cannot expose a missing triggering input (0020 review, R1).





// Exact stdout catches spacing, ordering and extra records (0020 review R10,
// 2026-07-16-design-deterministic-dashboard-for-fkit-status.md §7).

test('R10: exact stdout — the full contract, pinned byte for byte', () => {
  const p = fixture({
    plan: plan([
      '| ✅ Done | 1 | Alpha | [`a.md`](../tasks/done/a.md) |',
      '| 🔲 Backlog | 2 | Beta | [`b.md`](../tasks/backlog/b.md) |',
      // ⚠️ 0409: keep the Task-cell trim in the byte-exact test, including the single space before `…`.



      '| 🔲 Backlog | 3 | **Gamma** *(filing prose that belongs in the brief, not in a table cell. Owner `fkit-coder`.)* | [`c.md`](../tasks/backlog/c.md) |',
    ]),
    briefs: {
      'done/a.md': brief({ title: 'Alpha', status: '✅ Done', priority: 1 }),
      'backlog/b.md': brief({ title: 'Beta', priority: 2 }),
      'backlog/c.md': brief({ title: 'Gamma', priority: 3 }),
    },
  });
  const { code, out } = run(p);
  assert.equal(code, 0);
  assert.equal(out, [
    '⟦fkit-dashboard v2⟧',
    '⟦BOARD⟧',
    '| Status | # | Task | Filename | Owner | Next step |',
    '|---|---|---|---|---|---|',
    // ⚠️ The ✅ row is ABSENT BY DESIGN (task 0039: the board shows open work only). The roll-up
    // still counts it. Do not "restore" the done row to make rows shown and rows counted agree.

    '| 🔲 Backlog | 2 | Beta | [`b.md`](../tasks/backlog/0002-b/brief.md) | fkit-coder | ⟨derive: none recorded⟩ |',



    '| 🔲 Backlog | 3 | **Gamma** … | [`c.md`](../tasks/backlog/0003-c/brief.md) | fkit-coder | ⟨derive: none recorded⟩ |',
    '',
    '1 done · 2 backlog  —  of 3',
    '⟦FACTS⟧',
    'total 3',
    'count done 1',
    'count backlog 2',
    'derive 0002 depends="none recorded"',
    'derive 0003 depends="none recorded"',
    '⟦END⟧',
    '',
  ].join('\n'));
});

// R1 — ⚠️ the extractor must find the DECLARATION, not prose that merely mentions the field. This
// reproduced live on this script's own task brief: the sentinel rendered `⟨derive: ` line is⟩`.
// The LLM is forbidden to re-open the brief, so a mis-located field means it derives from garbage.
test('R1: a brief that discusses `Depends on:` in prose does not poison the sentinel', () => {
  const decoy = [
    '',
    'Some prose about the format: `Depends on:` is free text and cannot be parsed reliably.',
    '',
    '- **Depends on: task 26 and task 27.**',
    '',
  ].join('\n');
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra: decoy }) },
  });
  const { out } = run(p);
  assert.ok(
    facts(out).includes('derive 0001 depends="task 26 and task 27."'),
    'the bold declaration wins over the earlier code-span prose',
  );
});

// R1 — the declaration is NOT always at column 1; anchoring to line-start would miss live briefs.
test('R1: a mid-line bold declaration is still found', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra: '\nSome lead-in prose. **Depends on: task 5.**\n' }) },
  });
  const { out } = run(p);
  assert.ok(facts(out).includes('derive 0001 depends="task 5."'));
});

// R2 — ⚠️ §9's flagship invariant. A row that does not parse must NOT vanish: `M` is the table's row
// count, not "rows that survived parsing". Owner ruled hard-fail (a) → the skill's flagged fallback.
test('R2: an unparseable row hard-fails rather than silently vanishing from the board', () => {
  const root = mkdtempSync(join(tmpdir(), 'fkit-dash-'));
  MADE.push(root);
  const agents = join(root, 'ai-agents');
  mkdirSync(join(agents, 'tasks', 'done'), { recursive: true });
  mkdirSync(join(agents, 'sprints'), { recursive: true });
  writeFileSync(join(agents, 'tasks', 'done', 'a.md'), brief({ title: 'Alpha', status: '✅ Done' }));
  const planPath = join(agents, 'sprints', 'sprint-1.md');
  writeFileSync(planPath, [
    '# Sprint 1 — Test', '', '## Status', '',
    '| Status | Priority | Task | Brief |',
    '|---|---|---|---|',
    '| ✅ Done | 1 | Alpha | [`a.md`](../tasks/done/a.md) |',
    '| BROKEN ROW',
    '',
  ].join('\n'));
  const { code, out, err } = run(planPath);
  assert.notEqual(code, 0, 'must not exit 0 with a row quietly missing');
  assert.match(err, /unparseable row/);
  assert.doesNotMatch(out, /of 1/, 'must never redefine M as the surviving-row count');
});

// §9 — An unknown plan marker gives no basis for comparison. Treat it as nonconformance,
// since a fabricated disagreement would force the `waiting on owner` override.

test('R3: an out-of-vocabulary marker does NOT take the waiting-on-owner override', () => {
  const p = fixture({
    plan: plan(['| WIP | 1 | Alpha | [`a.md`](../tasks/done/a.md) |']),
    briefs: { 'done/a.md': brief({ title: 'Alpha', status: '✅ Done', priority: 1 }) },
  });
  const { out } = run(p);
  assert.doesNotMatch(boardRows(out)[0], /waiting on owner/, 'nonconformance must not take the override');
  assert.equal(
    facts(out).filter((f) => f.startsWith('drift disagreement')).length,
    0,
    'and it must not double-report as a disagreement',
  );
  assert.ok(facts(out).some((f) => f.includes('kind="unknown-marker"')));
});

// R4 — the sentinel must carry the dependency WHOLE. A cap silently deleted trailing task numbers
// while SKILL.md orders the LLM to name every task and forbids re-opening the brief.
test('R4: a long dependency list is not truncated — no task number is lost', () => {
  const dep = 'task 11 (the scaffold extraction, which must land first and be verified end to end), and also task 99.';
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra: `\n- **Depends on: ${dep}**\n` }) },
  });
  const { out } = run(p);
  assert.ok(facts(out).includes(`derive 0001 depends="${dep}"`), 'raw, whole, uncapped');
  assert.match(boardRows(out)[0], /task 99/, 'the last dependency survives into the cell');
});



test('R5: a brief with no ## Status is nonconformance, not a false disagreement', () => {
  const p = fixture({
    plan: plan(['| ✅ Done | 1 | Alpha | [`a.md`](../tasks/done/a.md) |']),
    briefs: { 'done/a.md': '# Alpha\n\n## Sprint\nSprint 1\n\n## Context\nNo status heading at all.\n' },
  });
  const { out } = run(p);
  assert.ok(facts(out).some((f) => f.includes('kind="brief-missing-status"')));
  assert.equal(facts(out).filter((f) => f.startsWith('drift disagreement')).length, 0);
  assert.match(boardRows(out)[0], /\| closed \|$/, 'an absent brief status must not force waiting on owner');
});

// A missing brief ## Sprint prevents checking the move even when the target parses.
test('R6: a ➡️ Moved brief with no ## Sprint is reported, not rendered clean', () => {
  const p = fixture({
    plan: plan(['| ➡️ Moved to [Sprint 2](../sprint-2.md) — priority 3 | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': '# Alpha\n\n## Priority\n3\n\n## Status\n🔲 Backlog\n\n## Context\nNo sprint heading.\n' },
  });
  const { out } = run(p);
  assert.ok(facts(out).some((f) => f.startsWith('drift missing-sprint 0001')), 'fail loud, not silent');
});

// R7 — tab is IFS whitespace and `read` collapses it, so an empty cell shifted every later field
// left: the brief link landed in Task, Filename emptied, and a phantom missing-brief reached beat 6.
test('R7: an empty Task cell holds its position — no field shifting, no phantom drift', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 |  | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1 }) },
  });
  const { out } = run(p);
  const cells = boardRows(out)[0].split('|').map((c) => c.trim());
  assert.equal(cells[3], '', 'the empty Task cell stays empty');
  assert.equal(cells[4], '[`a.md`](../tasks/backlog/0001-a/brief.md)', 'the link stays in Filename');
  assert.equal(facts(out).filter((f) => f.includes('missing-brief')).length, 0, 'no phantom drift');
});

// R8 — rule 1 needs the plan's sprint identity. Losing it silently disabled the rule and failed
// toward MORE drift — the phantom decisions §5.2r1 exists to prevent.
test('R8: a prose H1 falls back to the filename, keeping rule 1 alive', () => {
  const p = fixture({

    plan: plan(['| ✅ Done | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |'], { title: '# Hardening — the launcher sprint' }),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 9', status: '🔲 Backlog', priority: 1 }) },
  });
  const { out } = run(p);
  assert.equal(
    facts(out).filter((f) => f.startsWith('drift disagreement')).length,
    0,
    'rule 1 still applies: the brief belongs to Sprint 9, not this plan',
  );
});

test('R8: an entirely unresolvable plan sprint is REPORTED, not silently ignored', () => {
  const root = mkdtempSync(join(tmpdir(), 'fkit-dash-'));
  MADE.push(root);
  const agents = join(root, 'ai-agents');
  mkdirSync(join(agents, 'tasks', 'backlog'), { recursive: true });
  mkdirSync(join(agents, 'sprints'), { recursive: true });
  writeFileSync(join(agents, 'tasks', 'backlog', 'a.md'), brief({ title: 'Alpha', sprint: 'Sprint 9' }));

  const planPath = join(agents, 'sprints', 'hardening.md');
  writeFileSync(planPath, plan(['| ✅ Done | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |'], { title: '# Hardening' }));
  const { out } = run(planPath);
  assert.ok(
    facts(out).some((f) => f.startsWith('drift unresolved-plan-sprint')),
    'rule 1 being inert must itself be a reported fact',
  );
});

// R8 (third case) — ⛔ KNOWN-RED, ON PURPOSE. THIS TEST IS EXPECTED TO FAIL on today's dashboard.sh.
// If you are staring at a red suite: this is a filed, known defect, not a break you just caused.
//
// The defect — reported by a downstream fkit project running 0.2.1, against the same 945-line
// dashboard.sh we ship:
//   ai-agents/knowledge-base/reports/fkit-dashboard-plan-sprint-resolution-defect-2026-08-10.md
// Task 0259 files this fixture · task 0260 decided the fix shape → ADR-040 (accepted), where this
// case is required test T1 · task 0264 is the implementation follow-on, and landing ADR-040's
// identity grammar there is what turns this green.
//
// ⚠️ WHAT THIS CASE DOES *NOT* PROVE: it goes green under ANY identity that is not `Sprint 9` —
// including ADR-040's REJECTED numeric-only widening, which resolves `plan-sprint-4.md` → `Sprint 4`
// correctly by luck on this one filename. T1 alone cannot tell a correct grammar from a lucky one.
// ADR-040's T2 (`plan-sprint-4c.md`) is the discriminator, and it belongs to 0264, not here.
//
// ⛔ Do NOT make it pass by widening either matcher ad hoc. ADR-040's hard constraint: a WRONG
// identity is strictly WORSE than NO identity — `plan-sprint-4c.md` naively resolving to "Sprint 4"
// makes rule 1 live and wrong, turning today's LOUD failure into a SILENT one.
//
// Why the two R8 cases above do not catch it: :641 proves the filename fallback works when the
// filename ALREADY matches `^sprint-[0-9]+$`; :654 uses `hardening.md` and pins the REPORTING path.
// Neither asserts the shape real projects actually use — a `plan-`prefixed filename AND a
// product-prefixed H1 — where BOTH rungs miss and rule 1 goes inert. Green for a fixture-shaped
// reason. Filename and H1 are taken verbatim from the report's §7 table of 12 real plan names.
//
// Built by hand like the :654 case rather than through fixture(): that helper names the plan file
// `sprint-1.md`, and THE FILENAME IS THE THING UNDER TEST.
//
// ⚠️ ONE DELIBERATE DEVIATION FROM §7: the status heading here is `## Status`, not the reporter's
// `## Sprint 4 Status`. Theirs dies at dashboard.sh:206 before any drift logic runs — their own data
// defect, report §7 note 2, which they explicitly asked us not to fix. This fixture has to REACH
// rule 1 to say anything about it.
test('R8: a product-prefixed H1 on a `plan-sprint-N.md` filename must keep rule 1 alive', () => {
  const root = mkdtempSync(join(tmpdir(), 'fkit-dash-'));
  MADE.push(root);
  const agents = join(root, 'ai-agents');
  for (const d of ['tasks/backlog', 'tasks/done', 'tasks/cancelled', 'sprints', 'sprints/done']) {
    mkdirSync(join(agents, d), { recursive: true });
  }
  const planText = foldBriefsAndPlan(
    agents,
    { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 9', status: '🔲 Backlog', priority: 1 }) },
    plan(['| ✅ Done | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |'], {
      title: '# Geoconflict — Sprint 4 — In-App Monetization & Citizenship',
    }),
  );
  const planPath = join(agents, 'sprints', 'plan-sprint-4.md');
  writeFileSync(planPath, planText);
  const { out } = run(planPath);
  // The drift facts ride the assertion message on purpose: the red output must show
  // `drift unresolved-plan-sprint` — the identity failing to resolve — so a reader can see it is red
  // for THE STATED REASON without requiring the defect to persist.

  const drift = facts(out).filter((f) => f.startsWith('drift '));
  // Fixture-integrity guard. The assertion below is an ABSENCE check, so an unresolved plan→brief
  // link satisfies it while the defect is fully intact — dashboard.sh emits `drift missing-brief`
  // instead of `drift disagreement`, so the absence alone can give a false green.


  assert.equal(
    drift.filter((f) => f.includes('missing-brief')).length,
    0,
    `the plan→brief link must resolve, or the absence check below proves nothing. Drift facts: ${JSON.stringify(drift)}`,
  );
  assert.equal(
    drift.filter((f) => f.startsWith('drift disagreement')).length,
    0,
    `rule 1 must still skip: the brief belongs to Sprint 9, not to this plan. Drift facts: ${JSON.stringify(drift)}`,
  );
});


// ADR-040 T2–T11 — the identity grammar (0264). T1 is the case immediately above (0259).

//   ai-agents/knowledge-base/decisions/adr-040-a-plan-s-sprint-identity-is-a-whole-h1-segment-never-a-substring.md


// A wrong identity silently misapplies drift rule 1. An absent identity is
// reported as `unresolved-plan-sprint`.
//
// ⛔ T8 is deliberately absent: ADR-040's T8 is the existing R7 test `task 68: the backlog identity
// also silences the plan-level drift clause, not just the fact`. Its obligation is that it stays
// GREEN BYTE-UNCHANGED, not that it be duplicated here.

// A broken link emits `drift missing-brief` and can make an absence assertion pass
// without exercising the identity grammar. Require a resolved link first.


function adr040Drift(out, where) {
  const drift = facts(out).filter((f) => f.startsWith('drift '));
  assert.equal(
    drift.filter((f) => f.includes('missing-brief')).length,
    0,
    `${where}: the plan→brief link must resolve, or these assertions prove nothing. Drift facts: ${JSON.stringify(drift)}`,
  );
  return drift;
}

const ADR040_ROW = '| ✅ Done | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |';

// T2 — THE DISCRIMINATOR T1 cannot be. Reject numeric-only widening.


// ⚠️ Under that rejected widening — an UNANCHORED numeric match, which finds `Sprint 4` inside the
// segment `Sprint 4c` — BOTH assertions below invert: (A) identity `Sprint 4` would equal the
// brief's, rule 1 would stop skipping, and a disagreement would fire; (B) identity `Sprint 4` would
// differ from the brief's `Sprint 4c`, rule 1 would skip, and the real disagreement would vanish.
// That two-way inversion is the whole point of the case — do not drop either sub-case.
test('ADR-040 T2: a letter-suffixed H1 segment resolves as `Sprint 4c`, never as `Sprint 4`', () => {
  const title = '# Geoconflict — Sprint 4c — Production Stabilization';

  // A) the brief belongs to `Sprint 4` — a DIFFERENT sprint. Rule 1 must skip the cross-check.
  const a = fixture({
    planName: 'plan-sprint-4c.md',
    plan: plan([ADR040_ROW], { title }),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 4', status: '🔲 Backlog', priority: 1 }) },
  });
  const driftA = adr040Drift(run(a).out, 'T2a');
  assert.equal(
    driftA.filter((f) => f.startsWith('drift disagreement')).length,
    0,
    `rule 1 must skip: Sprint 4 is not this plan's Sprint 4c. Drift facts: ${JSON.stringify(driftA)}`,
  );

  // B) the brief belongs to `Sprint 4c` — THIS plan. Rule 1 must NOT skip, and the full rule-3
  //    cross-check must find the plan's `✅ Done` against the brief's `🔲 Backlog`.
  const b = fixture({
    planName: 'plan-sprint-4c.md',
    plan: plan([ADR040_ROW], { title }),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 4c', status: '🔲 Backlog', priority: 1 }) },
  });
  const driftB = adr040Drift(run(b).out, 'T2b');
  assert.equal(
    driftB.filter((f) => f.startsWith('drift disagreement')).length,
    1,
    `rule 1 must NOT skip: the brief names this very plan. Drift facts: ${JSON.stringify(driftB)}`,
  );
});

// T3 — CONTAINMENT IS NOT IDENTITY. `Post-Sprint 2 Hotfix Tasks` is a real plan name from the
// downstream report's §7 table, and it is deliberately NOT Sprint 2. A "find `Sprint N` anywhere"
// rule claims it and hands rule 1 a WRONG identity. Asserting all three consumers, per R7's
// precedent: the fact, the rule-1 behaviour, and the roll-up clause.
test('ADR-040 T3: `Post-Sprint 2` is prose containment, not the Sprint 2 identity', () => {
  const p = fixture({
    planName: 'hotfix-post-sprint2.md',
    plan: plan([ADR040_ROW], { title: '# Geoconflict — Post-Sprint 2 Hotfix Tasks' }),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 9', status: '🔲 Backlog', priority: 1 }) },
  });
  const { out } = run(p);
  const drift = adr040Drift(out, 'T3');
  // consumer 1 — the identity is empty, so rule 1 must NOT skip and the cross-check must run.
  assert.equal(
    drift.filter((f) => f.startsWith('drift disagreement')).length,
    1,
    `an unresolved identity must not silently activate rule 1's skip. Drift facts: ${JSON.stringify(drift)}`,
  );
  // consumer 2 — and the unresolved identity is itself reported.
  assert.ok(
    drift.some((f) => f.startsWith('drift unresolved-plan-sprint')),
    `the refusal must be LOUD. Drift facts: ${JSON.stringify(drift)}`,
  );
  // consumer 3 — and it reaches the roll-up.
  assert.match(rollup(out), /on the plan itself/);
});

// T4 — a plan with no sprint identity anywhere: prose H1, prose filename.
test('ADR-040 T4: `plan-index.md` with a prose H1 resolves EMPTY and is reported', () => {
  const p = fixture({
    planName: 'plan-index.md',
    plan: plan([ADR040_ROW], { title: '# Geoconflict — Execution Plan Index' }),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 9', status: '🔲 Backlog', priority: 1 }) },
  });
  const { out } = run(p);
  const drift = adr040Drift(out, 'T4');
  assert.ok(
    drift.some((f) => f.startsWith('drift unresolved-plan-sprint')),
    `Drift facts: ${JSON.stringify(drift)}`,
  );
  assert.match(rollup(out), /on the plan itself/);
});

// T5 — THE BINDING REGRESSION GUARD. ADR-040 §7: "A genuinely unidentifiable plan MUST still report
// `unresolved-plan-sprint`."


test('ADR-040 T5: a genuinely unidentifiable plan is still REPORTED, not silently ignored', () => {
  for (const [where, title] of [
    // (a) ADR-040's own named fixture shape — no `Sprint` token at all.
    ['T5a', '# Hardening'],
    // (b) new coverage the widened rung 1 makes possible: a COLON-delimited segment that contains
    //     `Sprint 4` as prose. The segment is `Sprint 4 carryover`, which is not the token.
    ['T5b', '# Roadmap: Sprint 4 carryover'],
  ]) {
    const p = fixture({
      planName: 'hardening.md',
      plan: plan([ADR040_ROW], { title }),
      briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 9', status: '🔲 Backlog', priority: 1 }) },
    });
    const { out } = run(p);
    const drift = adr040Drift(out, where);
    assert.ok(
      drift.some((f) => f.startsWith('drift unresolved-plan-sprint')),
      `${where} (${title}): the refusal must be reported. Drift facts: ${JSON.stringify(drift)}`,
    );
    assert.match(rollup(out), /on the plan itself/, `${where} (${title}): and it must reach the roll-up`);
  }
});

// T6 — TWO DIFFERENT identity tokens in one H1: refuse, do not guess. ADR-040 §2.5.



// ⚠️ T6 does not cover de-duplication. See 0271/1 for the repeated-token case.






test('ADR-040 T6: an H1 naming two different sprints refuses at rung 1', () => {
  const title = '# Sprint 5 — Sprint 6';

  // (a) The filename should decide. A disagreement excludes a guess of `Sprint 6`,
  //     but alone cannot distinguish `Sprint 5` from an unresolved identity.

  const a = fixture({
    planName: 'sprint-5.md',
    plan: plan([ADR040_ROW], { title }),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 5', status: '🔲 Backlog', priority: 1 }) },
  });
  const driftA = adr040Drift(run(a).out, 'T6a');
  assert.equal(
    driftA.filter((f) => f.startsWith('drift disagreement')).length,
    1,
    `the identity must be the filename's Sprint 5, not a guess at Sprint 6. Drift facts: ${JSON.stringify(driftA)}`,
  );

  // (b) with no filename to fall back on, the refusal stands and is reported.
  const b = fixture({
    planName: 'hardening.md',
    plan: plan([ADR040_ROW], { title }),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 9', status: '🔲 Backlog', priority: 1 }) },
  });
  const outB = run(b).out;
  const driftB = adr040Drift(outB, 'T6b');
  assert.ok(
    driftB.some((f) => f.startsWith('drift unresolved-plan-sprint')),
    `an ambiguous H1 must resolve EMPTY and say so. Drift facts: ${JSON.stringify(driftB)}`,
  );
  assert.match(rollup(outB), /on the plan itself/);
});

// 0271/1 — THE DISTINCT-vs-TOTAL COUNT. ADR-040 §2.5 refuses on two or more DISTINCT tokens, so
// `# Sprint 5 — Sprint 5` names ONE sprint twice and must RESOLVE.



// ⚠️ `planName: 'hardening.md'` is LOAD-BEARING. Rung 2 must be unable to answer, or a mutant that
// refuses at rung 1 could pass via a matching `sprint-5.md` filename while proving nothing about rung 1
// — which is exactly how T6a is built, in the opposite direction.
//
// 0271 plan U1, "Field-tolerant (Rec)" — match the fields under test, never whole lines.
// This allows deliberate grammar extensions (0338) but can miss stray fields, an accepted risk.


test('ADR-040 0271/1: an H1 naming the SAME sprint twice resolves — the count is DISTINCT, not total', () => {
  const p = fixture({
    planName: 'hardening.md',
    plan: plan([ADR040_ROW], { title: '# Sprint 5 — Sprint 5' }),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 5', status: '🔲 Backlog', priority: 1 }) },
  });
  const drift = adr040Drift(run(p).out, '0271/1');
  assert.equal(
    drift.filter((f) => f.startsWith('drift unresolved-plan-sprint')).length,
    0,
    `one identity named twice must RESOLVE at rung 1, not refuse. Drift facts: ${JSON.stringify(drift)}`,
  );
  // A different numbered sprint skips this cross-check. An unresolved plan does not,
  // so the separate resolution assertion above matters.

  assert.equal(
    drift.filter((f) => f.startsWith('drift disagreement')).length,
    1,
    `the resolved identity must be Sprint 5, and must be cross-checked. Drift facts: ${JSON.stringify(drift)}`,
  );
});

// 0271/2 — FIRST LINE ONLY. ADR-040 §2.1 limits the H1 scan to line 1. A whole-file scan
// could also hand PLAN_SPRINT a multi-line value its consumers do not expect.





// The fixture puts a decoy H1 on LINE 2. Line 1 carries no identity token, so the landed code resolves
// EMPTY and reports it; under `cat` the decoy answers instead and the report goes quiet — which is the
// silent revert this pins. `planName: 'hardening.md'` again keeps rung 2 out of the way.
test('ADR-040 0271/2: the H1 is read from LINE 1 ONLY — a token on line 2 does not resolve', () => {
  const p = fixture({
    planName: 'hardening.md',
    plan: plan([ADR040_ROW], { title: '# Hardening plan\n# Decoy — Sprint 7 — tail' }),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 9', status: '🔲 Backlog', priority: 1 }) },
  });
  const out = run(p).out;
  const drift = adr040Drift(out, '0271/2');
  assert.ok(
    drift.some((f) => f.startsWith('drift unresolved-plan-sprint')),
    `a token on line 2 must not resolve the plan's identity. Drift facts: ${JSON.stringify(drift)}`,
  );
  assert.match(rollup(out), /on the plan itself/);
});

// T7 — the suffix bound is exactly ONE lowercase letter (owner-ruled 2026-08-10, verbatim option
// label "One letter (Recommended)").
//   `Sprint 4th` — ADR-040's own T7 row: two letters, refused.
//   `Sprint 4C`  — uppercase, refused under ADR-040 §5.

test('ADR-040 T7: the suffix is one LOWERCASE letter — `Sprint 4th` and `Sprint 4C` are refused', () => {
  for (const [where, title] of [
    ['T7a', '# Foo — Sprint 4th — bar'],
    ['T7b', '# Foo — Sprint 4C — bar'],
  ]) {
    const p = fixture({
      planName: 'hardening.md',
      plan: plan([ADR040_ROW], { title }),
      briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 9', status: '🔲 Backlog', priority: 1 }) },
    });
    const { out } = run(p);
    const drift = adr040Drift(out, where);
    assert.ok(
      drift.some((f) => f.startsWith('drift unresolved-plan-sprint')),
      `${where} (${title}): must resolve EMPTY and be reported. Drift facts: ${JSON.stringify(drift)}`,
    );
    assert.match(rollup(out), /on the plan itself/, `${where} (${title}): and it must reach the roll-up`);
  }
});

// T9 — THE `moved_target` COMPANION (ADR-040 §6). This parser is independent of
// PLAN_SPRINT but must use the same sprint vocabulary. Drift
// rule 2 compares it against the brief's `## Sprint`. Making `Sprint 4c` a first-class identity
// without preserving its suffix in a MOVE TARGET would make `[Sprint 4c]` parse as `Sprint 4`,
// creating a phantom disagreement with a brief reading `Sprint 4c`.

test('ADR-040 T9: a `➡️ Moved to [Sprint 4c]` target keeps its suffix', () => {
  const p = fixture({
    plan: plan(['| ➡️ Moved to [Sprint 4c](../sprint-4c.md) — priority 3 | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 4c', status: '🔲 Backlog', priority: 1 }) },
  });
  const { out } = run(p);
  const drift = adr040Drift(out, 'T9');
  assert.equal(
    drift.filter((f) => f.startsWith('drift disagreement')).length,
    0,
    `the move target IS the brief's sprint — a phantom disagreement here is the new defect. Drift facts: ${JSON.stringify(drift)}`,
  );
  assert.equal(
    drift.filter((f) => f.includes('missing-sprint')).length,
    0,
    `Drift facts: ${JSON.stringify(drift)}`,
  );
  assert.equal(
    facts(out).filter((f) => f.includes('moved-without-target')).length,
    0,
    `the target must still parse at all. Facts: ${JSON.stringify(facts(out))}`,
  );
});

// T10 — RUNG 2's `plan-` PREFIX. The prefix was owner-ruled in
// on 2026-08-10 ("Include `plan-` (Recommended)") as forward cover (ADR-040 §3).
// No observed file required it. An untested rung could ship broken and stay broken.



// ⚠️ A mistaken `Sprint 8` would also skip the `Sprint 9` brief in A. Keep B to pin `Sprint 7`.


test('ADR-040 T10: rung 2 resolves `plan-sprint-7.md` to `Sprint 7` through the `plan-` prefix', () => {
  const title = '# Hardening push'; // genuinely prose — rung 1 must find nothing here.

  // A) the rung is reached at all: nothing is reported unresolved, and rule 1 skips a foreign brief.
  const a = fixture({
    planName: 'plan-sprint-7.md',
    plan: plan([ADR040_ROW], { title }),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 9', status: '🔲 Backlog', priority: 1 }) },
  });
  const driftA = adr040Drift(run(a).out, 'T10a');
  assert.equal(
    driftA.filter((f) => f.startsWith('drift unresolved-plan-sprint')).length,
    0,
    `rung 2 must resolve this filename. Drift facts: ${JSON.stringify(driftA)}`,
  );
  assert.equal(
    driftA.filter((f) => f.startsWith('drift disagreement')).length,
    0,
    `rule 1 must skip: Sprint 9 is not this plan. Drift facts: ${JSON.stringify(driftA)}`,
  );

  // B) and the resolved value is `Sprint 7` specifically — a brief naming it must NOT be skipped.
  const b = fixture({
    planName: 'plan-sprint-7.md',
    plan: plan([ADR040_ROW], { title }),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 7', status: '🔲 Backlog', priority: 1 }) },
  });
  const driftB = adr040Drift(run(b).out, 'T10b');
  assert.equal(
    driftB.filter((f) => f.startsWith('drift disagreement')).length,
    1,
    `the identity must be Sprint 7 exactly, not merely "something". Drift facts: ${JSON.stringify(driftB)}`,
  );
});

// T11 — THE ALLOWLIST IS CLOSED. An open `.*sprint-<N>` rung would claim this filename as
// `Sprint 2` — a WRONG identity, the failure mode ADR-040 exists to prevent.
//
// ⚠️ THE FIXTURE IS `hotfix-post-sprint-2.md`, WITH A HYPHEN BEFORE THE DIGIT. It is deliberately
// NOT the downstream reporter's real `hotfix-post-sprint2.md` — that file is T3 above. The real
// file's MISSING hyphen means an open rung would not claim it, so the real file would have hidden
// this failure by luck. These are two tests, not a typo of one. Do not "correct" the filename.
test('ADR-040 T11: the `plan-` allowlist is closed — `hotfix-post-sprint-2.md` resolves EMPTY', () => {
  const p = fixture({
    planName: 'hotfix-post-sprint-2.md',
    plan: plan([ADR040_ROW], { title: '# Hardening push' }),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 9', status: '🔲 Backlog', priority: 1 }) },
  });
  const { out } = run(p);
  const drift = adr040Drift(out, 'T11');
  assert.ok(
    drift.some((f) => f.startsWith('drift unresolved-plan-sprint')),
    `an open rung would wrongly claim this as Sprint 2. Drift facts: ${JSON.stringify(drift)}`,
  );
  assert.match(rollup(out), /on the plan itself/);
});

// §2.2 — The delimiter list is normative. The colon, en dash and spaced hyphen each need
// a positive case. T5b's `# Roadmap: Sprint 4 carryover` refuses with or without colon splitting.









// ⚠️ Both assertions matter for the three outcomes below. A `Backlog` guess can also pass.
// The plan cell is `✅ Done`, the brief is `🔲 Backlog`, and the brief names `Sprint 4`:
//   · identity `Sprint 4`  -> rule 1 does NOT skip -> disagreement 1, unresolved 0   <- passes
//   · identity EMPTY       -> rule 1 inert         -> disagreement 1, unresolved 1   <- reds on #1
//   · identity `Sprint 9`  -> rule 1 SKIPS         -> disagreement 0, unresolved 0   <- reds on #2
// The positive 0271/1 case above guards em-dash splitting.
for (const [delim, h1] of [
  ['a colon', '# Geoconflict: Sprint 4: Monetization'],
  ['an en dash', '# Geoconflict – Sprint 4 – Monetization'],
  ['a spaced hyphen', '# Geoconflict - Sprint 4 - Monetization'],
]) {
  test(`ADR-040 §2.2: ${delim} bounds a segment — \`${h1}\` resolves as \`Sprint 4\``, () => {
    // `hardening.md` is a prose stem, so rung 2 resolves nothing: the H1 split is the ONLY source.
    const p = fixture({
      planName: 'hardening.md',
      plan: plan([ADR040_ROW], { title: h1 }),
      briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 4', status: '🔲 Backlog', priority: 1 }) },
    });
    const drift = adr040Drift(run(p).out, `§2.2 ${delim}`);
    assert.equal(
      drift.filter((f) => f.startsWith('drift unresolved-plan-sprint')).length,
      0,
      `${delim} must split the H1, or rung 1 finds no whole segment. Drift facts: ${JSON.stringify(drift)}`,
    );
    assert.equal(
      drift.filter((f) => f.startsWith('drift disagreement')).length,
      1,
      `the resolved identity must be Sprint 4 exactly, not merely "something". Drift facts: ${JSON.stringify(drift)}`,
    );
  });
}

// With zero matches `grep -c` prints 0 and exits 1, so `|| echo 0` can produce "0\n0" and
// trigger "integer expression expected". This single-table case does not exercise zero matches.
test('R14: STATUS_SECTIONS is a clean integer on a single-table plan', () => {
  const p = fixture({
    plan: plan(['| ✅ Done | 1 | Alpha | [`a.md`](../tasks/done/a.md) |']),
    briefs: { 'done/a.md': brief({ title: 'Alpha', status: '✅ Done', priority: 1 }) },
  });
  const { code, out, err } = run(p);
  assert.equal(code, 0);
  assert.doesNotMatch(err, /integer expression/);
  assert.equal(facts(out).filter((f) => f.includes('multiple-status-tables')).length, 0);
});


// Round-2 regressions (0020 review): when changing row admission or field extraction, test the failure class.
// R17: the `NF<5` fix left two silent-drop paths, redefining M. Every candidate row needs a record.
// R1's anchor excluded a prescribed declaration form; R4's byte-cap fix left the line-based truncator.






test('R17: an empty Status cell still produces a row — M is the table, not the survivors', () => {
  const p = fixture({
    plan: plan([
      '| ✅ Done | 1 | Alpha | [`a.md`](../tasks/done/a.md) |',
      '|  | 2 | Beta | [`b.md`](../tasks/backlog/b.md) |',
      '| 🔲 Backlog | 3 | Gamma | [`c.md`](../tasks/backlog/c.md) |',
    ]),
    briefs: {
      'done/a.md': brief({ title: 'Alpha', status: '✅ Done', priority: 1 }),
      'backlog/b.md': brief({ title: 'Beta', priority: 2 }),
      'backlog/c.md': brief({ title: 'Gamma', priority: 3 }),
    },
  });
  const { out } = run(p);



  assert.equal(boardRows(out).length, 2, 'the blank-status row renders on its drift; only the clean ✅ is hidden');
  assert.ok(boardRows(out).some((r) => r.includes('Beta')), 'the blank-status row is the one that must not vanish');
  assert.match(rollup(out), /—  of 3$|—  of 3 /, 'M counts the table, not the rows that parsed');
  assert.equal(rollupSum(out), 3, 'and the terms still sum to it');
  assert.ok(facts(out).some((f) => f.includes('kind="missing-status-cell"')), 'the blank cell is reported');
});

test('R17: a GFM row without leading/trailing pipes is still admitted', () => {
  const p = fixture({
    plan: plan([
      '| ✅ Done | 1 | Alpha | [`a.md`](../tasks/done/a.md) |',
      '🔲 Backlog | 2 | Beta | [`b.md`](../tasks/backlog/b.md)',
    ]),
    briefs: {
      'done/a.md': brief({ title: 'Alpha', status: '✅ Done', priority: 1 }),
      'backlog/b.md': brief({ title: 'Beta', priority: 2 }),
    },
  });
  const { out } = run(p);



  assert.equal(boardRows(out).length, 1, 'the open pipe-less row reaches the board');
  assert.match(boardRows(out)[0], /Beta/, 'and it is the pipe-less one');
  assert.equal(rollupSum(out), 2, 'GFM allows the outer pipes to be omitted — both rows were admitted');
});

// R18 — Keep override and detection separate. A missing em-dash must never
// suppress a genuine plan/brief/location contradiction.
test('R18: a nonconforming marker does not suppress genuine drift detection', () => {
  const p = fixture({

    plan: plan(['| 🚧 Blocked | 1 | Alpha | [`a.md`](../tasks/done/a.md) |']),
    briefs: { 'done/a.md': brief({ title: 'Alpha', status: '✅ Done', priority: 1 }) },
  });
  const { out } = run(p);
  assert.ok(facts(out).some((f) => f.includes('kind="blocked-without-reason"')), 'the cosmetic defect is reported');
  assert.ok(
    facts(out).some((f) => f.startsWith('drift disagreement 0001')),
    'AND the real contradiction is still found — the whole point of the skill',
  );
  assert.match(boardRows(out)[0], /\| waiting on owner \|$/, 'a genuine disagreement still takes the override');
});



test('R18/R3: an unparseable marker is reported without a phantom disagreement', () => {
  const p = fixture({
    plan: plan(['| WIP | 1 | Alpha | [`a.md`](../tasks/done/a.md) |']),
    briefs: { 'done/a.md': brief({ title: 'Alpha', status: '✅ Done', priority: 1 }) },
  });
  const { out } = run(p);
  assert.ok(facts(out).some((f) => f.includes('kind="unknown-marker"')));
  assert.equal(facts(out).filter((f) => f.startsWith('drift disagreement')).length, 0);
  assert.doesNotMatch(boardRows(out)[0], /waiting on owner/);
});

// R19 — ⚠️ the anchor must accept the forms THE PROJECT DOCUMENTS, not the ones one author happened
// to write. `fkit-task-brief/SKILL.md:70` — the only instruction in the repo for recording a
// dependency — prescribes an UNBOLDED `Depends on:` in `## Notes`.
test('R19: the unbolded form fkit-task-brief prescribes is parsed', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra: '\n## Notes\n\n- Depends on: task 12.\n' }) },
  });
  const { out } = run(p);
  assert.ok(facts(out).includes('derive 0001 depends="task 12."'), "the repo's own prescribed form must parse");
});

test('R19: a `## Depends on` section is parsed', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra: '\n## Depends on\ntask 7\n' }) },
  });
  const { out } = run(p);
  assert.ok(facts(out).includes('derive 0001 depends="task 7"'));
});








test('R19: a declaration that yields nothing fails loud, never as `none recorded`', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra: '\n- **Depends on:**\n' }) },
  });
  const { out } = run(p);
  assert.ok(facts(out).some((f) => f.startsWith('drift depends-unparseable 0001')), 'reported, not guessed');
  assert.doesNotMatch(boardRows(out)[0], /none recorded/, 'must never claim there is no dependency');
});

// R20 — Line-based `grep -m1` silently loses dependencies after a wrap even without a byte cap.


test('R20: a wrapped declaration keeps every dependency across the line break', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: {
      'backlog/a.md': brief({
        title: 'Alpha',
        priority: 1,
        extra: '\n- **Depends on: task 11 (the scaffold extraction) and\n  task 99.**\n',
      }),
    },
  });
  const { out } = run(p);
  assert.ok(
    facts(out).includes('derive 0001 depends="task 11 (the scaffold extraction) and task 99."'),
    'the wrap is joined; no dependency is lost',
  );
  assert.match(boardRows(out)[0], /task 99/);
});

// Both live bold forms need opposite handling — content inside the bold vs after it.
test('R20: `**Depends on:** <content>` (bold closed early) keeps its content', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra: '\n- **Depends on:** [`other-task`](../done/other-task.md) **(hard).**\n' }) },
  });
  const { out } = run(p);
  const f = facts(out).find((l) => l.startsWith('derive 0001'));
  assert.match(f, /other-task/, 'the content after an immediately-closed bold must survive');
});

test('R20: `**Depends on: x.** trailing prose` stops at the bold close', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra: '\n- **Depends on: nothing.** Some trailing rationale that is not a dependency.\n' }) },
  });
  const { out } = run(p);
  assert.ok(facts(out).includes('derive 0001 depends="nothing."'), 'trailing prose is not part of the declaration');
});

// R21 — ⚠️ REGRESSION GUARD. Presentation must never rewrite semantics. The clause trim ran before
// marker/nonconformance checks and manufactured drift on rows that were clean.
test('R21: the clause trim is presentation-only and never manufactures drift', () => {
  const p = fixture({
    plan: plan(['| ⛔ Cancelled (2026-07-16). Superseded — see task 9 | 1 | Alpha | [`a.md`](../tasks/cancelled/a.md) |']),
    briefs: { 'cancelled/a.md': brief({ title: 'Alpha', status: '⛔ Cancelled (2026-07-16) — superseded', priority: 1 }) },
  });
  const { out } = run(p);
  assert.equal(facts(out).filter((f) => f.startsWith('drift')).length, 0, 'date and reason are both present — no defect');


  assert.equal(boardRows(out).length, 0, 'no manufactured drift, so the cancelled row stays hidden');
});



test('R22: plan-level drift reaches the roll-up clause', () => {
  const root = mkdtempSync(join(tmpdir(), 'fkit-dash-'));
  MADE.push(root);
  const agents = join(root, 'ai-agents');
  mkdirSync(join(agents, 'tasks', 'backlog'), { recursive: true });
  mkdirSync(join(agents, 'sprints'), { recursive: true });
  const planText = foldBriefsAndPlan(
    agents,
    { 'backlog/a.md': brief({ title: 'Alpha' }) },
    plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |'], { title: '# Hardening' }),
  );
  const planPath = join(agents, 'sprints', 'hardening.md');
  writeFileSync(planPath, planText);
  const { out } = run(planPath);
  assert.ok(facts(out).some((f) => f.startsWith('drift unresolved-plan-sprint')));
  assert.match(rollup(out), /drift on the plan itself/, 'a bare roll-up would hide it from the owner');
});

// R24 — control records must be out-of-band. A row whose Status is literally `MALFORMED` is data.
test('R24: a literal MALFORMED status is data, not a control record', () => {
  const p = fixture({
    plan: plan(['| MALFORMED | 1 | Alpha | [`a.md`](../tasks/done/a.md) |']),
    briefs: { 'done/a.md': brief({ title: 'Alpha', status: '✅ Done', priority: 1 }) },
  });
  const { code, out } = run(p);
  assert.equal(code, 0, 'must not hard-fail the board on legitimate cell content');
  assert.ok(facts(out).some((f) => f.includes('kind="unknown-marker"')));
});

// R25 — a missing date and a missing reason are different defects; naming the wrong one sends the
// owner to fix something already present.
test('R25: a cancelled cell missing its DATE says so, not "without-reason"', () => {
  const p = fixture({
    plan: plan(['| ⛔ Cancelled — superseded by task 9 | 1 | Alpha | [`a.md`](../tasks/cancelled/a.md) |']),
    briefs: { 'cancelled/a.md': brief({ title: 'Alpha', status: '⛔ Cancelled — superseded', priority: 1 }) },
  });
  const { out } = run(p);
  assert.ok(facts(out).some((f) => f.includes('kind="cancelled-without-date"')), 'name the actual defect');
  assert.equal(facts(out).filter((f) => f.includes('cancelled-without-reason')).length, 0);
});

// R27 (0054 review R3) — the ADR-025 agent-closed qualifier contains an em-dash of its OWN, so a
// naive `grep -q '—'` on the raw cell accepts a cancellation that has NO reason: the qualifier
// satisfies the check meant for the reason. The lint then reports CLEAN on the one closure path
// nobody audits (`cancelled/`). Strip `(agent-closed …)` before both conformance tests.


// ⚠️ ASSERT THE OWNER FORM TOO. Stripping is a rewrite of the value the checks see, so it can regress
// the plain owner marker just as easily as it fixes the agent one. Both directions are pinned here.
test('R27: an agent-closed cancellation with NO reason is caught, not passed as clean', () => {
  const st = '⛔ Cancelled (agent-closed — not owner-verified) (2026-07-19)';
  const p = fixture({
    plan: plan([`| ${st} | 1 | Alpha | [\`a.md\`](../tasks/cancelled/a.md) |`]),
    briefs: { 'cancelled/a.md': brief({ title: 'Alpha', status: st, priority: 1 }) },
  });
  const { out } = run(p);
  assert.ok(
    facts(out).some((f) => f.includes('kind="cancelled-without-reason"')),
    'the qualifier must not satisfy the reason requirement',
  );
});

test('R27b: an agent-closed cancellation WITH a reason is clean, and its date still parses', () => {
  const st = '⛔ Cancelled (agent-closed — not owner-verified) (2026-07-19) — superseded by task 70';
  const p = fixture({
    plan: plan([`| ${st} | 1 | Alpha | [\`a.md\`](../tasks/cancelled/a.md) |`]),
    briefs: { 'cancelled/a.md': brief({ title: 'Alpha', status: st, priority: 1 }) },
  });
  const { out } = run(p);
  assert.equal(
    facts(out).filter((f) => f.includes('cancelled-without-')).length,
    0,
    'a well-formed agent-closed cancellation must raise no nonconformance',
  );
});

test('R27c: the plain OWNER cancelled form is unaffected by the qualifier strip', () => {
  const st = '⛔ Cancelled (2026-07-19) — superseded by task 70';
  const p = fixture({
    plan: plan([`| ${st} | 1 | Alpha | [\`a.md\`](../tasks/cancelled/a.md) |`]),
    briefs: { 'cancelled/a.md': brief({ title: 'Alpha', status: st, priority: 1 }) },
  });
  const { out } = run(p);
  assert.equal(facts(out).filter((f) => f.includes('cancelled-without-')).length, 0);
});

// R26 — a literal US byte in a cell must not shift fields (it is the field delimiter).
test('R26: a literal US byte in a cell cannot corrupt field alignment', () => {
  const p = fixture({
    plan: plan([`| 🔲 Backlog | 1 | Alpha | [\`a.md\`](../tasks/backlog/a.md) |`]),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1 }) },
  });
  const { out } = run(p);
  const cells = boardRows(out)[0].split('|').map((c) => c.trim());
  assert.equal(cells[4], '[`a.md`](../tasks/backlog/0001-a/brief.md)', 'the link stays in Filename despite the US byte');
  assert.equal(facts(out).filter((f) => f.includes('missing-brief')).length, 0, 'no phantom drift');
  assert.doesNotMatch(out, //, 'the byte is neutralised, not passed through into the board');
});




// ⚠️ Flattening the wrapped declaration from the 0020 brief hid a parsing failure.
// Take fixture shapes from briefs independently of the parser.




// Cross declaration forms with wrapping, fan-in and pipe hazards (0020 review R36).



const FORMS = {
  'S  section':      '\n## Depends on\n- task 12\n',
  'BL bold-label':   '\n- **Depends on:** [`t12`](../done/t12.md)\n',
  'BI bold-inline':  '\n- **Depends on: task 12.** Trailing rationale that is not a dependency.\n',
  'P  plain':        '\n## Notes\n\n- Depends on: task 12.\n',
  'BI colonless':    '\n- **Depends on task 12.**\n',   // 4 live briefs write `**Depends on nothing.**`
};

for (const [name, extra] of Object.entries(FORMS)) {
  test(`grammar: ${name} — locates the dependency`, () => {
    const p = fixture({
      plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
      briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra }) },
    });
    const { out } = run(p);
    const f = facts(out).find((l) => l.startsWith('derive 0001')) || '';
    assert.match(f, /task 12|t12/, `${name}: the dependency must be found`);
    assert.equal(facts(out).filter((l) => l.includes('depends-unparseable')).length, 0, `${name}: not unparseable`);
  });
}


const HAZARDS = {

  'BL wrapped (live task 41 shape)': {
    extra: '\n- **Depends on:** [`t12`](../done/t12.md)\n  **(hard).** Do not begin before that spec is owner-reviewed.\n',
    must: [/t12/, /hard/],
  },
  'BI wrapped fan-in': {
    extra: '\n- **Depends on: task 11 (the scaffold) and\n  task 99.**\n',
    must: [/task 11/, /task 99/],
  },
  'S fan-in': {
    extra: '\n## Depends on\n- task 12\n- task 99\n',
    must: [/task 12/, /task 99/],
  },
  'P wrapped': {
    extra: '\n## Notes\n\n- Depends on: task 12 and\n  task 99.\n',
    must: [/task 12/, /task 99/],
  },
};

for (const [name, { extra, must }] of Object.entries(HAZARDS)) {
  test(`grammar hazard: ${name} — loses nothing`, () => {
    const p = fixture({
      plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
      briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra }) },
    });
    const { out } = run(p);
    const f = facts(out).find((l) => l.startsWith('derive 0001')) || '';
    for (const re of must) assert.match(f, re, `${name}: ${re} must survive`);
  });
}

// ⚠️ The first bold declaration here must win. The continuation in 0072 contains a SECOND
// `**Depends on: 28 (hard).**`, and awk's greedy `.*` selected it once wrap-joining was added —
// silently dropping tasks 25, 26 and 27.

test('grammar hazard: a second declaration in continuation prose does not hijack the first', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: {
      'backlog/a.md': brief({
        title: 'Alpha',
        priority: 1,
        extra: '\n- **Depends on: tasks 25, 26, 27, 28.** The owner gated this. Task 28 is nearest and\n  reuses task 26\'s bar. **Depends on: 28 (hard).**\n',
      }),
    },
  });
  const { out } = run(p);
  const f = facts(out).find((l) => l.startsWith('derive 0001')) || '';
  assert.match(f, /tasks 25, 26, 27, 28/, 'the FIRST declaration is the dependency');
  assert.doesNotMatch(f, /^derive 0001 depends="28 \(hard\)/, 'the later mention must not hijack it');
});

// Splitting the Status cell at `\|` puts its trailing text in Priority and can manufacture drift.


test('R34: a GFM-escaped pipe in the Status cell is content, not a delimiter', () => {
  const p = fixture({
    plan: plan(['| 🚧 Blocked — a \\| b | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', status: '🚧 Blocked — a b', priority: 1 }) },
  });
  const { out } = run(p);
  // Compare the exact row. A naive split('|') would count the escaped pipe as a separator,
  // and losing the escape would break the six-column Markdown table.

  assert.equal(
    boardRows(out)[0],
    '| 🚧 Blocked — a \\| b | 1 | Alpha | [`a.md`](../tasks/backlog/0001-a/brief.md) | fkit-coder | ⟨derive: none recorded⟩ |',
  );
  assert.ok(facts(out).includes('total 1'));
  assert.equal(facts(out).filter((f) => f.startsWith('drift disagreement')).length, 0, 'no phantom drift');
});

// A `|` anywhere in a declaration must never reach the board — it would add a column.
test('grammar hazard: a pipe in any form cannot break the table', () => {
  for (const extra of ['\n## Depends on\n- task 12 | task 99\n', '\n- **Depends on: task 12 | task 99.**\n']) {
    const p = fixture({
      plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
      briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra }) },
    });
    const { out } = run(p);
    assert.equal(boardRows(out)[0].split('|').length - 2, 6, 'the board stays six columns');
  }
});




test('task 0106: the Owner column renders the brief owner; a missing owner is `—` + drift', () => {


  const withOwner = '# Alpha\n\n## Sprint\nSprint 1\n\n## Priority\n1\n\n## Status\n🔲 Backlog\n\n## Owner\nfkit-wiki\n\n## Context\n\nBody.\n';
  // Beta is ✅ Done — normally OMITTED from the open-work board. Its empty `## Owner` therefore also
  // proves `mark_drift`'s FUSED effects: the drift both FORCE-RENDERS the otherwise-hidden row AND
  // reaches the roll-up drift clause — not just the `add_fact` record (regression guard, review R1).
  const noOwner = '# Beta\n\n## Sprint\nSprint 1\n\n## Priority\n2\n\n## Status\n✅ Done\n\n## Owner\n\n## Context\n\nBody.\n';
  const p = fixture({
    plan: plan([
      '| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |',
      '| ✅ Done | 2 | Beta | [`b.md`](../tasks/done/b.md) |',
    ]),
    briefs: { 'backlog/a.md': withOwner, 'done/b.md': noOwner },
  });
  const { code, out } = run(p);
  assert.equal(code, 0);

  assert.match(out, /\| Status \| # \| Task \| Filename \| Owner \| Next step \|/);
  const rows = boardRows(out);

  const alpha = rows.find((r) => r.includes('Alpha'));
  assert.equal(alpha.split(' | ')[4], 'fkit-wiki', 'the brief owner renders in the Owner column');

  const beta = rows.find((r) => r.includes('Beta'));
  assert.ok(beta, 'the missing-owner Done row is force-rendered by its drift, not silently dropped');
  assert.equal(beta.split(' | ')[4], '—', 'a missing owner renders `—`, not a blank/broken row');

  assert.ok(facts(out).includes('drift nonconformance 0002 kind="brief-missing-owner"'), 'missing owner is a drift fact');
  assert.match(rollup(out), /drift on tasks .*\b0002\b/, 'brief-missing-owner reaches the roll-up drift clause');
  assert.equal(
    facts(out).filter((f) => f.includes('brief-missing-owner')).length,
    1,
    'only the empty-owner brief drifts',
  );
});




// Well-formed declarations alone cannot expose false alarms on prose or a fallback that
// silently accepts a partial parse. A fabricated `ready` is harder to spot than a false alarm.




// Cross prose-with-colon, code spans, near-miss headings, empty labels and sub-bullets
// with placement before and after the real declaration (0020 review, negative axis).





const NOT_DECLARATIONS = {
  'English prose':        '\n## Context\nWhether this ships depends on the owner ruling first.\n',
  'prose with a colon':   '\n## Context\nWe discuss Depends on: formats at length in this section.\n',
  'code-span prose':      '\n## Context\nThe `Depends on:` line is free text and cannot be parsed.\n',
  'near-miss heading':    '\n## Dependencies\n- task 12\n',
};

for (const [name, extra] of Object.entries(NOT_DECLARATIONS)) {
  test(`negative: ${name} is not a declaration — silent, not loud`, () => {
    const p = fixture({
      plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
      briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra }) },
    });
    const { out } = run(p);
    assert.match(boardRows(out)[0], /⟨derive: none recorded⟩/, `${name}: no declaration → none recorded`);
    assert.equal(facts(out).filter((f) => f.includes('depends-unparseable')).length, 0, `${name}: must not manufacture drift`);
  });
}

// ⚠️ PRECEDENCE. Prose mentioning the field must never outrank a real declaration further down —
// awk runs per LINE, so gating on "first match" silently made the first LINE win, and a real bold
// declaration lost to a sentence about formats.
for (const [name, extra] of Object.entries({
  'prose-with-colon BEFORE bold': '\n## Context\nWe discuss Depends on: formats here.\n\n- **Depends on: task 12.**\n',
  'prose-with-colon BEFORE section': '\n## Context\nWe discuss Depends on: formats here.\n\n## Depends on\n- task 12\n',
  'code-span BEFORE plain': '\n## Context\nThe `Depends on:` line is free text.\n\n## Notes\n\n- Depends on: task 12.\n',
})) {
  test(`negative: ${name} — the DECLARATION wins, not the first line`, () => {
    const p = fixture({
      plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
      briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra }) },
    });
    const { out } = run(p);
    assert.match(facts(out).find((l) => l.startsWith('derive 0001')) || '', /task 12/, `${name}: the real declaration must win`);
  });
}


test('negative: a declaration with no content is LOUD, never `none recorded`', () => {
  for (const extra of ['\n- **Depends on:**\n', '\n## Depends on\n\n## Notes\nx\n']) {
    const p = fixture({
      plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
      briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra }) },
    });
    const { out } = run(p);
    assert.ok(facts(out).some((f) => f.startsWith('drift depends-unparseable 0001')), 'a broken declaration must be loud');
    assert.doesNotMatch(boardRows(out)[0], /none recorded/, 'and must never read as "there is no dependency"');
  }
});

// ⚠️ Sub-bullets are part of the declaration. `**Depends on:** hard prerequisites:` + `- task 12` /
// `- task 13` returned `hard prerequisites:` — NON-EMPTY, so the loud path never fired and both tasks
// vanished silently. This is why the fallback cannot be gated on emptiness alone.
test('negative: a label whose dependencies are sub-bullets keeps them', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra: '\n- **Depends on:** hard prerequisites:\n  - task 12\n  - task 13\n' }) },
  });
  const { out } = run(p);
  const f = facts(out).find((l) => l.startsWith('derive 0001')) || '';
  assert.match(f, /task 12/, 'sub-bullet 1 survives');
  assert.match(f, /task 13/, 'sub-bullet 2 survives');
});

// The separator opens row admission. A blank line or a line without a pipe closes it.
test('R41: pipe-prose BEFORE the table is not admitted', () => {
  const root = mkdtempSync(join(tmpdir(), 'fkit-dash-'));
  MADE.push(root);
  const agents = join(root, 'ai-agents');
  mkdirSync(join(agents, 'tasks', 'backlog'), { recursive: true });
  mkdirSync(join(agents, 'sprints'), { recursive: true });
  writeFileSync(join(agents, 'tasks', 'backlog', 'a.md'), brief({ title: 'Alpha' }));
  const planPath = join(agents, 'sprints', 'sprint-1.md');
  writeFileSync(planPath, [
    '# Sprint 1 — Test', '', '## Status', '',
    'Progress | 3 done | 2 backlog | updated today',   // pipe-prose BEFORE the table
    '',
    '| Status | Priority | Task | Brief |',
    '|---|---|---|---|',
    '| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |',
    '',
  ].join('\n'));
  const { out } = run(planPath);
  assert.ok(facts(out).includes('total 1'), 'M counts the table, not the caption');
  assert.equal(boardRows(out).length, 1);
});

test('R41: a pipe block with NO separator row is not a table — hard-fail, not a plausible board', () => {
  const root = mkdtempSync(join(tmpdir(), 'fkit-dash-'));
  MADE.push(root);
  const agents = join(root, 'ai-agents');
  mkdirSync(join(agents, 'tasks', 'backlog'), { recursive: true });
  mkdirSync(join(agents, 'sprints'), { recursive: true });
  writeFileSync(join(agents, 'tasks', 'backlog', 'a.md'), brief({ title: 'Alpha' }));
  const planPath = join(agents, 'sprints', 'sprint-1.md');
  writeFileSync(planPath, [
    '# Sprint 1 — Test', '', '## Status', '',
    '| Status | Priority | Task | Brief |',
    '| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |',   // no |---| row: not GFM
    '',
  ].join('\n'));
  const { code } = run(planPath);
  assert.notEqual(code, 0, 'GFM requires the delimiter row; without it there is no board to render');
});


// POSITIONAL NEGATIVE SPACE (round 5). The axis added in round 4 covered "shapes that must not
// parse". It had no cell for **shapes that must not parse because of WHERE THEY SIT** — inside a code
// span, inside a fence, inside a sentence. That gap is where R45–R48 hid.

// A line-wide veto would discard a real declaration beside a span mention,
// yielding `none recorded` and a fabricated `ready`. Mask the span instead.



// R46 — Rule 3 over-includes trailing prose for BL/P/S. BI ends at the closing bold.
// A span mention outside that delimiter must not veto the declaration.
test('R46: a span mention does not veto a real declaration on the same line', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra: '\n- **Depends on: task 42.** See the `Depends on:` note for format.\n' }) },
  });
  const { out } = run(p);
  assert.ok(facts(out).includes('derive 0001 depends="task 42."'), 'the declaration wins; the span is masked, not fatal');
  assert.doesNotMatch(boardRows(out)[0], /none recorded/, 'a fabricated absence is the worst direction');
});

// R47 — a bold declaration inside a code span is an EXAMPLE, not a declaration.
test('R47: a bold declaration inside a code span does not parse', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra: '\n## Context\nWrite it as `**Depends on: task 77.**` in the notes.\n' }) },
  });
  const { out } = run(p);
  assert.match(boardRows(out)[0], /none recorded/, 'an example is not a declaration');
  assert.equal(facts(out).filter((f) => f.includes('task 77')).length, 0);
});


test('R48: a declaration inside a fence does not parse, and no fence marker leaks', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra: '\n## Context\nExample:\n\n```\n- **Depends on: task 99.**\n```\n' }) },
  });
  const { out } = run(p);
  assert.match(boardRows(out)[0], /none recorded/);
  assert.doesNotMatch(out, /```/, 'the fence marker must never leak into the sentinel');
});

test('R48: a fenced example does not shadow a real declaration after it', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra: '\n## Context\n```\n- **Depends on: task 99.**\n```\n\n- **Depends on: task 12.**\n' }) },
  });
  const { out } = run(p);
  assert.ok(facts(out).includes('derive 0001 depends="task 12."'), 'the real declaration, not the example');
});

// ⚠️ THE INVERSE OF MASKING. A dependency may legitimately BE a code span. Masking must preserve
// LENGTH (locate on the masked copy, extract from the raw) — deleting spans would destroy this.
test('R46/R47: a dependency that IS a code span survives masking', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra: '\n- **Depends on:** [`design-x`](../done/design-x.md) **(hard).**\n' }) },
  });
  const { out } = run(p);
  assert.match(facts(out).find((l) => l.startsWith('derive 0001')) || '', /design-x/, 'masking must not eat real content');
});

// R51 — ONE grammar for "is this the ## Status heading?". Three variants (two prefix, one exact) made
// a `## Status report` section count as a second table and emit a false fact, while the parser
// correctly ignored it.
test('R51: a `## Status report` section is not a second Status table', () => {
  const p = fixture({
    plan: plan(['| ✅ Done | 1 | Alpha | [`a.md`](../tasks/done/a.md) |'], {
      extraSections: '\n## Status report\n\nSome prose about reporting.\n',
    }),
    briefs: { 'done/a.md': brief({ title: 'Alpha', status: '✅ Done', priority: 1 }) },
  });
  const { code, out } = run(p);
  assert.equal(code, 0);
  assert.equal(
    facts(out).filter((f) => f.includes('multiple-status-tables')).length,
    0,
    'one grammar for the heading, or the guard disagrees with the parser',
  );
});

// ⚠️ The heading guard and parser must agree.
// `[ \t]` is not portable across grep dialects: BSD grep reads it as
// the literal set {backslash, space, t} and does NOT match a tab; awk expands `\t` and does. So the
// same regex text gave two answers, and `## Status<TAB>` made the guard `die` while the parser
// happily accepted the section. The fix is a REAL tab, expanded in bash, so neither engine parses the
// escape at all.




test('R56: a `## Status` heading with a trailing tab parses — guard and parser agree', () => {
  const root = mkdtempSync(join(tmpdir(), 'fkit-dash-'));
  MADE.push(root);
  const agents = join(root, 'ai-agents');
  mkdirSync(join(agents, 'tasks', 'backlog'), { recursive: true });
  mkdirSync(join(agents, 'sprints'), { recursive: true });
  writeFileSync(join(agents, 'tasks', 'backlog', 'a.md'), brief({ title: 'Alpha' }));
  const planPath = join(agents, 'sprints', 'sprint-1.md');
  writeFileSync(planPath, [
    '# Sprint 1 — Test', '', '## Status\t', '',          // ← trailing TAB on the heading
    '| Status | Priority | Task | Brief |',
    '|---|---|---|---|',
    '| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |',
    '',
  ].join('\n'));
  const { code, out } = run(planPath);
  assert.equal(code, 0, 'the guard must not reject a section the parser accepts');
  assert.ok(facts(out).includes('total 1'));
});

// Exact stdout on a clean board cannot catch an unexpected field on the `depends-unparseable` path.


test('R50/R53: exact stdout on the LOUD path — the fact is pinned in full', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra: '\n- **Depends on:**\n' }) },
  });
  const { code, out } = run(p);
  assert.equal(code, 0);
  assert.equal(out, [
    '⟦fkit-dashboard v2⟧',
    '⟦BOARD⟧',
    '| Status | # | Task | Filename | Owner | Next step |',
    '|---|---|---|---|---|---|',
    '| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/0001-a/brief.md) | fkit-coder | ⟨derive: UNPARSEABLE — see brief⟩ |',
    '',
    '1 backlog  —  of 1  — as recorded; drift on tasks 0001 — see above.',
    '⟦FACTS⟧',
    'total 1',
    'count backlog 1',
    'drift depends-unparseable 0001 brief="../tasks/backlog/0001-a/brief.md" form="BL"',
    '⟦END⟧',
    '',
  ].join('\n'));
});


test('R31: `**Depends on nothing.**` declares no dependency — it is not drift', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra: '\n- **Depends on nothing.** Relates to: task 22.\n' }) },
  });
  const { out } = run(p);
  assert.equal(facts(out).filter((f) => f.includes('depends-unparseable')).length, 0, 'a live form must not be called unparseable');
  assert.match(facts(out).find((l) => l.startsWith('derive 0001')) || '', /nothing/);
});


test('R31: prose saying "depends on" does not manufacture drift', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra: '\nWhether this ships depends on the owner ruling first.\n' }) },
  });
  const { out } = run(p);
  assert.equal(facts(out).filter((f) => f.includes('depends-unparseable')).length, 0, 'prose is not a declaration');
  assert.match(boardRows(out)[0], /none recorded/);
});

// R29 — ⚠️ THE TWIN CLASS QUESTION: can a line produce a record that is NOT a row? Widening admission
// to any pipe-bearing line turned prose after the table into a phantom task with an invented id.
test('R29: prose after the table is not a phantom task', () => {
  const root = mkdtempSync(join(tmpdir(), 'fkit-dash-'));
  MADE.push(root);
  const agents = join(root, 'ai-agents');
  mkdirSync(join(agents, 'tasks', 'backlog'), { recursive: true });
  mkdirSync(join(agents, 'sprints'), { recursive: true });
  writeFileSync(join(agents, 'tasks', 'backlog', 'a.md'), brief({ title: 'Alpha' }));
  const planPath = join(agents, 'sprints', 'sprint-1.md');
  writeFileSync(planPath, [
    '# Sprint 1 — Test', '', '## Status', '',
    '| Status | Priority | Task | Brief |',
    '|---|---|---|---|',
    '| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |',
    '',
    'Progress | 3 done | 2 backlog | updated today',   // prose with four pipe-separated cells
    '',
  ].join('\n'));
  const { code, out } = run(planPath);
  assert.equal(code, 0, 'prose after the table must not hard-fail the board either');
  assert.equal(boardRows(out).length, 1, 'one real row');
  assert.ok(facts(out).includes('total 1'), 'M is the table, not the table plus the prose');
  assert.doesNotMatch(out, /invented|updated today/, 'prose never becomes a task');
});

// The FACTS grammar is what beats 2 and 6 narrate from. A `"` inside a value (live: sprint-2 task 36
// quotes the owner) would close the field early and hand the skill an unparseable record.
test('a quote inside a Depends on: line cannot break the key="value" grammar', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1, extra: '\n- **Depends on: the owner said "after 25 lands".**\n' }) },
  });
  const { out } = run(p);
  const f = facts(out).find((l) => l.startsWith('derive 0001'));
  assert.equal((f.match(/"/g) || []).length, 2, 'exactly the two delimiting quotes survive');
});


// THE OPEN-WORK FILTER (0039 brief). Clean ✅/⛔/➡️ rows are omitted.
//
// ⚠️ THIS IS A CONSCIOUS REVERSAL of the script's original "show the dead rows" principle (owner
// ruling, 2026-07-18), and these tests exist to stop it being silently reverted BACK by a reader who
// finds the old principle quoted in an older SKILL.md revision or an ADR. The reversal is only safe
// because of three properties, and there is a test below for each: the roll-up still counts every
// row, closed-task drift reaches ⟦FACTS⟧, and a DRIFTED row renders whatever its marker says.



const INERT_PLAN = [
  '| ✅ Done | 1 | Alpha | [`a.md`](../tasks/done/a.md) |',
  '| ⛔ Cancelled (2026-07-16) — superseded | 2 | Beta | [`b.md`](../tasks/cancelled/b.md) |',
  '| ➡️ Moved to [Sprint 2](../sprint-2.md) — priority 12 | 3 | Gamma | [`c.md`](../tasks/backlog/c.md) |',
  '| 🔲 Backlog | 4 | Delta | [`d.md`](../tasks/backlog/d.md) |',
];
const INERT_BRIEFS = {
  'done/a.md': brief({ title: 'Alpha', status: '✅ Done', priority: 1 }),
  'cancelled/b.md': brief({ title: 'Beta', status: '⛔ Cancelled (2026-07-16) — superseded', priority: 2 }),
  'backlog/c.md': brief({ title: 'Gamma', sprint: 'Sprint 2', status: '🔲 Backlog', priority: 12 }),
  'backlog/d.md': brief({ title: 'Delta', priority: 4 }),
};

test('task 65: done, cancelled and moved rows are all omitted from the board', () => {
  const p = fixture({ plan: plan(INERT_PLAN), briefs: INERT_BRIEFS });
  const { code, out } = run(p);
  assert.equal(code, 0);
  assert.equal(facts(out).filter((f) => f.startsWith('drift')).length, 0, 'the fixture is clean — nothing forced to render');
  assert.equal(boardRows(out).length, 1, 'only the open row survives the filter');
  assert.match(boardRows(out)[0], /Delta/);
  for (const gone of ['Alpha', 'Beta', 'Gamma']) {
    assert.doesNotMatch(boardRows(out).join('\n'), new RegExp(gone), `${gone} is inert and must not render`);
  }
});

// PROPERTY 1 — scope stays visible. Rows go, totals stay.


test('task 65: the roll-up still counts every hidden row, and M is the whole table', () => {
  const p = fixture({ plan: plan(INERT_PLAN), briefs: INERT_BRIEFS });
  const { out } = run(p);
  assert.equal(rollup(out).trim(), '1 done · 1 backlog · 1 cancelled · 1 moved  —  of 4');
  assert.equal(rollupSum(out), 4, 'the terms sum to M even though only one row rendered');
  assert.equal(boardRows(out).length, 1, 'rows shown ≠ rows counted — deliberately');
});

// PROPERTY 2 — drift on closed work must reach ⟦FACTS⟧ or the owner's decision list loses it.


test('task 65: a drift fact on a closed-marked row survives into ⟦FACTS⟧ and the roll-up clause', () => {
  const p = fixture({
    // ⛔ with no date: nonconformance. It does NOT flip the state to unknown, so the row stays
    // cancelled.

    // `mark_drift` makes the closed-marked row visible (0039 review R3/R5).
    // Hidden rows still contribute to `total` / `count *` in ⟦FACTS⟧; a task drift fact without a visible row is a bug.


    plan: plan([
      '| ⛔ Cancelled — superseded | 1 | Alpha | [`a.md`](../tasks/cancelled/a.md) |',
      '| 🔲 Backlog | 2 | Beta | [`b.md`](../tasks/backlog/b.md) |',
    ]),
    briefs: {
      'cancelled/a.md': brief({ title: 'Alpha', status: '⛔ Cancelled — superseded', priority: 1 }),
      'backlog/b.md': brief({ title: 'Beta', priority: 2 }),
    },
  });
  const { out } = run(p);
  assert.ok(facts(out).some((f) => f.includes('kind="cancelled-without-date"')), 'the fact survives the board filter');
  assert.match(rollup(out), /drift on tasks 0001\b/, 'and it reaches the roll-up drift clause');
});

// PROPERTY 3 — THE SAFETY VALVE. Filter on marker and drift together. Hiding a ✅ row whose
// brief disagrees would bury the finding. Fix a filter that hides drift, do not relax the test.


test('task 65: a done-marked row WITH drift still renders, and says waiting on owner', () => {
  const p = fixture({
    plan: plan(['| ✅ Done | 1 | Alpha | [`a.md`](../tasks/done/a.md) |']),

    briefs: { 'backlog/a.md': brief({ title: 'Alpha', status: '🔲 Backlog', priority: 1 }) },
  });
  const { out } = run(p);
  assert.equal(boardRows(out).length, 1, 'a drifted row renders whatever its marker claims');
  assert.match(boardRows(out)[0], /\| waiting on owner \|$/);
  assert.ok(facts(out).some((f) => f.startsWith('drift disagreement 0001')));
});





test('task 65: nonconformance renders the row but leaves its next step inert', () => {
  const p = fixture({
    plan: plan([
      '| ⛔ Cancelled — superseded | 1 | Alpha | [`a.md`](../tasks/cancelled/a.md) |',
      '| ✅ Done | 2 | Beta | [`b.md`](../tasks/done/b.md) |',
    ]),
    briefs: {
      'cancelled/a.md': brief({ title: 'Alpha', status: '⛔ Cancelled — superseded', priority: 1 }),

      'done/b.md': '# Beta\n\n## Sprint\nSprint 1\n\n## Priority\n2\n\n## Context\n\nBody.\n',
    },
  });
  const { out } = run(p);
  const rows = boardRows(out);
  assert.equal(rows.length, 2, 'both were forced back on by nonconformance');
  assert.match(rows.find((r) => r.includes('Alpha')), /\| dead \|$/, 'cancelled stays dead, not waiting on owner');
  assert.match(rows.find((r) => r.includes('Beta')), /\| closed \|$/, 'done stays closed');
});

// A plan of nothing but closed work renders an EMPTY board — legitimately. The roll-up is what tells
// the owner all rows are closed. An empty board must not be mistaken for a parse
// failure, which exits non-zero and takes SKILL.md's flagged fallback instead.
test('task 65: an all-closed sprint renders an empty board, exit 0, roll-up intact', () => {
  const p = fixture({
    plan: plan(['| ✅ Done | 1 | Alpha | [`a.md`](../tasks/done/a.md) |']),
    briefs: { 'done/a.md': brief({ title: 'Alpha', status: '✅ Done', priority: 1 }) },
  });
  const { code, out } = run(p);
  assert.equal(code, 0, 'an empty board is a valid board, not a failure');
  assert.equal(boardRows(out).length, 0);
  assert.equal(rollup(out).trim(), '1 done  —  of 1', 'the roll-up still tells the whole story');
  assert.ok(facts(out).includes('total 1'));
});


// THE BACKLOG BOARD (0080). `ai-agents/sprints/backlog.md` shares the sprint table shape
// but has no `Sprint N` identity. Its unranked Priority cells are `—` by design.


// ⚠️ Backlog used to emit permanent false `unresolved-plan-sprint` drift and key every FACTS record `?`,
// silently collapsing distinct drifted rows into one unattributable entry. 0080 measured unchanged Sprint 2 output;
// 0103 later inverted the ID rule. Keep both Backlog fixes and the numbered-board foreign-sprint skip (0080 review R1).



function backlogFixture(rows, briefs = {}) {
  const root = mkdtempSync(join(tmpdir(), 'fkit-dash-'));
  MADE.push(root);
  const agents = join(root, 'ai-agents');
  for (const d of ['tasks/backlog', 'tasks/done', 'tasks/cancelled', 'sprints', 'sprints/done']) {
    mkdirSync(join(agents, d), { recursive: true });
  }
  const planText = foldBriefsAndPlan(
    agents,
    briefs,
    `# Backlog — the default home for unsprinted task briefs\n\nProse header.\n\n## Status\n\n| Status | Priority | Task | Brief |\n|---|---|---|---|\n${rows.join('\n')}\n\n## Notes\n\nTail.\n`,
  );
  const planPath = join(agents, 'sprints', 'backlog.md');
  writeFileSync(planPath, planText);
  return planPath;
}

test('task 68: the backlog board resolves to the `Backlog` identity — no phantom unresolved-plan-sprint', () => {
  const p = backlogFixture(
    ['| 🔲 Backlog | — | Alpha | [`a.md`](../tasks/backlog/a.md) |'],
    { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Backlog', priority: 'Unscheduled' }) },
  );
  const { code, out } = run(p);
  assert.equal(code, 0);

  assert.equal(
    facts(out).filter((f) => f.includes('unresolved-plan-sprint')).length, 0,
    'a well-formed backlog board must not report drift against itself',
  );
  assert.equal(facts(out).filter((f) => f.startsWith('drift')).length, 0, 'and no other drift either');
});





// This fixture writes its own brief (0080 review R6). It pins
// the SCRIPT'S behavior given matching values. It does **not** and cannot guarantee that the repo's
// real briefs still say `Backlog`. Reverting the normalization in 0001 would leave it green.

test('task 68: rule 1 does NOT skip on the backlog board — real status drift is still found', () => {
  const p = backlogFixture(
    ['| 🔲 Backlog | — | Alpha | [`a.md`](../tasks/backlog/a.md) |'],

    { 'done/a.md': brief({ title: 'Alpha', sprint: 'Backlog', status: '✅ Done', priority: 'Unscheduled' }) },
  );
  const { out } = run(p);
  assert.ok(
    facts(out).some((f) => f.startsWith('drift disagreement')),
    'the cross-check must run — a silent rule-1 skip here would hide every backlog status drift',
  );
});




test('task 0103: FACTS records key by the FOLDER ID even when the priority cell is `—`', () => {
  const p = backlogFixture(
    [
      '| 🔲 Backlog | — | Alpha | [`alpha.md`](../tasks/backlog/alpha.md) |',
      '| 🔲 Backlog | — | Zeta | [`zeta.md`](../tasks/backlog/zeta.md) |',
    ],
    {

      'backlog/zeta.md': '# Zeta\n\n## Sprint\nBacklog\n\n## Priority\nUnscheduled\n\n## Context\n\nB.\n',
      'backlog/alpha.md': brief({ title: 'Alpha', sprint: 'Backlog', priority: 'Unscheduled' }),
    },
  );
  const { out } = run(p);
  assert.ok(
    facts(out).some((f) => /^drift nonconformance \d{4} /.test(f)),
    'keyed by the folder ID prefix, not `?`',
  );
  assert.doesNotMatch(rollup(out), /drift on tasks \?/, 'an unattributable `?` is the failure mode');
  assert.match(rollup(out), /drift on tasks \d{4}/);
});

// ⚠️ THE FOLDER ID WINS, AND THIS TEST WAS DELIBERATELY INVERTED (task 0103; decision report
// 2026-07-26-decide-task-folder-name-numeric-prefix.md §8 item 5). Priority is mutable board rank.
// The bare `NNNN` folder prefix is permanent identity (ADR-029 Decisions 3 and 6).
// Do not restore the old priority assertion (`drift nonconformance 7`) or revert step 1.

test('task 0103: a numbered sprint plan keys FACTS by the FOLDER ID, not by the priority', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 7 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': '# Alpha\n\n## Sprint\nSprint 1\n\n## Priority\n7\n\n## Context\n\nB.\n' },
  });
  const { out } = run(p);
  assert.ok(facts(out).some((f) => f.startsWith('drift nonconformance 0001 ')), 'the folder ID wins');
  assert.doesNotMatch(out, /drift nonconformance 7 /, 'the priority must not be the id');
  assert.doesNotMatch(out, /drift nonconformance a /);
});

test('task 68: `—` priority cells render verbatim and the roll-up is still correct', () => {
  const p = backlogFixture(
    [
      '| 🔲 Backlog | — | Alpha | [`a.md`](../tasks/backlog/a.md) |',
      '| 🚧 Blocked — waiting on the owner | — | Beta | [`b.md`](../tasks/backlog/b.md) |',
    ],
    {
      'backlog/a.md': brief({ title: 'Alpha', sprint: 'Backlog', priority: 'Unscheduled' }),
      'backlog/b.md': brief({ title: 'Beta', sprint: 'Backlog', status: '🚧 Blocked — waiting on the owner', priority: 'Unscheduled' }),
    },
  );
  const { code, out } = run(p);
  assert.equal(code, 0);
  assert.equal(boardRows(out).length, 2, 'both open rows render');
  for (const r of boardRows(out)) assert.match(r, /\| — \|/, 'the unranked cell is rendered as written');
  assert.equal(rollup(out).trim(), '1 blocked · 1 backlog  —  of 2');
  assert.equal(rollupSum(out), 2);
});

// A brief whose ## Priority carries a free-text qualifier (`Unscheduled — high-value (…)`) is live in
// this repo. It must not become a number.
test('task 68: a free-text ## Priority qualifier does not leak into the board or the FACTS id', () => {
  const p = backlogFixture(
    ['| 🔲 Backlog | — | Alpha | [`a.md`](../tasks/backlog/a.md) |'],
    { 'backlog/a.md': '# Alpha\n\n## Sprint\nBacklog\n\n## Priority\nUnscheduled — high-value (see Context)\n\n## Context\n\nB.\n' },
  );
  const { code, out } = run(p);
  assert.equal(code, 0);
  assert.match(boardRows(out)[0], /\| — \|/, 'the board shows the plan cell, never the brief field');
  assert.ok(facts(out).some((f) => /^drift nonconformance \d{4} /.test(f)), 'the folder ID still keys the record');
  // ⚠️ Checking the folder ID alone would miss the qualifier leaking elsewhere in the output.


  assert.doesNotMatch(out, /high-value/, 'the free-text qualifier leaks nowhere');
  assert.doesNotMatch(out, /Unscheduled/, 'nor does the brief-side Priority field at all');
});

// Keep ADR-040 T8 intact. Rule 1 alone misses fact and roll-up regressions (0080 review R7).


test('task 68: the backlog identity also silences the plan-level drift clause, not just the fact', () => {
  const p = backlogFixture(
    ['| 🔲 Backlog | — | Alpha | [`a.md`](../tasks/backlog/a.md) |'],
    { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Backlog', priority: 'Unscheduled' }) },
  );
  const { out } = run(p);
  assert.equal(facts(out).filter((f) => f.includes('unresolved-plan-sprint')).length, 0, 'consumer 2: the fact');
  assert.doesNotMatch(rollup(out), /on the plan itself/, 'consumer 3: the roll-up clause');
  assert.doesNotMatch(rollup(out), /drift/, 'a clean backlog board carries no drift clause at all');
});



test('task 68: a genuinely unidentifiable plan still reports unresolved-plan-sprint', () => {
  const root = mkdtempSync(join(tmpdir(), 'fkit-dash-'));
  MADE.push(root);
  const agents = join(root, 'ai-agents');
  for (const d of ['tasks/backlog', 'sprints']) mkdirSync(join(agents, d), { recursive: true });
  writeFileSync(join(agents, 'tasks/backlog/a.md'), brief({ title: 'Alpha' }));

  const planPath = join(agents, 'sprints', 'hardening.md');
  writeFileSync(planPath, '# Hardening — the launcher push\n\n## Status\n\n| Status | Priority | Task | Brief |\n|---|---|---|---|\n| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |\n');
  const { out } = run(planPath);
  assert.ok(facts(out).some((f) => f.includes('unresolved-plan-sprint')), 'the backlog rule must not over-reach');
  assert.match(rollup(out), /on the plan itself/);
});

// Spaces can break positional FACTS fields and create phantom tasks in the roll-up.

// ⚠️ `$DRIFT_TASKS` is word-split unquoted. Keep the glob guard as well as sanitisation.
// ⚠️ The first two folders have safe numeric prefixes (`0001`, `0002`) and bypass the sanitiser.




test('task 0103: a folder with spaces or glob metacharacters cannot break the FACTS grammar', () => {
  const p = backlogFixture(
    [
      '| 🔲 Backlog | — | Spaced | [`my task.md`](../tasks/backlog/my task.md) |',
      '| 🔲 Backlog | — | Globby | [`re[a]d.md`](../tasks/backlog/re[a]d.md) |',
      // Written raw as a folder href, outside the flat `slug.md` rewrite. The
      // folder name reaches the ladder unprefixed — `raw name` → arm 3 → sanitised `raw-name`.
      '| 🔲 Backlog | — | Raw | [`raw name`](../tasks/backlog/raw name/brief.md) |',
    ],
    {
      'backlog/my task.md': '# S\n\n## Sprint\nBacklog\n\n## Priority\nUnscheduled\n\n## Context\n\nB.\n',
      'backlog/re[a]d.md': '# G\n\n## Sprint\nBacklog\n\n## Priority\nUnscheduled\n\n## Context\n\nB.\n',
    },
  );
  const { out } = run(p);
  // Every ROW-LEVEL drift record carries its id POSITIONALLY in field 3 — the hazard is the id itself,
  // not the kind, so collect across kinds (the unprefixed row reports `missing-brief`, not nonconformance).
  const ids = facts(out)
    .filter((f) => /^drift (nonconformance|missing-brief) /.test(f))
    .map((f) => f.split(' ')[2]);
  assert.equal(ids.length, 3, 'three rows, three records');
  for (const id of ids) {
    assert.doesNotMatch(id, /[^A-Za-z0-9._-]/, `id ${id} must be a single safe token`);
  }
  assert.ok(ids.includes('raw-name'), 'the unprefixed folder reached the sanitiser (arm 3), not a raw space');

  const named = rollup(out).replace(/^.*drift on tasks /, '').replace(/ — see above\..*$/, '').split(', ');
  assert.equal(named.length, 3, `roll-up invented a task: ${JSON.stringify(named)}`);
});

// Scheduled work left on Backlog is drift. Never apply the foreign-sprint skip here (0080 review R1).



// This fixture also varies status. ADR-041 S4 isolates scheduling from status and location differences.



test('task 68 / R1: a backlog row whose brief names a real sprint is DRIFT, never a rule-1 skip', () => {
  const p = backlogFixture(
    ['| 🔲 Backlog | — | Alpha | [`a.md`](../tasks/backlog/a.md) |'],
    { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 2', status: '🔄 In progress', priority: 7 }) },
  );
  const { out } = run(p);
  const d = facts(out).find((f) => f.startsWith('drift disagreement'));
  assert.ok(d, 'the skip must NOT apply on the backlog board');
  assert.match(d, /brief_sprint="Sprint 2"/, 'and the record names the actual problem');
  assert.match(boardRows(out)[0], /\| waiting on owner \|$/);
});


test('task 68 / R1: rule 1 still skips normally on a numbered sprint board', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 9', status: '✅ Done', priority: 3 }) },
  });
  const { out } = run(p);
  assert.equal(
    facts(out).filter((f) => f.startsWith('drift disagreement')).length, 0,
    'a brief naming another sprint is a legitimate skip on a SPRINT board — rule 1 is intact',
  );
});


// Folder migration (0062, ADR-029 Decisions 5 and 1). Pair each failure with a clean case
// so a check that reports regardless of input cannot pass. See
// 2026-07-19-design-task-folder-structure-and-id-scheme.md §§3.5, 4, 10.


// No `## ID` injection here because the tests must control the ID carrier.

// `priority` is the PLAN ROW's Priority cell.
// Task 0103's red-proof holds the folder and varies the plan-row priority.

function folderTree({ folderName, briefBody = null, companions = [], priority = '1' }) {
  const root = mkdtempSync(join(tmpdir(), 'fkit-dash-'));
  MADE.push(root);
  const agents = join(root, 'ai-agents');
  for (const d of ['tasks/done', 'sprints']) mkdirSync(join(agents, d), { recursive: true });
  const folder = join(agents, 'tasks', 'done', folderName);
  mkdirSync(folder, { recursive: true });
  if (briefBody !== null) writeFileSync(join(folder, 'brief.md'), briefBody);
  for (const c of companions) writeFileSync(join(folder, c), 'reserved companion\n');
  const planPath = join(agents, 'sprints', 'sprint-1.md');
  writeFileSync(planPath, plan([`| ✅ Done | ${priority} | Alpha | [\`alpha\`](../tasks/done/${folderName}/brief.md) |`]));
  return run(planPath);
}

const doneBrief = (id) => `# Alpha\n\n## ID\n${id}\n\n## Sprint\nSprint 1\n\n## Priority\n1\n\n## Status\n✅ Done\n\n## Context\n\nB.\n`;

// §3.5 / ADR-029 Decision 5 — the brief's `## ID` and the folder-name prefix are two carriers; the
// folder is authoritative and the disagreement is REPORTED (never auto-corrected), naming both values.
test('task 76: id-mismatch — brief ## ID disagrees with folder prefix → drift naming BOTH; correcting it clears the record', () => {
  const bad = folderTree({ folderName: '0042-alpha', briefBody: doneBrief('0099') });
  assert.equal(bad.code, 0, 'a disagreement is a drift record, not a hard failure');
  assert.ok(
    facts(bad.out).some((f) => /^drift id-mismatch 0042 brief_id="0099" folder="0042-alpha"/.test(f)),
    'the record names BOTH carriers (folder authoritative), like the status cross-check',
  );
  // RED-PROVE: make the ID match the folder — the record MUST disappear.

  const good = folderTree({ folderName: '0042-alpha', briefBody: doneBrief('0042') });
  assert.equal(
    facts(good.out).filter((f) => f.includes('id-mismatch')).length, 0,
    'when ## ID equals the folder prefix there is no disagreement — the guard bites',
  );
});

// §4 / ADR-029 Decision 1 — a task folder WITHOUT brief.md is malformed and reported; the normal case
// (brief.md present, optionally with reserved companions plan.md/worklog.md/review.md/assets) is not.
test('task 76: malformed-folder — a folder without brief.md is drift; adding brief.md clears it; reserved companions are never drift', () => {
  const bad = folderTree({ folderName: '0042-alpha', briefBody: null });
  assert.equal(bad.code, 0, 'malformed is reported, not fatal');
  assert.ok(
    facts(bad.out).some((f) => /^drift malformed-folder 0042 folder="0042-alpha" location="done\/"/.test(f)),
    'a task folder lacking brief.md is reported as malformed',
  );
  // RED-PROVE: add brief.md — the malformed record MUST disappear.
  const good = folderTree({ folderName: '0042-alpha', briefBody: doneBrief('0042') });
  assert.equal(
    facts(good.out).filter((f) => f.includes('malformed-folder')).length, 0,
    'a folder containing brief.md is the normal case — the guard bites',
  );
  // A false alarm on this combination would flag every task with a plan.

  const withPlan = folderTree({ folderName: '0042-alpha', briefBody: doneBrief('0042'), companions: ['plan.md'] });
  assert.equal(
    facts(withPlan.out).filter((f) => f.includes('malformed-folder')).length, 0,
    'brief.md + plan.md is the normal case; reserved companions are not drift',
  );
});

// R#4 (owner-approved) — a brief with NO `## ID` is `brief-missing-id`, symmetric with
// `brief-missing-status`: an absent second carrier the id-mismatch reconciliation cannot see. Since
// ADR-029 every brief carries `## ID`, so its absence is a real defect.
const noIdBrief = '# Alpha\n\n## Sprint\nSprint 1\n\n## Priority\n1\n\n## Status\n✅ Done\n\n## Context\n\nB.\n';

test('task 76: brief-missing-id — a brief with no ## ID is nonconformance; adding ## ID clears it', () => {
  const bad = folderTree({ folderName: '0042-alpha', briefBody: noIdBrief });
  assert.equal(bad.code, 0, 'a missing ## ID is a drift record, not a hard failure');
  assert.ok(
    facts(bad.out).some((f) => /^drift nonconformance 0042 kind="brief-missing-id" folder="0042-alpha"/.test(f)),
    'a brief lacking ## ID is reported as brief-missing-id, naming the folder',
  );
  // RED-PROVE: add ## ID matching the folder — the record MUST disappear.
  const good = folderTree({ folderName: '0042-alpha', briefBody: doneBrief('0042') });
  assert.equal(
    facts(good.out).filter((f) => f.includes('brief-missing-id')).length, 0,
    'a brief carrying ## ID has no missing-id nonconformance — the guard bites',
  );
});


// TASK 0103 — the FACTS id comes from the FOLDER, not the priority (ADR-029 Decision 6, completed;
// decision report 2026-07-26-decide-task-folder-name-numeric-prefix.md §8 item 1).
// Both controls matter: changing the folder at fixed priority excludes priority alone.
// Changing priority at fixed folder checks that the ID stays fixed.


test('task 0103: the FACTS id follows the FOLDER ID, and does not follow the priority', () => {
  const idOf = (r) => facts(r.out).find((f) => f.startsWith('drift nonconformance ')).split(' ')[2];

  // Leg 1 — HOLD the priority (both rows write `1`), MOVE the folder. The id must move.
  const a = folderTree({ folderName: '0042-alpha', briefBody: noIdBrief });
  const b = folderTree({ folderName: '0055-alpha', briefBody: noIdBrief });
  assert.equal(idOf(a), '0042');
  assert.equal(idOf(b), '0055', 'same priority, different folder → different id: the id is the FOLDER');

  // Leg 2 — HOLD the folder, MOVE the priority. The id must NOT move.
  const c = folderTree({ folderName: '0042-alpha', briefBody: noIdBrief, priority: '9' });
  assert.equal(idOf(c), '0042', 'same folder, different priority → same id: the priority is NOT the id');
  assert.doesNotMatch(c.out, /drift nonconformance 9 /, 'the priority must not surface as an id anywhere');
});

// The same inversion, proved through the `P<n>` rank token the board now renders (report §8 item 2).


test('task 0103: a `P<n>` priority cell parses cleanly and still does not become the id', () => {
  const r = folderTree({ folderName: '0042-alpha', briefBody: noIdBrief, priority: 'P9' });
  assert.equal(r.code, 0, 'a P-prefixed rank cell is not a parse failure');
  const id = facts(r.out).find((f) => f.startsWith('drift nonconformance ')).split(' ')[2];
  assert.equal(id, '0042', 'the folder ID wins over a P-prefixed rank cell too');
  assert.doesNotMatch(r.out, /drift nonconformance 9 /, 'the stripped rank number must not surface as an id');
  assert.match(boardRows(r.out)[0], /\| P9 \|/, 'and the board renders the rank cell verbatim, `P` and all');
});


// task 0210 — THE REVERSE MOVE: `➡️ Moved to [Backlog](backlog.md)`.
//
// A Sprint-only extractor reports a valid reverse move as `moved-without-target`.



// ⚠️ THE FIX IS `sed -nE`, AND THAT IS NOT COSMETIC. The obvious repair — a BRE alternation
// `\(Sprint [0-9][0-9]*\|Backlog\)` — is a REGRESSION on BSD sed, which reads `\|` as a literal pipe:
// neither branch then matches, so the FORWARD form breaks too and every live `➡️ Moved to [Sprint N]`
// row becomes drift. GNU sed can mask the failure. Keep case E as the forward regression guard.



// A — the happy path the task exists for.
test('0210/A: ➡️ Moved to [Backlog] with a matching brief ## Sprint: parsed, no drift, off the board', () => {
  const p = fixture({
    plan: plan(['| ➡️ Moved to [Backlog](backlog.md) | P12 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Backlog', status: '🔲 Backlog', priority: 'Unscheduled' }) },
  });
  const { out } = run(p);
  assert.equal(facts(out).filter((f) => f.startsWith('drift')).length, 0, 'a correctly-written reverse move is not drift');
  assert.ok(facts(out).includes('count moved 1'), 'it still counts as moved');
  assert.equal(boardRows(out).length, 0, 'moved is inert: the row is filtered off the board');
});

// B — rule 2 still bites in this direction: the brief must be updated to `Backlog` too.
test('0210/B: ➡️ Moved to [Backlog] whose brief still names a sprint: IS drift', () => {
  const p = fixture({
    plan: plan(['| ➡️ Moved to [Backlog](backlog.md) | P12 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 2', status: '🔲 Backlog' }) },
  });
  const { out } = run(p);
  assert.ok(
    facts(out).some((f) => f.includes('drift disagreement 0001') && f.includes('moved_target="Backlog"') && f.includes('brief_sprint="Sprint 2"')),
    'plan says moved to Backlog, brief still claims Sprint 2 — real drift',
  );
  assert.match(boardRows(out)[0], /\| waiting on owner \|$/);
});

// C — Resolving the Backlog target cannot replace the missing brief ## Sprint.
test('0210/C: ➡️ Moved to [Backlog] with a brief that has no ## Sprint is reported', () => {
  const p = fixture({
    plan: plan(['| ➡️ Moved to [Backlog](backlog.md) | P12 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': '# Alpha\n\n## Priority\nUnscheduled\n\n## Status\n🔲 Backlog\n\n## Context\nNo sprint heading.\n' },
  });
  const { out } = run(p);
  assert.ok(
    facts(out).some((f) => f.startsWith('drift missing-sprint 0001') && f.includes('moved_target="Backlog"')),
    'fail loud, and name the target it DID resolve',
  );
});

// D — guard both the target-less marker and the boundary of the widened target vocabulary.

// The bare `➡️ Moved` row exercises only the no-`Moved to` path. The over-wide matcher
// `s/.*Moved to \[*([A-Za-z]+ ?[0-9]*).*/\1/p` would accept `➡️ Moved to Narnia`.
// 0210 review R3 demonstrated that all six original cases missed this. Keep both rows.

test('0210/D: a bare ➡️ Moved AND a ➡️ Moved to a non-target are both still moved-without-target', () => {
  const p = fixture({
    plan: plan([
      '| ➡️ Moved | P12 | Alpha | [`a.md`](../tasks/backlog/a.md) |',
      '| ➡️ Moved to Narnia | P12 | Beta | [`b.md`](../tasks/backlog/b.md) |',
    ]),
    briefs: {
      'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 1', status: '🔲 Backlog' }),
      'backlog/b.md': brief({ title: 'Beta', sprint: 'Sprint 1', status: '🔲 Backlog' }),
    },
  });
  const { out } = run(p);
  assert.ok(
    facts(out).some((f) => f.includes('drift nonconformance 0001') && f.includes('kind="moved-without-target"')),
    'no target is still no target',
  );
  assert.ok(
    facts(out).some((f) => f.includes('drift nonconformance 0002') && f.includes('kind="moved-without-target"')),
    'the vocabulary is `Sprint N` and `Backlog` — nothing else. An over-wide parser reads `Narnia` as a target and must go red here',
  );
});

// E — ⚠️ THE BSD REGRESSION GUARD. Two digits, so a `[0-9][0-9]*`-to-ERE slip that dropped the `+`
// would read `Sprint 1`.
test('0210/E: the forward form still parses, multi-digit and all (BSD \\| regression guard)', () => {
  const p = fixture({
    plan: plan(['| ➡️ Moved to [Sprint 12](../sprint-12.md) — priority 3 | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 12', status: '🔲 Backlog', priority: 3 }) },
  });
  const { out } = run(p);
  assert.equal(facts(out).filter((f) => f.startsWith('drift')).length, 0, 'the forward form must not regress: `Sprint 12`, not `Sprint 1`, not empty');
  assert.ok(facts(out).includes('count moved 1'));
  assert.equal(boardRows(out).length, 0);
});

// F — the archived href. A sprint plan moves to `sprints/done/` and its marker becomes `../backlog.md`
// (the link-rot class tasks 0050/0076 repaired). The parse is href-agnostic; pin that it stays so.
test('0210/F: the archived `../backlog.md` href parses identically — the label is what is read', () => {
  // ⚠️ THE BANNER IS PART OF THE FIXTURE, NOT DECORATION (ADR-047 §7).
  // An archived board with a non-terminal status emits
  // `drift sprint-archived-not-terminal` — which would red the zero-drift assertion below for a reason
  // that has nothing to do with the href parse under test. A `✅ Done` board under `done/` is the
  // consistent pair, so both carriers agree and no sprint-level drift fires.
  const p = fixture({
    planDir: 'sprints/done',
    plan: plan(['| ➡️ Moved to [Backlog](../backlog.md) | P12 | Alpha | [`a.md`](../../tasks/backlog/a.md) |'],
      { banner: '> ## ✅ Done — 2026-01-01. Closed by /fkit-sprint-done.' }),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Backlog', status: '🔲 Backlog', priority: 'Unscheduled' }) },
  });
  const { out } = run(p);
  assert.equal(facts(out).filter((f) => f.startsWith('drift')).length, 0, 'the href is swallowed by `.*`; only the label is read');
  assert.ok(facts(out).includes('count moved 1'));
});

// G — `\[*` must allow zero opening brackets for unlinked moves like
// `➡️ Moved to Sprint 2 — priority 7` (0050 brief). Requiring `\[` would cause `moved-without-target` drift.




test('0210/G: the legacy UNLINKED prose form still parses — `\\[*` is zero-or-more by design', () => {
  const p = fixture({
    plan: plan(['| ➡️ Moved to Sprint 2 — priority 7 | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 2', status: '🔲 Backlog', priority: 7 }) },
  });
  const { out } = run(p);
  assert.equal(facts(out).filter((f) => f.startsWith('drift')).length, 0, 'an unbracketed legacy move row is well-formed, not drift');
  assert.ok(facts(out).includes('count moved 1'), 'and it resolves to `Sprint 2`, so rule 2 agrees with the brief');
});


// ADR-041 — selection by resolved identity (task 0265). S1–S8 plus the §2 `Backlog` token cases.
//
// ⚠️ WHY THESE TEST A MODE AND NOT JUST A FUNCTION. ADR-041 §1.4 (ordering) and §1.5 (the
// same-identity tie-break) are SELECTION-level rules. If `dashboard.sh` only answered "what is THIS
// file's identity?", both would live in `fkit-status/SKILL.md` prose — LLM-executed, untestable, and
// exactly the gap §1.4 names when it says the ordering is "pinned by no test". `select-active` exists
// so S1–S8 are mechanically assertable. See ADR-041 §5.
//
// ⚠️ ADR-041 §1.4 withdrew the claim that the old selector text-sorted `sprint-9` above
// `sprint-10`. The gap was untested ordering. Do not repeat that claim in a test or comment.





function runMode(args, env = {}) {
  const r = spawnSync('bash', [SCRIPT, ...args], { encoding: 'utf8', env: { ...process.env, ...env } });
  return { code: r.status, out: r.stdout || '', err: r.stderr || '' };
}



// ⚠️ `foldBriefsAndPlan` is called once PER PLAN and is idempotent: it restarts its sequence each
// call, so every plan gets the same brief ids and the shared brief files are rewritten identically.
function sprintsFixture({ plans, briefs = {} }) {
  const root = mkdtempSync(join(tmpdir(), 'fkit-dash-'));
  MADE.push(root);
  const agents = join(root, 'ai-agents');
  for (const d of ['tasks/backlog', 'tasks/done', 'tasks/cancelled', 'sprints', 'sprints/done']) {
    mkdirSync(join(agents, d), { recursive: true });
  }
  for (const [name, text] of Object.entries(plans)) {
    writeFileSync(join(agents, 'sprints', name), foldBriefsAndPlan(agents, briefs, text));
  }
  return { sprintsDir: join(agents, 'sprints'), planPath: (n) => join(agents, 'sprints', n) };
}

// A prose-only H1 isolates the filename rung.
// ⭐ It carries the same default line-3 banner as `plan()` (see DEFAULT_BANNER), so the S-scenarios keep
// testing the IDENTITY ladder instead of status. Pass `null` as the second argument to omit the banner.
const prosePlan = (h1 = '# Hardening — the launcher sprint', banner = DEFAULT_BANNER) =>
  (banner ? `${h1}\n\n${banner}\n>\n\nBody prose.\n` : `${h1}\n\nBody prose.\n`);

function selectLines(out) {
  return out.split('⟦SELECT⟧')[1].split('⟦FACTS⟧')[0].trim().split('\n').filter(Boolean);
}
const activeLines = (out) => selectLines(out).filter((l) => l.startsWith('active'));
// ⛔ `activeLine` MUST NOT BE `find(l => l.startsWith('active'))` — ADR-047 §2.4 and P17. `active` is
// PLURAL after ADR-047, and `find` silently returns only the first, so a test asserting one line while
// the script printed three would stay GREEN. It throws instead: a wrong test can no longer pass quietly.

const activeLine = (out) => {
  const ls = activeLines(out);
  if (ls.length > 1) {
    throw new Error(`activeLine() on PLURAL output (${ls.length} lines) — use activeLines(): ${JSON.stringify(ls)}`);
  }
  return ls[0];
};
// ⛔ AND NEITHER MAY `boardLine` BE A `find` — same ADR-047 §2.4 hazard. With active sprints,
// exactly one `board` line is required. A `find` could hide duplicates on the P6/P7 marker paths.
// P1 and P17 check cardinality independently but neither exercises the marker override.


const boardLine = (out) => {
  // ⭐ NO TRAILING SPACE in the prefix — `activeLines` and `candidates` both filter without one, and a
  // bare `board` or a `board\tfile="…"` (the format string itself broken) must NOT slip past the plural
  // check (review R10). `active`, `board` and `candidate` are the only ⟦SELECT⟧ prefixes, so dropping
  // the space cannot over-match; it can only make this throw fire more often, which is the point.
  const ls = selectLines(out).filter((l) => l.startsWith('board'));
  if (ls.length > 1) {
    throw new Error(`boardLine() on PLURAL output (${ls.length} lines) — the script must print exactly one: ${JSON.stringify(ls)}`);
  }
  return ls[0];
};
const candidates = (out) => selectLines(out).filter((l) => l.startsWith('candidate'));

// S1 — §1.4 integer ordering. `Sprint 10` > `Sprint 9`, which a byte/text comparison gets backwards.
// ADR-047 §2.4/§8.2 keeps the ordering but selects the LOWEST, so a byte comparison would
// wrongly choose `Sprint 10`.





test('ADR-041 S1: `Sprint 10` outranks `Sprint 9` — the ordering is a pinned contract, not prose', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      'plan-sprint-9.md': prosePlan('# P — Sprint 9 — a'),
      'plan-sprint-10.md': prosePlan('# P — Sprint 10 — b'),
    },
  });
  const { code, out } = runMode(['select-active', sprintsDir]);
  assert.equal(code, 0);
  assert.deepEqual(activeLines(out), [
    'active file="plan-sprint-9.md" identity="Sprint 9" status="In progress"',
    'active file="plan-sprint-10.md" identity="Sprint 10" status="In progress"',
  ]);
  assert.equal(boardLine(out),
    'board file="plan-sprint-9.md" identity="Sprint 9" status="In progress" reason="lowest-ordered"');
});

// S1b — Normalize leading zeros before comparing lengths.

test('ADR-041 S1b: a leading zero does not outrank — `sprint-9` beats `sprint-08`', () => {
  const { sprintsDir } = sprintsFixture({
    plans: { 'sprint-08.md': prosePlan(), 'sprint-9.md': prosePlan() },
  });
  const { code, out } = runMode(['select-active', sprintsDir]);
  assert.equal(code, 0);
  // Unnormalized, `08` is two
  // characters against `9`'s one, so length-then-bytes would rank `Sprint 08` ABOVE `Sprint 9` and the
  // lowest-ordered board would come out as `sprint-9.md` — the opposite of what is asserted.
  // ⚠️ The identity string keeps the leading zero (`Sprint 08`) — normalization lives in `id_digits`,
  // i.e. in the COMPARISON, never in the identity the ladder reports. Do not "tidy" this to `Sprint 8`.
  assert.deepEqual(activeLines(out), [
    'active file="sprint-08.md" identity="Sprint 08" status="In progress"',
    'active file="sprint-9.md" identity="Sprint 9" status="In progress"',
  ]);
  assert.equal(boardLine(out),
    'board file="sprint-08.md" identity="Sprint 08" status="In progress" reason="lowest-ordered"');
});

// S2 — suffix ordering: absent < `a` < `b` < …
test('ADR-041 S2: `Sprint 4c` > `Sprint 4b` > `Sprint 4` — the suffix orders after the number', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      'plan-sprint-4.md': prosePlan(),
      'plan-sprint-4b.md': prosePlan(),
      'plan-sprint-4c.md': prosePlan(),
    },
  });
  const { code, out } = runMode(['select-active', sprintsDir]);
  assert.equal(code, 0);
  // The suffix order is read off the ASCENDING sequence. `Sprint 4` (no suffix) sorts first because
  // the empty string precedes any letter under `LC_ALL=C`.

  assert.deepEqual(activeLines(out), [
    'active file="plan-sprint-4.md" identity="Sprint 4" status="In progress"',
    'active file="plan-sprint-4b.md" identity="Sprint 4b" status="In progress"',
    'active file="plan-sprint-4c.md" identity="Sprint 4c" status="In progress"',
  ]);
  assert.equal(boardLine(out),
    'board file="plan-sprint-4.md" identity="Sprint 4" status="In progress" reason="lowest-ordered"');
});

// S3 — the compounded defect, half 1. Under the retired glob `sprint-backlog.md` was the ONLY
// `sprint-*.md` match on the reporter's repo, so a bare /fkit-status called it the active sprint.
test('ADR-041 S3: `sprint-backlog.md` resolves `Backlog` and is never the active sprint', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      // `banner: null` — a Backlog board carries no sprint banner, and §7 carve-out 1 keeps that quiet.
      'sprint-backlog.md': prosePlan('# Geoconflict — Sprint Backlog', null),
      'plan-sprint-6.md': prosePlan(),
    },
  });
  const { code, out } = runMode(['select-active', sprintsDir]);
  assert.equal(code, 0);
  assert.equal(activeLine(out), 'active file="plan-sprint-6.md" identity="Sprint 6" status="In progress"');
  assert.ok(candidates(out).includes('candidate file="sprint-backlog.md" identity="Backlog" status="unresolved"'),
    'it must still be listed — §1.6 wants every candidate, its identity AND its status');
  assert.ok(!activeLine(out).includes('sprint-backlog.md'), 'Backlog is never eligible');
});

// S4 — the compounded defect, half 2, and the REGAINED CHECK. `sprint-backlog.md` used to resolve
// EMPTY (its basename is not `backlog`), so it never reached the `[ "$PLAN_SPRINT" = "Backlog" ]` arm
// and lost the check for scheduled work still parked on the unscheduled board.


// ⚠️ THE FIXTURE'S STATUS AND LOCATION MUST AGREE WITH THE PLAN CELL. If they disagree, rule 3 fires
// for an unrelated reason and the test proves nothing about the regained check.

test('ADR-041 S4: a `sprint-backlog.md` row whose brief names a real sprint is drift — the regained check', () => {
  const p = fixture({
    planName: 'sprint-backlog.md',
    plan: plan(['| 🔲 Backlog | — | Alpha | [`a.md`](../tasks/backlog/a.md) |'],
      { title: '# Geoconflict — Sprint Backlog' }),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 2', status: '🔲 Backlog', priority: 'Unscheduled' }) },
  });
  const { code, out } = run(p);
  assert.equal(code, 0);
  assert.ok(facts(out).some((f) => f.startsWith('drift disagreement')),
    'scheduled into Sprint 2 but still on the unscheduled board — that is the check');
  assert.equal(facts(out).filter((f) => f.includes('unresolved-plan-sprint')).length, 0,
    'and the identity resolved, so the plan-level fact must not fire');

  // A/B twin — the ONLY difference is the brief's ## Sprint. It must go silent.
  const q = fixture({
    planName: 'sprint-backlog.md',
    plan: plan(['| 🔲 Backlog | — | Alpha | [`a.md`](../tasks/backlog/a.md) |'],
      { title: '# Geoconflict — Sprint Backlog' }),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Backlog', status: '🔲 Backlog', priority: 'Unscheduled' }) },
  });
  assert.equal(facts(run(q).out).filter((f) => f.startsWith('drift')).length, 0,
    'a genuinely unscheduled row on the unscheduled board is not drift');
});

// S5 — §1.6. An empty eligible set says so and stops. NEVER a `Backlog` fallback.
test('ADR-041 S5: an all-ineligible candidate set reports and stops — no fallback to the backlog board', () => {
  // ⭐ `banner: null` makes this a LIVE GUARD for ADR-047 §7 carve-out 1 as well: a `Backlog`-identity
  // board with no line-3 banner must emit NO `sprint-status-missing`, or `ai-agents/sprints/backlog.md`
  // reports a false drift on every run, forever.
  const { sprintsDir } = sprintsFixture({ plans: { 'backlog.md': prosePlan('# Backlog — the unsprinted board', null) } });
  const { code, out } = runMode(['select-active', sprintsDir]);
  assert.equal(code, 3, 'exit 3 — no answer, and the caller must be able to tell');
  assert.equal(activeLine(out), 'active none');
  assert.ok(candidates(out).includes('candidate file="backlog.md" identity="Backlog" status="unresolved"'));
  assert.ok(!out.includes('active file='), 'a `Backlog` board must never be selected as active');
  assert.ok(!out.includes('board file='), 'no active sprint means no `board` line at all');
  assert.equal(facts(out).filter((f) => f.startsWith('drift')).length, 0,
    'carve-out 1: a banner-less Backlog board is well-formed, not drift');
});

// S6 — §1.5's tie-break. The ruling is worthless if the flag can be dropped.
test('ADR-041 S6: same identity → byte-order pick, AND both claimants named, AND the roll-up says so', () => {
  const { sprintsDir, planPath } = sprintsFixture({
    plans: {
      'sprint-6.md': prosePlan(),
      'plan-sprint-6.md': plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |'],
        { title: '# Sprint 6 — Test' }),
    },
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Sprint 6', status: '🔲 Backlog' }) },
  });
  const { code, out } = runMode(['select-active', sprintsDir]);
  assert.equal(code, 0);
  // 1 — the pick: `p` < `s` in byte order. ⭐ ONE `active` line, not two: §2.3a is one line per SPRINT,
  // and the losing claimant appears only as a `candidate` and in the drift record's `also=`.
  assert.equal(activeLine(out), 'active file="plan-sprint-6.md" identity="Sprint 6" status="In progress"');
  // 2 — the flag names EVERY claimant, not just that there was a collision.
  assert.ok(facts(out).includes('drift ambiguous-active-sprint identity="Sprint 6" chosen="plan-sprint-6.md" also="sprint-6.md"'),
    'the chosen file AND the other claimant must both be named');
  // 3 — and in board mode the collision reaches the ROLL-UP, by the same route unresolved-plan-sprint takes.
  const b = run(planPath('plan-sprint-6.md'));
  assert.equal(b.code, 0);
  assert.ok(facts(b.out).includes('drift ambiguous-plan-identity identity="Sprint 6" plan="plan-sprint-6.md" also="sprint-6.md"'));
  assert.ok(rollup(b.out).includes('on the plan itself'),
    'a drift kind that does not reach the roll-up clause is invisible to beat 6');
});

// S7 — §1.5's locale independence. The script sets and exports LC_ALL=C; this pins that it actually
// governs glob order for a caller running under a collating locale.
//
// ⚠️ IF THIS EVER FAILS, the fix is an explicit byte-order sort of the basenames — NOT relaxing the
// assertion. Board selection must not depend on the reader's locale.
test('ADR-041 S7: the selection is byte-identical under a non-C locale', () => {
  // ⚠️ THE FIXTURE NAMES ARE THE THING UNDER TEST — do not "tidy" them to `sprint-6`/`plan-sprint-6`.
  // That pair orders `p` < `s` in BOTH byte order and locale collation, so it can never discriminate;
  // 0265 review R1 recorded 141/141 green without the `LC_ALL=C` pin.
  //
  // `Qlan-` vs `plan-` DOES discriminate: byte order puts `Q` (0x51) before `p` (0x70), while
  // en_US.UTF-8 collation sorts alphabetically and case-insensitively, putting `plan` before `Qlan`.


  // ⚠️ AND IT CANNOT USE `Plan-`/`plan-` — the ADR's own illustration. macOS filesystems are
  // case-insensitive by default, so those two names COLLIDE and only one file survives.
  const mk = () => sprintsFixture({
    plans: { 'Qlan-sprint-6.md': prosePlan('# Sprint 6 — Q variant'), 'plan-sprint-6.md': prosePlan() },
  }).sprintsDir;
  const c = runMode(['select-active', mk()], { LC_ALL: 'C', LANG: 'C' });
  const u = runMode(['select-active', mk()], { LC_ALL: 'en_US.UTF-8', LANG: 'en_US.UTF-8' });
  assert.equal(u.code, c.code);
  assert.equal(u.out, c.out, 'same repo, two locales, one answer');
  assert.equal(activeLine(c.out), 'active file="Qlan-sprint-6.md" identity="Sprint 6" status="In progress"',
    'byte order, not collation: `Q` precedes `p`');
});

// R1 — THE PORTABLE HALF OF THE LOCALE GUARD.
//
// ⚠️ S7 above is a BEHAVIORAL test and is only as strong as the environment it runs in: where the
// `en_US.UTF-8` locale is not installed (minimal CI images), setting it falls back to C, both runs
// agree trivially, and S7 stops discriminating WITHOUT FAILING. Check the pin and export directly.


// ADR-041 §1.5: "Board selection must not depend on the reader's locale. `LC_ALL=C` is the only
// setting that makes the rule a fact."

test('ADR-041 R1: dashboard.sh pins and exports `LC_ALL=C` — locale independence is structural', () => {
  const src = readFileSync(SCRIPT, 'utf8');
  assert.match(src, /^LC_ALL=C$/m, 'the LC_ALL=C pin is what makes byte-order selection a fact');
  assert.match(src, /^export LC_ALL$/m, 'and it must be EXPORTED, or the subshells and `sort` below drift');
});

// S8 — §2's stated RESIDUAL, accepted as a loud failure. An unscheduled board carrying neither token
// resolves EMPTY: not eligible (safe), but it loses the regained check and says so on every run.
test('ADR-041 S8: `sprint-backlog.md` with neither token resolves EMPTY, is ineligible, and stays loud', () => {
  // `banner: null` — and note this is ADR-047 §1.2's BOTH case: `unresolved` in the identity field AND
  // in the status field, told apart by POSITION and never inferred one from the other. Carve-out 1
  // covers the unresolved IDENTITY, so `sprint-status-missing` must stay silent here too.
  const { sprintsDir } = sprintsFixture({ plans: { 'sprint-backlog.md': prosePlan('# Unscheduled work', null) } });
  const id = runMode(['identity', join(sprintsDir, 'sprint-backlog.md')]);
  assert.equal(id.code, 3);
  assert.equal(id.out, '', 'unresolved prints NOTHING — it never guesses');

  const sel = runMode(['select-active', sprintsDir]);
  assert.equal(sel.code, 3);
  assert.equal(activeLine(sel.out), 'active none');
  assert.ok(candidates(sel.out).includes('candidate file="sprint-backlog.md" identity="unresolved" status="unresolved"'));
  assert.equal(facts(sel.out).filter((f) => f.startsWith('drift')).length, 0,
    'carve-out 1 covers the unresolved IDENTITY as well as the `Backlog` one');

  const b = run(fixture({
    planName: 'sprint-backlog.md',
    plan: plan(['| 🔲 Backlog | — | Alpha | [`a.md`](../tasks/backlog/a.md) |'], { title: '# Unscheduled work' }),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Backlog', status: '🔲 Backlog', priority: 'Unscheduled' }) },
  }));
  assert.ok(facts(b.out).some((f) => f.startsWith('drift unresolved-plan-sprint')), 'ADR-040 §7 guard');
  assert.ok(rollup(b.out).includes('on the plan itself'));
});

// §2-a — the `Backlog` token itself, and its NORMALIZATION. The value is `Backlog`, never
// `Sprint Backlog`: that exact string is what briefs carry and what the rule-1 arm compares against.
test('ADR-041 §2: both `Backlog` and `Sprint Backlog` resolve to the value `Backlog`', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      'backlog.md': prosePlan('# Backlog — the default home for unsprinted task briefs'),
      'a.md': prosePlan('# X — Sprint Backlog'),
      // Normalize-BEFORE-dedupe: one identity named twice must resolve, not trip the two-token refusal.
      'b.md': prosePlan('# Backlog — Sprint Backlog'),
    },
  });
  for (const f of ['backlog.md', 'a.md', 'b.md']) {
    const r = runMode(['identity', join(sprintsDir, f)]);
    assert.equal(r.code, 0, f);
    assert.equal(r.out, 'Backlog\n', `${f} must resolve to Backlog — never "Sprint Backlog"`);
  }
});

// §2-b — ADR-041 §2 requires two-distinct-token refusal. A first-token guess here matches the filename.
test('ADR-041 §2: `# Sprint 5 — Backlog` refuses at the H1 rung and the filename rung decides', () => {
  const { sprintsDir } = sprintsFixture({ plans: { 'sprint-5.md': prosePlan('# Sprint 5 — Backlog') } });
  const r = runMode(['identity', join(sprintsDir, 'sprint-5.md')]);
  assert.equal(r.code, 0);
  assert.equal(r.out, 'Sprint 5\n', 'two distinct tokens → refuse, fall through, resolve by filename');
});

// compat — one argument names a board even if it matches a mode word.

test('ADR-041: the historic one-argument board render is unchanged; a bad subcommand is a usage error', () => {
  const p = fixture({
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha' }) },
  });
  const { code, out } = run(p);
  assert.equal(code, 0);
  assert.ok(out.startsWith('⟦fkit-dashboard v2⟧\n⟦BOARD⟧'));
  assert.equal(facts(out).filter((f) => f.startsWith('drift')).length, 0);


  assert.equal(facts(out).filter((f) => f.includes('ambiguous-plan-identity')).length, 0);

  const bad = runMode(['bogus', p]);
  assert.equal(bad.code, 1);
  assert.match(bad.err, /usage: bash dashboard\.sh <plan> \| identity <plan> \| select-active <sprints-dir>/);
});

// R5 — AN UNREADABLE CANDIDATE MUST NEVER RESOLVE TO A WRONG IDENTITY.
//
// `head -1` fails on an unreadable file, awk exits 0 on the resulting empty input, and that is
// indistinguishable from "an H1 with no identity token" — so the FILENAME rung answers about a file
// whose contents were never read. Measured before the `[ -r ]` guard: this exact fixture printed
// `Sprint 1` with exit 0 while the real H1 said `Sprint 99`.
//
// Both `select-active` and `sibling_claimants` inspect files the caller never named.
// An unreadable sibling could silently change the selected sprint (0265 review R5).


test('ADR-041 R5: an unreadable candidate resolves to `unresolved`, never to a wrong identity', () => {
  const { sprintsDir } = sprintsFixture({
    plans: { 'sprint-1.md': prosePlan('# X — Sprint 99'), 'sprint-3.md': prosePlan('# Sprint 3 — real') },
  });
  const victim = join(sprintsDir, 'sprint-1.md');
  chmodSync(victim, 0o000);
  try {
    const id = runMode(['identity', victim]);
    assert.notEqual(id.out.trim(), 'Sprint 1', 'the filename rung must not answer for a file it could not read');
    assert.equal(id.out, '', 'unresolved prints NOTHING');
    assert.equal(id.code, 3);

    const sel = runMode(['select-active', sprintsDir]);



    // ⭐ The unreadable file is `unresolved` in BOTH fields: `[ -r ]` fails ahead of the identity ladder
    // AND ahead of the line-3 read, so neither invents an answer about a file it could not open.
    assert.ok(candidates(sel.out).includes('candidate file="sprint-1.md" identity="unresolved" status="unresolved"'),
      'and it is listed as unresolved, so §1.6 still names it');
    assert.equal(activeLine(sel.out), 'active file="sprint-3.md" identity="Sprint 3" status="In progress"',
      'an unreadable file must not be able to win the selection');
  } finally {
    chmodSync(victim, 0o644);   // or the harness cleanup cannot remove it
  }
});

// 0271 items 4 / 5a / 5b (0265 residuals A1 and A2).
//
// Apply 0271 plan U1 to all three. Match fields by prefix or regex, never by whole line.
// This tolerates deliberate additions in 0338 (`status=` on candidates and a separate
// `board` line with active sprints). It also misses stray extra fields, an accepted risk.




// In `select-active`, `board` names the line and `chosen=` a field on ambiguity records.




// 0271/4 — the `[ -f ]` no-match guard on the candidate glob (0265 finding R4, residual A1).
// A depth-1 glob with no matches stays literal and would create a phantom candidate.



// Keep the separate glob-enable guard. With the no-match guard removed, the phantom
// candidate adds noise but the selection stays `active none`, exit 3.




// Do not expect a `head:` error for that literal path. `resolve_identity` checks readability
// before the H1 read.


// (`sprintsFixture` pre-creates `sprints/done/`, so the directory is empty of `.md` AT DEPTH 1 rather
// than empty outright. That is the right seam — the glob is depth-1.)
test('ADR-041 0271/4: an empty sprints/ lists NO candidate — the glob no-match guard', () => {
  const { sprintsDir } = sprintsFixture({ plans: {} });
  const { code, out } = runMode(['select-active', sprintsDir]);
  assert.equal(
    candidates(out).length,
    0,
    `no plan at depth 1 means no candidate. Candidates: ${JSON.stringify(candidates(out))}`,
  );
  assert.ok(
    !candidates(out).some((l) => l.includes('*.md')),
    `the UNEXPANDED glob must never be reported as a candidate. Candidates: ${JSON.stringify(candidates(out))}`,
  );
  assert.match(activeLine(out), /^active none\b/);
  assert.equal(code, 3);
});

// 0271/5a — a plan under `sprints/done/` is never a candidate (ADR-041 §1.1; 0265 finding R7,
// residual A2, half a).
//
// ⚠️ There is no separate exclusion to neutralize. The depth-1 glob
// `"$1"/*.md` excludes nested plans by construction.
// The red-proof widens the glob to `"$1"/*/*.md` (0271 plan U3).











//   (a) THE DEPTH-1 CONTROL (`control-depth-1.md`) — asserted PRESENT in the candidate list. It proves
//       the glob, the fixture directory and the candidate printer are all LIVE, so the absence of
//       `sprint-9.md` means "excluded", not "nothing ran". Owner ruling 2026-09-10, verbatim "Add a
//       depth-1 sibling".
//   (b) THE FIXTURE PRECONDITION (`existsSync`) — the ONLY thing that can red on the write being
//       deleted, precisely BECAUSE the exclusion is invisible to stdout. No assertion on `out` can do
//       it; that is the behaviour, not a gap in the assertions.
//
// ⚠️ THE CONTROL IS DELIBERATELY INELIGIBLE, AND IT GOES ON THE CANDIDATE LINE, NEVER THE ACTIVE ONE.
// `mode_select_active` prints candidates for EVERY record, eligible or not, so an ineligible control is
// still a positive control. A control named `sprint-9.md` at depth 1 would instead resolve via the
// filename rung, become ELIGIBLE, and turn `active none` into `active file="sprint-9.md"` — pinning the
// wrong thing.
//
// ⚠️ `prosePlan` supplies the default `🔄 In progress` banner. The control stays ineligible
// because neither the prose H1 nor the `control-depth-1` stem supplies an identity.






test('ADR-041 0271/5a: a plan under sprints/done/ is never a candidate', () => {
  const { sprintsDir } = sprintsFixture({ plans: {} });
  writeFileSync(join(sprintsDir, 'control-depth-1.md'), prosePlan());
  writeFileSync(join(sprintsDir, 'done', 'sprint-9.md'), prosePlan('# Sprint 9 — a closed sprint'));
  assert.ok(
    existsSync(join(sprintsDir, 'done', 'sprint-9.md')),
    'the excluded plan must actually exist, or this test asserts the absence of a file nobody wrote',
  );
  const { code, out } = runMode(['select-active', sprintsDir]);
  assert.ok(
    candidates(out).some((l) => /^candidate file="control-depth-1\.md"/.test(l)),
    `POSITIVE CONTROL: a depth-1 plan MUST be listed, or the absence below proves nothing. Candidates: ${JSON.stringify(candidates(out))}`,
  );
  assert.ok(
    !candidates(out).some((l) => /^candidate file="sprint-9\.md"/.test(l)),
    `a closed sprint plan must never reach candidacy. Candidates: ${JSON.stringify(candidates(out))}`,
  );
  assert.match(activeLine(out), /^active none\b/);
  assert.equal(code, 3);
});

// 0271/5b — a plan file literally named `identity.md` still renders as a board (0265 finding R7,
// residual A2, half b). A subcommand is recognised ONLY in the TWO-argument form (`dashboard.sh:304`),
// which is what stops the CLI's `identity` MODE WORD and a plan FILE of that name from colliding.

test('ADR-041 0271/5b: a plan file named identity.md still renders as a board, not a mode word', () => {
  const p = fixture({
    planName: 'identity.md',
    plan: plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |']),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha' }) },
  });
  const { code, out } = run(p);
  assert.equal(code, 0, 'one argument is a board render, never a usage error');
  assert.ok(out.startsWith('⟦fkit-dashboard v2⟧'), 'a board envelope, not a bare identity value');
  assert.ok(out.includes('⟦BOARD⟧') && out.includes('⟦FACTS⟧'), 'the full board is rendered');
});


// ADR-047 — a sprint has an explicit status, and "current" means EVERY `In progress` sprint (task 0338).
// P1–P17 are the ADR's own "Required tests — the decision is not satisfied without these".
//
// ⚠️ READ THE TWO `unresolved`s BY POSITION (ADR-047 §1.2). `identity="unresolved"` means the identity
// ladder returned nothing; `status="unresolved"` means line 3 carried no banner, or a malformed one.
// They are independent, and a board can be one, the other, both, or neither.

// Line-3 banners, written once so a typo cannot make a fixture quietly mean something else.
const BANNER = {
  backlog: '> ## 🔲 Backlog — 2026-01-01.',
  inprogress: '> ## 🔄 In progress — 2026-01-01.',
  done: '> ## ✅ Done — 2026-01-01. Closed by /fkit-sprint-done.',
  cancelled: '> ## ⛔ Cancelled — 2026-01-01. Closed by /fkit-sprint-cancelled — no longer needed.',
  closed: '> ## 🔒 CLOSED — 2026-08-13. Superseded by [Sprint 8](../sprint-8.md).',
};
// Dual-route fixtures need a `## Status` table for rendering, even with a `null` banner (P3).

const boardPlan = (title, banner) =>
  plan(['| 🔲 Backlog | 1 | Alpha | [`a.md`](../tasks/backlog/a.md) |'], { title, banner });
const ALPHA = { 'backlog/a.md': brief({ title: 'Alpha', sprint: 'Backlog', status: '🔲 Backlog' }) };

// P1 — §6.3 row 1: plural-current is LEGAL. Two different identities both `In progress` is not drift.
test('ADR-047 P1: two `In progress` sprints are both active, ascending, with ONE board line and NO drift', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      'sprint-8.md': prosePlan('# Eight', BANNER.inprogress),
      'sprint-9.md': prosePlan('# Nine', BANNER.inprogress),
    },
  });
  const { code, out } = runMode(['select-active', sprintsDir]);
  assert.equal(code, 0);
  assert.deepEqual(activeLines(out), [
    'active file="sprint-8.md" identity="Sprint 8" status="In progress"',
    'active file="sprint-9.md" identity="Sprint 9" status="In progress"',
  ]);
  // As with `boardLine`, a trailing space could hide malformed records from this count
  // (0338 worklog D27, owner ruling AE1).

  assert.equal(selectLines(out).filter((l) => l.startsWith('board')).length, 1, 'EXACTLY one board line');
  assert.equal(boardLine(out),
    'board file="sprint-8.md" identity="Sprint 8" status="In progress" reason="lowest-ordered"');
  assert.equal(facts(out).length, 0, 'plural-current is legal — zero drift facts');
});

// P2 — OQ-3 + owner ruling V3: `🔒 CLOSED` is a PERMANENT compat rung, read forever and written never.
test('ADR-047 P2: a legacy `🔒 CLOSED` board reads as `Done`, and is never active and never the board', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      'sprint-6.md': prosePlan('# Six', BANNER.closed),
      'sprint-8.md': prosePlan('# Eight', BANNER.inprogress),
    },
  });
  const { code, out } = runMode(['select-active', sprintsDir]);
  assert.equal(code, 0);
  assert.equal(activeLine(out), 'active file="sprint-8.md" identity="Sprint 8" status="In progress"');
  assert.equal(boardLine(out),
    'board file="sprint-8.md" identity="Sprint 8" status="In progress" reason="lowest-ordered"');
  assert.ok(candidates(out).includes('candidate file="sprint-6.md" identity="Sprint 6" status="Done"'),
    'the legacy banner resolves to the `Done` TOKEN — it is a grammar member, not a special case');
});

// P3 — §2 + §7 + §7.2.


test('ADR-047 P3: an eligible board with NO banner is never active, and `sprint-status-missing` reaches beat 6 by BOTH routes', () => {
  const { sprintsDir, planPath } = sprintsFixture({
    plans: { 'sprint-2.md': boardPlan('# Sprint 2 — Test', null) },
    briefs: ALPHA,
  });
  const sel = runMode(['select-active', sprintsDir]);
  assert.equal(sel.code, 3, 'no banner → never eligible → no active sprint at all');
  assert.equal(activeLine(sel.out), 'active none');
  assert.ok(candidates(sel.out).includes('candidate file="sprint-2.md" identity="Sprint 2" status="unresolved"'));
  // Route 1 — `select-active`: the record appears in ⟦FACTS⟧, and the mode has NO roll-up (§7.2).
  assert.ok(facts(sel.out).includes('drift sprint-status-missing plan="sprint-2.md"'));
  assert.ok(!sel.out.includes('—  of '), 'select-active has no roll-up and must not grow one');

  // Route 2 — the render path: ⟦FACTS⟧ *and* the roll-up's drift clause.
  const b = run(planPath('sprint-2.md'));
  assert.equal(b.code, 0);
  assert.ok(facts(b.out).includes('drift sprint-status-missing plan="sprint-2.md"'));
  assert.ok(rollup(b.out).includes('on the plan itself'),
    'a drift kind that does not reach the roll-up clause is invisible to beat 6');
});

// P4 — §7 carve-out 1, the false-drift trap. `ai-agents/sprints/backlog.md` has plain prose at line 3
// and carries no banner.
// ⚠️ The carve-out is read in IDENTITY-space (§1.2). Read in status-space it would swallow the drift
// entirely, since every banner-less board has `unresolved` STATUS — P3 above is the backstop for that.
test('ADR-047 P4: a lone `backlog.md` emits ZERO drift — carve-out 1, in identity-space', () => {
  const { sprintsDir } = sprintsFixture({
    plans: { 'backlog.md': prosePlan('# Backlog — the default home for unsprinted task briefs', null) },
  });
  const { code, out } = runMode(['select-active', sprintsDir]);
  assert.equal(code, 3);
  assert.equal(activeLine(out), 'active none');
  assert.ok(candidates(out).includes('candidate file="backlog.md" identity="Backlog" status="unresolved"'));
  assert.equal(facts(out).length, 0, 'ZERO facts — not "no missing-status drift", none at all');
});

// P5 — §6: the board is the LOWEST-ordered eligible sprint.

test('ADR-047 P5: the `board` is the LOWEST-ordered `In progress` sprint, and 10 does not sort below 9', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      'sprint-4.md': prosePlan('# Four', BANNER.inprogress),
      'sprint-9.md': prosePlan('# Nine', BANNER.inprogress),
      'sprint-10.md': prosePlan('# Ten', BANNER.inprogress),
    },
  });
  const { code, out } = runMode(['select-active', sprintsDir]);
  assert.equal(code, 0);
  assert.equal(boardLine(out),
    'board file="sprint-4.md" identity="Sprint 4" status="In progress" reason="lowest-ordered"');
  assert.deepEqual(activeLines(out).map((l) => l.match(/identity="([^"]+)"/)[1]),
    ['Sprint 4', 'Sprint 9', 'Sprint 10'], 'ascending by identity, integer not text');
});

// P6 — §2.1 + OQ-1's override half. The marker moves the BOARD; it does not change the ACTIVE set.
test('ADR-047 P6: `⭐ ACTIVE BOARD` overrides the lowest-ordered default, and every active line still prints', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      'sprint-4.md': prosePlan('# Four', BANNER.inprogress),
      'sprint-9.md': prosePlan('# Nine', `${BANNER.inprogress} ⭐ ACTIVE BOARD`),
      'sprint-10.md': prosePlan('# Ten', BANNER.inprogress),
    },
  });
  const { code, out } = runMode(['select-active', sprintsDir]);
  assert.equal(code, 0);
  assert.equal(boardLine(out),
    'board file="sprint-9.md" identity="Sprint 9" status="In progress" reason="active-marker"');
  assert.equal(activeLines(out).length, 3, 'the override changes the BOARD, never the active set');
  assert.equal(facts(out).length, 0, 'one marker on one `In progress` board is the designed case, not drift');
});

// P7 — §7's `ambiguous-active-marker`. ⚠️ ASSERT ALL THREE: the fallback is worthless if the flag can be
// dropped, and the flag is worthless if it never reaches beat 6.
// ⛔ No render roll-up for this selection fact (§7.2). It needs sibling marker counts,
// which the render's identity collision check does not collect.
test('ADR-047 P7: two `⭐ ACTIVE BOARD` claimants → drift naming every claimant, AND a lowest-ordered fallback', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      'sprint-4.md': prosePlan('# Four', BANNER.inprogress),
      'sprint-9.md': prosePlan('# Nine', `${BANNER.inprogress} ⭐ ACTIVE BOARD`),
      'sprint-10.md': prosePlan('# Ten', `${BANNER.inprogress} ⭐ ACTIVE BOARD`),
    },
  });
  const { code, out } = runMode(['select-active', sprintsDir]);
  assert.equal(code, 0);
  // 1 — the fallback: an ambiguous marker does NOT win; the lowest-ordered default stands.
  assert.equal(boardLine(out),
    'board file="sprint-4.md" identity="Sprint 4" status="In progress" reason="lowest-ordered"');
  // 2 + 3 — the flag names every claimant, and it reaches beat 6 through ⟦FACTS⟧.
  assert.ok(facts(out).includes('drift ambiguous-active-marker chosen="sprint-4.md" also="sprint-9.md, sprint-10.md"'),
    `every claimant must be named, not merely that there was ambiguity. Facts: ${JSON.stringify(facts(out))}`);
  assert.ok(!out.includes('—  of '), 'and it must NOT invent a roll-up to reach beat 6 through');
});

// P8 — §2.3's empty case and §5. Every candidate is still listed, WITH its status.
test('ADR-047 P8: no `In progress` board anywhere → `active none`, exit 3, every candidate with its status', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      'backlog.md': prosePlan('# Backlog — unsprinted', null),
      'sprint-3.md': prosePlan('# Three', BANNER.backlog),
      'sprint-4.md': prosePlan('# Four', BANNER.done),
    },
  });
  const { code, out } = runMode(['select-active', sprintsDir]);
  assert.equal(code, 3);
  assert.equal(activeLine(out), 'active none');
  assert.ok(!out.includes('board file='), '`active none` is a sentinel — no board line may follow it');
  assert.deepEqual(candidates(out), [
    'candidate file="backlog.md" identity="Backlog" status="unresolved"',
    'candidate file="sprint-3.md" identity="Sprint 3" status="Backlog"',
    'candidate file="sprint-4.md" identity="Sprint 4" status="Done"',
  ]);
  assert.equal(facts(out).length, 0, 'a scoped-but-unstarted board and a finished one are both well-formed');
});

// P9 — §2's recognizer and §2.3a's new `status <plan>` mode, one board per banner form.
// ⚠️ It mirrors `identity`'s value-not-rendering contract: ONE token, NO `⟦…⟧` markers, so a caller
// reads it with a single command substitution.
test('ADR-047 P9: `status <plan>` prints one token per banner form; `🔒 CLOSED` → `Done`; no banner → exit 3', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      'sprint-1.md': prosePlan('# One', BANNER.backlog),
      'sprint-2.md': prosePlan('# Two', BANNER.inprogress),
      'sprint-3.md': prosePlan('# Three', BANNER.done),
      'sprint-4.md': prosePlan('# Four', BANNER.cancelled),
      'sprint-5.md': prosePlan('# Five', BANNER.closed),
      'sprint-6.md': prosePlan('# Six', null),
    },
  });
  const expected = {
    'sprint-1.md': 'Backlog',
    'sprint-2.md': 'In progress',
    'sprint-3.md': 'Done',
    'sprint-4.md': 'Cancelled',
    'sprint-5.md': 'Done',
  };
  for (const [f, want] of Object.entries(expected)) {
    const r = runMode(['status', join(sprintsDir, f)]);
    assert.equal(r.code, 0, f);
    assert.equal(r.out, `${want}\n`, f);
    assert.ok(!r.out.includes('⟦'), 'a VALUE, not a rendering — no envelope markers');
  }
  const none = runMode(['status', join(sprintsDir, 'sprint-6.md')]);
  assert.equal(none.code, 3, 'unresolved is exit 3');
  assert.equal(none.out, '', 'and it prints NOTHING — it never guesses');
  assert.equal(runMode(['status', join(sprintsDir, 'nope.md')]).code, 1, 'no such file is a usage error');
});

// P10 — §2's STRICT-POSITION rule, and the tolerance it buys. A `> ## ` banner deeper in a board is not
// a status, does not make the board ambiguous, and emits NO drift. That is the whole reason strict
// position was chosen over "the first line of the leading blockquote".
test('ADR-047 P10: only LINE 3 is read — a second banner further down the file is not a status', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      'sprint-3.md': `# Three\n\n${BANNER.backlog}\n>\n\nBody prose.\n\n${BANNER.inprogress}\n\nMore prose.\n`,
    },
  });
  const { code, out } = runMode(['select-active', sprintsDir]);
  assert.equal(code, 3, 'line 3 says `Backlog`, so nothing is active — the deeper line is not read');
  assert.equal(activeLine(out), 'active none');
  assert.ok(candidates(out).includes('candidate file="sprint-3.md" identity="Sprint 3" status="Backlog"'));
  assert.equal(facts(out).length, 0, 'a second `> ## ` line is tolerated, not drift');
  assert.equal(runMode(['status', join(sprintsDir, 'sprint-3.md')]).out, 'Backlog\n');
});

// P11 — §7 carve-out 2's assignment. `sprint-terminal-not-archived` is the RENDER PATH's, never
// `select-active`'s, and it reaches the roll-up because on this path a roll-up exists.
test('ADR-047 P11: a `Done` board still at the top of sprints/ is `sprint-terminal-not-archived` — render path only', () => {
  const { sprintsDir, planPath } = sprintsFixture({
    plans: { 'sprint-8.md': boardPlan('# Sprint 8 — Test', BANNER.done) },
    briefs: ALPHA,
  });
  const b = run(planPath('sprint-8.md'));
  assert.equal(b.code, 0);
  assert.ok(facts(b.out).includes('drift sprint-terminal-not-archived plan="sprint-8.md" status="Done"'));
  assert.ok(rollup(b.out).includes('on the plan itself'), 'render-path drift must reach the roll-up clause');

  const sel = runMode(['select-active', sprintsDir]);
  assert.equal(facts(sel.out).filter((f) => f.includes('terminal-not-archived')).length, 0,
    'a depth-1 mode must not emit a fact about archiving — carve-out 2');
});

// P12 — §6.4's FILTER-FIRST rule and §8.2's rule-survives / set-changes split. Same identity, MIXED
// status. ⛔ The `Done` board must never win selection, whatever the byte order says — tie-break-first
// would reintroduce the Sprint 5 failure (a finished board reported as active) through the side door.
test('ADR-047 P12: mixed-status same-identity → filter first, so the `In progress` board wins even against byte order', () => {
  const { sprintsDir, planPath } = sprintsFixture({
    plans: {
      'plan-sprint-6.md': boardPlan('# Sprint 6 — done twin', BANNER.done),
      'sprint-6.md': boardPlan('# Sprint 6 — live twin', BANNER.inprogress),
    },
    briefs: ALPHA,
  });
  const sel = runMode(['select-active', sprintsDir]);
  assert.equal(sel.code, 0);

  assert.equal(activeLine(sel.out), 'active file="sprint-6.md" identity="Sprint 6" status="In progress"');
  assert.equal(boardLine(sel.out),
    'board file="sprint-6.md" identity="Sprint 6" status="In progress" reason="lowest-ordered"');
  // The DRIFT is genuinely untouched: status decides which board is chosen, not whether the collision
  // is reported. ⛔ And it lands in ⟦FACTS⟧, not a roll-up.
  assert.ok(facts(sel.out).includes('drift ambiguous-active-sprint identity="Sprint 6" chosen="sprint-6.md" also="plan-sprint-6.md"'),
    `Facts: ${JSON.stringify(facts(sel.out))}`);
  assert.ok(!sel.out.includes('—  of '));

  // The render path's SEPARATELY-NAMED counterpart — ⛔ not merged with the record above; `plan=` and
  // `chosen=` state different facts, and §7's table foot rests on that.
  const b = run(planPath('sprint-6.md'));
  assert.ok(facts(b.out).includes('drift ambiguous-plan-identity identity="Sprint 6" plan="sprint-6.md" also="plan-sprint-6.md"'));
  assert.ok(rollup(b.out).includes('on the plan itself'));


  const d = run(planPath('plan-sprint-6.md'));
  assert.ok(facts(d.out).includes('drift sprint-terminal-not-archived plan="plan-sprint-6.md" status="Done"'));
});

// P13 — §7's emitter column and carve-out 2's CORRECTED three-drift list.
// No sweep mode exists.
test('ADR-047 P13: `sprint-archived-not-terminal` and `sprint-status-location-mismatch` are render-path facts', () => {
  const stale = fixture({
    planDir: 'sprints/done',
    planName: 'sprint-5.md',
    plan: boardPlan('# Sprint 5 — archived but open', BANNER.inprogress),
    briefs: ALPHA,
  });
  const a = run(stale);
  assert.equal(a.code, 0);
  assert.ok(facts(a.out).includes('drift sprint-archived-not-terminal plan="sprint-5.md" location="done/"'),
    `Facts: ${JSON.stringify(facts(a.out))}`);
  assert.ok(rollup(a.out).includes('on the plan itself'));

  const mismatch = fixture({
    planDir: 'sprints/done',
    planName: 'sprint-6.md',
    plan: boardPlan('# Sprint 6 — cancelled, filed under done', BANNER.cancelled),
    briefs: ALPHA,
  });
  const m = run(mismatch);
  assert.equal(m.code, 0);
  assert.ok(facts(m.out).includes('drift sprint-status-location-mismatch plan="sprint-6.md" status="Cancelled" location="done/"'),
    `Facts: ${JSON.stringify(facts(m.out))}`);
  assert.ok(rollup(m.out).includes('on the plan itself'));
  assert.equal(facts(m.out).filter((f) => f.includes('archived-not-terminal')).length, 0,
    'a Cancelled board IS terminal — the mismatch is the finding, not "not terminal"');

  // ⛔ And neither is `select-active`'s to emit: it is depth-1 and structurally cannot see inside done/.
  const { sprintsDir } = sprintsFixture({ plans: { 'sprint-8.md': prosePlan('# Eight', BANNER.inprogress) } });
  writeFileSync(join(sprintsDir, 'done', 'sprint-5.md'), prosePlan('# Five', BANNER.inprogress));
  assert.ok(existsSync(join(sprintsDir, 'done', 'sprint-5.md')),
    'the archived board must actually exist, or this asserts the absence of a file nobody wrote');
  const sel = runMode(['select-active', sprintsDir]);
  assert.equal(facts(sel.out).length, 0, 'no archival fact, and no phantom candidate from depth 2');
});

// P14 — §6.1. The negation trap also failed ADR-041 S6, ADR-041 S7 and ADR-047 P18
// (0338 review R8). Keep all four tests. They cover distinct cases.



// The selection site is a FUNCTION CALL, not an operator, so "invert the comparison" admits two
// readings and one of them silently breaks ADR-041 §1.5:
//   ⛔ `! identity_gt "$_i" "$_best_id"`  → `<=` — a tie REPLACES the incumbent → first-wins becomes
//                                          LAST-wins → this fixture yields `sprint-6.md`.
//   ⭐ `identity_gt "$_best_id" "$_i"`    → strictly less, ties keep the first → `plan-sprint-6.md`.
//
// ⛔ THE DIRECTION FIXTURE (P5) CANNOT DISCRIMINATE — measured: trap and swap BOTH pick `Sprint 4`
// there, because a tie never arises. This fixture has two files claiming the same identity.
// A collision record still appears either way: `chosen=` and `also=` together name both claimants.
test('ADR-047 P14: one identity, two files, both `In progress` → the FIRST in byte order wins the tie', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      'plan-sprint-6.md': prosePlan('# Six — plan', BANNER.inprogress),
      'sprint-6.md': prosePlan('# Six — sprint', BANNER.inprogress),
    },
  });
  const { code, out } = runMode(['select-active', sprintsDir]);
  assert.equal(code, 0);
  assert.equal(activeLine(out), 'active file="plan-sprint-6.md" identity="Sprint 6" status="In progress"',
    'ADR-041 §1.5: `p` precedes `s` under LC_ALL=C, and a tie keeps the FIRST candidate');
  assert.equal(boardLine(out),
    'board file="plan-sprint-6.md" identity="Sprint 6" status="In progress" reason="lowest-ordered"');
  assert.equal(activeLines(out).length, 1, 'one identity is ONE active line, however many files claim it');
  assert.ok(facts(out).includes('drift ambiguous-active-sprint identity="Sprint 6" chosen="plan-sprint-6.md" also="sprint-6.md"'));
});

// P15 — §7's `active-marker-on-non-active`.
// ⛔ Reach asserted per §7.2, BOTH routes.
test('ADR-047 P15: `⭐ ACTIVE BOARD` on a non-`In progress` banner is drift, by both routes, and wins nothing', () => {
  const { sprintsDir, planPath } = sprintsFixture({
    plans: {
      'sprint-3.md': boardPlan('# Sprint 3 — scoped', `${BANNER.backlog} ⭐ ACTIVE BOARD`),
      'sprint-4.md': boardPlan('# Sprint 4 — finished', `${BANNER.done} ⭐ ACTIVE BOARD`),
    },
    briefs: ALPHA,
  });
  const sel = runMode(['select-active', sprintsDir]);
  assert.equal(sel.code, 3, 'a marker cannot promote a board that is not `In progress`');
  assert.equal(activeLine(sel.out), 'active none');
  assert.ok(!sel.out.includes('board file='));
  // Route 1 — ⟦FACTS⟧, no roll-up.
  assert.ok(facts(sel.out).includes('drift active-marker-on-non-active plan="sprint-3.md" status="Backlog"'));
  assert.ok(facts(sel.out).includes('drift active-marker-on-non-active plan="sprint-4.md" status="Done"'));
  assert.ok(!sel.out.includes('—  of '));
  // Route 2 — the render path: ⟦FACTS⟧ *and* the roll-up's drift clause, for either board.
  for (const [f, st] of [['sprint-3.md', 'Backlog'], ['sprint-4.md', 'Done']]) {
    const b = run(planPath(f));
    assert.ok(facts(b.out).includes(`drift active-marker-on-non-active plan="${f}" status="${st}"`),
      `Facts for ${f}: ${JSON.stringify(facts(b.out))}`);
    assert.ok(rollup(b.out).includes('on the plan itself'));
  }
});

// P16 — §2's TIGHTENED recognizer. ⚠️ The date is part of the recognizer, not just of the grammar above
// it: §1 has the producer writing `🔲 Backlog` and `🔄 In progress` BY HAND, the exact path that drops a
// date, so a loose recognizer silently accepts a banner the grammar forbids.
// ⛔ `missing` and `malformed` must stay DISTINGUISHABLE — "the producer typed it wrong" must never
// read as "nobody typed it".
test('ADR-047 P16: a malformed banner is `unresolved` + `sprint-status-malformed` — never `missing`, and never carved out', () => {
  const bad = {
    'sprint-1.md': '> ## 🔄 In progress',
    'sprint-2.md': '> ## 🔄 In progress arbitrary trailing garbage',
    'sprint-3.md': '> ## ✅ Done — not-a-date.',
    'sprint-4.md': '> ## ✅ Done — 2026-09-10',
  };
  const plans = {};
  for (const [f, line3] of Object.entries(bad)) plans[f] = boardPlan(`# ${f}`, line3);
  // ⛔ AND a `Backlog`-IDENTITY board with a malformed banner DOES emit it — the carve-out is
  // `sprint-status-missing`-only (§2, §7.1).
  plans['backlog.md'] = prosePlan('# Backlog — unsprinted', '> ## 🔲 Backlog — nope.');
  const { sprintsDir, planPath } = sprintsFixture({ plans, briefs: ALPHA });

  const sel = runMode(['select-active', sprintsDir]);
  assert.equal(sel.code, 3, 'a malformed banner is never eligible');
  assert.equal(activeLine(sel.out), 'active none');
  assert.equal(facts(sel.out).filter((f) => f.includes('sprint-status-missing')).length, 0,
    '⛔ the two must be distinguishable — a typo is not an absence');
  for (const [f, line3] of Object.entries(bad)) {
    assert.ok(candidates(sel.out).some((l) => l.startsWith(`candidate file="${f}"`) && l.endsWith('status="unresolved"')), f);
    assert.ok(facts(sel.out).includes(`drift sprint-status-malformed plan="${f}" line3="${line3}"`),
      `Facts: ${JSON.stringify(facts(sel.out))}`);
    assert.equal(runMode(['status', join(sprintsDir, f)]).code, 3, `${f} must not resolve to a status`);
  }
  assert.ok(facts(sel.out).includes('drift sprint-status-malformed plan="backlog.md" line3="> ## 🔲 Backlog — nope."'),
    'the carve-out covers `sprint-status-missing` and NOTHING ELSE');

  // Reach, route 2 — the render path emits it AND sets the roll-up's drift clause.
  const b = run(planPath('sprint-1.md'));
  assert.ok(facts(b.out).includes('drift sprint-status-malformed plan="sprint-1.md" line3="> ## 🔄 In progress"'));
  assert.ok(rollup(b.out).includes('on the plan itself'));

  // ...and the LIVE archived boards — owner ruling V3's permanent compat rung, checked against the real
  // files rather than a fixture imitating them. ⚠️ `>= 7` not `=== 7`: boards keep being archived, and
  // the property applies to every matching sprint filename, not a fixed count.
  //
  // ⚠️ THE GUARD IS STRUCTURAL, NOT A CONVENIENCE, AND IT IS DELIBERATELY NARROW. A copied repo root
  // holding only `claude/`, `test/` and `package.json` has no `ai-agents/`; reading the live archive
  // unguarded throws there, so an unmutated copy would go red for the wrong reason.
  // ⛔ So the skip is keyed on `ai-agents/` being absent ENTIRELY — that copy's exact shape.
  // If `ai-agents/` exists but the archive under it does not, that is a REAL failure and it still reds.
  const agentsDir = join(REPO, 'ai-agents');
  if (existsSync(agentsDir)) {
    const doneDir = join(agentsDir, 'sprints', 'done');
    assert.ok(existsSync(doneDir), 'ai-agents/ exists but sprints/done/ does not — that is a real defect, not a copy');
    const archived = readdirSync(doneDir).filter((f) => /^sprint-\d+[a-z]?\.md$/.test(f));
    assert.ok(archived.length >= 7, `expected the seven archived boards or more, saw ${archived.length}`);
    for (const f of archived) {
      const r = runMode(['status', join(doneDir, f)]);
      assert.equal(r.code, 0, `${f} must parse`);
      assert.equal(r.out, 'Done\n', `${f}: a legacy 🔒 CLOSED banner reads as Done, forever`);
    }
  }
});

// P17 — ⛔ §2.3's two `⟦SELECT⟧` blocks, BYTE FOR BYTE, envelope included. Exact stdout equality, not a
// substring match: field order, the single-space separators, `status=` AND `reason=` on the `board`
// line, and `active none` carrying NO fields at all.


test('ADR-047 P17: the two `⟦SELECT⟧` blocks of §2.3 are pinned byte for byte', () => {
  const two = sprintsFixture({
    plans: {
      'backlog.md': prosePlan('# Backlog — unsprinted', null),
      'sprint-8.md': prosePlan('# Eight', BANNER.inprogress),
      'sprint-9.md': prosePlan('# Nine', BANNER.inprogress),
    },
  });
  const a = runMode(['select-active', two.sprintsDir]);
  assert.equal(a.code, 0);
  assert.equal(a.out, [
    '⟦fkit-dashboard v2⟧',
    '⟦SELECT⟧',
    'active file="sprint-8.md" identity="Sprint 8" status="In progress"',
    'active file="sprint-9.md" identity="Sprint 9" status="In progress"',
    'board file="sprint-8.md" identity="Sprint 8" status="In progress" reason="lowest-ordered"',
    'candidate file="backlog.md" identity="Backlog" status="unresolved"',
    'candidate file="sprint-8.md" identity="Sprint 8" status="In progress"',
    'candidate file="sprint-9.md" identity="Sprint 9" status="In progress"',
    '⟦FACTS⟧',
    '⟦END⟧',
    '',
  ].join('\n'));

  const zero = sprintsFixture({
    plans: {
      'backlog.md': prosePlan('# Backlog — unsprinted', null),
      'sprint-7.md': prosePlan('# Seven', BANNER.done),
    },
  });
  const z = runMode(['select-active', zero.sprintsDir]);
  assert.equal(z.code, 3);
  assert.equal(z.out, [
    '⟦fkit-dashboard v2⟧',
    '⟦SELECT⟧',
    'active none',
    'candidate file="backlog.md" identity="Backlog" status="unresolved"',
    'candidate file="sprint-7.md" identity="Sprint 7" status="Done"',
    '⟦FACTS⟧',
    '⟦END⟧',
    '',
  ].join('\n'));
});

// P18 — `⭐ ACTIVE BOARD` on a same-identity collision (0338 review R6, AC6).
// P7 marks different identities. P14 tests a tie without a marker.
// ADR-041 §1.5 gives the tie to the first eligible file in byte order before markers are counted.
//
// ⛔ DIRECTION A PINS A KNOWN UNDER-COUNT, DELIBERATELY. Two files, one identity, BOTH marked meets
// §7's literal condition for `ambiguous-active-marker` — "more than one board carries the marker" —
// and the record does NOT fire. `_n_claim` is counted over `_ordered`, which has already collapsed
// each identity to one record, so two marked files of one identity count ONCE. ⭐ This is the
// ACCEPTED RESIDUAL `marker-under-count-on-shared-identity` in this task's review ledger, under the
// owner's ruling "Residual + add the test (Rec)" — it is recorded behaviour, NOT a bug to fix on
// sight. Nothing goes unreported: `ambiguous-active-sprint` fires and names BOTH files, and both
// markers name the SAME sprint, so the answer is unambiguous in a way P7's genuinely is not.
// ⚠️ If you widen `_n_claim` to count FILES, this assertion is the one that tells you so — re-read the
// residual's "Re-raise only if" before changing it, and change the residual with it.
//
// ⛔ DIRECTION B is a deliberate design choice (0338 worklog D7). A marker on the
// file that LOST the byte-order tie is ignored ENTIRELY — claimants are drawn from the printed
// `active` set, so `_n_claim` is 0 and the board falls back to lowest-ordered.
test('ADR-047 P18: `⭐ ACTIVE BOARD` on a same-identity collision — the recorded under-count, both directions', () => {

  const both = sprintsFixture({
    plans: {
      'sprint-4.md': prosePlan('# Four', BANNER.inprogress),
      'plan-sprint-6.md': prosePlan('# Six — plan', `${BANNER.inprogress} ⭐ ACTIVE BOARD`),
      'sprint-6.md': prosePlan('# Six — sprint', `${BANNER.inprogress} ⭐ ACTIVE BOARD`),
    },
  });
  const a = runMode(['select-active', both.sprintsDir]);
  assert.equal(a.code, 0);

  assert.equal(boardLine(a.out),
    'board file="plan-sprint-6.md" identity="Sprint 6" status="In progress" reason="active-marker"');
  assert.deepEqual(activeLines(a.out), [
    'active file="sprint-4.md" identity="Sprint 4" status="In progress"',
    'active file="plan-sprint-6.md" identity="Sprint 6" status="In progress"',
  ], 'one identity is ONE active line, however many files claim it — the marker does not change the set');

  assert.ok(!a.out.includes('ambiguous-active-marker'),
    'recorded residual `marker-under-count-on-shared-identity`: two marked files of ONE identity count ' +
    `once, so this record does not fire. Facts: ${JSON.stringify(facts(a.out))}`);

  assert.deepEqual(facts(a.out),
    ['drift ambiguous-active-sprint identity="Sprint 6" chosen="plan-sprint-6.md" also="sprint-6.md"'],
    'the collision must still be reported naming both files — nothing about this case is silent');


  const loser = sprintsFixture({
    plans: {
      'sprint-4.md': prosePlan('# Four', BANNER.inprogress),
      'plan-sprint-6.md': prosePlan('# Six — plan', BANNER.inprogress),
      'sprint-6.md': prosePlan('# Six — sprint', `${BANNER.inprogress} ⭐ ACTIVE BOARD`),
    },
  });
  const b = runMode(['select-active', loser.sprintsDir]);
  assert.equal(b.code, 0);
  assert.equal(boardLine(b.out),
    'board file="sprint-4.md" identity="Sprint 4" status="In progress" reason="lowest-ordered"',
    'D7: a marker on the tie LOSER is ignored — naming it the board would contradict ' +
    '"the board is one of the active sprints"');
  assert.deepEqual(facts(b.out),
    ['drift ambiguous-active-sprint identity="Sprint 6" chosen="plan-sprint-6.md" also="sprint-6.md"'],
    'the ignored marker is not silent either — the collision that swallowed it is reported');
});


// ADR-047 §3.0.2 / FOLLOW-UP 2 — the `successor` mode (task 0341).
//
// WHY THE MODE EXISTS. `/fkit-sprint-done` defaults to "the lowest-ordered non-terminal successor
// board" (Backlog if none; justified row overrides allowed). It is a skill (LLM-executed Markdown). ADR-041 §5
// forbids that prose from comparing `Sprint 9` against `Sprint 10` itself ("two grammars for one
// question"), and no mode then ordered the set §3.0.2 hands it. Owner ruling D1, 2026-09-12,
// option label verbatim "New `successor` mode (Rec)", chose this surface.
//
// ⛔ THE ONE THING THESE TESTS EXIST TO CATCH ABOVE ALL OTHERS: `select-active` is NOT a substitute.
// It filters to `In progress` alone, so it silently DROPS every `🔲 Backlog` successor — and the
// successor set is `Backlog` ∪ `In progress`. S3 below is that exact case.




// S1 — the happy path: lowest-ordered successor above the closing identity.
test('ADR-047 successor S1: prints the BASENAME of the lowest-ordered non-terminal successor', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      'sprint-4.md': prosePlan('# Four', BANNER.done),
      'sprint-5.md': prosePlan('# Five', BANNER.inprogress),
      'sprint-9.md': prosePlan('# Nine', BANNER.inprogress),
    },
  });
  const r = runMode(['successor', sprintsDir, 'Sprint 4']);
  assert.equal(r.code, 0);
  assert.equal(r.out, 'sprint-5.md\n',
    'ONE basename on ONE line, and nothing else — the mover reads this with a command substitution');
  assert.ok(!r.out.includes('⟦'), 'a VALUE, not a rendering: no version marker, no envelope');
});

// S2 — a terminal board is never a successor, whichever terminal state it is in.
test('ADR-047 successor S2: `Done` and `Cancelled` boards are skipped, however low they order', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      'sprint-5.md': prosePlan('# Five', BANNER.done),
      'sprint-6.md': prosePlan('# Six', BANNER.cancelled),
      'sprint-7.md': prosePlan('# Seven', BANNER.closed),   // the legacy rung reads as Done
      'sprint-8.md': prosePlan('# Eight', BANNER.inprogress),
    },
  });
  const r = runMode(['successor', sprintsDir, 'Sprint 4']);
  assert.equal(r.code, 0);
  assert.equal(r.out, 'sprint-8.md\n',
    'a board that has already reached a terminal state cannot carry work forward — including the ' +
    'legacy `🔒 CLOSED` rung, which resolves to the `Done` token');
});

// S3 — ⛔ THE CASE `select-active` DROPS.
test('ADR-047 successor S3: a `🔲 Backlog` board IS a successor — the case `select-active` silently drops', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      'sprint-6.md': prosePlan('# Six', BANNER.backlog),
      'sprint-9.md': prosePlan('# Nine', BANNER.inprogress),
    },
  });
  const r = runMode(['successor', sprintsDir, 'Sprint 5']);
  assert.equal(r.code, 0);
  assert.equal(r.out, 'sprint-6.md\n',
    '⛔ §3.0.2\'s successor set is `Backlog` ∪ `In progress`. Reaching for `select-active` here — ' +
    'which filters to `In progress` alone — returns `sprint-9.md` and silently skips a scoped board.');



  const sel = runMode(['select-active', sprintsDir]);
  assert.deepEqual(activeLines(sel.out), [
    'active file="sprint-9.md" identity="Sprint 9" status="In progress"',
  ], 'select-active has no notion of a Backlog board — this is the measured drop, not a supposition');
});

// S4 — strictly ABOVE. The closing board itself, and everything below it, is excluded.
test('ADR-047 successor S4: the closing identity and everything below it are excluded (strictly above)', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      'sprint-3.md': prosePlan('# Three', BANNER.inprogress),
      'sprint-8.md': prosePlan('# Eight', BANNER.inprogress),   // the closing board itself
      'sprint-9.md': prosePlan('# Nine', BANNER.backlog),
    },
  });
  const r = runMode(['successor', sprintsDir, 'Sprint 8']);
  assert.equal(r.code, 0);
  assert.equal(r.out, 'sprint-9.md\n',
    'a lower-ordered board is not a successor, and a board cannot succeed itself — the test is ' +
    'strictly greater, exactly as §3.0 words it');
});

// S5 — §6.1's comparator, unchanged: `Sprint 10` orders ABOVE `Sprint 9`, which a byte sort gets
// backwards. The mode reuses `identity_gt`; it does not re-implement ordering.
test('ADR-047 successor S5: `Sprint 9` beats `Sprint 10` as the LOWEST successor (length-then-bytes)', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      'sprint-10.md': prosePlan('# Ten', BANNER.inprogress),
      'sprint-9.md': prosePlan('# Nine', BANNER.inprogress),
    },
  });
  const r = runMode(['successor', sprintsDir, 'Sprint 8']);
  assert.equal(r.code, 0);
  assert.equal(r.out, 'sprint-9.md\n',
    '`identity_gt` compares length-then-bytes, so 9 orders below 10. ⛔ A byte/text sort answers ' +
    '`sprint-10.md` here, and `sprint-10.md` also comes FIRST in glob order — so a broken comparator ' +
    'would be masked by first-wins if the fixture were written the other way round.');
});

// S6 — ADR-041 §1.5's tie-break, on the ADR's own fixture shape: two files claiming ONE identity.


test('ADR-047 successor S6: same-identity claimants tie-break by byte order, FIRST wins', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      'plan-sprint-6.md': prosePlan('# Six — plan', BANNER.inprogress),
      'sprint-6.md': prosePlan('# Six — sprint', BANNER.inprogress),
      'sprint-9.md': prosePlan('# Nine', BANNER.inprogress),
    },
  });
  const r = runMode(['successor', sprintsDir, 'Sprint 4']);
  assert.equal(r.code, 0);
  assert.equal(r.out, 'plan-sprint-6.md\n',
    '⛔ ADR-041 §1.5: first in byte order under `LC_ALL=C` wins a tie. Negating `identity_gt` instead ' +
    'of SWAPPING its arguments yields `<=`, which makes a tie REPLACE the incumbent — this assertion ' +
    'is what tells you that happened, and the failure is otherwise silent.');
});

// S7 — no successor. The mover then falls to the Backlog board, so this exit is a real branch.
test('ADR-047 successor S7: exit 3 and no output when nothing orders above the closing sprint', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      'sprint-7.md': prosePlan('# Seven', BANNER.done),
      'sprint-8.md': prosePlan('# Eight', BANNER.inprogress),
    },
  });
  const r = runMode(['successor', sprintsDir, 'Sprint 8']);
  assert.equal(r.code, 3, 'exit 3 is "no successor exists", which the mover answers with the Backlog board');
  assert.equal(r.out, '', 'nothing on stdout — a command substitution must yield the empty string');
});

// S8 — the two never-eligible identities, and a banner-less board.
test('ADR-047 successor S8: `Backlog`, unresolved and banner-less boards are never successors', () => {
  const { sprintsDir } = sprintsFixture({
    plans: {
      'backlog.md': prosePlan('# The backlog board', null),
      'notes.md': prosePlan('# Some notes with no identity token', BANNER.inprogress),
      'sprint-9.md': prosePlan('# Nine', null),               // eligible identity, NO banner
    },
  });
  const r = runMode(['successor', sprintsDir, 'Sprint 8']);
  assert.equal(r.code, 3,
    '`Backlog` and `unresolved` identities are never eligible (ADR-041 §1.3, unchanged), and a board ' +
    'with no line-3 banner has status `unresolved` — never silently `In progress` (ADR-047 §2)');
  assert.equal(r.out, '');
});

// S9 — the argument contract. A garbage closing identity must REFUSE, not answer.
test('ADR-047 successor S9: a non-sprint closing identity is a usage error, not a silent comparison', () => {
  const { sprintsDir } = sprintsFixture({
    plans: { 'sprint-9.md': prosePlan('# Nine', BANNER.inprogress) },
  });
  for (const bad of ['Backlog', 'unresolved', 'Sprint', '9', '']) {
    const r = runMode(['successor', sprintsDir, bad]);
    assert.equal(r.code, 1,
      `successor with closing identity ${JSON.stringify(bad)} must exit 1.\n` +
      '⛔ `identity_gt` on a non-sprint token compares GARBAGE silently — `id_digits Backlog` yields ' +
      '`Backlo` — so the mode refuses rather than answering confidently about nothing.');
    assert.match(r.err, /not a sprint identity|usage: bash dashboard\.sh/);
  }
  const missing = runMode(['successor', join(sprintsDir, 'nope'), 'Sprint 4']);
  assert.equal(missing.code, 1);
  assert.match(missing.err, /no such sprints directory/);

  // ⛔ THE MULTI-LINE ARM — round-1 R12, and the reason S9 was not enough on its own. Every `bad`
  // value above is SINGLE-LINE, and `is_eligible` is `grep -qE "^…$"`, which anchors to a LINE: a
  // multi-line value whose FIRST line is a valid identity passed the guard entirely. Measured
  // before the fix: this returned exit **3**, not 1 — and exit 3 is not a refusal. The mover reads
  // it as "no successor exists" and falls to the Backlog board, so a malformed argument silently
  // re-routed every open row. That is strictly worse than the garbage comparison S9 guards, because
  // it looks like a legitimate answer.
  for (const bad of ['Sprint 7\njunk', 'Sprint 9\nSprint 4', 'Sprint 9\n']) {
    const r = runMode(['successor', sprintsDir, bad]);
    assert.equal(r.code, 1,
      `successor with the multi-line closing identity ${JSON.stringify(bad)} must exit 1, not 3.\n` +
      '⛔ Exit 3 means "no successor exists" and the mover falls to the Backlog board — a silent ' +
      'wrong answer from a malformed argument. The one-line check must run BEFORE `is_eligible`.');
    assert.match(r.err, /not a sprint identity: multi-line value/);
  }
});

// S10 — the dispatch. `successor` is the only three-argument form, and it must not shadow anything.
test('ADR-047 successor S10: three-argument dispatch, and the one-argument board render is untouched', () => {
  const { sprintsDir, planPath } = sprintsFixture({
    plans: { 'sprint-2.md': boardPlan('# Sprint 2 — Test', BANNER.inprogress) },
    briefs: ALPHA,
  });
  const bad = runMode(['nope', sprintsDir, 'Sprint 4']);
  assert.equal(bad.code, 1, 'an unknown three-argument subcommand is a usage error');
  assert.match(bad.err, /usage: bash dashboard\.sh/);



  assert.match(bad.err, /\| status <plan> \| successor <sprints-dir> <closing-identity>$/m,
    '`successor` is APPENDED, after `status <plan>`. ⛔ Inserting it earlier reds the ADR-041 usage ' +
    'assertion, whose unanchored pattern ends at `select-active <sprints-dir>` — measured, not assumed.');


  const b = run(planPath('sprint-2.md'));
  assert.equal(b.code, 0);
  assert.ok(b.out.startsWith('⟦fkit-dashboard v2⟧'), 'one argument is still a board render');
});


// THE EMITTER MAP — which mode emits which ambiguity record, pinned in PROSE and in BEHAVIOUR (task 0388,
// Item A; owner ruling 2026-09-14, option label verbatim "Keep; test docs + behaviour (Rec)").
//
// ⛔ WHY THIS BLOCK EXISTS. The behaviour below was already pinned (`ADR-041 S6`, `ADR-047 P12` and the
// select-active marker tests assert the records themselves). What was pinned by NOTHING is the prose that RESTATES
// it — the two sprint movers' "Handle ambiguity" step and `fkit-status`'s record lists. ADR-047 fences
// the defect class by name ("§7's emitter assignment sends a drift to a mode that cannot produce it —
// again"). The 0388 brief (Item A) documents four instances. A sentence naming the wrong mode
// or record can read perfectly.
//
// ⭐ ONE TEST PER CLAIM, AND EACH HAS TWO HALVES:
//   (i)  PROSE — the claim's sentence, whitespace-normalized, occurs EXACTLY ONCE in each SKILL.md that
//        makes it. Read from REPO, so a copied tree reads its own copy.
//   (ii) BEHAVIOUR — `dashboard.sh` really does what the sentence says.
// If a BEHAVIOUR change is deliberate, update the prose in every
// named site in the same change. ⛔ If PROSE broke, re-read the behaviour first — do NOT edit the
// constant below to turn the run green; the constant is the claim the operator follows.
//
// ⚠️ SCOPE, STATED: this file is ADR-017 rule 4's stdout-contract suite, and the (i) halves read
// SKILL.md text rather than stdout. They sit here, beside the behaviour they restate, to keep
// each claim's two checks together.
//
// ⚠️ `dashboard.sh`'s OWN COMMENTS ARE NOT PINNED. They sit beside the code they describe; the SKILL.md
// text is what an operator executes.
//
// ⚠️ THE E3 SENTENCE DIFFERS PER MOVER, AND THAT IS NOT DRIFT: `/fkit-sprint-done` has a step 2 that
// calls `successor`; `/fkit-sprint-cancelled` has no successor step. Each file is pinned on its own
// wording of the one claim — that its value modes report no collision.

const flatProse = (s) => s.replace(/\s+/g, ' ');
const skillText = (name) => readFileSync(join(REPO, 'claude', 'skills', name, 'SKILL.md'), 'utf8');

function countFlat(haystack, needle) {
  const h = flatProse(haystack);
  const n = flatProse(needle);
  let count = 0;
  let i = 0;
  while ((i = h.indexOf(n, i)) !== -1) { count += 1; i += n.length; }
  return count;
}

// (i) — one helper so every prose failure says the same thing about which half broke.
function expectProseOnce(claim, skill, needle) {
  const n = countFlat(skillText(skill), needle);
  assert.equal(n, 1,
    `${claim} PROSE half: ${skill}/SKILL.md carries the claim ${JSON.stringify(needle)} ${n} time(s), ` +
    'expected exactly 1 (whitespace-normalized).\n' +
    '⛔ The behaviour half is separate — if it is green, the SCRIPT still does what this sentence says, ' +
    'so the prose moved away from it. Re-read the behaviour before touching anything, and do NOT edit ' +
    'this needle just to turn the run green: a sentence naming the wrong mode or record is the ' +
    'ADR-047 emitter-map defect this test exists to catch.');
}

// (ii) — the behaviour-half failure message, shared.
const behaviourBroke = (claim, what) =>
  `${claim} BEHAVIOUR half: ${what}\n` +
  '⛔ The script no longer does what the SKILL.md prose claims. If that change is deliberate, update ' +
  'the prose in EVERY named site in the same change — the sprint movers and fkit-status alike.';

const SPRINT_MOVERS = ['fkit-sprint-done', 'fkit-sprint-cancelled'];



const twinBoards = (banner) => sprintsFixture({
  plans: {
    'plan-sprint-6.md': boardPlan('# Sprint 6 — plan twin', banner),
    'sprint-6.md': boardPlan('# Sprint 6 — sprint twin', banner),
  },
  briefs: ALPHA,
});

const ambiguityFacts = (out) => facts(out).filter((f) => f.startsWith('drift ambiguous-'));

// E1 — `select-active` cannot report a wholly-Backlog identity collision.
const E1_PROSE = '⛔ **Not `select-active`.** It filters to `In progress` before its own ' +
  '`ambiguous-active-sprint` check, so two `🔲 Backlog` boards claiming one identity are dropped and ' +
  'nothing is reported';

test('emitter map E1: `select-active` stays SILENT on two `🔲 Backlog` boards claiming one identity', () => {
  for (const skill of SPRINT_MOVERS) expectProseOnce('E1', skill, E1_PROSE);

  const { sprintsDir } = twinBoards(BANNER.backlog);
  const r = runMode(['select-active', sprintsDir]);
  assert.equal(r.code, 3, behaviourBroke('E1',
    `select-active exited ${r.code}, expected 3 — no board is \`In progress\`, so nothing is active.`));
  assert.deepEqual(ambiguityFacts(r.out), [], behaviourBroke('E1',
    `select-active reported an ambiguity record on two Backlog boards: ${JSON.stringify(facts(r.out))}. ` +
    'The movers tell the operator it CANNOT, and send them to the render instead.'));
});

// E2 — the board render is what reports the collision, and the record is `ambiguous-plan-identity`.
// ⚠️ The needle carries the MODE as well as the record: "render the board" and its command line. A needle
// on the record alone stays green when the sentence sends the operator to `select-active` instead.
const E2_PROSE = 'render the board — `bash .claude/skills/fkit-status/dashboard.sh ai-agents/sprints/<basename>` — ' +
  'and read its `⟦FACTS⟧` for `drift ambiguous-plan-identity`, which names every other claimant.';

test('emitter map E2: the board render reports the collision as `drift ambiguous-plan-identity`, whatever the status', () => {
  for (const skill of SPRINT_MOVERS) expectProseOnce('E2', skill, E2_PROSE);

  const { planPath } = twinBoards(BANNER.backlog);
  for (const [self, other] of [['plan-sprint-6.md', 'sprint-6.md'], ['sprint-6.md', 'plan-sprint-6.md']]) {
    const b = run(planPath(self));
    assert.deepEqual(ambiguityFacts(b.out),
      [`drift ambiguous-plan-identity identity="Sprint 6" plan="${self}" also="${other}"`],
      behaviourBroke('E2', `rendering ${self} (status Backlog) did not report exactly the ` +
        `\`ambiguous-plan-identity\` record naming ${other}: ${JSON.stringify(facts(b.out))}.`));
  }
});

// E3 — the value modes the movers call answer with a value and NO drift.
// ⚠️ Each needle carries the lead clause and the "silent" conclusion too: the per-mover middle alone stays
// green when the lead is inverted to "runs a mode that reports it".
const E3_PROSE = {
  'fkit-sprint-done': 'This skill runs no mode that reports it — step 1 calls `identity` and step 2 calls ' +
    '`successor`, and both answer with a value and no drift. So the collision is silent on this path',
  'fkit-sprint-cancelled': 'This skill runs no mode that reports it — step 1 calls `identity` and nothing ' +
    'else reads siblings. So the collision is silent on this path',
};

test('emitter map E3: `identity` and `successor` answer a colliding identity with one value and no drift', () => {
  for (const skill of SPRINT_MOVERS) expectProseOnce('E3', skill, E3_PROSE[skill]);

  // ⚠️ `In progress` twins, deliberately: with Backlog twins, `successor`'s answer would also hinge on its
  // status filter, and this test would red on a filter regression that is S3's to catch, not E3's.
  const { sprintsDir, planPath } = twinBoards(BANNER.inprogress);
  for (const [mode, args] of [
    ['identity', ['identity', planPath('sprint-6.md')]],
    ['successor', ['successor', sprintsDir, 'Sprint 5']],
  ]) {
    const r = runMode(args);
    const lines = r.out.split('\n').filter(Boolean);
    assert.equal(r.code, 0, behaviourBroke('E3', `\`${mode}\` exited ${r.code}, expected 0.`));
    assert.equal(lines.length, 1, behaviourBroke('E3',
      `\`${mode}\` printed ${lines.length} line(s), expected ONE value: ${JSON.stringify(r.out)}.`));
    assert.ok(!r.out.includes('drift') && !r.out.includes('⟦'), behaviourBroke('E3',
      `\`${mode}\` carried a drift record or a rendering marker: ${JSON.stringify(r.out)}. The movers ` +
      'tell the operator this path is SILENT about the collision — which is why they send them to the render.'));
  }
});

// E4 — `fkit-status` lists each record under the mode that emits it.
// ⚠️ The select-active needle starts at that list's lead-in — "**it has no roll-up**", which is true of
// `select-active` and false of the render (its `⟦BOARD⟧` carries one). A needle on the bullet alone is
// position-blind: the bullet moved under the render's record list stays green.
const E4_SELECT_PROSE = '**it has no roll-up**: `⟦FACTS⟧` **is** its complete output, so there is no summary ' +
  'line to read instead of the records. - `drift ambiguous-active-sprint identity="…" chosen="…" also="…"` — ' +
  'two plans claim the **same** identity.';
const E4_RENDER_PROSE = 'drift ambiguous-plan-identity identity="…" plan="…" also="…" ↑ the board you ' +
  'rendered shares its sprint identity with a sibling file. The render path\'s counterpart to ' +
  '`ambiguous-active-sprint`';

test('emitter map E4: `fkit-status` lists `ambiguous-active-sprint` under select-active and `ambiguous-plan-identity` under the render', () => {
  expectProseOnce('E4', 'fkit-status', E4_SELECT_PROSE);
  expectProseOnce('E4', 'fkit-status', E4_RENDER_PROSE);

  const { sprintsDir, planPath } = twinBoards(BANNER.inprogress);
  const sel = runMode(['select-active', sprintsDir]);
  assert.equal(sel.code, 0, behaviourBroke('E4', `select-active exited ${sel.code}, expected 0.`));
  assert.deepEqual(ambiguityFacts(sel.out),
    ['drift ambiguous-active-sprint identity="Sprint 6" chosen="plan-sprint-6.md" also="sprint-6.md"'],
    behaviourBroke('E4', `select-active on two \`In progress\` twins did not emit exactly the ` +
      `\`ambiguous-active-sprint\` record: ${JSON.stringify(facts(sel.out))}.`));

  const b = run(planPath('plan-sprint-6.md'));
  assert.deepEqual(ambiguityFacts(b.out),
    ['drift ambiguous-plan-identity identity="Sprint 6" plan="plan-sprint-6.md" also="sprint-6.md"'],
    behaviourBroke('E4', `the render of an \`In progress\` twin did not emit exactly the ` +
      `\`ambiguous-plan-identity\` record: ${JSON.stringify(facts(b.out))}.`));
});

// 0409: the Task cell is a TITLE, not a document store.
//
// `status-report-format.md` says the Task column is a *"Short title — the same wording the sprint plan
// uses"* and *"Keep it to one row per task, no wrapped prose in cells"*. Measured on the live Backlog
// board (2026-09-20, captures in the 0409 task folder): 113 of 116 Task cells carried a multi-sentence
// `*( … )*` annotation, 395,533 of the render's 458,446 bytes sat in Task cells, and the largest single
// cell was 15,375 bytes.
//
// ⚠️ THE RULE IS A CUT POINT, NOT A BYTE COUNT — deliberately, and for the same reason `one_line_cell`'s
// clause trim is not one (see "the clause trim is not a byte count"). A long single-clause title
// survives whole; a short annotation is still cut. Do not "improve" this into a length cap.





// Split a rendered row into cells while honouring GFM's `\|` escape — a naive `.split('|')` shifts
// every later field after an escaped pipe.
function rowCells(row) {
  return row.replace(/\\\|/g, '').split('|').map((c) => c.trim().replace(//g, '\\|'));
}


const ANNOTATION = '*(**added out of band 2026-09-18** on the owner\'s ruling. ' +
  '⛔ **MEASURE FIRST, DO NOT DESIGN FIRST.** Owner `fkit-coder`. Depends on nothing.)*';

// 0409/1 — the span goes, the title stays, and the cut is VISIBLE.
test('0409/elided: the Task cell is cut at the annotation opener, with a visible ellipsis', () => {
  const p = fixture({
    plan: plan([`| 🔲 Backlog | 1 | **Alpha — a real title** ${ANNOTATION} | [\`a.md\`](../tasks/backlog/a.md) |`]),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1 }) },
  });
  const { out } = run(p);
  const cells = rowCells(boardRows(out)[0]);
  assert.equal(cells[3], '**Alpha — a real title** …', 'title kept, annotation elided, elision marked');
  assert.doesNotMatch(cells[3], /added out of band/, 'no filing prose survives in the cell');
  assert.equal(boardRows(out).length, 1, 'still one row per task');
});

// 0409/2 — ⚠️ Preserve the parsed title byte for byte when there is no annotation opener.
// Tidying it would change the board's wording.

test('0409/no-annotation: a Task cell with no annotation opener is byte-identical', () => {
  const title = '**Alpha** — a long single-clause title with (parens) and *emphasis* that runs on and on';
  const p = fixture({
    plan: plan([`| 🔲 Backlog | 1 | ${title} | [\`a.md\`](../tasks/backlog/a.md) |`]),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1 }) },
  });
  const { out } = run(p);
  assert.equal(rowCells(boardRows(out)[0])[3], title, 'no opener → nothing to cut, however long');
  assert.doesNotMatch(rowCells(boardRows(out)[0])[3], /…/, 'and no elision marker invented');
});

// 0409/3 — ⭐ THE DRIFT-SAFETY PROOF, and the reason 0409 is allowed to touch the board at all. The
// named biggest risk was that shortening the Task cell could hide an exception. `⟦FACTS⟧` is where every
// exception is reported, so the same plan rendered with and without Task-cell annotations must produce
// a BYTE-IDENTICAL `⟦FACTS⟧`.
const FACTS_ROWS = (ann) => [
  `| ✅ Done | 1 | Alpha${ann} | [\`a.md\`](../tasks/done/a.md) |`,
  `| 🔲 Backlog | 2 | Beta${ann} | [\`b.md\`](../tasks/backlog/b.md) |`,
  `| 🚧 Blocked — the owner must rule | 3 | Gamma${ann} | [\`c.md\`](../tasks/backlog/c.md) |`,
];
const FACTS_BRIEFS = {

  'done/a.md': brief({ title: 'Alpha', status: '🔲 Backlog', priority: 1 }),
  'backlog/b.md': brief({ title: 'Beta', priority: 2, extra: '\n- **Depends on: task 26 and task 27.**\n' }),
  'backlog/c.md': brief({ title: 'Gamma', status: '🚧 Blocked — the owner must rule', priority: 3 }),
};
const factsSection = (out) => out.split('⟦FACTS⟧')[1].split('⟦END⟧')[0];

test('0409/facts-identical: annotations change the board and NOTHING in ⟦FACTS⟧', () => {
  const plain = run(fixture({ plan: plan(FACTS_ROWS('')), briefs: FACTS_BRIEFS }));
  const annotated = run(fixture({ plan: plan(FACTS_ROWS(` ${ANNOTATION}`)), briefs: FACTS_BRIEFS }));
  assert.equal(plain.code, 0);
  assert.equal(annotated.code, 0);
  assert.ok(
    facts(plain.out).some((f) => f.startsWith('drift disagreement 0001 ')),
    'the fixture must carry real drift, or this proves nothing',
  );
  assert.equal(
    factsSection(annotated.out),
    factsSection(plain.out),
    'the Task cell reaches NO fact emitter — a finding cannot be lost by trimming it',
  );
  assert.equal(rollup(annotated.out), rollup(plain.out), 'nor the roll-up, drift clause included');
  assert.notEqual(
    boardRows(annotated.out)[0],
    boardRows(plain.out)[0],
    'the board rows DID differ — otherwise the comparison above is vacuous',
  );
});

// 0409/4 — 10 KB of prose must not hide an exception.

test('0409/drift-survives: a drifted row wearing a 10 KB annotation keeps every exception surface', () => {
  const huge = `*(${'filing prose that nobody reads in a table cell. '.repeat(220)})*`;
  assert.ok(huge.length > 10000, 'the fixture annotation must actually be ~10 KB');
  const p = fixture({
    plan: plan([`| ✅ Done | 1 | **Alpha** ${huge} | [\`a.md\`](../tasks/done/a.md) |`]),
    briefs: { 'done/a.md': brief({ title: 'Alpha', status: '🔲 Backlog', priority: 1 }) },
  });
  const { out } = run(p);
  assert.equal(boardRows(out).length, 1, 'the drifted ✅ row still renders despite its inert marker');
  assert.match(boardRows(out)[0], /\| waiting on owner \|$/, 'the override survives the trim');
  assert.ok(facts(out).some((f) => f.startsWith('drift disagreement 0001 ')), 'the fact survives the trim');
  assert.match(rollup(out), /drift on tasks 0001 — see above\./, 'the roll-up clause survives the trim');
  assert.equal(rowCells(boardRows(out)[0])[3], '**Alpha** …', 'and the 10 KB is gone from the cell');
});

// 0409/5 — the Status column is a DIFFERENT cell with a DIFFERENT rule. All six vocabulary values must
// render exactly as the plan writes them, marker and all, including the `(agent-closed — not
// owner-verified)` marker, whatever the Task cell beside them does.
// ⚠️ NO BRIEFS, deliberately: `✅`/`⛔`/`➡️` rows are filtered off the board when clean (task 0039), so the
// resulting `missing-brief` drift forces those three to render. The Status cells are untouched by it.
test('0409/vocabulary: all six status values render verbatim beside a trimmed Task cell', () => {
  const statuses = [
    '✅ Done (agent-closed — not owner-verified)',
    '🔄 In progress',
    '🚧 Blocked — the owner must rule',
    '🔲 Backlog',
    '⛔ Cancelled (2026-01-01) — superseded by task 7',
    '➡️ Moved to [Sprint 2](../sprint-2.md) — priority 12',
  ];
  const p = fixture({
    plan: plan(statuses.map((s, i) => `| ${s} | ${i + 1} | **T${i + 1}** ${ANNOTATION} | [\`t${i + 1}.md\`](../tasks/backlog/t${i + 1}.md) |`)),
    briefs: {},
  });
  const { out } = run(p);
  const rows = boardRows(out);
  assert.equal(rows.length, 6, 'all six render — missing-brief drift forces the inert markers on');
  statuses.forEach((s, i) => {
    assert.equal(rowCells(rows[i])[1], s, `status ${i + 1} verbatim, marker and all`);
    assert.equal(rowCells(rows[i])[3], `**T${i + 1}** …`, `task cell ${i + 1} trimmed`);
  });
});

// 0409/6 — the guard. A cell that is NOTHING BUT an annotation must fall back to the raw cell: cutting
// at position 1 would render an empty Task column, losing the row's only identifying text.

// Pairs with "R7: an empty Task cell holds its position".
test('0409/opener-at-start: an all-annotation cell falls back to raw — never an empty Task cell', () => {
  const p = fixture({
    plan: plan([`| 🔲 Backlog | 1 | ${ANNOTATION} | [\`a.md\`](../tasks/backlog/a.md) |`]),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1 }) },
  });
  const { out } = run(p);
  const cell = rowCells(boardRows(out)[0])[3];
  assert.equal(cell, ANNOTATION, 'the raw cell survives whole rather than becoming empty');
  assert.notEqual(cell, '', 'an empty Task cell would lose the row its only text');
});

// 0409/8 — ⛔ THE SECOND HALF OF THE GUARD (round-1 review R1, owner-ruled 2026-09-20). `*(` is two
// literal bytes, and they occur in ordinary markdown that is NOT an annotation opener. Cutting there
// would leave a head with no words (`**(P0)** Ship the thing` → `* …`) or an odd asterisk count
// (`**Title**(note)` → `**Title* …`). Both must fall back to the RAW cell.


test('0409/emphasis-head: a `*(` that is markdown, not an annotation, falls back to raw', () => {
  const cases = [
    '**Title**(note about filing)',   // odd asterisk count in the head
    '**(P0)** Ship the thing',        // head is a bare `*` — no words at all
    '** *(prose goes here)*',         // head is emphasis punctuation only
  ];
  const p = fixture({
    plan: plan(cases.map((t, i) => `| 🔲 Backlog | ${i + 1} | ${t} | [\`t${i + 1}.md\`](../tasks/backlog/t${i + 1}.md) |`)),
    briefs: Object.fromEntries(cases.map((_, i) => [`backlog/t${i + 1}.md`, brief({ title: `T${i + 1}`, priority: i + 1 })])),
  });
  const { out } = run(p);
  const rows = boardRows(out);
  assert.equal(rows.length, 3, 'all three rows render');
  cases.forEach((t, i) => {
    const cell = rowCells(rows[i])[3];
    assert.equal(cell, t, `case ${i + 1}: the raw cell ships rather than a mangled head`);
    assert.doesNotMatch(cell, /…/, `case ${i + 1}: no elision marker on a refused cut`);
  });
});

// 0409/9 — the guard must not become a blanket refusal: a REAL annotation whose title carries balanced
// emphasis is still cut. This is the anti-vacuity partner to 0409/8 — without it, a title_cell() that
// refused every cut would pass 0409/8 and still be catastrophically wrong.
test('0409/emphasis-head: balanced emphasis before a real annotation is still cut', () => {
  const p = fixture({
    plan: plan([`| 🔲 Backlog | 1 | **Alpha** \`code\` *(filing prose nobody reads)* | [\`a.md\`](../tasks/backlog/a.md) |`]),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1 }) },
  });
  const { out } = run(p);
  assert.equal(rowCells(boardRows(out)[0])[3], '**Alpha** `code` …', 'balanced head, real annotation → cut');
});

// 0409/7 — a GFM-escaped pipe is CONTENT. It must survive the trim exactly as `unesc` restored it,
// still escaped, so the emitted table stays valid markdown and no later field shifts.
test('0409/escaped-pipe: a GFM-escaped pipe in the title survives the trim, still escaped', () => {
  const p = fixture({
    plan: plan([`| 🔲 Backlog | 1 | **Alpha \\| Beta** ${ANNOTATION} | [\`a.md\`](../tasks/backlog/a.md) |`]),
    briefs: { 'backlog/a.md': brief({ title: 'Alpha', priority: 1 }) },
  });
  const { out } = run(p);
  const row = boardRows(out)[0];
  assert.match(row, /\*\*Alpha \\\| Beta\*\* …/, 'the escape is preserved, not unescaped or dropped');
  assert.equal(rowCells(row).length, 8, 'six cells plus the two empty ends — no field shifting');
  assert.equal(rowCells(row)[4], '[`a.md`](../tasks/backlog/0001-a/brief.md)', 'the link stays in Filename');
});

// 0492: `drift depends-on-later-sprint` — a sprint row that waits on work this sprint cannot count on
//
// The incident: a consuming project's Sprint-7 row was re-pointed at a verify task filed on Sprint 8, and
// 5 more rows waited behind it. No tool said so. The record makes it VISIBLE; it never blocks anything,
// and it never changes the row's Next step (it is a scheduling finding, not disagreement).
//
// Folder IDs come from `foldBriefsAndPlan`'s insertion order, so a `Depends on:` line names `0001`…
// directly. Supply the blocker's sprint board when testing its status,
// because the blocker's sprint status is read from its own board's line-3 banner.
//
// Positive cases and the SKILL.md wording pin distinguish missing support.
// Negative cases alone pass when no record is ever emitted. They guard silence
// where the §2 table requires it.

const LATER = (out) => facts(out).filter((f) => f.startsWith('drift depends-on-later-sprint '));
const lsRow = (slug, status = '🔲 Backlog', pr = 1, board = 'backlog') =>
  `| ${status} | ${pr} | ${slug} | [\`${slug}.md\`](../tasks/${board}/${slug}.md) |`;
const dependsOn = (text) => `\n## Notes\n\n- **Depends on:** ${text}\n`;
function lsRender({ rows, briefs, n = '1', banner = BANNER.inprogress, others = {} }) {
  const name = n === 'backlog' ? 'backlog.md' : `sprint-${n}.md`;
  const title = n === 'backlog' ? '# Backlog — unsprinted' : `# Sprint ${n} — T`;
  const { planPath } = sprintsFixture({
    plans: { [name]: plan(rows, { title, banner: n === 'backlog' ? null : banner }), ...others },
    briefs,
  });
  const r = run(planPath(name));
  assert.equal(r.code, 0, `render failed: ${r.err}`);
  return r;
}
const board = (n, banner) => ({ [`sprint-${n}.md`]: prosePlan(`# Board ${n}`, banner) });

test('0492/P1: an open row waiting on an open task of a not-started sprint — one record, row renders, roll-up names it', () => {
  const r = lsRender({
    rows: [lsRow('dep')],
    briefs: {
      'backlog/dep.md': brief({ title: 'Dep', extra: dependsOn('0002 (the verify task).') }),
      'backlog/blk.md': brief({ title: 'Blk', sprint: 'Sprint 2' }),
    },
    others: board(2, BANNER.backlog),
  });
  assert.deepEqual(LATER(r.out),
    ['drift depends-on-later-sprint 0001 blocker="0002" blocker_sprint="Sprint 2" reason="not-started"']);
  const row = boardRows(r.out).find((l) => l.includes('0001-dep/brief.md'));
  assert.ok(row, 'the dependent row renders');
  assert.ok(row.endsWith('| ⟨derive: 0002 (the verify task).⟩ |'), `Next step is untouched: ${row}`);
  assert.match(rollup(r.out), /drift on tasks 0001 — see above\.$/);
});

test('0492/P2: the blocker sits on the Backlog board → `backlog-board`', () => {
  const r = lsRender({
    rows: [lsRow('dep')],
    briefs: {
      'backlog/dep.md': brief({ title: 'Dep', extra: dependsOn('0002.') }),
      'backlog/blk.md': brief({ title: 'Blk', sprint: 'Backlog' }),
    },
  });
  assert.deepEqual(LATER(r.out),
    ['drift depends-on-later-sprint 0001 blocker="0002" blocker_sprint="Backlog" reason="backlog-board"']);
});

test('0492/P3: `later-sprint` — both sprints in progress and the blocker higher; both not started and the blocker higher', () => {
  for (const banner of [BANNER.inprogress, BANNER.backlog]) {
    const r = lsRender({
      banner,
      rows: [lsRow('dep')],
      briefs: {
        'backlog/dep.md': brief({ title: 'Dep', extra: dependsOn('0002.') }),
        'backlog/blk.md': brief({ title: 'Blk', sprint: 'Sprint 2' }),
      },
      others: board(2, banner),
    });
    assert.deepEqual(LATER(r.out),
      ['drift depends-on-later-sprint 0001 blocker="0002" blocker_sprint="Sprint 2" reason="later-sprint"'],
      `board banner ${banner}`);
  }
});

test('0492/P4: `sprint-closed` and the loud `sprint-unresolved` fallback', () => {
  const cases = [
    { name: 'blocker sprint ✅', sprint: 'Sprint 2', others: board(2, BANNER.done), want: ['Sprint 2', 'sprint-closed'] },
    { name: 'blocker sprint ⛔', sprint: 'Sprint 2', others: board(2, BANNER.cancelled), want: ['Sprint 2', 'sprint-closed'] },
    { name: 'no board for the sprint', sprint: 'Sprint 2', others: {}, want: ['Sprint 2', 'sprint-unresolved'] },
    { name: 'malformed banner', sprint: 'Sprint 2', others: board(2, '> ## 🔄 In progress'), want: ['Sprint 2', 'sprint-unresolved'] },
    { name: 'no banner', sprint: 'Sprint 2', others: board(2, null), want: ['Sprint 2', 'sprint-unresolved'] },
    { name: 'garbage ## Sprint', sprint: 'Sprint "2" (maybe)', others: board(2, BANNER.backlog), want: ["Sprint '2' (maybe)", 'sprint-unresolved'] },
  ];
  for (const c of cases) {
    const r = lsRender({
      rows: [lsRow('dep')],
      briefs: {
        'backlog/dep.md': brief({ title: 'Dep', extra: dependsOn('0002.') }),
        'backlog/blk.md': brief({ title: 'Blk', sprint: c.sprint }),
      },
      others: c.others,
    });
    assert.deepEqual(LATER(r.out),
      [`drift depends-on-later-sprint 0001 blocker="0002" blocker_sprint="${c.want[0]}" reason="${c.want[1]}"`],
      c.name);
  }
});

test('0492/P5: the geoconflict shape — the direct dependent, the 5 behind it (via=), and a deeper chain', () => {
  const briefs = {
    'backlog/a.md': brief({ title: 'A', extra: dependsOn('0002 — the verify task.') }),
    'backlog/v.md': brief({ title: 'V', sprint: 'Sprint 2' }),
  };
  const rows = [lsRow('a')];
  for (const s of ['b1', 'b2', 'b3', 'b4', 'b5']) {
    briefs[`backlog/${s}.md`] = brief({ title: s, extra: dependsOn('0001.') });
    rows.push(lsRow(s));
  }
  briefs['backlog/c.md'] = brief({ title: 'C', extra: dependsOn('0003.') });   // waits on b1
  rows.push(lsRow('c'));
  const r = lsRender({ rows, briefs, others: board(2, BANNER.backlog) });
  const rec = (t, via) => `drift depends-on-later-sprint ${t} blocker="0002" blocker_sprint="Sprint 2" reason="not-started"${via ? ` via="${via}"` : ''}`;
  assert.deepEqual(LATER(r.out), [
    rec('0001'),
    rec('0003', '0001'), rec('0004', '0001'), rec('0005', '0001'), rec('0006', '0001'), rec('0007', '0001'),
    rec('0008', '0003'),
  ]);
  assert.match(rollup(r.out), /drift on tasks 0001, 0003, 0004, 0005, 0006, 0007, 0008 — see above\.$/);
});

test('0492/P6: soft vs hard — a soft-marked ID is skipped, a hard one is flagged, a mixed line flags only the hard ID', () => {
  const r = lsRender({
    rows: [lsRow('s'), lsRow('h'), lsRow('m'), lsRow('u')],
    briefs: {
      'backlog/s.md': brief({ title: 'S', extra: dependsOn('0005 — soft, not hard.') }),
      'backlog/h.md': brief({ title: 'H', extra: dependsOn('0005 — hard, not soft.') }),
      'backlog/m.md': brief({ title: 'M', extra: dependsOn('0005 (hard) and 0006 — soft.') }),
      'backlog/u.md': brief({ title: 'U', extra: dependsOn('0006 — HARD. Not a soft-follow.') }),
      'backlog/x.md': brief({ title: 'X', sprint: 'Sprint 2' }),
      'backlog/y.md': brief({ title: 'Y', sprint: 'Sprint 2' }),
    },
    others: board(2, BANNER.backlog),
  });
  const rec = (t, b) => `drift depends-on-later-sprint ${t} blocker="${b}" blocker_sprint="Sprint 2" reason="not-started"`;
  assert.deepEqual(LATER(r.out), [rec('0002', '0005'), rec('0003', '0005'), rec('0004', '0006')]);
});

// The convention's OWN canonical soft form is BI (`- **Depends on: task 0072** — soft, not hard.`), and
// depends_raw's BI cut drops everything after the closing bold — so the mark is read through its opt-in
// `tail` mode (owner ruling 2026-10-08, "Fix it now (Recommended)"). The tail decides soft/hard ONLY:
// an ID that appears only after the bold is not a dependency, and the `derive` text stays the cut one.
test('0492/P8: the canonical BI soft form is soft, its hard twin is flagged, and the tail adds no IDs', () => {
  const bi = (text) => `\n## Notes\n\n- **Depends on: task 0005** ${text}\n`;
  const r = lsRender({
    rows: [lsRow('s'), lsRow('h'), lsRow('t'), lsRow('n')],
    briefs: {
      'backlog/s.md': brief({ title: 'S', extra: bi('— soft, not hard.') }),
      'backlog/h.md': brief({ title: 'H', extra: bi('— hard, not soft.') }),
      'backlog/t.md': brief({ title: 'T', extra: bi('— soft, not hard; 0006 is context, not a dependency.') }),
      'backlog/n.md': brief({ title: 'N', extra: bi('— needed first.') }),
      'backlog/x.md': brief({ title: 'X', sprint: 'Sprint 2' }),
      'backlog/y.md': brief({ title: 'Y', sprint: 'Sprint 2' }),
    },
    others: board(2, BANNER.backlog),
  });
  const rec = (t) => `drift depends-on-later-sprint ${t} blocker="0005" blocker_sprint="Sprint 2" reason="not-started"`;
  assert.deepEqual(LATER(r.out), [rec('0002'), rec('0004')]);
  for (const t of ['0001', '0002', '0003', '0004']) {
    assert.ok(facts(r.out).includes(`derive ${t} depends="task 0005"`),
      `the derive text is still cut at the closing bold for ${t}: ${JSON.stringify(facts(r.out))}`);
  }
});

test('0492/P7: a link naming the ID twice is ONE record; dates, ADR numbers and T-ids are not IDs', () => {
  const r = lsRender({
    rows: [lsRow('dep')],
    briefs: {
      'backlog/dep.md': brief({
        title: 'Dep',
        extra: dependsOn('[`0002`](../0002-blk/brief.md), filed 2026-09-13 under ADR-0047 (see T-023).'),
      }),
      'backlog/blk.md': brief({ title: 'Blk', sprint: 'Sprint 2' }),
    },
    others: board(2, BANNER.backlog),
  });
  assert.deepEqual(LATER(r.out),
    ['drift depends-on-later-sprint 0001 blocker="0002" blocker_sprint="Sprint 2" reason="not-started"']);
});

// Review round 1, R1 (owner ruling 2026-10-08, "Whole words only (Recommended)"): `soft`/`hard` count only
// as WHOLE words. A word that merely contains one (`software`, `Microsoft`, `harden`) decides nothing —
// before the fix, `software` and `Microsoft` silently dropped a hard record (the quiet direction).
test('0492/P9: soft and hard count only as whole words — `software`, `Microsoft`, `harden` decide nothing', () => {
  const r = lsRender({
    rows: [lsRow('a'), lsRow('b'), lsRow('c'), lsRow('d'), lsRow('e')],
    briefs: {
      'backlog/x.md': brief({ title: 'X', sprint: 'Sprint 2' }),
      'backlog/a.md': brief({ title: 'A', extra: dependsOn('0001 — the software release must ship first.') }),
      'backlog/b.md': brief({ title: 'B', extra: dependsOn('0001 (the Microsoft login fix).') }),
      'backlog/c.md': brief({ title: 'C', extra: '\n## Notes\n\n- **Depends on: task 0001** — the software release must ship first.\n' }),
      'backlog/d.md': brief({ title: 'D', extra: dependsOn('0001 — harden it later; soft.') }),
      'backlog/e.md': brief({ title: 'E', extra: dependsOn('0001 — a soft-follow.') }),
    },
    others: board(2, BANNER.backlog),
  });
  const rec = (t) => `drift depends-on-later-sprint ${t} blocker="0001" blocker_sprint="Sprint 2" reason="not-started"`;
  assert.deepEqual(LATER(r.out), [rec('0002'), rec('0003'), rec('0004')]);
});

// Review round 1, R2: the §2 table's unresolved-Nst arms. The RENDERED board's banner is malformed, so its
// status is `unresolved` while its identity (from the H1) is still an eligible `Sprint 1`.
//   row 7 — Mst In progress: an unresolved Nst counts as In progress (the louder direction) → later-sprint;
//   row 6 — Mst Backlog: any Nst other than Backlog → not-started.
test('0492/unresolved-board: an unresolved board status takes the §2 table arms rows 6 and 7 name', () => {
  const cases = [
    { name: 'row 7: Mst In progress, Nst unresolved', mst: BANNER.inprogress, want: 'later-sprint' },
    { name: 'row 6: Mst Backlog, Nst unresolved', mst: BANNER.backlog, want: 'not-started' },
  ];
  for (const c of cases) {
    const r = lsRender({
      banner: '> ## 🔄 In progress',
      rows: [lsRow('dep')],
      briefs: {
        'backlog/dep.md': brief({ title: 'Dep', extra: dependsOn('0002.') }),
        'backlog/blk.md': brief({ title: 'Blk', sprint: 'Sprint 2' }),
      },
      others: board(2, c.mst),
    });
    assert.deepEqual(LATER(r.out),
      [`drift depends-on-later-sprint 0001 blocker="0002" blocker_sprint="Sprint 2" reason="${c.want}"`], c.name);
  }
});

// With no matching folder in `done/` or `cancelled/`, a blocker folder in `tasks/backlog/`
// without `brief.md` is open with an empty Sprint value, yielding `sprint-unresolved` here.
test('0492/no-brief: a blocker folder with no brief.md → `sprint-unresolved`, empty blocker_sprint', () => {
  const { sprintsDir, planPath } = sprintsFixture({
    plans: {
      'sprint-1.md': plan([lsRow('dep')], { title: '# Sprint 1 — T', banner: BANNER.inprogress }),
      ...board(2, BANNER.backlog),
    },
    briefs: { 'backlog/dep.md': brief({ title: 'Dep', extra: dependsOn('0002.') }) },
  });
  mkdirSync(join(sprintsDir, '..', 'tasks', 'backlog', '0002-ghost'), { recursive: true });
  const r = run(planPath('sprint-1.md'));
  assert.equal(r.code, 0, `render failed: ${r.err}`);
  assert.deepEqual(LATER(r.out),
    ['drift depends-on-later-sprint 0001 blocker="0002" blocker_sprint="" reason="sprint-unresolved"']);
});

test('0492/negatives: no record where the §2 table says none', () => {
  const dep = (text, extra = {}) => brief({ title: 'Dep', extra: dependsOn(text), ...extra });
  const cases = [
    { name: 'blocker ✅, folder in done/', briefs: { 'backlog/dep.md': dep('0002.'), 'done/blk.md': brief({ title: 'B', sprint: 'Sprint 2', status: '✅ Done' }) }, others: board(2, BANNER.backlog) },
    { name: 'blocker ✅ but still in backlog/', briefs: { 'backlog/dep.md': dep('0002.'), 'backlog/blk.md': brief({ title: 'B', sprint: 'Sprint 2', status: '✅ Done' }) }, others: board(2, BANNER.backlog) },
    { name: 'blocker ⛔', briefs: { 'backlog/dep.md': dep('0002.'), 'cancelled/blk.md': brief({ title: 'B', sprint: 'Sprint 2', status: '⛔ Cancelled (2026-01-01) — dropped.' }) }, others: board(2, BANNER.backlog) },
    { name: 'blocker ➡️ Moved', briefs: { 'backlog/dep.md': dep('0002.'), 'backlog/blk.md': brief({ title: 'B', sprint: 'Sprint 2', status: '➡️ Moved to [Sprint 3](../x.md)' }) }, others: board(2, BANNER.backlog) },
    { name: 'blocker on the same sprint', briefs: { 'backlog/dep.md': dep('0002.'), 'backlog/blk.md': brief({ title: 'B', sprint: 'Sprint 1' }) } },
    { name: 'blocker on a LOWER in-progress sprint', n: '2', briefs: { 'backlog/dep.md': dep('0002.', { sprint: 'Sprint 2' }), 'backlog/blk.md': brief({ title: 'B', sprint: 'Sprint 1' }) }, others: board(1, BANNER.inprogress) },
    { name: 'both not started, blocker LOWER (the Q1 exemption)', n: '2', banner: BANNER.backlog, briefs: { 'backlog/dep.md': dep('0002.', { sprint: 'Sprint 2' }), 'backlog/blk.md': brief({ title: 'B', sprint: 'Sprint 1' }) }, others: board(1, BANNER.backlog) },
    { name: 'dependent row closed', rows: [lsRow('dep', '✅ Done', 1, 'done')], briefs: { 'done/dep.md': dep('0002.', { status: '✅ Done' }), 'backlog/blk.md': brief({ title: 'B', sprint: 'Sprint 2' }) }, others: board(2, BANNER.backlog) },
    { name: 'rendering the Backlog board', n: 'backlog', briefs: { 'backlog/dep.md': dep('0002.', { sprint: 'Backlog' }), 'backlog/blk.md': brief({ title: 'B', sprint: 'Sprint 2' }) }, others: board(2, BANNER.backlog) },
    { name: 'depends on its own ID (brief carried from Sprint 2, so only the own-ID guard keeps it quiet)', briefs: { 'backlog/dep.md': dep('0001.', { sprint: 'Sprint 2' }) }, others: board(2, BANNER.backlog) },
    { name: 'an ID with no task folder', briefs: { 'backlog/dep.md': dep('9999.') } },
  ];
  for (const c of cases) {
    const r = lsRender({ rows: c.rows || [lsRow('dep')], briefs: c.briefs, n: c.n || '1', banner: c.banner || BANNER.inprogress, others: c.others || {} });
    assert.deepEqual(LATER(r.out), [], `${c.name}: ${JSON.stringify(facts(r.out))}`);
  }
});

test('0492/cycle: a dependency cycle on the board still ends, with no duplicate records', () => {
  const r = lsRender({
    rows: [lsRow('a'), lsRow('b')],
    briefs: {
      'backlog/a.md': brief({ title: 'A', extra: dependsOn('0002 and 0003.') }),
      'backlog/b.md': brief({ title: 'B', extra: dependsOn('0001.') }),
      'backlog/v.md': brief({ title: 'V', sprint: 'Sprint 2' }),
    },
    others: board(2, BANNER.backlog),
  });
  assert.deepEqual(LATER(r.out), [
    'drift depends-on-later-sprint 0001 blocker="0003" blocker_sprint="Sprint 2" reason="not-started"',
    'drift depends-on-later-sprint 0002 blocker="0003" blocker_sprint="Sprint 2" reason="not-started" via="0001"',
  ]);
});



test('0492/cycle-self: propagation never produces a record whose blocker is the dependent itself', () => {
  const r = lsRender({
    rows: [lsRow('a'), lsRow('b')],
    briefs: {
      'backlog/a.md': brief({ title: 'A', sprint: 'Sprint 2', extra: dependsOn('0002.') }),
      'backlog/b.md': brief({ title: 'B', extra: dependsOn('0001.') }),
    },
    others: board(2, BANNER.backlog),
  });
  assert.deepEqual(LATER(r.out),
    ['drift depends-on-later-sprint 0002 blocker="0001" blocker_sprint="Sprint 2" reason="not-started"']);
});

test('0492/unparseable: a U-form line still emits `depends-unparseable` and no new record', () => {
  const r = lsRender({
    rows: [lsRow('dep')],
    briefs: {
      'backlog/dep.md': brief({ title: 'Dep', extra: '\n## Notes\n\n- **⚠️ Depends on 0002 first.**\n' }),
      'backlog/blk.md': brief({ title: 'Blk', sprint: 'Sprint 2' }),
    },
    others: board(2, BANNER.backlog),
  });
  assert.ok(facts(r.out).some((f) => f.startsWith('drift depends-unparseable 0001 ')), JSON.stringify(facts(r.out)));
  assert.deepEqual(LATER(r.out), []);
});

// The SKILL.md grammar list is a hand-kept mirror with no full list-vs-script test; pin the new entry and
// its beat-6 instruction, next to a behaviour assertion, so the prose and the record cannot part silently.
const LS_PROSE_RECORD = 'drift depends-on-later-sprint <task> blocker="…" blocker_sprint="…" reason="…" [via="…"]';
const LS_PROSE_BEAT6 = 'It is an owner decision in beat 6 — move the dependents forward, move the blocker ' +
  'earlier, or accept it and record why.';

test('0492/skill-grammar: fkit-status lists `depends-on-later-sprint` once, with its beat-6 instruction', () => {
  expectProseOnce('0492', 'fkit-status', LS_PROSE_RECORD);
  expectProseOnce('0492', 'fkit-status', LS_PROSE_BEAT6);
  const r = lsRender({
    rows: [lsRow('dep')],
    briefs: {
      'backlog/dep.md': brief({ title: 'Dep', extra: dependsOn('0002.') }),
      'backlog/blk.md': brief({ title: 'Blk', sprint: 'Backlog' }),
    },
  });
  assert.equal(LATER(r.out).length, 1, behaviourBroke('0492', `no depends-on-later-sprint record: ${JSON.stringify(facts(r.out))}`));
});

test('framed selection matches byte-ordered active ties, markers, board and collisions', () => {
  const dir = mkdtempSync(join(tmpdir(), 'fkit-framed-'));
  MADE.push(dir);
  const names = ['low.md', '\uE000.md', '\u{10000}.md'];
  const framed = input => spawnSync('bash', ['-c', 'exec 3<&0; exec bash "$1" select-framed v1', 'fixture', SCRIPT],
    { encoding: 'utf8', input, timeout: 10000 });
  for (const marker of [1, 2]) {
    const fields = ['3'];
    names.forEach((name, i) => {
      const first = i ? '# Sprint 7' : '# Sprint 1';
      const third = '> ## 🔄 In progress — 2026-12-11.' + (marker === i ? ' ⭐ ACTIVE BOARD' : '');
      writeFileSync(join(dir, name), first + '\n\n' + third + '\n');
      fields.push(name, first, third);
    });
    const expected = spawnSync('bash', [SCRIPT, 'select-active', dir], { encoding: 'utf8' });
    const input = fields.join('\0') + '\0';
    const actual = framed(input);
    assert.equal(actual.status, 0, actual.stderr);
    assert.equal(actual.stdout, expected.stdout);
    assert.match(actual.stdout, /active file="\uE000.md"/u);
    assert.match(actual.stdout, /ambiguous-active-sprint/);
    for (const invalid of [input.slice(0, -1), input + 'x', input.replace('# Sprint 7', '# Spr\0int 7')]) {
      assert.equal(framed(invalid).status, 1);
    }
  }
  assert.equal(framed('0\0').status, 3);
});
