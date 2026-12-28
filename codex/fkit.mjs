#!/usr/bin/env node
import { execFile, spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash, randomUUID } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { EFFORTS, ROLES, RUNTIMES, atomicWrite, contained, effectiveSettings, hasSettings, loadSettings, localSettings, physicalRoot, saveSettings, validateSettings } from './settings.mjs';
import { claudeArgs, claudeResult } from './claude.mjs';
import { KIT, initialPrompt, instructions, installLanguageSkill, leadShortcuts, ownership, setup, setupOwnership, shellQuote, shipPolicy, supportsBoardText } from './materialize.mjs';
import { diagnosticBoundary, isolatedRoot } from './owner-form-observer.mjs';
import { canChooseLanguage, readLanguage } from './owner-language.mjs';
import { checkCarry, consultChain } from './consult.mjs';
import { effortAnswer, effortChoices, modelAnswer, modelCatalog, printCatalog, reviewSettings, validateEfforts } from './models.mjs';
import { codexPreparationFailure, runCodexConsult } from './consult-runner.mjs';
import { registerTimelineInstance, shellTimelineParent, startConsultTimeline, timelineParent } from './consult-timeline.mjs';

const HELP = `Usage: fkit [role] [--root PATH] [--exec PROMPT | --prompt-file PATH] [--preview]
       fkit configure --runtime codex|claude [--model ID | --runtime-default]
                      [--effort LEVEL|default] [--role-effort ROLE=LEVEL|default|inherit]
                      [--role-runtime ROLE=RUNTIME] [--role-model ROLE=ID] [--root PATH]
       fkit settings [--auto-board off|on] [--root PATH]
       fkit setup | models [--root PATH]
       fkit board | update
       fkit consult ROLE --prompt-file PATH [--root PATH]
       fkit coder [--no-plan-review | --plan-review] [--root PATH]

Roles: ${ROLES.join(', ')}
Aliases: adv, adversarial → adversarial-reviewer.
Uses the existing CLI login and project model settings when available.
With no settings every role uses Codex. Bare fkit opens Lead directly.
In a fresh project, bare fkit runs intake and opens Lead after successful initiation.
Use fkit <role> to open that role directly.
--exec runs headlessly; --prompt-file reads a task from a file (headless).
--preview shows the role's settings and controls without opening a session.
Coder sessions review plans by default; --no-plan-review opts out for that session.
configure with no model flags interviews you; --runtime-default follows the selected CLI default.
Effort choices follow the selected Codex model; default follows the CLI, role inherit uses the project effort.
--runtime on a launch changes only the root session; child settings remain saved.
models lists the Codex catalog; Claude accepts exact IDs or its CLI default.
Automatic board defaults on per checkout. Only macOS Codex CLI 0.177.4 can join
after a confirmed text-only turn, including a role greeting. Hook trust is unchanged.
Use settings --auto-board off to disable future joins. Use fkit board for manual access.
Anyone on local loopback can read all registered projects without authentication.
Local settings live in .fkit/model-settings.json.
`;

function parse(argv) {
  if (argv[0] === '--runtime' && argv.length >= 2) argv.push(...argv.splice(0, 2));
  const result = { command: 'launch', role: null, root: process.cwd(), overrides: [], runtimeOverrides: [], effortOverrides: [] };
  if (argv[0] && !argv[0].startsWith('-')) {
    const first = argv.shift();
    if (['adv', 'adversarial'].includes(first)) result.role = 'adversarial-reviewer';
    else if (ROLES.includes(first)) result.role = first;
    else if (['configure', 'settings', 'setup', 'models', 'consult'].includes(first)) result.command = first;
    else throw Error(`Unknown role or command: ${first}`);
  }
  if (result.command === 'consult') result.role = argv.shift();
  if (['adv', 'adversarial'].includes(result.role)) result.role = 'adversarial-reviewer';
  let invalidLaunchValue;
  result.roots = [];
  while (argv.length) {
    const flag = argv.shift();
    if (result.command === 'settings') {
      if (['--help', '-h'].includes(flag) && !argv.length && !result.roots.length && !result.autoBoard) {
        result.help = true;
        return result;
      }
      if (flag === '--auto-board' && !result.autoBoard && ['off', 'on'].includes(argv[0])) {
        result.autoBoard = argv.shift();
        continue;
      }
      if (flag !== '--root' || result.roots.length || !argv[0] || argv[0].startsWith('-')) {
        throw Error('Expected settings [--auto-board off|on] [--root PATH]');
      }
    }
    if (['--help', '-h'].includes(flag)) { result.help = true; continue; }
    if (flag === '--diagnose-owner-form') {
      if (result.diagnoseOwnerForm) throw Error('Duplicate diagnostic option');
      result.diagnoseOwnerForm = true;
      continue;
    }
    if (['--no-plan-review', '--plan-review'].includes(flag)) { result[flag.slice(2)] = true; continue; }
    if (['--preview', '--runtime-default'].includes(flag)) { result[flag.slice(2)] = true; continue; }
    if (!['--root', '--exec', '--prompt-file', '--model', '--role-model', '--runtime', '--role-runtime', '--effort', '--role-effort'].includes(flag)) throw Error(`Unknown option: ${flag}`);
    if (!argv.length) throw Error(`Missing value for ${flag}`);
    const value = argv.shift();
    if (value === '--diagnose-owner-form' && flag !== '--exec') throw Error(`Missing value for ${flag}`);
    if ((flag === '--root' || flag === '--prompt-file') && !value) invalidLaunchValue = `Missing value for ${flag}`;
    if (flag === '--runtime' && !RUNTIMES.includes(value)) invalidLaunchValue = 'Runtime must be codex or claude';
    if (flag === '--root') result.roots.push(value);
    if (flag === '--role-model') result.overrides.push(value);
    else if (flag === '--role-effort') result.effortOverrides.push(value);
    else if (flag === '--role-runtime') result.runtimeOverrides.push(value);
    else result[flag.slice(2)] = value;
  }
  if (invalidLaunchValue && result.command === 'launch' && !result.role && !result.help && !result.preview &&
      result.exec === undefined && !result['prompt-file']) throw Error(invalidLaunchValue);
  if (result.command === 'settings') result.selection = physicalRoot(result.root);
  result.root = resolve(result.root);
  if (result.role && !ROLES.includes(result.role)) throw Error(`Unknown role: ${result.role}`);
  if (result.command === 'consult' && !result.role) throw Error('consult needs a role');
  if (result.runtime !== undefined && !RUNTIMES.includes(result.runtime)) throw Error('Runtime must be codex or claude');
  if (result['no-plan-review'] && result['plan-review']) throw Error('Choose --no-plan-review or --plan-review; plan review is on by default');
  if ((result['no-plan-review'] || result['plan-review']) && (result.command !== 'launch' || result.role !== 'coder' || result.exec !== undefined || result['prompt-file'])) throw Error('Session plan-review flags require an interactive coder launch; headless plans use skill arguments or the driver switch line');
  if (result.exec !== undefined && result['prompt-file']) throw Error('Choose --exec or --prompt-file');
  if (result.command !== 'configure' && (result.model !== undefined || result['runtime-default'] || result.overrides.length || result.runtimeOverrides.length || result.effort !== undefined || result.effortOverrides.length)) throw Error('Model/effort selection flags belong to configure; use saved role settings for launches');
  if (result.runtime !== undefined && !['configure', 'launch'].includes(result.command)) throw Error('--runtime belongs to configure or a direct launch');
  if (result.model !== undefined && result['runtime-default']) throw Error('Choose --model or --runtime-default');
  if (result.command === 'configure' && (result.exec !== undefined || result['prompt-file'] || result.preview)) throw Error('configure does not accept task/preview options');
  if (['settings', 'setup', 'models'].includes(result.command) && (result.role || result.exec !== undefined || result['prompt-file'] || result.preview)) throw Error(`${result.command} does not accept task/preview options`);
  return result;
}

async function configure(options) {
  const hadSettings = hasSettings(options.root);
  let value = hadSettings ? loadSettings(options.root) : { schemaVersion: 1, default: { runtime: options.runtime ?? 'codex', model: null }, roles: {} };
  value = structuredClone(value);
  if (options.runtime && options.runtime !== value.default.runtime) {
    const previousRoles = Object.fromEntries(Object.keys(value.roles).map(role => [role, effectiveSettings(value, role)]));
    value.default = { runtime: options.runtime, model: null };
    value.roles = previousRoles;
  }
  if (options.model !== undefined) value.default.model = options.model;
  else if (options['runtime-default']) delete value.default.model;
  for (const item of options.runtimeOverrides ?? []) {
    const [role, runtime, extra] = item.split('=');
    if (!ROLES.includes(role) || !RUNTIMES.includes(runtime) || extra !== undefined) throw Error('Expected --role-runtime ROLE=codex|claude');
    const prior = effectiveSettings(value, role);
    if (prior.runtime !== runtime) value.roles[role] = { runtime, model: null };
  }
  for (const item of options.overrides) {
    const index = item.indexOf('=');
    if (index < 1 || index === item.length - 1) throw Error('Expected --role-model ROLE=ID (use ROLE=inherit to remove an override)');
    const role = item.slice(0, index), model = item.slice(index + 1);
    if (!ROLES.includes(role)) throw Error(`Unknown role: ${role}`);
    if (model === 'inherit') {
      if (value.roles[role]) delete value.roles[role].model;
      if (value.roles[role]?.runtime && value.roles[role].runtime !== value.default.runtime) value.roles[role].model = null;
    }
    else value.roles[role] = { ...value.roles[role], model: model === 'default' ? null : model };
  }
  if (options.effort !== undefined) {
    const effort = effortAnswer(options.effort, undefined, EFFORTS);
    if (effort === undefined) throw Error('--effort needs a level or default');
    if (effort === null) delete value.default.reasoningEffort;
    else value.default.reasoningEffort = effort;
  }
  for (const item of options.effortOverrides ?? []) {
    const [role, answer, extra] = item.split('=');
    if (!ROLES.includes(role) || !answer || extra !== undefined) throw Error('Expected --role-effort ROLE=LEVEL|default|inherit');
    const effort = effortAnswer(answer, undefined, EFFORTS, true);
    if (effort === undefined) {
      if (value.roles[role]) delete value.roles[role].reasoningEffort;
    } else value.roles[role] = { ...value.roles[role], reasoningEffort: effort };
  }
  const interactive = options.model === undefined && !options['runtime-default'] && !options.overrides.length && !options.runtimeOverrides?.length && options.effort === undefined && !options.effortOverrides?.length;
  if (interactive && (!stdin.isTTY || !stdout.isTTY)) throw Error('Noninteractive configure requires --model ID, --runtime-default or effort/role flags');
  const needsCatalog = interactive || ROLES.some(role => effectiveSettings(value, role).runtime === 'codex' && effectiveSettings(value, role).reasoningEffort != null);
  const catalog = needsCatalog && ROLES.some(role => effectiveSettings(value, role).runtime === 'codex') ? modelCatalog() : { models: [], available: false };
  if (interactive) {
    const confirmed = await configurationQuestions(async question => {
      await interviewSettings(value, catalog, question);
      validateSettings(value);
      validateEfforts(value, catalog.models);
      printSettings(reviewSettings(value));
      return (await question('Save these settings? [y/N] ')).trim().toLowerCase() === 'y';
    });
    if (!confirmed) { console.log('Settings unchanged.'); return false; }
  }
  // CLI-managed local state must remain private even when configure precedes scaffold setup.
  const gi = contained(options.root, join(options.root, '.gitignore'));
  const text = existsSync(gi) ? readFileSync(gi, 'utf8') : '';
  validateSettings(value);
  validateEfforts(value, catalog.models);
  if (!text.split('\n').includes('.fkit/')) atomicWrite(options.root, gi, `${text}\n# fkit local model/runtime state\n.fkit/\n`);
  saveSettings(options.root, value);
  printSettings(reviewSettings(value));
  console.log('Saved. Model IDs go to their selected CLI; account availability is checked when invoked.');
  return true;
}

async function configurationQuestions(body) {
  const rl = createInterface({ input: stdin, output: stdout });
  let failure, rejectPending;
  const interrupt = () => {
    failure = Object.assign(Error('Configuration interrupted; settings unchanged.'), { exitCode: 130 });
    rejectPending?.(failure);
    rl.close();
  };
  rl.on('SIGINT', interrupt);
  process.on('SIGINT', interrupt);
  rl.on('close', () => {
    failure ??= Error('Configuration cancelled at end of input; settings unchanged.');
    rejectPending?.(failure);
  });
  try {
    return await body(text => new Promise((resolve, reject) => {
      if (failure) { reject(failure); return; }
      rejectPending = reject;
      rl.question(text).then(answer => { rejectPending = undefined; resolve(answer); }, reject);
    }));
  } finally {
    rejectPending = undefined;
    rl.close();
    process.removeListener('SIGINT', interrupt);
  }
}

export async function interviewSettings(value, catalog, question) {
  if (value.default.runtime === 'codex') printCatalog(catalog);
  const model = await question(`Default ${value.default.runtime} model ID [${value.default.model ?? 'runtime default'}; blank keeps it]: `);
  value.default.model = modelAnswer(model, value.default.model ?? null, value.default.runtime === 'codex' ? catalog.models : []);
  if (value.default.runtime === 'codex') {
    const effort = await askEffort(value.default, value.default.reasoningEffort, catalog.models, question, 'Default');
    if (effort === undefined) delete value.default.reasoningEffort;
    else value.default.reasoningEffort = effort;
  }
  if ((await question('Customize models or effort for individual roles? [y/N] ')).trim().toLowerCase() !== 'y') return;
  while (true) {
    console.log('\nRoles available to customize:');
    ROLES.forEach((role, index) => console.log(`${index + 1}. ${role}`));
    console.log('0. Done — review and save');
    const selection = (await question('Roles to customize [numbers or names, separated by spaces or commas; 0/done or blank finishes]: ')).trim();
    if (!selection || ['0', 'done'].includes(selection.toLowerCase())) return;
    const selected = selection.split(/[\s,]+/).filter(Boolean)
      .map(answer => /^\d+$/.test(answer) ? ROLES[Number(answer) - 1] : answer);
    if (selected.some(role => !ROLES.includes(role))) throw Error('Invalid role selection; choose a listed number or role name; settings unchanged');
    for (const role of new Set(selected)) {
      const runtime = effectiveSettings(value, role).runtime;
      if (runtime === 'codex') {
        console.log(`\n${role} model choices:`);
        printCatalog(catalog);
      }
      const answer = (await question(`${role} model [${runtime === 'codex' ? 'number or exact ID; ' : ''}blank keeps ${value.roles[role] && 'model' in value.roles[role] ? value.roles[role].model ?? 'runtime default' : 'inherited'}; default follows CLI; inherit removes override]: `)).trim();
      if (answer === 'inherit') {
        if (value.roles[role]) delete value.roles[role].model;
        if (runtime !== value.default.runtime) value.roles[role].model = null;
      }
      else if (answer) value.roles[role] = { ...value.roles[role], model: modelAnswer(answer, value.roles[role]?.model, effectiveSettings(value, role).runtime === 'codex' ? catalog.models : []) };
      const resolved = effectiveSettings(value, role);
      if (resolved.runtime !== 'codex') continue;
      const effort = await askEffort(resolved, value.roles[role]?.reasoningEffort, catalog.models, question, role, true);
      if (effort === undefined) {
        if (value.roles[role]) delete value.roles[role].reasoningEffort;
      } else value.roles[role] = { ...value.roles[role], reasoningEffort: effort };
    }
  }
}

async function askEffort(choice, previous, models, question, label, role = false) {
  const supported = effortChoices(choice.model, models);
  const choices = supported ?? EFFORTS;
  console.log(`\n${label} reasoning effort${supported ? '' : ' (model support unknown; checked by Codex when invoked)'}:`);
  if (choices.length) choices.forEach((effort, index) => console.log(`${index + 1}. ${effort}`));
  else console.log('default only');
  return effortAnswer(await question(`${label} effort [number or name; ${previous === undefined ? role ? `inherited: ${choice.reasoningEffort ?? 'runtime default'}` : 'runtime default' : previous ?? 'runtime default'}; blank keeps it; default follows CLI${role ? '; inherit uses project effort' : ''}]: `), previous, choices, role);
}

function printSettings(value) {
  for (const role of ROLES) {
    const effective = effectiveSettings(value, role);
    console.log(`${role}: ${effective.runtime} / ${effective.model ?? '(runtime default)'}${effective.runtime === 'codex' ? ` / effort: ${effective.reasoningEffort ?? '(runtime default)'}` : ''}${value.roles[role] ? ' [role override]' : ' [default]'}`);
  }
  console.log('Choose a different model for adversarial-reviewer. Reviews with a shared or unverified model are partial.');
}

export function requireCliVersion(output) {
  const match = /^codex-cli (\d+)\.(\d+)\.(\d+)([^\s]*)/m.exec(output);
  const version = match?.slice(1, 4).map(Number);
  if (!version || (version[0] === 0 && version[1] < 165) || match[4]) throw Error('Codex CLI 0.165.0 or newer stable is required for this runtime. Update Codex, then retry.');
}

function leafRestrictions(root) {
  // A read-only shell cannot constrain a third-party MCP server with its own write privileges.
  const flags = ['-c', 'features.apps=false', '-c', 'features.plugins=false'];
  const result = spawnSync('codex', [...flags, 'mcp', 'list', '--json'], { cwd: root, encoding: 'utf8', timeout: 10000 });
  if (result.status !== 0) throw Error('Cannot inspect enabled MCP servers for the read-only reviewer.');
  for (const server of JSON.parse(result.stdout)) {
    if (server.enabled === false || server.name === 'fkit_roles') continue;
    if (!/^[A-Za-z0-9_-]+$/.test(server.name)) throw Error('Cannot safely scope an external MCP server name.');
    flags.push('-c', `mcp_servers.${server.name}.enabled=false`);
  }
  return flags;
}

export function launchArgs(root, role, value, prompt, headless, chain = [role], runId = randomUUID(), controls = {}) {
  const resolved = effectiveSettings(value, role);
  const session = { interactive: !headless && chain.length === 1, planReview: controls.planReview !== false, runtime: resolved.runtime };
  session.runId = runId;
  session.shipParent = controls.shipParent;
  if (controls.diagnoseOwnerForm && (role !== 'lead' || !session.interactive || chain[0] !== role ||
      resolved.runtime !== 'codex' || controls.timelineParent || controls.shipParent || controls.board ||
      !isolatedRoot(root, diagnosticBoundary()))) throw Error('Private owner form diagnostics unavailable');
  if (resolved.runtime === 'claude') return claudeArgs(root, role, resolved, prompt, headless, chain, runId, instructions(root, role, session));
  const mode = headless ? 'headless' : 'interactive';
  session.boardLink = role === 'lead' && session.interactive && supportsBoardText(controls.board?.version);
  const language = readLanguage(root);
  if (controls.diagnoseOwnerForm && (!language.available || language.language !== 'en')) throw Error('The synthetic form requires English');
  session.language = language.language;
  session.languageEnabled = canChooseLanguage(role, resolved.runtime, mode, chain);
  if (session.languageEnabled) installLanguageSkill(root);
  const map = ownership();
  const skillConfig = [...new Set(Object.values(map).flat())].map(name => ({
    path: join(root, '.agents/skills', name, 'SKILL.md'),
    enabled: name === 'fkit-language' ? session.languageEnabled : map[role].includes(name) || (role === 'lead' && leadShortcuts.has(name)),
  }));
  const tomlSkills = `[${skillConfig.map(s => `{path=${JSON.stringify(s.path)},enabled=${s.enabled}}`).join(',')}]`;
  const args = headless ? ['exec'] : [];
  args.push('--cd', root);
  const automaticApproval = headless && role === 'producer';
  if (!automaticApproval) args.push('--sandbox', role === 'adversarial-reviewer' ? 'read-only' : 'workspace-write');
  if (!headless) args.push('--ask-for-approval', role === 'adversarial-reviewer' ? 'never' : 'on-request');
  if (headless && role === 'adversarial-reviewer') args.push('-c', 'approval_policy="never"');
  // Terminal movers need protected Git writes; each headless producer exception still goes to review.
  if (automaticApproval) args.push('--approve-for-me');
  if (resolved.model !== null) args.push('--model', resolved.model);
  if (resolved.reasoningEffort) args.push('-c', `model_reasoning_effort=${JSON.stringify(resolved.reasoningEffort)}`);
  args.push('-c', `developer_instructions=${JSON.stringify(instructions(root, role, session))}`, '-c', 'features.multi_agent=false', '-c', 'agents.enabled=false', '-c', `skills.config=${tomlSkills}`);
  if (!headless && role !== 'adversarial-reviewer') {
    const command = `node ${shellQuote(join(KIT, 'codex/hook.mjs'))} ${role}`;
    args.push('-c', `hooks.PreToolUse=[{matcher="Skill|spawn_agent|Agent|Task",hooks=[{type="command",command=${JSON.stringify(command)}}]}]`);
    // The hook stays stable across runs so its trust decision can be reused.
    const stopCommand = `node ${shellQuote(join(KIT, 'codex/hook.mjs'))} ${role} stop`;
    args.push('-c', `hooks.Stop=[{hooks=[{type="command",command=${JSON.stringify(stopCommand)}}]}]`);
  }
  const parent = controls.timelineParent ?? { kind: 'session', id: runId };
  const launch = { ...resolved, shipPolicy, shipParent: session.shipParent };
  if (controls.diagnoseOwnerForm) launch.diagnoseOwnerForm = true;
  const serverArgs = [join(KIT, 'codex/server.mjs'), root, role, JSON.stringify(chain), mode, runId, JSON.stringify(launch), JSON.stringify(parent), session.language];
  if (session.boardLink) {
    serverArgs.push(JSON.stringify(controls.board));
    args.push('-c', 'mcp_servers.fkit_roles.tools.fkit_board_link.approval_mode="approve"');
  }
  args.push('-c', `mcp_servers.fkit_roles.command=${JSON.stringify(process.execPath)}`, '-c', `mcp_servers.fkit_roles.args=${JSON.stringify(serverArgs)}`, '-c', 'mcp_servers.fkit_roles.tool_timeout_sec=660', '-c', 'mcp_servers.fkit_roles.required=true', '-c', 'mcp_servers.fkit_roles.tools.fkit_skill.approval_mode="approve"');
  if (role !== 'adversarial-reviewer') args.push('-c', 'mcp_servers.fkit_roles.tools.fkit_consult.approval_mode="approve"', '-c', 'mcp_servers.fkit_roles.tools.fkit_wait.approval_mode="approve"');
  if (role === 'reviewer') args.push('-c', 'mcp_servers.fkit_roles.tools.fkit_adversarial.approval_mode="approve"');
  if (!headless && chain.length === 1 && role !== 'adversarial-reviewer') args.push('-c', 'mcp_servers.fkit_roles.tools.fkit_ask_owner.approval_mode="approve"');
  if (session.languageEnabled) args.push('-c', 'mcp_servers.fkit_roles.tools.fkit_language.approval_mode="approve"');
  if (role === 'reviewer' || role === 'adversarial-reviewer') args.push('-c', 'features.memories=false');
  if (role === 'adversarial-reviewer') args.push(...leafRestrictions(root));
  if (headless) args.push('--skip-git-repo-check');
  // Inline diffs can exceed OS argument limits; headless tasks use stdin.
  if (headless) args.push('-');
  else args.push('--', `${prompt || initialPrompt(role)} Use the owner conversation language ${JSON.stringify(session.language)} from your first reply.`);
  return args;
}

const probeEnv = { PATH: '/usr/bin:/bin:/usr/sbin:/sbin', LC_ALL: 'C' };

function candidate(options) {
  return process.env.FKIT_CODEX_DISPATCHED === '1' && stdin.isTTY && stdout.isTTY &&
    ['linux', 'darwin'].includes(process.platform) && options.command === 'launch' &&
    !options.preview && options.role !== 'adversarial-reviewer' && options.runtime !== 'claude' &&
    options.exec === undefined && options['prompt-file'] === undefined &&
    options.roots.length <= 1 && (!options.roots.length || options.roots[0] && !options.roots[0].startsWith('-')) &&
    !['FKIT_AIBOARD', 'FKIT_CODEX_CHAIN', 'FKIT_CODEX_ROOT', 'FKIT_CODEX_RUN_ID',
      'FKIT_CODEX_TIMELINE_PARENT', 'CODEX_THREAD_ID', 'CLAUDECODE', 'CLAUDE_CODE_ENTRYPOINT']
      .some(name => Object.hasOwn(process.env, name));
}

// The kit lookup is the entire time budget. A slow filesystem must never delay the role.
async function earlyPins({ root, roots }) {
  let stat, pin;
  const raw = roots[0] ?? '.';
  const path = raw.startsWith('/') ? raw : process.cwd() + '/' + raw;
  const paths = [raw, join(root, 'ai-agents')];
  if (roots.length && raw !== root) paths.push(root);
  try {
    const darwin = process.platform === 'darwin';
    const format = darwin ? ['-f', '%HT:%d:%i'] : ['-c', '%f:%d:%i'];
    stat = spawn('/usr/bin/stat', [...format, ...paths], { env: probeEnv, stdio: ['ignore', 'pipe', 'ignore'] });
    stat.on('error', () => {});
    let output = '';
    stat.stdout.setEncoding('utf8');
    stat.stdout.on('data', chunk => {
      output += chunk;
      if (output.length > 65536) stat.stdout.destroy();
    });
    stat.stdout.on('error', () => {});
    stat.once('close', code => {
      const lines = output.trimEnd().split('\n');
      if (code !== 0 || lines.length !== paths.length || lines.some(line =>
        !(darwin ? /^Directory:\d+:\d+$/ : /^4[0-9a-f]{3}:\d+:\d+$/).test(line))) return;
      const [dir, tree, normalized = dir] = lines.map(line => line.slice(line.indexOf(':') + 1));
      if (dir === normalized) pin = { root, dir, tree, path };
    });
  } catch { /* Optional on hosts without a usable system stat. */ }
  try {
    const lookup = await setupOwnership().then(map => ({ map }), error => ({ error }));
    await new Promise(resolve => setImmediate(resolve));
    return { lookup, pin };
  } finally {
    if (stat) {
      stat.stdout?.destroy();
      if (stat.pid && stat.exitCode === null && !stat.signalCode) stat.kill('SIGKILL');
      stat.unref();
    }
  }
}

function boardProbe(request, signal, initial = false) {
  return new Promise(resolve => {
    if (signal.aborted) return resolve(null);
    const expires = Date.now() + 1800, end = process.hrtime.bigint() + 1800000000n;
    // Synchronous launch work can delay delivery. Only the initial sample may use completion time.
    const child = spawn(process.execPath, ['--max-old-space-size=96', '--input-type=module', '-e',
      `import { observe } from ${JSON.stringify(new URL('./board-session.mjs', import.meta.url).href)};
       process.once("message", input => {
         try {
           const result = observe(input);
           if (Date.now() < ${expires} && process.hrtime.bigint() < ${end}n) process.send(result);
         } catch { process.exit(1) }
       });`], {
      cwd: '/', env: probeEnv, detached: true, stdio: ['ignore', 'ignore', 'ignore', 'ipc'],
    });
    let finished = false;
    const stop = () => finish(null);
    // Give already queued IPC one poll before timing out a blocked launcher.
    const timer = setTimeout(initial ? () => setImmediate(stop) : stop, 1800);
    function finish(result) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      signal.removeEventListener('abort', stop);
      if (child.connected) child.disconnect();
      if (child.pid && child.exitCode === null && !child.signalCode) {
        try { process.kill(-child.pid, 'SIGKILL'); } catch { /* Already exited. */ }
      }
      child.unref();
      resolve(!signal.aborted && (initial || Date.now() < expires && process.hrtime.bigint() < end) ? result : null);
    }
    signal.addEventListener('abort', stop, { once: true });
    child.on('error', stop);
    child.once('close', stop);
    child.once('message', finish);
    child.send(request, error => { if (error) stop(); });
  }).catch(() => null);
}

async function supervised(command, args, options, board, runId, version) {
  const started = Date.now();
  const child = spawn(command, args, options);
  const signals = ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGQUIT'];
  const forward = signal => {
    board.controller.abort();
    if (child.exitCode === null && !child.signalCode) child.kill(signal);
  };
  for (const name of signals) process.on(name, forward);
  try {
    const status = new Promise(resolve => {
      child.once('error', error => resolve({ error }));
      child.once('exit', (status, signal) => resolve({ status, signal }));
    });
    child.once('spawn', () => {
      import('./board-session.mjs').then(({ follow }) => follow({
        ...board, probe: boardProbe, pid: child.pid, launcher: process.pid, runId, started, version,
      })).catch(() => board.controller.abort());
    });
    return await status;
  } finally {
    board.controller.abort();
    for (const name of signals) process.off(name, forward);
  }
}

async function run(root, role, value, prompt, headless, chain, controls, board) {
  const command = effectiveSettings(value, role).runtime;
  const version = board ? await observedPreflight(command) : cliPreflight(command);
  if (command === 'codex') {
    const options = { stdio: 'ignore', timeout: 10000 };
    const status = board
      ? await once(spawn(command, ['login', 'status'], options), 'exit').then(([code]) => code, () => null)
      : spawnSync(command, ['login', 'status'], options).status;
    if (status !== 0) throw Error('Codex is not authenticated. Run codex login, then retry.');
  }
  if (!headless) console.log(`Opening fkit-${role} in ${command}…`);
  const runId = randomUUID();
  if (board && role === 'lead' && supportsBoardText(version)) {
    board.link = true;
    controls = { ...controls, board: { pin: board.pin, model: board.model, version } };
  }
  const args = launchArgs(root, role, value, prompt, headless, chain, runId, controls);
  const env = { ...process.env, FKIT_CODEX_CHAIN: JSON.stringify(chain), FKIT_CODEX_ROOT: root, FKIT_CODEX_RUN_ID: runId };
  if (command === 'codex') env.FKIT_CODEX_TIMELINE_PARENT = JSON.stringify({ kind: 'session', id: runId });
  const result = board ? await supervised(command, args, { cwd: root, stdio: 'inherit', env }, board, runId, version)
    : spawnSync(command, args, { cwd: root, stdio: headless ? command === 'claude' ? ['pipe', 'pipe', 'pipe'] : ['pipe', 'inherit', 'inherit'] : 'inherit', input: headless ? prompt : undefined, env, maxBuffer: 8000000 });
  if (result.error) throw Error(`${command} session failed: ${result.error.message}`);
  if (result.signal) return result.signal === 'SIGINT' ? 130 : 1;
  if (command === 'claude' && headless) { const decoded = claudeResult(result.stdout, result.status); console.log(decoded.output); return decoded.code ?? 1; }
  return result.signal === 'SIGINT' ? 130 : result.status ?? 1;
}

async function runPublicCodexConsult(root, role, value, promptFile, chain, controls) {
  const id = randomUUID();
  const upstream = process.env.FKIT_CODEX_RUN_ID;
  const parent = chain.length > 1 ? shellTimelineParent(process.env) ??
    timelineParent({ kind: 'consult', id: upstream, unrecorded: true }, upstream) : null;
  const registration = parent ? registerTimelineInstance(root, parent) : null;
  const timeline = startConsultTimeline({ root, id, role, parent, registration });
  const job = {};
  for (const stream of [process.stdout, process.stderr]) {
    stream.on('error', error => job.terminate?.(error.code === 'EPIPE' ? 'cancelled' : 'exit-failure'));
  }
  let argv, prompt;
  try {
    prompt = readFileSync(contained(root, resolve(root, promptFile)), 'utf8');
    if (!prompt.trim()) throw Error('Headless task must not be empty');
    checkCarry(root, prompt);
    cliPreflight('codex');
    const auth = spawnSync('codex', ['login', 'status'], { stdio: 'ignore', timeout: 10000 });
    if (auth.status !== 0) throw Error('Codex is not authenticated');
    argv = launchArgs(root, role, value, prompt, true, chain, id, { ...controls, timelineParent: timeline.parent });
  } catch {
    console.error(`Diagnostic: ${codexPreparationFailure(timeline)}`);
    registration?.seal();
    return 1;
  }
  const env = {
    ...process.env, FKIT_CODEX_CHAIN: JSON.stringify(chain), FKIT_CODEX_ROOT: root, FKIT_CODEX_RUN_ID: id,
    FKIT_CODEX_TIMELINE_PARENT: JSON.stringify(timeline.parent),
  };
  let interrupted = false;
  const interrupt = () => { interrupted = true; job.terminate?.('cancelled', 'SIGINT'); };
  process.once('SIGINT', interrupt);
  try {
    const result = await runCodexConsult({ root, argv, prompt, timeline, job, env, cli: true });
    if (result.diagnostic) console.error(`Diagnostic: ${result.diagnostic}`);
    return interrupted || result.signal === 'SIGINT' ? 130 : result.code ?? 1;
  } finally {
    process.off('SIGINT', interrupt);
    registration?.seal();
  }
}

// A slow CLI check must leave the event loop free to receive the initial eligibility reply on time.
async function observedPreflight(command) {
  const probe = await new Promise(resolve => {
    const child = execFile(command, ['--version'], { timeout: 10000 }, (error, stdout) => {
      resolve({ error, stdout, status: error ? 1 : 0 });
    });
    child.stdin?.end();
  });
  return cliPreflight(command, probe);
}

function cliPreflight(command, probe = spawnSync(command, ['--version'], { encoding: 'utf8', timeout: 10000 })) {
  if (probe.error || probe.status !== 0) throw Error(`${command} CLI is unavailable. Install and authenticate that CLI, then retry.`);
  if (command === 'codex') {
    requireCliVersion(probe.stdout);
    return probe.stdout.trim();
  }
}

async function main() {
  const options = parse(process.argv.slice(2));
  const { diagnoseOwnerForm } = options;
  if (diagnoseOwnerForm) {
    if (options.role !== 'lead' || options.help || options.runtime || !candidate(options) ||
        process.env.FKIT_SETUP_ONLY === '1' || !isolatedRoot(options.root, diagnosticBoundary()) ||
        physicalRoot(options.roots[0] ?? '.').root !== options.root ||
        effectiveSettings(loadSettings(options.root), 'lead').runtime !== 'codex') {
      throw Error('Private owner form diagnostics unavailable');
    }
    const language = readLanguage(options.root);
    if (!language.available || language.language !== 'en') throw Error('The synthetic form requires English');
  }
  if (options.help) { console.log(HELP); return; }
  if (options.command === 'models') { const catalog = modelCatalog(); printCatalog(catalog); if (!catalog.available) process.exitCode = 1; return; }
  if (options.command === 'configure') { await configure(options); return; }
  if (options.command === 'setup' || process.env.FKIT_SETUP_ONLY === '1' && options.command === 'launch') { setup(options.root, options.command === 'setup'); console.log('Managed skills and shared project scaffold ready.'); return; }
  if (options.command === 'settings') {
    console.log('Physical project root: ' + options.root);
    try {
      const saved = localSettings(options.selection, options.autoBoard ? 'save' : 'read', options.autoBoard);
      console.log('Automatic board: ' + (saved.value ?? 'on') + (saved.value ? ' [.fkit/auto-board]' : ' [default]'));
    } catch (error) {
      throw Error('Automatic board unavailable. ' + error.message + '. Check permissions, Git ignore rules and .fkit/auto-board (on or off).');
    }
    if (!options.autoBoard) printSettings(reviewSettings(loadSettings(options.root)));
    return;
  }
  const { lookup, pin } = !diagnoseOwnerForm && candidate(options) ? await earlyPins(options) : {};
  const observation = pin && {};
  const loaded = loadSettings(options.root, observation);
  const value = reviewSettings(loaded);
  const role = options.role ?? 'lead';
  const scoped = selected => !options.runtime || effectiveSettings(value, selected).runtime === options.runtime ? value : { ...value, roles: { ...value.roles, [selected]: { runtime: options.runtime, model: null } } };
  if (options.preview) {
    const selected = effectiveSettings(scoped(role), role);
    const mode = options.command === 'launch' && options.exec === undefined && options['prompt-file'] === undefined ? 'interactive' : 'headless';
    const skills = ownership(canChooseLanguage(role, selected.runtime, mode, [role]))[role];
    console.log(JSON.stringify({ root: options.root, role, settings: selected, sandbox: selected.runtime === 'codex' ? role === 'adversarial-reviewer' ? 'read-only' : 'workspace-write' : role === 'adversarial-reviewer' ? 'read tools only; reasoning-only' : 'Claude CLI permissions; no OS sandbox claim', skills, delegatedSkills: role === 'lead' && selected.runtime === 'codex' ? Object.fromEntries(leadShortcuts) : {}, nativeSubagents: false, reviewDiversity: 'determined from actual passes', limits: ['role write boundaries remain instructions', 'Codex planning gate remains instructional', 'configured Claude controls require live certification'] }, null, 2));
    return;
  }
  if (options.command === 'consult' && effectiveSettings(scoped(role), role).runtime === 'codex') {
    const promptFile = options['prompt-file'];
    if (!promptFile) throw Error('consult requires --prompt-file');
    const chain = JSON.parse(process.env.FKIT_CODEX_CHAIN ?? '[]');
    const next = consultChain(role, chain);
    process.exitCode = await runPublicCodexConsult(options.root, role, scoped(role), promptFile, next, {
      planReview: !options['no-plan-review'],
    });
    return;
  }
  let prompt = options.exec;
  if (prompt === '-') {
    if (stdin.isTTY) throw Error('--exec - needs task text on stdin');
    prompt = readFileSync(0, 'utf8');
  }
  if (options['prompt-file']) prompt = readFileSync(contained(options.root, resolve(options.root, options['prompt-file'])), 'utf8');
  const headless = options.command === 'consult' || options.exec !== undefined || !!options['prompt-file'];
  let chain = [];
  if (options.command === 'consult') {
    if (!options['prompt-file']) throw Error('consult requires --prompt-file');
    chain = JSON.parse(process.env.FKIT_CODEX_CHAIN ?? '[]');
    consultChain(role, chain);
    checkCarry(options.root, prompt);
  }
  if (!headless && !stdin.isTTY) throw Error('Noninteractive launch requires --exec PROMPT or --prompt-file PATH');
  if (headless && !prompt?.trim()) throw Error('Headless task must not be empty');
  if (options.command !== 'consult') setup(options.root, false, lookup);
  const controller = new AbortController();
  let board;
  if (pin && observation.dir === pin.dir && (!options.role || effectiveSettings(scoped(role), role).runtime === 'codex')) {
    const model = createHash('sha256').update(JSON.stringify(loaded)).digest('hex');
    const sample = boardProbe({ pin, model }, controller.signal, true);
    board = { pin, model, controller, sample };
  }
  try {
    process.exitCode = await launch();
  } finally { controller.abort(); }

  async function launch() {
    if (!headless && !options.role && fresh(options.root)) {
      controller.abort();
      board = undefined;
      const interview = contained(options.root, join(options.root, '.fkit/interview'));
      if (existsSync(interview) && !existsSync(join(options.root, '.fkit/intake.md'))) {
        const intake = spawnSync('bash', [interview], { cwd: options.root, stdio: 'inherit' });
        if (intake.error) throw intake.error;
        if (intake.signal || intake.status !== 0) { return intake.status ?? 130; }
      }
      const code = await run(options.root, 'producer', scoped('producer'), 'This is a fresh fkit project. Read .fkit/intake.md if present and execute fkit-initiate-project. Use the runtime binding for architect and wiki consultation. Interview the owner as needed; do not infer consent.', false, ['producer']);
      if (code !== 0 || fresh(options.root)) { return code || 1; }
    }
    if (role === 'adversarial-reviewer' || effectiveSettings(scoped(role), role).runtime !== 'codex') {
      controller.abort();
      board = undefined;
    }
    return run(options.root, role, scoped(role), prompt, headless, [...chain, role], { planReview: !options['no-plan-review'], diagnoseOwnerForm }, board);
  }
}

function fresh(root) {
  const path = contained(root, join(root, 'ai-agents/knowledge-base/PROJECT.md'));
  return !existsSync(path) || /fkit:uninitialized|# <Project name>/.test(readFileSync(path, 'utf8'));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(e => { console.error(`fkit-codex: ${e.message}`); process.exitCode = e.exitCode ?? 1; });
