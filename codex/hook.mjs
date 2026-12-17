import { existsSync, readFileSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { ROLES, contained } from './settings.mjs';
import { leadShortcuts, ownership } from './materialize.mjs';

const [role, event = 'pre', root = process.env.FKIT_CODEX_ROOT, runId = process.env.FKIT_CODEX_RUN_ID] = process.argv.slice(2);
function deny(reason) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } }));
}

function expandTabs(line) {
  let extra = 0;
  return line.replace(/\t/g, (_, index) => {
    const width = 4 - (index + extra) % 4;
    extra += width - 1;
    return ' '.repeat(width);
  });
}

const quote = /^ {0,3}> ?/;
const atx = /^ {0,3}#{1,6}(?: |$)/;
const setext = /^ {0,3}(?:=+|-+) *$/;
const item = /^ {0,3}(?:[-+*]|(\d{1,9})[.)])( {1,4}(?=\S)| |$)/;
const divider = /^ {0,3}(?:(?:- *){3,}|(?:\* *){3,}|(?:_ *){3,})$/;
const opener = /^ {0,3}(`{3,}(?=[^`]*$)|~{3,})/;
const blockTags = new Set(`address article aside base basefont blockquote body caption center col colgroup
  dd details dialog dir div dl dt fieldset figcaption figure footer form frame frameset h1 h2 h3 h4 h5 h6
  head header hr html iframe legend li link main menu menuitem nav noframes ol optgroup option p param
  section summary table tbody td tfoot th thead title tr track ul`.split(/\s+/));
const standaloneTag = /^<(?:\/[a-z][a-z0-9-]* *|[a-z][a-z0-9-]*(?: +[a-z_:][\w.:-]*(?: *= *(?:[^ "'=<>`]+|'[^']*'|"[^"]*"))?)* *\/?)>$/i;

const htmlComment = /-->/;
// A comment opener is literal inside matching backtick runs or after an unescaped backslash.
const commentTokens = /\\[\\`<]|(`+)(?!`)(?:.*?(?<!`)\1(?!`))?|<!--.*?(-->|$)/gs;

function htmlBlockEnd(body, paragraph) {
  if (!/^ {0,3}</.test(body)) return;
  const tag = body.trim();
  if (/^<(?:pre|script|style|textarea)(?: |>|$)/i.test(tag)) return /<\/(?:pre|script|style|textarea)>/i;
  if (tag.startsWith('<!--')) return htmlComment;
  if (tag.startsWith('<?')) return /\?>/;
  if (tag.startsWith('<![CDATA[')) return /\]\]>/;
  if (/^<![a-z]/i.test(tag)) return />/;
  // Only block tags can interrupt prose. A standalone tag can also start a fresh block.
  const name = /^<\/?([a-z0-9]+)(?: |\/?>|$)/i.exec(tag)?.[1];
  if (blockTags.has(name?.toLowerCase()) || (!paragraph && standaloneTag.test(tag))) return /^ *$/;
}

function referenceTitle(text, previous) {
  const delimiter = previous ?? text[0];
  if (!['"', "'", '('].includes(delimiter)) return;
  const end = delimiter === '(' ? ')' : delimiter;
  for (let i = previous ? 0 : 1; i < text.length; i++) {
    if (text[i] === '\\') i++;
    else if (text[i] === end) return i === text.length - 1 ? { complete: true } : undefined;
    else if (end === ')' && text[i] === '(') return;
  }
  return { delimiter };
}

function referenceLine(body, pending) {
  let text = body.trim();
  if (!text) return;
  if (pending?.delimiter) return referenceTitle(text, pending.delimiter);
  if (pending?.label || (!pending?.destination && text.startsWith('['))) {
    if (!pending?.label) {
      if (/^\[ *\]/.test(text)) return;
      text = text.slice(1);
    }
    const label = /^(?:\\.|[^\[\]\\])*(\]: *|$)/.exec(text);
    if (!label) return;
    if (!label[1]) return { label: true };
    text = text.slice(label[0].length);
    if (!text) return { destination: true };
  } else if (pending?.title) return referenceTitle(text);
  else if (!pending?.destination) return;
  const destination = /^(<(?:\\.|[^<>\\])*>|(?!<)\S+)(?: +(.+))?$/.exec(text);
  if (!destination) return;
  // Unbalanced parentheses in a bare destination leave the line in the quoted paragraph.
  if (!text.startsWith('<')) {
    let depth = 0;
    for (const token of destination[1].match(/\\.|[()]/g) ?? []) {
      if (token === '(') depth++;
      if (token === ')' && --depth < 0) return;
    }
    if (depth) return;
  }
  return destination[2] ? referenceTitle(destination[2]) : { complete: true, title: true };
}

function paragraphText(body) {
  return /\S/.test(body) && !divider.test(body) && !opener.test(body) && !atx.test(body);
}

function containerContent(raw, containers) {
  let body = expandTabs(raw);
  let depth = 0;
  // List padding is relative to its parent. A quote can vary its padding on each line.
  for (const container of containers) {
    const prefix = container === '>' ? quote.exec(body)?.[0] : container;
    if (!prefix || (!body.startsWith(prefix) && body.trim())) break;
    body = body.slice(prefix.length);
    depth++;
  }
  return { body, depth };
}

function listMarker(body, paragraph) {
  const list = item.exec(body);
  // Interrupting prose requires a nonempty first item and ordered lists must start at one.
  if (list && paragraph && ((list[1] && Number(list[1]) !== 1) || !body.slice(list[0].length).trim())) return;
  return list;
}

function* paragraphContinuation(lines, index, containers) {
  for (let i = index + 1; i < lines.length; i++) {
    const { body, depth } = containerContent(lines[i], containers);
    if (!paragraphText(body) || setext.test(body) || quote.test(body) ||
        listMarker(body, depth === containers.length) || htmlBlockEnd(body, true)) return;
    yield { index: i, body };
  }
}

function wrappedCodeEnd(lines, index, containers, ticks) {
  for (const line of paragraphContinuation(lines, index, containers)) {
    for (const run of line.body.matchAll(/`+/g)) {
      if (run[0] === ticks) return { index: line.index, offset: run.index + ticks.length };
    }
  }
}

function commentClosesInParagraph(lines, index, containers) {
  // An unmatched inline opener is literal and must not hide a later question or footer.
  for (const { body } of paragraphContinuation(lines, index, containers)) {
    const delimiter = /<!--|-->/.exec(body);
    if (delimiter) return delimiter[0] === '-->';
  }
  return false;
}

function openContainers(body, containers, paragraph) {
  const depth = containers.length;
  while (true) {
    const marker = quote.exec(body)?.[0];
    if (marker) {
      containers.push('>');
      body = body.slice(marker.length);
      continue;
    }
    const list = listMarker(body, paragraph && containers.length === depth);
    if (!list || divider.test(body)) return body;
    // An empty list item still requires one column after its marker on later lines.
    const padding = list[0].length + (list[2] ? 0 : 1);
    containers.push(' '.repeat(padding));
    body = body.slice(padding);
  }
}

function englishFooter(line) {
  // Only ASCII punctuation can be escaped. Keep the separator in the suffix for the question check.
  const match = /^(?:#{1,6}\s+)?([*_]{0,3})What's next\?([*_]{0,3})(?=$|\s|(?:\\(?=\p{ASCII}))?(?![\\*_])\p{P})/u.exec(line);
  if (!match) return;
  const [, open, close] = match;
  // Keep the existing bold boundaries, including bold bodies. Nested emphasis closes in reverse order.
  if ([open, close].every(mark => !mark || mark === '**' || mark === '__')) return match;
  if (open === [...close].reverse().join('')) return match;
}

function turnContent(text) {
  const containers = [];
  let fence, htmlEnd, codeEnd, reference, paragraph = false, emptyItem = false;
  let marked = false, footer = false, question = false;
  const lines = text.split(/\r?\n/);
  for (const [index, raw] of lines.entries()) {
    const adjacent = marked;
    marked = false;
    let { body, depth } = containerContent(raw, containers);
    // An item can begin with one blank line. A second leaves its parent in charge of indentation.
    if (emptyItem && depth === containers.length && !body.trim()) depth--;
    emptyItem = false;
    // A lazy paragraph line still belongs to its item or quote. A sibling starts a new block.
    const lazy = depth < containers.length && paragraph && !quote.test(body) && !item.test(body) &&
      paragraphText(body) && !htmlBlockEnd(body, true);
    if (depth < containers.length && !lazy) {
      containers.length = depth;
      paragraph = false;
      htmlEnd = undefined;
      reference = undefined;
      fence = undefined;
    }
    if (fence) {
      const closer = /^ {0,3}(`+|~+) *$/.exec(body)?.[1];
      if (closer?.startsWith(fence)) fence = undefined;
      continue;
    }
    let indented = false;
    const inComment = htmlEnd === htmlComment;
    // Markdown prefixes inside HTML are literal. Text after the delimiter is live again.
    if (inComment) {
      const close = body.indexOf('-->');
      if (close < 0) continue;
      body = body.slice(close + 3);
    } else if (!htmlEnd) {
      // A single dash under a paragraph takes precedence over a list marker.
      if (paragraph && !lazy && setext.test(body)) {
        paragraph = false;
        reference = undefined;
        continue;
      }
      if (!lazy) body = openContainers(body, containers, paragraph);
      const opened = !lazy && containers.length > depth;
      emptyItem = opened && containers.at(-1) !== '>' && !body.trim();
      const continues = paragraph && !opened;
      indented = !continues && body.startsWith('    ');
      fence = opener.exec(body)?.[1];
      htmlEnd = htmlBlockEnd(body, continues);
      // Incomplete definitions can still be paragraph text. A complete one may have a title on the next line.
      if (opened || htmlEnd || fence) reference = undefined;
      if (reference || (!continues && !indented)) reference = referenceLine(body, reference);
      paragraph = !indented && !htmlEnd && !reference?.complete && paragraphText(body);
    }
    const inlineHeading = !htmlEnd && atx.test(body) && body.includes('<!--');
    const inline = !htmlEnd && paragraph && /`|<!--/.test(body);
    if (htmlEnd === htmlComment || inline || inlineHeading) {
      // A wrapped span can hide a literal opener, but a real comment can follow its closing run.
      htmlEnd = undefined;
      const start = codeEnd?.index === index ? codeEnd.offset : 0;
      let unmatched = false;
      body = body.slice(0, start) + body.slice(start).replace(commentTokens, (span, ticks, close) => {
        // An ATX heading ends at the newline, so an open span or comment cannot hide the next line.
        if (inlineHeading) return close ? '' : span;
        if (codeEnd?.index > index) return span;
        if (ticks === span) {
          codeEnd = wrappedCodeEnd(lines, index, containers, ticks);
          unmatched = !codeEnd;
        }
        if (close === undefined) return span;
        if (!close && (paragraph || unmatched) && !commentClosesInParagraph(lines, index, containers)) return span;
        if (!close) htmlEnd = htmlComment;
        return '';
      });
    } else if (htmlEnd?.test(body)) htmlEnd = undefined;
    if (containers.includes('>') || fence) continue;
    if (!inComment && !indented && raw.trim() === '<!-- fkit-next -->') { marked = true; continue; }
    // A backslash before a newline and two trailing spaces give the same hard break.
    const hardBreak = raw.endsWith('\\') && lines[index + 1]?.trim();
    const line = (hardBreak ? body.replace(/\\$/, '') : body).trim();
    const heading = /^(?:#{1,6}\s+\S.*|\*\*\S.*\*\*|__\S.*__)$/.test(line);
    if (adjacent && !indented && heading) { footer = true; continue; }
    const english = englishFooter(line);
    if (english) footer = true;
    if (/[?？؟]$/.test(line.slice(english?.[0].length ?? 0))) question = true;
  }
  return { footer, question };
}

try {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  if (!ROLES.includes(role)) throw Error('Unknown fkit role');
  if (event === 'stop') {
    if (!root || !/^[a-z0-9-]+$/.test(runId ?? '')) throw Error('Invalid turn-check context');
    const marker = contained(root, join(root, '.fkit/state', `owner-${runId}`));
    const hadQuestion = existsSync(marker);
    if (hadQuestion) unlinkSync(marker);
    if (existsSync(contained(root, join(root, '.fkit/state', `shiploop-${runId}`)))) process.exit(0);
    if (role === 'adversarial-reviewer' || input.stop_hook_active || !input.last_assistant_message?.trim()) process.exit(0);
    const { footer, question } = turnContent(input.last_assistant_message);
    const noForm = existsSync(contained(root, join(root, '.fkit/state', `owner-form-unavailable-${runId}`)));
    const needsQuestion = question && !hadQuestion && !noForm;
    if (!footer || needsQuestion) process.stdout.write(JSON.stringify({ decision: 'block', reason: [!footer ? "End with What's next? or a standalone <!-- fkit-next --> line immediately before a bold localized heading." : '', needsQuestion ? 'Ask actual owner questions with fkit_ask_owner and wait. If this was only an explanation, finish without inventing a question.' : ''].filter(Boolean).join(' ') }));
    process.exit(0);
  }
  const name = input.tool_name;
  if (['spawn_agent', 'Agent', 'Task'].includes(name)) deny('Use the fkit consult launcher for a fresh role session with resolved settings.');
  else if (name === 'Skill') {
    const skill = input.tool_input?.skill;
    if (typeof skill !== 'string') throw Error('Missing skill identity');
    if (skill.startsWith('fkit-') && !ownership()[role].includes(skill) && !(role === 'lead' && leadShortcuts.has(skill))) deny(`fkit-${role} does not own ${skill}`);
  }
} catch {
  if (event === 'stop') process.stderr.write('fkit-codex: turn completion check unavailable (fail-open)\n');
  else deny('Cannot validate the fkit role/tool identity');
}
