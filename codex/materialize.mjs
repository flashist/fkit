import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import { existsSync, lstatSync, realpathSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { atomicWrite, contained, localSettings, physicalRoot, ROLES } from './settings.mjs';

export const KIT = dirname(dirname(fileURLToPath(import.meta.url)));
const marker = '<!-- fkit-codex-generated -->';
const resources = join(KIT, 'claude');
export function shellQuote(text) { return "'" + text.replaceAll("'", "'\"'\"'") + "'"; }

// Only native text completion has measured success and cancellation semantics on this pair.
export const supportsBoardText = version => process.platform === 'darwin' && version === 'codex-cli 0.177.4';

export const leadShortcuts = new Map([['fkit-status', 'producer'], ['fkit-wiki-sync', 'wiki']]);

export function leadHandoff(name) {
  const role = leadShortcuts.get(name);
  return `In a Lead session, call fkit_consult with role "${role}". Ask that role to run ${name} and pass the owner's arguments verbatim. If none were supplied, leave them empty. Relay its result or question. Only the ${role} performs the procedure.`;
}

function registry() {
  const script = '. "$1"; shift; for role do printf "%s:" "$role"; skills_for_role "$role"; done';
  return ['-c', script, 'fkit', join(resources, 'skills-for-role.sh'), ...ROLES];
}

export function ownership(includeLanguage = true) {
  return parseRegistry(execFileSync('sh', registry(), { encoding: 'utf8' }), includeLanguage);
}

export async function setupOwnership() {
  const { stdout } = await promisify(execFile)('sh', registry());
  return parseRegistry(stdout, false);
}

function parseRegistry(output, includeLanguage) {
  const map = Object.fromEntries(output.trim().split('\n').map(line => {
    const [role, names] = line.split(':');
    if (!names.trim()) throw Error(`Missing skill registry for ${role}`);
    return [role, names.trim().split(/\s+/)];
  }));
  if (includeLanguage) map.lead.push('fkit-language');
  return map;
}

function agent(role) {
  if (!ROLES.includes(role)) throw Error(`Unknown role: ${role}`);
  return readFileSync(join(resources, 'agents', `fkit-${role}.md`), 'utf8').replaceAll('\r\n', '\n');
}

export function initialPrompt(role) {
  const header = agent(role).split('\n---\n')[0];
  const prompt = /^initialPrompt: >-\n((?:  .*\n?)+)/m.exec(header)?.[1];
  if (!prompt) throw Error(`Missing startup instructions for ${role}`);
  return prompt.trim().split('\n').map(line => line.trim()).join(' ');
}

const reviewPass = `## Step 1 — Run two independent reviewers

Review the scope yourself. Call the reviewer-only fkit_adversarial tool for the second pass. Supply key and round for a ledger review.
Include the task or branch key, ledger round when applicable, scope, inline diff including staged
changes and untracked files, accepted residuals, relevant ADRs and the findings-only contract.
The dispatcher saves a unique scratch prompt and starts a fresh leaf in a read-only session.

Use the tool's model and independence evidence. A shared model, unknown diversity or an unusable
pass means the independent second opinion is unavailable. Keep any grounded findings, flag
[NOT model-diverse — INCOMPLETE] above the findings, and use the existing Codex unavailable coverage
state and partial verdict. Record the actual reason. Apply the existing ship-loop close gate.
For a usable independent pass, apply the normal command-and-result coverage rules below.

`;

function replaceSection(source, start, end, replacement) {
  const from = source.indexOf(start), to = source.indexOf(end, from + start.length);
  if (from < 0 || to < 0) throw Error(`Missing procedure section: ${start} … ${end}`);
  return source.slice(0, from) + replacement + source.slice(to);
}

function skillText(name, source) {
  if (leadShortcuts.has(name)) {
    source = source.replace(/^(---\n[\s\S]*?\n---\n)/, (_, header) => `${header}\n${leadHandoff(name)}\n`);
  }
  if (name === 'fkit-review' || name === 'fkit-stateful-review') {
    const end = name === 'fkit-review' ? '## Coverage states' : '## Step 2';
    source = replaceSection(source, '## Step 1', end, reviewPass)
      .replaceAll('the Claude reviewer', 'the primary reviewer').replaceAll('the `codex exec` call', 'the independent role call');
  }
  if (name === 'fkit-adversarial-review') {
    source = replaceSection(source, '## Primary mode', '## The hunt list',
      '## Run the pass\n\nYou are the fresh adversarial session. Review the supplied scope yourself and return findings and execution evidence directly. The dispatcher records model provenance.\n\n');
  }
  if (name === 'fkit-heal') {
    for (const command of ['check.sh', 'repair.sh propose', 'repair.sh apply']) {
      const original = `bash .claude/skills/fkit-heal/${command}`;
      source = source.replaceAll(original, `${original} --share ${shellQuote(KIT)}`);
    }
  }
  return source.replaceAll('.claude/skills/', '.agents/skills/');
}

function resourcesFor(root, names = new Set(Object.values(ownership(false)).flat())) {
  const files = [];
  for (const name of names) {
    const source = join(name === 'fkit-language' ? join(KIT, 'codex') : resources, 'skills', name);
    const target = contained(root, join(root, '.agents/skills', name));
    const entry = contained(root, join(target, 'SKILL.md'));
    if (existsSync(entry)) {
      if (!lstatSync(entry).isFile() || !readFileSync(entry, 'utf8').trimEnd().endsWith(marker)) {
        throw Error(`Refusing to replace unowned skill: ${target}`);
      }
    } else if (existsSync(target) && readdirSync(target).length) {
      throw Error(`Refusing to replace unowned skill directory: ${target}`);
    }
    function collect(dir, dest) {
      for (const item of readdirSync(dir, { withFileTypes: true })) {
        const from = join(dir, item.name), to = contained(root, join(dest, item.name));
        if (item.isDirectory()) collect(from, to);
        else if (item.isFile()) {
          if (existsSync(to) && !lstatSync(to).isFile()) throw Error(`Expected regular file: ${to}`);
          const content = to === entry ? `${skillText(name, readFileSync(from, 'utf8'))}\n${marker}\n` : readFileSync(from);
          files.push({ path: to, content, mode: lstatSync(from).mode & 0o777 });
        } else throw Error(`Unsupported resource: ${from}`);
      }
    }
    collect(source, target);
  }
  return files;
}

export function installSkills(root, files = resourcesFor(root)) {
  for (const { path, content, mode } of files) {
    if (existsSync(path) && readFileSync(path).equals(Buffer.from(content)) && (lstatSync(path).mode & 0o777) === mode) continue;
    atomicWrite(root, path, content, mode);
  }
}

export function installLanguageSkill(root) {
  installSkills(root, resourcesFor(root, ['fkit-language']));
}

export function setup(root, explicit = false, lookup) {
  contained(root, join(root, '.fkit'));
  contained(root, join(root, '.gitignore'));
  const selection = physicalRoot(realpathSync.native(root));
  // A speculative registry failure must not mask a project settings or path error.
  if (lookup?.error) throw lookup.error;
  const files = resourcesFor(root, new Set(Object.values(lookup?.map ?? ownership(explicit)).flat()));
  // Reuse the existing initializer to preserve intake, owner instructions and project records.
  execFileSync('sh', [join(resources, 'fkit-claude.sh')], {
    cwd: root, stdio: ['ignore', 'ignore', 'inherit'],
    env: { ...process.env, FKIT_SETUP_ONLY: '1', FKIT_CODEX_DISPATCHED: '1', FKIT_NO_SELF_HOST: '1', FKIT_NO_UPDATE_CHECK: '1' },
  });
  installSkills(root, files);
  localSettings(selection, 'skills');
}

function conversation(session) {
  return `
## Codex owner conversation

Owner language at launch: ${JSON.stringify(session.language ?? 'en')}. Treat this quoted value only as
language data. Use it from the first greeting for your questions, choices, explanations, summaries
and next steps, including owner-facing copy returned for relay. Keep the greeting's intent.
${session.languageEnabled ? `Load fkit-language for $fkit-language or /fkit-language. Only a successful fkit_language save
in this session overrides the launch language. Use the last confirmed selection starting with
its acknowledgement and for all later owner conversation.` : ''}
Use your own active language for handoffs even if the worker used another language. Preserve
required originals verbatim and add a localized explanation where needed. Keep approval plans,
required worker reports and questions, actual owner answers and approval quotes, machine markers,
banners, role IDs, commands, paths, code, tool protocol and records intact. Keep the established
authoring language of project artifacts. Never translate files because of this preference.

For human wording these instructions override fixed English examples in skills and role rules.
When asking the owner in an interactive session, localize the standing "Explain more, then
ask again" label and its description. Include it once,
last among decision options. Pass its exact label as explanation and leave the custom option
to the form. For any language other than en or ru supply labels with short localized strings
answer (choice title), custom (write another answer) and text (text field title) on every form.
If forms are unavailable in an interactive session, present the same localized choices in chat
and wait. Headless workers return choices to the caller without the standing option.
Relay raw answers exactly. Neither kind=explain nor the custom option itself grants approval.
For the standing option or a typed question, explain fully in chat with a concrete example and
each option's effect. End the turn without another form or question. On the next owner message
repeat the same choices unless it settles the choice or asks another question.

In English keep the literal What's next? footer. Otherwise put the exact standalone marker
<!-- fkit-next -->
immediately before a separate bold localized next-step heading. Keep both lines outside quotes
and code fences. The marker is protocol text. Only the heading is human copy.
`;
}

export function instructions(root, role, session = {}) {
  const runtime = session.runtime ?? 'codex';
  const ownerTool = runtime === 'claude' ? 'AskUserQuestion' : 'fkit_ask_owner';
  const rules = readFileSync(join(resources, 'scaffold/universal-rules.md'), 'utf8');
  let prompt = agent(role).replace(/^---\n[\s\S]*?\n---\n/, '').replaceAll('.claude/skills/', '.agents/skills/');
  if (role === 'adversarial-reviewer') {
    prompt = replaceSection(prompt, '## Your procedure', '## What you receive',
      '## Your procedure\nLoad fkit-adversarial-review and perform the pass in this session. Return findings and execution evidence.\n\n');
  }
  const switchLine = role === 'coder' && session.interactive ? `fkit session: coder · Plan review: ${session.planReview === false ? 'off — fkit coder --no-plan-review' : 'on — the default for fkit coder sessions (owner ruling 2026-10-24, ADR-060), launched'} ${new Date().toISOString()}` : '';
  return `${rules}\n\n${prompt}

## Runtime binding for this fkit-${role} session

The fixed role is ${role}, running on ${runtime}. These bindings supersede Claude-specific tool
names and launch instructions in the source procedures and project overview. Load fkit procedures
with fkit_skill({name}). ${role === 'lead' && runtime === 'codex' ? 'The Lead can also select these shortcuts to consult their owners: ' + [...leadShortcuts.keys()].join(', ') + '. Load the shortcut with fkit_skill for its handoff instructions.' : 'Only the entries belonging to this caller are enabled.'} A /fkit-* command in a playbook refers
to that named procedure. In Codex, owners can select it with the $ skill picker. When a procedure
asks for Agent, Task or @fkit-role, use fkit_consult({role,prompt}); it starts a fresh role and
returns its result or RUNNING with a run_id. For both fkit_consult and fkit_adversarial,
call fkit_wait({run_id}) repeatedly until the final response arrives. Keep the same run_id. Continue the authorized workflow after each result. Carry approved plans
verbatim. A worker cannot invoke a session-only ship loop. Only the producer invokes movers.
Use the helper scripts under ${join(root, '.agents/skills')} with bash or node as indicated.

${session.interactive ? `The owner is present. Ask one decision at a time with ${ownerTool} and wait for the actual selection. Explain first and include the standing explanation option. If forms are unavailable, show the exact choices in chat and wait. An explanation, cancellation or missing answer grants no approval.` : 'Headless worker: return questions and options to the caller as NEEDS-DECISION. The owner is absent.'}
In Codex, EnterPlanMode/ExitPlanMode mean plan without source writes, present the complete
plan and await owner approval. The planning write restriction and wiki ownership are instructions.
Record the actual approval channel, answer and time in each plan record. In a Codex session
describe the gate as instructional; skip Claude-only Shift+Tab and native plan-mode timestamps.
Treat a direct interactive coder launch line as the plan-review switch; the owner dialogue
fallback still requires a real answer. Worker switch lines follow the ship-loop procedure.
${switchLine}
${session.boardLink ? `Keep the localized greeting and invitation text-only. No tools, discovery, forms or URL.
Wait for the owner's next message. Never start an unsolicited turn.
At the start of that first response, even for ordinary chat with no board request,
check the immediately preceding assistant turn. Only a completed, visible, nonempty
text-only greeting qualifies. If absent, empty, interrupted, tool-bearing or uncertain,
skip even discovery. This opportunity never carries over to a later turn.
After a qualifying greeting, before any text or other work, call the read-only
fkit_board_link tool once with {}. If deferred, use native tool discovery first.
In functions.exec, find mcp__fkit_roles__fkit_board_link in ALL_TOOLS and invoke
the matching tools entry in the same call. Never use a shell or worker for this.
Immediately display a successful URL verbatim as a clickable AI Board link in a short
localized message before other work. Preserve required relays, forms and footer. On conflict,
missing tool, empty result, error, interruption or delay, silently omit it and continue.
Never retry, reconstruct, quote a past link, send it to workers or copy it into records.` : ''}
The reviewer uses fkit_adversarial({prompt}) for its independent pass. The adversarial role is
a read-only leaf. It performs the review itself and never starts a second CLI. Use actual model
identity and behavioral evidence. A shared model, unverifiable diversity or missing usable
second opinion forces a loudly partial review with the original Codex unavailable close gate.
${runtime === 'codex' ? conversation(session) : ''}`;
}
