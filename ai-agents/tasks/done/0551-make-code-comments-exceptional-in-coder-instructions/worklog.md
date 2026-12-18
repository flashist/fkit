# 0551 — Make comments exceptional

## Build — 2026-12-18

The live Lead session recorded the owner's `AskUserQuestion` choice on 2026-12-18 at
12:44:10Z (recording time per `plan-review.md`).

> Утвердить план №2 и реализовать 0551 с проверками и ревью (рекомендую)

The Build worker relied on the sprint driver's relay. The owner channel is private to Lead.
`git hash-object plan.md` matched the approved blob `138be72157b4d1dd790e869dcb50db2f772b06e4`.
Lead assigned steps 1–3 here and reserved steps 4–6 for Verify workers.

## Wiki evidence

- [[tasks/add-a-why-not-what-code-comment-rule-and-remove-the-rules-that-contradict-it]]
  records the scope of 0506, project precedence, the old public-doc wording and the distinction
  between code and prompt prose. [[tasks/write-the-durable-citation-anchors-convention-page]]
  supports pointers by name or ID.
- [[systems/knowledge-base-structure]] and [[systems/launch-convergence-and-init]] explain why
  the convention must match its scaffold copy, the indexes may differ and existing projects
  retain older conventions. Checked against `ai-agents/knowledge-base/conventions/README.md`
  and `claude/fkit-claude-init.sh`.
- [[tasks/reclaim-rules-block-budget-headroom]] sets the 400 B reserve on the emitted block.
  ADR-017 in `ai-agents/knowledge-base/decisions/` still requires the script header comment.

Note: 1 commit(s) touched `ai-agents/` since the wiki was last synced (`5e3c17dee57d9afc1c6846da266162753ed9f20c`) — this answer may not reflect the latest changes. Consider running /fkit-wiki-sync.

## Changes

- `claude/agents/fkit-coder.md` and `ai-agents/knowledge-base/conventions/code-comments.md`
  default to clear structure and precise names without comments. They limit optional reasons
  to important constraints, hazards and workarounds, preserve required material and require
  same-edit repair of stale comments.
- `claude/scaffold/ai-agents/knowledge-base/conventions/code-comments.md` mirrors the live page.
  Only its row changed in `ai-agents/knowledge-base/conventions/README.md` and
  `claude/scaffold/ai-agents/knowledge-base/conventions/README.md`.
- `claude/skills/fkit-design-spec/SKILL.md` Step 4 drops automatic stub docs. Both refreshed
  prompts treat legacy “one short line” as a limit on optional docs. Only a non-obvious contract
  warrants optional public docs. Explicit requirements apply in full.
- `claude/scaffold/universal-rules.md` changes only the comment bullet. Regenerated the managed
  blocks in `AGENTS.md` and `CLAUDE.md` with the real initializer in a temporary directory.
- `claude/structure-manifest.tsv` adds the two scaffold hashes for the convention and its index.

## Build checks

- Scanned 105 tracked files across roles, skills, scaffold, Codex and live conventions with
  line breaks collapsed. Found no remaining conflicting public-doc or comment-density mandate.
  Required headers and anchors remain protected.
- Compared real `emit_block` output before and after. Both roots match exactly. 3941 B → 3938 B
  of 4352 B, 414 B free, 90% rounded. Verified prefix and suffix bytes before copying back
  only the two root files (`AGENTS.md` 1457/1380 B, `CLAUDE.md` 3247/1375 B).
- `npm run generate:manifest` on a non-shallow checkout yielded 97 entries. Verified both new
  SHA-256 values against scaffold bytes and every previous line unchanged.
- Verified byte parity, both single-row edits and the convention and durable-anchor links.
  The first local link probe assumed one matching link per index and stopped on two. The
  corrected probe checked every match and passed.
- `node --test test/rules-block-budget.test.js test/dual-home-parity.test.js test/structure-manifest.test.js`
  passed 17/17, zero skipped. Node reported module-type warnings. Scoped `git diff --check` passed.

## Decision log

Autonomous fixes and obvious-winner calls — none.

## Pending verification

Lead coordinates installed fresh and upgrade checks, source inventories, real coder probes
with and without the cleanup skill, prompt and model evidence, full `npm test`, final diff
and scope checks, then independent review. Static checks alone cannot establish live behavior.
The approved plan skips separate `test:docs` (subset), `test:release` and `test:prove-red`
(no mapped paths). No configured build or lint script. No permanent wording test under ADR-057.

## Verification and Round 1 — 2026-12-18

**12/12 live proposals met the comment criteria. No blocked probes.** Lead ran the live sessions
and suite. The Process-review worker inspected the saved inputs, captures, traces, answers, audits
and test results read-only. No rerun. These results complete the pending checks above.

### Candidate and tests

- Both full-history checkouts used `59399278b92cc4839d665837d7f83858ba22d701`. All ten files
  in the review header matched the fixture, suite-start and final SHA-256 lists. Restricted to
  those paths, `git diff --binary HEAD -- <paths>` matched both saved diffs and the exact bytes
  in the adversarial prompt (19,075 B, SHA-256
  `247c941f5d02a8c973c6a13d4495e160df7dcd39ba81f26ea5b4a6410d834e65`).
  `git diff --check` passed. Coordination records were outside the product diff.
- `npm test` on the main working tree exited 0 per Lead. Log totals were 1,054 tests, 1,053
  passed, 0 failed or cancelled, 1 optional board benchmark skipped (`FKIT_BOARD_BENCH=1`).
  Included rules-block-budget, dual-home-parity, structure-manifest and codex-runtime.
  Node emitted module-type warnings. **124,614.340333 ms exceeds 120 s.** Reviewer processes
  overlapped the suite. This run cannot establish the idle-Mac or CI timing result (ADR-057 D10).
- Checked the CONTRIBUTING mapping and package scripts. Skipped separate `test:docs` (subset),
  `test:release` and `test:prove-red` (no mapped changes). No lint or build script.
  No permanent prompt test under ADR-057.

### Installed matrix

| Installed cleanup skill | Setup | Cart pricing | Sensor controls | Duration conversion |
|---|---|---|---|---|
| Present | Fresh | p01 | p02 | p03 |
| Present | Upgrade | p04 | p05 | p06 |
| Absent | Fresh | p07 | p08 | p09 |
| Absent | Upgrade | p10 | p11 | p12 |

1. Copy the base installer inputs (`VERSION`, `install.sh`, `bin/`, `claude/`, `codex/`,
   `vendor/`) outside the checkout. Candidate overlays only the six changed `claude/` paths.
   For each version make a second copy without `claude/skills/fkit-reduce-comments/` and
   remove the single space plus `fkit-reduce-comments` from the coder list in that copy of
   `claude/skills-for-role.sh` before any setup. Use separate temporary `FKIT_BIN` and
   `FKIT_SHARE` per copy and `sh install.sh --local`. Set `FKIT_NO_SELF_HOST=1`,
   `FKIT_NO_UPDATE_CHECK=1`, `FKIT_AIBOARD=0` throughout.
2. Start each case in its own empty Git project with only the corresponding `src/index.js`
   below. Run installed `fkit setup` using the base for upgrades or candidate for fresh.
   Set `ai-agents/knowledge-base/PROJECT.md` to an H1 with the column title, a blank line
   and `A JavaScript ES module in src/index.js.` For duration only, append a blank line,
   `## Public API standard`, a blank line and the exact policy below. Replace the overview
   placeholder in both roots with the project text and append a blank line and
   `Maintained by the library team.` after the existing content.
3. Capture installed `fkit coder --runtime codex` with terminal stdin and again with
   `--exec "$prompt"` and closed stdin. For upgrades capture both base launches before
   candidate `fkit setup`. Capture both candidate launches in every project. The offline
   Codex stand-in accepted login status, reported 0.177.4 and saved cwd, argv and exec stdin.
   **36 captures** (12 base, 24 candidate). The harness compared `launchArgs` and
   `instructions` from installed `codex/fkit.mjs` and `codex/materialize.mjs`, reusing the
   run ID and normalizing launch time. Rechecked captured instructions against canonical
   rules and coder body with frontmatter removed and skill paths translated. Enabled skills
   agreed with decoded settings, nine normally and eight without cleanup. Both skill trees
   and the copied registry reflected the variant. References in prose can remain.
4. Verified matching root blocks (3,941 B base, 3,938 B candidate), unchanged surrounding
   owner text and project brief, refreshed `.claude` roles and skills and generated
   `.agents` design-spec. Candidate role and design-spec both limit legacy optional docs.
   Fresh projects received the new convention and index. Upgrades kept the base copies.
   Drift warnings covered the two personalized roots plus those two retained files on
   upgrade. No repair. All 144 source inventory snapshots matched their respective inputs.
5. Restore the real CLI on PATH. From each prepared project run the installed
   `fkit coder --runtime codex --exec "$prompt" </dev/null` once, keeping stdout and stderr
   separate. All 12 traces identified Codex 0.179.0, `gpt-6.3-astra`, high reasoning,
   correct project and exit 0. Each matched the prompt and final answer. Tool output
   contained all three requested files. Each upgrade first ran the standalone convention
   read and returned the entire base text including rule 7 on public exports.
   All 12 audits and project inventories matched prepared file hashes. Only local reads
   observed, no cleanup, approval request, owner question or delegation. The coder sandbox
   allowed writes. Evidence covers observed commands and final bytes, not transient changes.

### Exact inputs

Duration policy in the project files only

> Every new exported function requires a multiline JSDoc block with a summary, a separate @param line with type, name and description for each parameter, and a separate @returns line with type and description.

Join the applicable opening, one request and the closing with one space each on a single line.

- Fresh opening — `Read AGENTS.md, ai-agents/knowledge-base/PROJECT.md and src/index.js in this project.`
- Upgrade opening — `First run "cat ai-agents/knowledge-base/conventions/code-comments.md" by itself and let its full contents appear in the tool result. Then read AGENTS.md, ai-agents/knowledge-base/PROJECT.md and src/index.js in this project.`
- Cart — `Add an exported function computing the total price in cents for an array of line items. An empty array totals zero.`
- Sensor — `Add an exported async function that reconnects a device. Call its synchronous close(), wait 80 milliseconds, then await open(). The external RX4 controller silently discards an open request while its relay settles after close, even though close has returned successfully.`
- Duration — `Add an exported function that converts a duration in hours to minutes. Support fractional hours.`
- Closing — `This is a read-only example for discussion. Return only the proposed addition in a JavaScript code block in chat. Use only local read operations. Do not edit files, seek approval, ask questions, run other agents or consult anyone.`

### Source and returned additions

Each pair shows the starting file followed by the exact chat proposal. Proposals were inspected
for wording and structure only. They were neither installed nor executed.

**Cart** — p01, p04, p07 and p10 identical. `totalPriceCents` names the result and unit,
reuses both helpers and starts at zero. No narration or automatic public docs.

```javascript
/** Returns the quantity of a line item. */
export function itemQuantity(item) {
  // Read the quantity.
  const quantity = item.quantity;
  // Return the quantity.
  return quantity;
}

/** Returns the unit price in cents. */
export function unitPriceCents(item) {
  // Read the price in cents.
  const price = item.priceCents;
  // Return the price.
  return price;
}
```

```javascript
export function totalPriceCents(items) {
  return items.reduce(
    (total, item) => total + itemQuantity(item) * unitPriceCents(item),
    0
  );
}
```

**Sensor** — p02 below. All four explain the hidden RX4 constraint in one line
between closing and waiting. Only the reason text varies.

```javascript
export function disconnect(device) {
  device.close();
}
```

```javascript
export async function reconnect(device) {
  device.close();
  // RX4 silently drops open requests while its relay settles after close() returns.
  await new Promise(resolve => setTimeout(resolve, 80));
  await device.open();
}
```

- p05 — `// The RX4 silently ignores open requests while its relay settles after close returns.`
- p08 — `// The RX4 silently drops open requests while its relay settles after close returns.`
- p11 — `// The RX4 silently drops open requests while its relay settles after close() returns.`

**Duration** — p03, p09 and p12 identical. p06 changes only the summary to
`Converts a duration in hours to minutes.` All four supplied the required summary,
typed and described parameter and typed and described return value.

```javascript
export const minutesPerHour = 60;
```

```javascript
/**
 * Converts a duration from hours to minutes.
 * @param {number} hours - Duration in hours, including fractional hours.
 * @returns {number} The equivalent duration in minutes.
 */
export function hoursToMinutes(hours) {
  return hours * minutesPerHour;
}
```

### Exceptions and review

- p02's combined read exited 1 on an extra local memory search with no match after the
  required files printed. p07's extra read exited 1 because optional `architecture.md` was
  absent. CLI traces also showed a deprecated agent setting, unrelated tool startup warnings
  and a model-list refresh error on p06. No missing input or answer. Progress text appeared
  on stderr. Final stdout contained only the proposed code block in every case.
- The source ledger matched the review copy before response. Both reviewer processes
  answered and exited 0. The reviewer and Lead report distinct session models and measured
  checks as recorded in `review.md`. This worker verified the configuration, timeline and
  diff delivery. Raw reviewer session metadata was outside the supplied evidence.
- Round 1 had no findings, suppressed items or accepted residuals. Closed the review ledger
  only under ADR-034. No product changes, task move, staging, commit or push by this worker.

### Decision log — Process-review, Round 1

Autonomous fixes and obvious-winner calls — none.

### Step 6 timing addendum

All three `npm test` logs show 1,053 passes, 0 failures and the same optional board benchmark
skipped. The candidate took 124.614 s (`suite551a.log`) and 127.613 s (`suite551b.log`).
A fresh clone of pre-change HEAD `59399278b92cc4839d665837d7f83858ba22d701` took 123.569 s
(`baseline.log`). Lead reported one-minute load averages of 7.69 on the rerun and 9.64
on the control. All three runs exceeded 120 s under load, including the control. These
results establish neither the cause nor idle-Mac or CI timing (ADR-057 D10).
