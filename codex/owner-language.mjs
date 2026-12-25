import { randomUUID } from 'node:crypto';
import { lstatSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { atomicWrite, contained } from './settings.mjs';
import { DeliveryFailed, FormUnavailable, formFields } from './owner-question.mjs';

export function canChooseLanguage(role, runtime, mode, chain) {
  return role === 'lead' && runtime === 'codex' && mode === 'interactive' && chain.length === 1 && chain[0] === role;
}

export function normalizeLanguage(value) {
  if (typeof value !== 'string' || value.length > 80 || /[\p{C}\p{Zl}\p{Zp}]/u.test(value)) throw Error('Invalid language name or tag');
  const name = value.trim().normalize('NFC');
  if (/^(?:en(?:-[a-z0-9]{1,8})*|eng|english|английский(?: язык)?|англ)$/iu.test(name)) return 'en';
  if (/^(?:ru(?:-[a-z0-9]{1,8})*|rus|russian|русский(?: язык)?|рус)$/iu.test(name)) return 'ru';
  const tag = /^[a-z]{2,8}(?:-[a-z0-9]{1,8})+$/i;
  const words = /^\p{L}[\p{L}\p{M}]*(?:[ ’'-]\p{L}[\p{L}\p{M}]*)*[’']?(?: \([\p{L}\p{M} ]+\))?$/u;
  if (name.length > 80 || (!tag.test(name) && !words.test(name))) throw Error('Invalid language name or tag');
  return name;
}

const preference = root => contained(root, join(root, '.fkit/owner-language.json'));

export function readLanguage(root) {
  try {
    const path = preference(root);
    const file = lstatSync(path, { throwIfNoEntry: false });
    if (!file) return { available: true, language: 'en', saved: false };
    if (!file.isFile() || !(file.mode & 0o444) || file.size > 4096) throw Error();
    const record = JSON.parse(readFileSync(path, 'utf8'));
    if (record?.schemaVersion !== 1 || Object.keys(record).length !== 2) throw Error();
    return { available: true, language: normalizeLanguage(record.language), saved: true };
  } catch {
    return { available: false, language: 'en', problem: 'Cannot safely read .fkit/owner-language.json. Refusing to replace it.' };
  }
}

function saveLanguage(root, value) {
  const language = normalizeLanguage(value);
  const current = readLanguage(root);
  if (!current.available) throw Error(current.problem);
  atomicWrite(root, preference(root), JSON.stringify({ schemaVersion: 1, language }) + '\n');
  return language;
}

export const languageTool = {
  name: 'fkit_language',
  description: 'Use the fkit-language procedure. Read the project choice, ask with localized English and Russian labels and a final explanation option, then settle only the current question. Save a form receipt alone or a pending chat token with a fresh explicit language.',
  inputSchema: {
    type: 'object', required: ['operation'], additionalProperties: false,
    properties: {
      operation: { type: 'string', enum: ['read', 'ask', 'explain', 'dismiss', 'save'] },
      ...formFields,
      english: { type: 'string' }, russian: { type: 'string' },
      receipt: { type: 'string' }, pending: { type: 'string' }, language: { type: 'string' },
    },
  },
};

function fields(args, allowed) {
  if (Object.keys(args).some(key => key !== 'operation' && !allowed.includes(key))) throw Error('Unexpected language argument');
}

export class LanguageDialogue {
  constructor(root, questions) {
    this.root = root;
    this.questions = questions;
  }

  cancel(requestId) {
    if (this.current?.requestId === requestId) this.current = undefined;
  }

  pendingChat(requestId) {
    const pending = randomUUID();
    this.current = { requestId, pending };
    return { pending };
  }

  async ask(args, requestId) {
    fields(args, ['question', 'english', 'russian', 'explanation', 'labels']);
    const { question, english, russian, explanation, labels } = args;
    const choices = new Map([[english, 'en'], [russian, 'ru']]);
    if (this.current?.asking) this.questions.cancel(this.current.requestId);
    // Object identity survives both form stages, even if a newer question has already ended.
    const turn = { requestId, asking: true };
    this.current = turn;
    let answer;
    try {
      answer = await this.questions.ask({ question, options: [english, russian, explanation], explanation, labels }, requestId);
    } catch (error) {
      if (this.current !== turn) throw Error('Language question cancelled or superseded');
      if (error instanceof DeliveryFailed) {
        return { answered: false, instruction: 'Language choice delivery failed. Use a fresh chat choice.', ...this.pendingChat(requestId) };
      }
      if (!(error instanceof FormUnavailable)) {
        this.current = undefined;
        throw error;
      }
      return { answered: false, instruction: error.message, ...this.pendingChat(requestId) };
    }
    if (this.current !== turn) throw Error('Language question cancelled or superseded');
    if (answer.kind === 'explain') return { ...answer, ...this.pendingChat(requestId) };
    if (!answer.answered) {
      this.current = undefined;
      return answer;
    }
    const custom = answer.kind === 'custom';
    const value = custom ? answer.comment : choices.get(answer.answer);
    const receipt = randomUUID();
    this.current = { requestId, custom, value, receipt };
    return { ...answer, receipt };
  }

  dispatch(args, requestId) {
    if (!args || typeof args !== 'object' || Array.isArray(args)) throw Error('Expected a language operation');
    const { operation, receipt, pending } = args;
    if (operation === 'read') {
      fields(args, []);
      return { ...readLanguage(this.root), active: this.questions.locale };
    }
    if (operation === 'ask') return this.ask(args, requestId);
    if (!['save', 'explain', 'dismiss'].includes(operation)) throw Error('Unknown language operation');
    const turn = this.current;
    const form = typeof receipt === 'string' && receipt === turn?.receipt;
    const chat = typeof pending === 'string' && pending === turn?.pending;
    if (!form && !chat) throw Error('No matching language answer for this question');
    fields(args, form ? ['receipt'] : operation === 'save' ? ['pending', 'language'] : ['pending']);
    if (operation === 'explain') {
      if (!form || !turn.custom) throw Error('Expected the current custom answer');
      return this.pendingChat(turn.requestId);
    }
    if (operation === 'dismiss' && form && !turn.custom) throw Error('Expected a custom answer or pending chat choice');
    // Consume before any fallible write so a failed save cannot be replayed.
    this.current = undefined;
    if (operation === 'dismiss') return { dismissed: true };
    const language = saveLanguage(this.root, form ? turn.value : args.language);
    this.questions.locale = language;
    return { saved: true, language, instruction: 'Acknowledge in the saved language and use it from this reply onward.' };
  }
}
